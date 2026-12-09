import { Booking } from '../models/Booking.js'
import { Donation } from '../models/Donation.js'
import { writeAudit } from '../services/audit.js'

async function expireCollection(Model, label) {
  const now = new Date()
  const result = await Model.updateMany(
    { status: 'pending', expiresAt: { $lte: now } },
    { $set: { status: 'failed', failReason: 'Payment window expired' } },
  )
  if (result.modifiedCount > 0) {
    await writeAudit(
      'system',
      `${label}.expired`,
      `Expired ${result.modifiedCount} pending ${label}(s)`,
    )
    console.log(`[expire] ${result.modifiedCount} ${label}(s)`)
  }
}

export function startExpireJob() {
  const tick = async () => {
    try {
      await expireCollection(Booking, 'booking')
      await expireCollection(Donation, 'donation')
    } catch (err) {
      console.error('[expire] job error', err.message)
    }
  }
  tick()
  return setInterval(tick, 60_000)
}
