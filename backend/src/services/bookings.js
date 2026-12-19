import { config } from '../config.js'
import { BOOK_PRODUCT, EVENT, getProduct } from '../config/catalog.js'
import { Booking } from '../models/Booking.js'
import { HttpError } from '../middleware/error.js'
import { writeAudit } from './audit.js'
import { uniqueRef } from './refs.js'
import { getBookStock } from './stock.js'

function normalizeBuyer(buyer = {}) {
  return {
    title: buyer.title || '',
    name: String(buyer.name || '').trim(),
    designation: String(buyer.designation || '').trim(),
    organization: String(buyer.organization || '').trim(),
    gender: buyer.gender || '',
    county: String(buyer.county || '').trim(),
    email: String(buyer.email || '').trim().toLowerCase(),
    // Stored without separators so contact lookup can match it
    phone: String(buyer.phone || '').replace(/[\s-]/g, ''),
    dietary: String(buyer.dietary || '').trim(),
    referral: buyer.referral || '',
    partnership: buyer.partnership || '',
  }
}

export async function createBooking({ categoryId = 'book', qty, buyer, attendees = [] }) {
  if (!EVENT.salesOpen) throw new HttpError(403, 'Sales are closed')
  const product = getProduct(categoryId)
  if (!product) throw new HttpError(400, 'Unknown product category')

  const quantity = Number(qty)
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new HttpError(400, 'Quantity must be a positive integer')
  }
  const maxUnits = product.maxUnits ?? EVENT.maxPerBooking
  if (quantity > maxUnits) {
    throw new HttpError(400, `Maximum ${maxUnits} item(s) per booking`)
  }

  if (product.id === BOOK_PRODUCT.id) {
    const { available } = await getBookStock()
    if (available !== null && quantity > available) {
      throw new HttpError(
        409,
        available === 0
          ? 'Sorry, all copies have been sold'
          : `Only ${available} cop${available === 1 ? 'y' : 'ies'} left`,
        'out_of_stock',
      )
    }
  }

  const normalized = normalizeBuyer(buyer)
  if (normalized.name.length < 2) throw new HttpError(400, 'Name is required')
  if (!normalized.email) throw new HttpError(400, 'Email is required')
  if (!normalized.phone) throw new HttpError(400, 'Phone is required')

  const seats = quantity * (product.seatsPerUnit ?? 0)
  const subtotal = product.price * quantity
  const fee = product.id === BOOK_PRODUCT.id ? 0 : EVENT.bookingFee
  const ref = await uniqueRef(Booking)
  const expiresAt = new Date(Date.now() + config.pendingTtlMinutes * 60 * 1000)

  const booking = await Booking.create({
    ref,
    categoryId: product.id,
    categoryName: product.name,
    unitPrice: product.price,
    qty: quantity,
    seats,
    buyer: normalized,
    attendees: Array.isArray(attendees) ? attendees : [],
    subtotal,
    fee,
    total: subtotal + fee,
    status: 'pending',
    expiresAt,
    checkedInSeats: seats > 0 ? Array.from({ length: seats }, () => false) : [],
  })

  await writeAudit(
    'guest',
    'booking.created',
    `${booking.ref}: ${quantity} × ${product.name}`,
  )
  return booking.toObject()
}

/** Fields safe to return to the public. Omits contact and personal details. */
export function toPublicBooking(b) {
  const out = {
    ref: b.ref,
    categoryId: b.categoryId,
    categoryName: b.categoryName,
    unitPrice: b.unitPrice,
    qty: b.qty,
    seats: b.seats,
    subtotal: b.subtotal,
    fee: b.fee,
    total: b.total,
    status: b.status,
    channel: b.channel,
    mpesaRef: b.mpesaRef,
    paidAt: b.paidAt,
    createdAt: b.createdAt,
  }
  // Admission tickets print the guest's name; merchandise orders do not
  if (b.seats > 0) {
    const { title, name, designation, organization } = b.buyer
    out.buyer = { title, name, designation, organization }
    out.attendees = b.attendees
    out.checkedInSeats = b.checkedInSeats
  }
  return out
}

export async function cancelBooking(ref, reason = 'Guest cancelled checkout') {
  const booking = await Booking.findOne({ ref: String(ref).trim().toUpperCase() })
  if (!booking) throw new HttpError(404, 'Booking not found')
  if (booking.status !== 'pending') {
    throw new HttpError(409, `Booking is ${booking.status}`)
  }
  booking.status = 'cancelled'
  booking.failReason = reason
  await booking.save()
  await writeAudit('guest', 'booking.cancelled', `${booking.ref}: ${reason}`)
  return booking.toObject()
}

export async function getBookingByRef(ref) {
  return Booking.findOne({ ref: String(ref).trim().toUpperCase() }).lean()
}

export async function findBookingsByContact(email, phone) {
  const normEmail = String(email || '').replace(/\s+/g, '').toLowerCase()
  const normPhone = String(phone || '').replace(/\s+/g, '')
  // Both must match, so knowing only someone's phone or email reveals nothing
  if (!normEmail || !normPhone) return []

  // Match common Kenya formats loosely
  const digits = normPhone.replace(/\D/g, '')
  const variants = new Set([normPhone, digits])
  if (digits.startsWith('254') && digits.length >= 12) {
    variants.add(`0${digits.slice(3)}`)
    variants.add(`+${digits}`)
  }
  if (digits.startsWith('0') && digits.length === 10) {
    variants.add(`254${digits.slice(1)}`)
    variants.add(`+254${digits.slice(1)}`)
  }

  return Booking.find({
    status: 'paid',
    'buyer.email': normEmail,
    'buyer.phone': { $in: [...variants] },
  })
    .sort({ createdAt: -1 })
    .lean()
}

export function admittedCount(b) {
  if (Array.isArray(b.checkedInSeats) && b.checkedInSeats.length) {
    return b.checkedInSeats.filter(Boolean).length
  }
  return b.checkedIn ? b.qty : 0
}

export async function checkIn(ref, seatIndex = null, actor = 'staff') {
  const booking = await Booking.findOne({ ref: String(ref).trim().toUpperCase() })
  if (!booking) {
    return { ok: false, code: 'not_found', message: 'No ticket found with that reference.' }
  }
  if (booking.status === 'pending') {
    return {
      ok: false,
      code: 'unpaid',
      message: 'Payment for this booking is still pending.',
      booking: booking.toObject(),
    }
  }
  if (booking.status !== 'paid') {
    return {
      ok: false,
      code: 'invalid',
      message: `Ticket is ${booking.status}.`,
      booking: booking.toObject(),
    }
  }
  if ((booking.seats ?? booking.qty) === 0) {
    return {
      ok: false,
      code: 'invalid',
      message: 'This is a merchandise order — no admission ticket.',
      booking: booking.toObject(),
    }
  }

  const total = booking.seats ?? booking.qty
  if (!Array.isArray(booking.checkedInSeats) || booking.checkedInSeats.length !== total) {
    booking.checkedInSeats = Array.from({ length: total }, (_, i) =>
      booking.checkedIn ? true : !!booking.checkedInSeats?.[i],
    )
  }

  if (seatIndex != null) {
    const i = seatIndex - 1
    if (i < 0 || i >= total) {
      return {
        ok: false,
        code: 'invalid',
        message: 'This seat code does not belong to the booking.',
        booking: booking.toObject(),
      }
    }
    if (booking.checkedInSeats[i]) {
      return {
        ok: false,
        code: 'used',
        message: `Seat ${seatIndex} already admitted — duplicate scan blocked.`,
        booking: booking.toObject(),
      }
    }
    booking.checkedInSeats[i] = true
    booking.checkedInAt = new Date()
    booking.checkedIn = booking.checkedInSeats.every(Boolean)
    booking.markModified('checkedInSeats')
    await booking.save()
    await writeAudit(
      actor,
      'ticket.checkin',
      `${booking.ref}: seat ${seatIndex}/${total} admitted`,
    )
    return { ok: true, booking: booking.toObject(), seat: seatIndex, admitted: 1 }
  }

  const outstanding = booking.checkedInSeats.filter((s) => !s).length
  if (outstanding === 0) {
    return {
      ok: false,
      code: 'used',
      message: `All ${total} guest(s) already admitted.`,
      booking: booking.toObject(),
    }
  }
  booking.checkedInSeats = booking.checkedInSeats.map(() => true)
  booking.checkedIn = true
  booking.checkedInAt = new Date()
  booking.markModified('checkedInSeats')
  await booking.save()
  await writeAudit(actor, 'ticket.checkin', `${booking.ref}: ${outstanding} guest(s) admitted`)
  return { ok: true, booking: booking.toObject(), admitted: outstanding }
}
