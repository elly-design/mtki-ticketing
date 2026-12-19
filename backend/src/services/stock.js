import { config } from '../config.js'
import { BOOK_PRODUCT } from '../config/catalog.js'
import { Booking } from '../models/Booking.js'

/**
 * Book stock, computed from orders.
 * sold      = copies in paid orders
 * reserved  = copies held by unexpired pending orders (awaiting M-Pesa)
 * available = total - sold - reserved (null when BOOK_STOCK is not set)
 */
export async function getBookStock() {
  const now = new Date()
  const [row] = await Booking.aggregate([
    { $match: { categoryId: BOOK_PRODUCT.id } },
    {
      $group: {
        _id: null,
        sold: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$qty', 0] } },
        reserved: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$status', 'pending'] }, { $gt: ['$expiresAt', now] }] },
              '$qty',
              0,
            ],
          },
        },
      },
    },
  ])
  const sold = row?.sold ?? 0
  const reserved = row?.reserved ?? 0
  const total = config.bookStock
  const available = total == null ? null : Math.max(0, total - sold - reserved)
  return { total, sold, reserved, available }
}
