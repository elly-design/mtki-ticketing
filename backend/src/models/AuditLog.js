import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema(
  {
    ts: { type: Date, default: Date.now },
    actor: { type: String, required: true },
    action: { type: String, required: true },
    detail: { type: String, default: '' },
  },
  { timestamps: false },
)

// Auto-expire after 90 days
auditLogSchema.index({ ts: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 })

export const AuditLog = mongoose.model('AuditLog', auditLogSchema)
