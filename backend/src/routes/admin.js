import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { BOOK_PRODUCT, EVENT } from '../config/catalog.js'
import { AdminUser } from '../models/AdminUser.js'
import { Application } from '../models/Application.js'
import { AuditLog } from '../models/AuditLog.js'
import { Booking } from '../models/Booking.js'
import { Donation } from '../models/Donation.js'
import { requireAdmin, signAdminToken } from '../middleware/auth.js'
import { loginLimiter } from '../middleware/rateLimit.js'
import { HttpError } from '../middleware/error.js'
import { admittedCount, checkIn } from '../services/bookings.js'
import { writeAudit } from '../services/audit.js'
import { getBookStock } from '../services/stock.js'

const router = Router()

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const user = await AdminUser.findOne({ username })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new HttpError(401, 'Invalid credentials')
    }
    const token = signAdminToken(user.username)
    await writeAudit(user.username, 'admin.login', 'Staff signed in')
    res.json({ token, username: user.username })
  } catch (err) {
    next(err)
  }
})

router.use(requireAdmin)

router.get('/stats', async (_req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean()
    const paid = bookings.filter((b) => b.status === 'paid')
    const revenue = paid.reduce((s, b) => s + b.total, 0)
    const ticketsSold = paid.reduce((s, b) => s + (b.seats ?? b.qty), 0)
    const itemsSold = paid.reduce((s, b) => s + b.qty, 0)
    const checkedIn = paid.reduce((s, b) => s + admittedCount(b), 0)
    const stock = await getBookStock()
    const bookPaid = paid.filter((b) => b.categoryId === BOOK_PRODUCT.id)
    const byCategory = [
      {
        ...BOOK_PRODUCT,
        sold: bookPaid.reduce((s, b) => s + b.qty, 0),
        capacity: stock.total,
        reserved: stock.reserved,
        remaining: stock.available,
        pool: stock.total,
        status: EVENT.salesOpen ? 'available' : 'closed',
        revenue: bookPaid.reduce((s, b) => s + b.subtotal, 0),
      },
    ]
    const audit = await AuditLog.find().sort({ ts: -1 }).limit(50).lean()

    res.json({
      revenue,
      ticketsSold,
      itemsSold,
      checkedIn,
      capacity: EVENT.capacity,
      bookings,
      paidCount: paid.length,
      pendingCount: bookings.filter((b) => b.status === 'pending').length,
      byCategory,
      bookStock: stock,
      audit,
      donationsCount: await Donation.countDocuments({ status: 'paid' }),
      applicationsCount: await Application.countDocuments(),
    })
  } catch (err) {
    next(err)
  }
})

router.get('/bookings', async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).lean()
    res.json({ bookings })
  } catch (err) {
    next(err)
  }
})

router.get('/donations', async (_req, res, next) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 }).lean()
    res.json({ donations })
  } catch (err) {
    next(err)
  }
})

router.get('/applications', async (_req, res, next) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 }).lean()
    res.json({ applications })
  } catch (err) {
    next(err)
  }
})

router.get('/audit', async (_req, res, next) => {
  try {
    const audit = await AuditLog.find().sort({ ts: -1 }).limit(200).lean()
    res.json({ audit })
  } catch (err) {
    next(err)
  }
})

router.get('/export/bookings.csv', async (_req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean()
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const header = [
      'Reference',
      'Title',
      'Name',
      'Designation',
      'Organisation',
      'Gender',
      'County',
      'Email',
      'Phone',
      'Product',
      'Copies',
      'Total (KSh)',
      'Status',
      'M-Pesa Ref',
      'Checked in',
      'Ordered at',
      'Partnership interest',
    ]
    const rows = bookings.map((b) => [
      b.ref,
      b.buyer?.title || '',
      b.buyer?.name,
      b.buyer?.designation || '',
      b.buyer?.organization || '',
      b.buyer?.gender || '',
      b.buyer?.county || '',
      b.buyer?.email,
      b.buyer?.phone,
      b.categoryName,
      b.qty,
      b.total,
      b.status,
      b.mpesaRef || '',
      `${admittedCount(b)}/${b.seats ?? b.qty}`,
      new Date(b.createdAt).toLocaleString(),
      b.buyer?.partnership || '',
    ])
    const csv = [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="moledecc-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
    )
    res.send('\uFEFF' + csv)
  } catch (err) {
    next(err)
  }
})

router.post('/check-in', async (req, res, next) => {
  try {
    const { ref, seatIndex } = req.body || {}
    if (!ref) throw new HttpError(400, 'ref is required')
    const seat =
      seatIndex === null || seatIndex === undefined || seatIndex === ''
        ? null
        : Number(seatIndex)
    const result = await checkIn(
      ref,
      Number.isInteger(seat) ? seat : null,
      req.admin?.username || 'staff',
    )
    res.json(result)
  } catch (err) {
    next(err)
  }
})

export default router
