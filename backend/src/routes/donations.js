import { Router } from 'express'
import { config } from '../config.js'
import { Donation } from '../models/Donation.js'
import { HttpError } from '../middleware/error.js'
import { writeAudit } from '../services/audit.js'
import { uniqueRef } from '../services/refs.js'

const router = Router()

router.post('/', async (req, res, next) => {
  try {
    const { amount, kind, name, email, phone, anonymous } = req.body || {}
    const value = Number(amount)
    if (!Number.isFinite(value) || value < 10) {
      throw new HttpError(400, 'Minimum gift is KSh 10')
    }
    if (!kind) throw new HttpError(400, 'Gift type is required')
    if (!email) throw new HttpError(400, 'Email is required')
    if (!phone) throw new HttpError(400, 'Phone is required')
    if (!anonymous && String(name || '').trim().length < 2) {
      throw new HttpError(400, 'Name is required unless giving anonymously')
    }

    const ref = await uniqueRef(Donation)
    const donation = await Donation.create({
      ref,
      amount: value,
      kind,
      name: anonymous ? 'Anonymous' : String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      anonymous: !!anonymous,
      status: 'pending',
      expiresAt: new Date(Date.now() + config.pendingTtlMinutes * 60 * 1000),
    })

    await writeAudit('donor', 'donation.created', `${donation.ref}: KSh ${value} — ${kind}`)
    res.status(201).json(donation.toObject())
  } catch (err) {
    next(err)
  }
})

export default router
