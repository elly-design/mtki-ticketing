import { Router } from 'express'
import { Application } from '../models/Application.js'
import { HttpError } from '../middleware/error.js'
import { writeAudit } from '../services/audit.js'
import { sendApplicationReceived } from '../services/email.js'
import { uniqueRef } from '../services/refs.js'

const router = Router()

router.post('/', async (req, res, next) => {
  try {
    const body = req.body || {}
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const phone = String(body.phone || '').trim()
    if (name.length < 2) throw new HttpError(400, 'Name is required')
    if (!email) throw new HttpError(400, 'Email is required')
    if (!phone) throw new HttpError(400, 'Phone is required')

    const ref = await uniqueRef(Application)
    const record = await Application.create({
      ref,
      title: body.title || '',
      name,
      designation: String(body.designation || '').trim(),
      organization: String(body.organization || '').trim(),
      gender: body.gender || '',
      county: String(body.county || '').trim(),
      email,
      phone,
      expertise: body.expertise || '',
      bio: String(body.bio || '').trim(),
      motivation: String(body.motivation || '').trim(),
      contributions: Array.isArray(body.contributions) ? body.contributions : [],
      referral: body.referral || '',
      status: 'submitted',
    })

    await writeAudit(
      'guest',
      'application.submitted',
      `${record.ref}: ${record.name} (${record.expertise})`,
    )
    await sendApplicationReceived(record)
    res.status(201).json(record.toObject())
  } catch (err) {
    next(err)
  }
})

export default router
