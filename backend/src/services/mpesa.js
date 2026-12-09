import { config } from '../config.js'
import { Booking } from '../models/Booking.js'
import { Donation } from '../models/Donation.js'
import { writeAudit } from './audit.js'
import { sendBookingPaid, sendDonationPaid } from './email.js'

const BASE =
  config.mpesa.env === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke'

let cachedToken = null
let tokenExpiresAt = 0

function toMsisdn(phone) {
  const digits = String(phone).replace(/[\s-]/g, '')
  if (digits.startsWith('+254')) return digits.slice(1)
  if (digits.startsWith('254')) return digits
  if (digits.startsWith('0')) return `254${digits.slice(1)}`
  return digits
}

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 30_000) return cachedToken
  const key = Buffer.from(
    `${config.mpesa.consumerKey}:${config.mpesa.consumerSecret}`,
  ).toString('base64')
  const res = await fetch(
    `${BASE}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${key}` } },
  )
  if (!res.ok) throw new Error(`M-Pesa auth failed (${res.status})`)
  const data = await res.json()
  cachedToken = data.access_token
  tokenExpiresAt = Date.now() + Number(data.expires_in || 3599) * 1000
  return cachedToken
}

function passwordStamp() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const timestamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  const password = Buffer.from(
    `${config.mpesa.shortcode}${config.mpesa.passkey}${timestamp}`,
  ).toString('base64')
  return { timestamp, password }
}

async function findPayable(type, ref) {
  const upper = String(ref).trim().toUpperCase()
  if (type === 'donation') {
    const doc = await Donation.findOne({ ref: upper })
    return { Model: Donation, doc, amount: doc?.amount, label: 'Donation' }
  }
  const doc = await Booking.findOne({ ref: upper })
  return { Model: Booking, doc, amount: doc?.total, label: doc?.categoryName || 'Order' }
}

export async function markPaid(Model, doc, mpesaRef) {
  if (!doc || doc.status === 'paid') return doc
  if (doc.status !== 'pending') return null
  doc.status = 'paid'
  doc.channel = 'mpesa'
  doc.mpesaRef = mpesaRef
  doc.paidAt = new Date()
  doc.failReason = null
  await doc.save()
  await writeAudit(
    'payment',
    Model.modelName === 'Donation' ? 'donation.paid' : 'booking.paid',
    `${doc.ref}: paid via M-Pesa ${mpesaRef}`,
  )
  if (Model.modelName === 'Donation') await sendDonationPaid(doc)
  else await sendBookingPaid(doc)
  return doc
}

export async function markFailed(Model, doc, reason) {
  if (!doc || doc.status !== 'pending') return doc
  doc.status = 'failed'
  doc.failReason = reason || 'Payment failed'
  await doc.save()
  await writeAudit(
    'payment',
    Model.modelName === 'Donation' ? 'donation.failed' : 'booking.failed',
    `${doc.ref}: ${doc.failReason}`,
  )
  return doc
}

function mockCheckoutId() {
  return `ws_CO_${Date.now()}${Math.floor(Math.random() * 1000)}`
}

function mockReceipt() {
  return `QG${Math.random().toString(36).slice(2, 9).toUpperCase()}`
}

/** Initiate STK Push (or mock auto-confirm). */
export async function initiateStkPush({ type, ref, phone }) {
  const { Model, doc, amount, label } = await findPayable(type, ref)
  if (!doc) {
    const err = new Error('Order not found')
    err.status = 404
    throw err
  }
  if (doc.status !== 'pending') {
    const err = new Error(`Order is ${doc.status}`)
    err.status = 409
    throw err
  }
  if (doc.expiresAt && doc.expiresAt < new Date()) {
    await markFailed(Model, doc, 'Payment window expired')
    const err = new Error('Payment window expired. Please start again.')
    err.status = 410
    throw err
  }

  const msisdn = toMsisdn(phone)

  if (config.mpesa.mock) {
    const checkoutRequestId = mockCheckoutId()
    doc.checkoutRequestId = checkoutRequestId
    doc.merchantRequestId = `mock-${doc.ref}`
    await doc.save()
    // Auto-confirm after a short delay so the UI can poll
    setTimeout(async () => {
      try {
        const fresh = await Model.findById(doc._id)
        if (fresh?.status === 'pending') await markPaid(Model, fresh, mockReceipt())
      } catch (e) {
        console.error('[mpesa mock] confirm failed', e.message)
      }
    }, 4500)
    await writeAudit('payment', 'stk.initiated', `${doc.ref}: mock STK to ${msisdn}`)
    return {
      checkoutRequestId,
      merchantRequestId: doc.merchantRequestId,
      mock: true,
    }
  }

  const token = await getAccessToken()
  const { timestamp, password } = passwordStamp()
  const body = {
    BusinessShortCode: config.mpesa.shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(amount),
    PartyA: msisdn,
    PartyB: config.mpesa.shortcode,
    PhoneNumber: msisdn,
    CallBackURL: config.mpesa.callbackUrl,
    AccountReference: doc.ref,
    TransactionDesc: `${label} ${doc.ref}`.slice(0, 13),
  }

  const res = await fetch(`${BASE}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok || data.ResponseCode !== '0') {
    const msg = data.errorMessage || data.ResponseDescription || 'STK Push failed'
    const err = new Error(msg)
    err.status = 502
    throw err
  }

  doc.checkoutRequestId = data.CheckoutRequestID
  doc.merchantRequestId = data.MerchantRequestID
  await doc.save()
  await writeAudit('payment', 'stk.initiated', `${doc.ref}: STK to ${msisdn}`)
  return {
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID,
    mock: false,
  }
}

/** Handle Daraja STK callback body. */
export async function handleStkCallback(body) {
  const callback = body?.Body?.stkCallback
  if (!callback) return { ok: false, reason: 'malformed' }

  const checkoutRequestId = callback.CheckoutRequestID
  const resultCode = callback.ResultCode

  let doc =
    (await Booking.findOne({ checkoutRequestId })) ||
    (await Donation.findOne({ checkoutRequestId }))
  if (!doc) return { ok: false, reason: 'unknown_checkout' }

  const Model = doc.constructor

  if (Number(resultCode) === 0) {
    const items = callback.CallbackMetadata?.Item || []
    const receipt =
      items.find((i) => i.Name === 'MpesaReceiptNumber')?.Value || mockReceipt()
    await markPaid(Model, doc, String(receipt))
    return { ok: true, ref: doc.ref, status: 'paid' }
  }

  await markFailed(Model, doc, callback.ResultDesc || 'STK cancelled or failed')
  return { ok: true, ref: doc.ref, status: 'failed' }
}

export async function paymentStatus(ref) {
  const upper = String(ref).trim().toUpperCase()
  const booking = await Booking.findOne({ ref: upper }).lean()
  if (booking) {
    return {
      type: 'booking',
      ref: booking.ref,
      status: booking.status,
      mpesaRef: booking.mpesaRef,
      total: booking.total,
      paidAt: booking.paidAt,
    }
  }
  const donation = await Donation.findOne({ ref: upper }).lean()
  if (donation) {
    return {
      type: 'donation',
      ref: donation.ref,
      status: donation.status,
      mpesaRef: donation.mpesaRef,
      amount: donation.amount,
      paidAt: donation.paidAt,
    }
  }
  return null
}
