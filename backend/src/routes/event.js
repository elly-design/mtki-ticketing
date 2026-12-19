import { Router } from 'express'
import { config } from '../config.js'
import { BOOK_PRODUCT, EVENT } from '../config/catalog.js'
import { getBookStock } from '../services/stock.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    res.json({
      mockPayments: config.mpesa.mock,
      event: {
        company: EVENT.company,
        shortName: EVENT.shortName,
        title: EVENT.title,
        dateISO: EVENT.dateISO,
        dateLabel: EVENT.dateLabel,
        timeLabel: EVENT.timeLabel,
        venue: EVENT.venue,
        city: EVENT.city,
        currency: EVENT.currency,
        salesOpen: EVENT.salesOpen,
        salesDeadline: EVENT.salesDeadline,
        bookingFee: EVENT.bookingFee,
        maxPerBooking: EVENT.maxPerBooking,
        contact: EVENT.contact,
        book: EVENT.book,
      },
      bookProduct: BOOK_PRODUCT,
      bookStock: await getBookStock(),
    })
  } catch (err) {
    next(err)
  }
})

export default router
