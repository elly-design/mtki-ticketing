import nodemailer from 'nodemailer'
import { config } from '../config.js'
import { EVENT } from '../config/catalog.js'

let transporter = null

function getTransporter() {
  if (!config.email.host) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: config.email.user
        ? { user: config.email.user, pass: config.email.pass }
        : undefined,
    })
  }
  return transporter
}

async function send({ to, subject, text, html }) {
  const tx = getTransporter()
  if (!tx) {
    console.log(`[email] skipped (no SMTP) → ${to}: ${subject}`)
    return
  }
  try {
    await tx.sendMail({ from: config.email.from, to, subject, text, html })
  } catch (err) {
    console.error('[email] send failed', err.message)
  }
}

export async function sendBookingPaid(booking) {
  const to = booking.buyer?.email
  if (!to) return
  const subject = `Order confirmed — ${booking.ref}`
  const text = [
    `Thank you for your order of "${EVENT.book.title}".`,
    ``,
    `Reference: ${booking.ref}`,
    `Copies: ${booking.qty}`,
    `Total: ${EVENT.currency} ${booking.total.toLocaleString('en-KE')}`,
    `M-Pesa: ${booking.mpesaRef || '—'}`,
    ``,
    `Present this reference at the book signing on ${EVENT.dateLabel}.`,
    `Questions: ${EVENT.contact.email} / ${EVENT.contact.phone}`,
  ].join('\n')
  await send({ to, subject, text })
}

export async function sendDonationPaid(donation) {
  const to = donation.email
  if (!to) return
  const subject = `Thank you for your gift — ${donation.ref}`
  const text = [
    `Thank you for partnering with ${EVENT.shortName}.`,
    ``,
    `Reference: ${donation.ref}`,
    `Amount: ${EVENT.currency} ${donation.amount.toLocaleString('en-KE')}`,
    `Type: ${donation.kind}`,
    `M-Pesa: ${donation.mpesaRef || '—'}`,
    ``,
    `Questions: ${EVENT.contact.email}`,
  ].join('\n')
  await send({ to, subject, text })
}

export async function sendApplicationReceived(application) {
  const to = application.email
  if (!to) return
  const subject = `Associate Member application received — ${application.ref}`
  const text = [
    `Dear ${application.name},`,
    ``,
    `We received your Associate Member application.`,
    `Reference: ${application.ref}`,
    ``,
    `Our team will review it and follow up shortly.`,
    `Questions: ${EVENT.contact.email}`,
  ].join('\n')
  await send({ to, subject, text })
}
