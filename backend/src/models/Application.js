import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true, uppercase: true, index: true },
    title: String,
    name: { type: String, required: true },
    designation: String,
    organization: String,
    gender: String,
    county: String,
    email: { type: String, required: true },
    phone: { type: String, required: true },
    expertise: String,
    bio: String,
    motivation: String,
    contributions: { type: [String], default: [] },
    referral: String,
    status: { type: String, default: 'submitted', index: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } },
)

export const Application = mongoose.model('Application', applicationSchema)
