import { Router } from 'express'
import { lookupLimiter } from '../middleware/rateLimit.js'
import { HttpError } from '../middleware/error.js'
import {
  cancelBooking,
  createBooking,
  findBookingsByContact,
  getBookingByRef,
  toPublicBooking,
} from '../services/bookings.js'

const router = Router()

router.post('/', async (req, res, next) => {
  try {
    const booking = await createBooking(req.body || {})
    res.status(201).json(booking)
  } catch (err) {
    next(err)
  }
})

router.get('/', lookupLimiter, async (req, res, next) => {
  try {
    const { email, phone } = req.query
    if (!email || !phone) throw new HttpError(400, 'Provide both email and phone')
    const bookings = await findBookingsByContact(email, phone)
    res.json({ bookings: bookings.map(toPublicBooking) })
  } catch (err) {
    next(err)
  }
})

router.get('/:ref', lookupLimiter, async (req, res, next) => {
  try {
    const booking = await getBookingByRef(req.params.ref)
    if (!booking) throw new HttpError(404, 'Booking not found')
    res.json(toPublicBooking(booking))
  } catch (err) {
    next(err)
  }
})

router.post('/:ref/cancel', async (req, res, next) => {
  try {
    const booking = await cancelBooking(req.params.ref, req.body?.reason)
    res.json(toPublicBooking(booking))
  } catch (err) {
    next(err)
  }
})

export default router
