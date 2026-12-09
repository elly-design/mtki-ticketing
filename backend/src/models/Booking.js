import mongoose from 'mongoose'

const buyerSchema = new mongoose.Schema(
  {
    title: String,
    name: { type: String, required: true },
    designation: String,
    organization: String,
    gender: String,
    county: String,
    email: { type: String, required: true },
    phone: { type: String, required: true },
    dietary: String,
    referral: String,
    partnership: String,
  },
  { _id: false },
)

const bookingSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true, uppercase: true, index: true },
    categoryId: { type: String, required: true, default: 'book' },
    categoryName: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    seats: { type: Number, default: 0 },
    buyer: { type: buyerSchema, required: true },
    attendees: { type: [String], default: [] },
    subtotal: { type: Number, required: true },
    fee: { type: Number, default: 0 },
    total: { type: Number, required: true },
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
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: Date, default: null },
    checkedInSeats: { type: [Boolean], default: [] },
    failReason: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: true } },
)

bookingSchema.index({ 'buyer.email': 1 })
bookingSchema.index({ 'buyer.phone': 1 })

export const Booking = mongoose.model('Booking', bookingSchema)
