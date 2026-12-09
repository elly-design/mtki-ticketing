import { Router } from 'express'
import { stkLimiter } from '../middleware/rateLimit.js'
import { HttpError } from '../middleware/error.js'
import { handleStkCallback, initiateStkPush, paymentStatus } from '../services/mpesa.js'

const router = Router()

router.post('/stk-push', stkLimiter, async (req, res, next) => {
  try {
    const { type = 'booking', ref, phone } = req.body || {}
    if (!['booking', 'donation'].includes(type)) {
      throw new HttpError(400, 'type must be booking or donation')
    }
    if (!ref) throw new HttpError(400, 'ref is required')
    if (!phone) throw new HttpError(400, 'phone is required')
    const result = await initiateStkPush({ type, ref, phone })
    res.json(result)
  } catch (err) {
    next(err)
  }
})

router.get('/:ref/status', async (req, res, next) => {
  try {
    const status = await paymentStatus(req.params.ref)
    if (!status) throw new HttpError(404, 'Payment not found')
    res.json(status)
  } catch (err) {
    next(err)
  }
})

export const webhookRouter = Router()

webhookRouter.post('/mpesa', async (req, res) => {
  try {
    await handleStkCallback(req.body)
  } catch (err) {
    console.error('[webhook mpesa]', err.message)
  }
  // Always ACK so Daraja does not retry forever on our bugs
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' })
})

export default router
