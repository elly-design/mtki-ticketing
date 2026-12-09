import mongoose from 'mongoose'

const donationSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true, uppercase: true, index: true },
    amount: { type: Number, required: true, min: 10 },
    kind: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    anonymous: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    channel: { type: String, default: null },
    mpesaRef: { type: String, default: null },
    checkoutRequestId: { type: String, default: null, index: true },
    merchantRequestId: { type: String, default: null },
    expiresAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    failReason: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: true } },
)

export const Donation = mongoose.model('Donation', donationSchema)
