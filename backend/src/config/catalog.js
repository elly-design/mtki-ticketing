/** Server-side catalog — mirrors frontend src/data/content.js for pricing/rules. */

export const EVENT = {
  company: 'Moledecc Transformation Ventures Limited',
  shortName: 'Moledecc',
  title: 'Official Inauguration Ceremony',
  dateISO: '2027-02-27T10:00:00+03:00',
  dateLabel: 'Saturday, 27 February 2027',
  timeLabel: '10:00 a.m. EAT',
  venue: 'ACK Mombasa Memorial Cathedral',
  city: 'Mombasa, Kenya',
  currency: 'KSh',
  salesOpen: true,
  salesDeadline: '26 February 2027, 11:59 p.m.',
  bookingFee: 50,
  maxPerBooking: 10,
  capacity: 800,
  book: {
    title: 'From the Valley to the Pulpit',
  },
  contact: {
    email: 'moledeccleadership@gmail.com',
    phone: '0723 463 564',
  },
}

export const BOOK_PRODUCT = {
  id: 'book',
  name: 'From the Valley to the Pulpit',
  price: 1000,
  seatsPerUnit: 0,
  seatLimit: null,
  maxUnits: 10,
  accent: 'gold',
  tag: 'Book launch',
}

export function getProduct(categoryId) {
  if (categoryId === BOOK_PRODUCT.id) return BOOK_PRODUCT
  return null
}
