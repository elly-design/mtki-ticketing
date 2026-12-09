import { AuditLog } from '../models/AuditLog.js'

export async function writeAudit(actor, action, detail) {
  try {
    await AuditLog.create({ actor, action, detail })
  } catch (err) {
    console.error('[audit] failed to write', err.message)
  }
}
