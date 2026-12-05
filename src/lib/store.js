import { EVENT, TICKET_CATEGORIES, BOOK_PRODUCT } from '../data/content.js'

const DB_KEY = 'mtv_db_v2'
const SESSION_KEY = 'mtv_admin_session'

/* ---------- persistence ---------- */

function seed() {
  const categories = {}
  for (const c of TICKET_CATEGORIES) {
    categories[c.id] = { sold: 0, reserved: 0 }
  }
  const db = { categories, bookings: [], audit: [] }
  log(db, 'system', 'store.initialised', 'Demo data store created')
  return db
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) {
      const db = seed()
      saveDb(db)
      return db
    }
    return JSON.parse(raw)
  } catch {
    const db = seed()
    saveDb(db)
    return db
  }
}

export function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
  window.dispatchEvent(new Event('mtv:db'))
}

function log(db, actor, action, detail) {
  db.audit.unshift({ ts: new Date().toISOString(), actor, action, detail })
  if (db.audit.length > 500) db.audit.length = 500
}

/* ---------- helpers ---------- */

export const fmtKsh = (n) =>
  `${EVENT.currency} ${Number(n || 0).toLocaleString('en-KE')}`

export function genRef() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return `MTV-${code}`
}

/** Seats a ticket unit occupies (individual = 1, group = 10). */
export const seatsOf = (cat) => cat.seatsPerUnit || 1

/** Shared venue pool: all categories draw from EVENT.capacity. */
export function eventState(db) {
  let sold = 0
  let reserved = 0
  for (const inv of Object.values(db.categories)) {
    sold += inv.sold
    reserved += inv.reserved
  }
  return {
    capacity: EVENT.capacity,
    sold,
    reserved,
    remaining: Math.max(0, EVENT.capacity - sold - reserved),
  }
}

export function categoryState(cat, db) {
  const inv = db.categories[cat.id] || { sold: 0, reserved: 0 }
  const pool = eventState(db)
  // A category sells while the shared pool has seats AND its own limit (if any) allows.
  const catCap = cat.seatLimit ?? EVENT.capacity
  const catRemaining = Math.max(0, catCap - inv.sold - inv.reserved)
  const remaining = Math.min(pool.remaining, catRemaining)
  const status = !EVENT.salesOpen
    ? 'closed'
    : remaining < seatsOf(cat) // can't sell a unit if fewer than its seats remain
      ? 'soldout'
      : 'available'
  return { remaining, pool: pool.remaining, sold: inv.sold, reserved: inv.reserved, status }
}

/** How many of the booking's seats have been admitted. */
export function admittedCount(b) {
  if (Array.isArray(b.checkedInSeats)) return b.checkedInSeats.filter(Boolean).length
  return b.checkedIn ? b.qty : 0
}

/* ---------- booking lifecycle ---------- */

/**
 * Creates a PENDING booking and reserves inventory.
 * Throws if requested quantity exceeds availability.
 */
export function createBooking({ categoryId, qty, buyer, attendees }) {
  const db = loadDb()
  const cat = TICKET_CATEGORIES.find((c) => c.id === categoryId) ||
    (categoryId === BOOK_PRODUCT.id ? BOOK_PRODUCT : null)
  if (!cat) throw new Error('Unknown ticket category')
  const state = categoryState(cat, db)
  const seats = qty * (cat.seatsPerUnit ?? 1)
  const maxUnits = cat.maxUnits ?? EVENT.maxPerBooking
  if (!EVENT.salesOpen) throw new Error('Ticket sales are closed')
  if (qty > maxUnits) throw new Error(`Maximum ${maxUnits} ticket(s) per booking for ${cat.name}`)
  if (seats > state.remaining) {
    throw new Error(
      cat.id === 'group'
        ? `A group booking needs 10 seats — only ${state.remaining} remain`
        : `Only ${state.remaining} seat(s) remaining`,
    )
  }

  const subtotal = cat.price * qty
  const fee = cat.id === 'book' ? 0 : EVENT.bookingFee
  const booking = {
    ref: genRef(),
    categoryId,
    categoryName: cat.name,
    unitPrice: cat.price,
    qty,
    seats,
    buyer,
    attendees,
    subtotal,
    fee,
    total: subtotal + fee,
    status: 'pending',
    channel: null,
    mpesaRef: null,
    createdAt: new Date().toISOString(),
    paidAt: null,
    checkedIn: false,
    checkedInAt: null,
    checkedInSeats: attendees.map(() => false), // per-guest admission flags
  }
  if (cat.id !== 'book') db.categories[categoryId].reserved += seats
  db.bookings.unshift(booking)
  log(db, 'guest', 'booking.created', `${booking.ref}: ${qty} × ${cat.name} (${seats} seats) reserved`)
  saveDb(db)
  return booking
}

/** Marks a pending booking paid (after "provider" verification). */
export function confirmPayment(ref, mpesaRef) {
  const db = loadDb()
  const b = db.bookings.find((x) => x.ref === ref)
  if (!b || b.status !== 'pending') return null
  const seats = b.seats ?? b.qty
  // Capacity was locked when the seats were reserved — verify the hold is intact.
  // Merchandise orders (books) hold no seats, so there is no inventory to check.
  const inv = db.categories[b.categoryId]
  if (inv && inv.reserved < seats) return null
  b.status = 'paid'
  b.channel = 'mpesa'
  b.mpesaRef = mpesaRef
  b.paidAt = new Date().toISOString()
  if (inv) {
    inv.reserved -= seats
    inv.sold += seats
  }
  log(db, 'payment', 'booking.paid', `${ref}: ${fmtKsh(b.total)} via M-Pesa ${mpesaRef}`)
  saveDb(db)
  return b
}

/** Releases the reservation when checkout is abandoned or fails. */
export function failBooking(ref, reason = 'Payment failed or cancelled') {
  const db = loadDb()
  const b = db.bookings.find((x) => x.ref === ref)
  if (!b || b.status !== 'pending') return null
  b.status = 'failed'
  const inv = db.categories[b.categoryId]
  if (inv) inv.reserved -= b.seats ?? b.qty
  log(db, 'payment', 'booking.failed', `${ref}: ${reason}`)
  saveDb(db)
  return b
}

/** Records a donation/partnership gift. */
export function recordDonation({ amount, kind, name, email, phone, anonymous }) {
  const db = loadDb()
  const donation = {
    ref: genRef(),
    amount,
    kind,
    name: anonymous ? 'Anonymous' : name,
    email,
    phone,
    anonymous: !!anonymous,
    channel: 'mpesa',
    createdAt: new Date().toISOString(),
  }
  db.donations = db.donations || []
  db.donations.unshift(donation)
  log(db, 'donor', 'donation.recorded', `${donation.ref}: ${fmtKsh(amount)} — ${kind}`)
  saveDb(db)
  return donation
}

/** Records an associate-member application. */
export function recordApplication(application) {
  const db = loadDb()
  const record = {
    ref: genRef(),
    ...application,
    status: 'submitted',
    createdAt: new Date().toISOString(),
  }
  db.applications = db.applications || []
  db.applications.unshift(record)
  log(db, 'guest', 'application.submitted', `${record.ref}: ${record.name} (${record.expertise})`)
  saveDb(db)
  return record
}

export function getBooking(ref) {
  return loadDb().bookings.find((b) => b.ref === ref.trim().toUpperCase()) || null
}

export function findBookingsByContact(email, phone) {
  const db = loadDb()
  const norm = (s) => (s || '').replace(/\s+/g, '').toLowerCase()
  return db.bookings.filter(
    (b) =>
      b.status === 'paid' &&
      (norm(b.buyer.email) === norm(email) || norm(b.buyer.phone) === norm(phone)),
  )
}

/* ---------- check-in ---------- */

/**
 * Admits guests at the door.
 * - With `seatIndex` (from a per-attendee QR): admits that one guest.
 * - Without it (bare reference): admits all outstanding guests on the booking.
 * Returns `admitted` — how many seats this scan let in.
 */
export function checkIn(ref, seatIndex = null, actor = 'staff') {
  const db = loadDb()
  const b = db.bookings.find((x) => x.ref === ref.trim().toUpperCase())
  if (!b) return { ok: false, code: 'not_found', message: 'No ticket found with that reference.' }
  if (b.status === 'pending') return { ok: false, code: 'unpaid', message: 'Payment for this booking is still pending.', booking: b }
  if (b.status !== 'paid') return { ok: false, code: 'invalid', message: `Ticket is ${b.status}.`, booking: b }
  if ((b.seats ?? b.qty) === 0) {
    return { ok: false, code: 'invalid', message: 'This is a merchandise order — no admission ticket.', booking: b }
  }

  const total = b.seats ?? b.qty
  if (!Array.isArray(b.checkedInSeats) || b.checkedInSeats.length !== total) {
    b.checkedInSeats = Array.from({ length: total }, (_, i) => (b.checkedIn ? true : !!b.checkedInSeats?.[i]))
  }

  if (seatIndex != null) {
    const i = seatIndex - 1 // QRs carry a 1-based seat number
    if (i < 0 || i >= total) return { ok: false, code: 'invalid', message: 'This seat code does not belong to the booking.', booking: b }
    if (b.checkedInSeats[i]) {
      return { ok: false, code: 'used', message: `Seat ${seatIndex} already admitted — duplicate scan blocked.`, booking: b }
    }
    b.checkedInSeats[i] = true
    b.checkedInAt = new Date().toISOString()
    b.checkedIn = b.checkedInSeats.every(Boolean)
    log(db, actor, 'ticket.checkin', `${b.ref}: seat ${seatIndex}/${total} admitted (${b.attendees[i] || 'guest'})`)
    saveDb(db)
    return { ok: true, booking: b, seat: seatIndex, admitted: 1 }
  }

  const outstanding = b.checkedInSeats.filter((s) => !s).length
  if (outstanding === 0) {
    return {
      ok: false,
      code: 'used',
      message: `All ${total} guest(s) already admitted (last at ${new Date(b.checkedInAt).toLocaleTimeString()}).`,
      booking: b,
    }
  }
  b.checkedInSeats = b.checkedInSeats.map(() => true)
  b.checkedIn = true
  b.checkedInAt = new Date().toISOString()
  log(db, actor, 'ticket.checkin', `${b.ref}: ${outstanding} guest(s) admitted`)
  saveDb(db)
  return { ok: true, booking: b, admitted: outstanding }
}

/* ---------- admin ---------- */

export function adminLogin(user, pass) {
  // Demo credentials for the front-end prototype only.
  if (user.trim().toLowerCase() === 'admin' && pass === 'moledecc2027') {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: 'admin', at: Date.now() }))
    return true
  }
  return false
}

export function adminLogout() {
  sessionStorage.removeItem(SESSION_KEY)
}

export function isAdmin() {
  return !!sessionStorage.getItem(SESSION_KEY)
}

export function stats() {
  const db = loadDb()
  const paid = db.bookings.filter((b) => b.status === 'paid')
  const revenue = paid.reduce((s, b) => s + b.total, 0)
  const ticketsSold = paid.reduce((s, b) => s + (b.seats ?? b.qty), 0)
  const itemsSold = paid.reduce((s, b) => s + b.qty, 0)
  const checkedIn = paid.reduce((s, b) => s + admittedCount(b), 0)
  const capacity = EVENT.capacity
  const byCategory = TICKET_CATEGORIES.map((c) => ({
    ...c,
    ...categoryState(c, db),
    revenue: paid.filter((b) => b.categoryId === c.id).reduce((s, b) => s + b.subtotal, 0),
  }))
  const bookPaid = paid.filter((b) => b.categoryId === BOOK_PRODUCT.id)
  byCategory.push({
    ...BOOK_PRODUCT,
    sold: bookPaid.reduce((s, b) => s + b.qty, 0),
    reserved: 0,
    remaining: null,
    pool: null,
    status: 'available',
    revenue: bookPaid.reduce((s, b) => s + b.subtotal, 0),
  })
  return {
    revenue,
    ticketsSold,
    itemsSold,
    checkedIn,
    capacity,
    bookings: db.bookings,
    paidCount: paid.length,
    pendingCount: db.bookings.filter((b) => b.status === 'pending').length,
    byCategory,
    audit: db.audit,
  }
}

/* ---------- CSV export ---------- */

export function exportCsv(rows, filename) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = rows.map((r) => r.map(esc).join(',')).join('\r\n')
  // ﻿ prefix keeps Excel interpreting the file as UTF-8
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
