// Smoke test for the booking store's capacity & check-in rules.
// Run: node scripts/test-store.mjs
globalThis.localStorage = {
  _d: {},
  getItem(k) { return this._d[k] ?? null },
  setItem(k, v) { this._d[k] = v },
  removeItem(k) { delete this._d[k] },
}
globalThis.sessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
globalThis.window = { dispatchEvent: () => {} }
globalThis.Event = class { constructor(t) { this.type = t } }
globalThis.Blob = class {}
globalThis.URL = { createObjectURL: () => '', revokeObjectURL: () => {} }
globalThis.document = { createElement: () => ({ click: () => {} }) }

const s = await import('../src/lib/store.js')
const { createBooking, confirmPayment, failBooking, checkIn, loadDb, eventState, categoryState, admittedCount } = s
const { TICKET_CATEGORIES } = await import('../src/data/content.js')
const db = () => loadDb()
const buyer = { name: 'Test', email: 't@t.com', phone: '0712345678' }
const att = (n) => Array.from({ length: n }, (_, i) => `Guest ${i + 1}`)

let pass = 0, fail = 0
const eq = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) { pass++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`) }
}

console.log('— shared pool —')
eq('pool capacity', eventState(db()).capacity, 800)
eq('standard seatLimit', TICKET_CATEGORIES.find(c => c.id === 'standard').seatLimit, null)
eq('vip seatLimit', TICKET_CATEGORIES.find(c => c.id === 'vip').seatLimit, 200)

console.log('— individual booking —')
const b1 = createBooking({ categoryId: 'standard', qty: 1, buyer, attendees: att(1) })
eq('1 seat reserved', eventState(db()).reserved, 1)
eq('seats on booking', b1.seats, 1)

console.log('— group booking reserves 10 —')
const g = createBooking({ categoryId: 'group', qty: 1, buyer, attendees: att(10) })
eq('group seats', g.seats, 10)
eq('pool reserved', eventState(db()).reserved, 11)
eq('group ref unique', g.ref !== b1.ref, true)

console.log('— capacity rejection —')
// exhaust the pool: mark 789 seats sold + 11 already reserved = 0 remaining
const db2 = db()
db2.categories.standard.sold = 789
s.saveDb(db2)
try {
  createBooking({ categoryId: 'group', qty: 1, buyer, attendees: att(10) })
  eq('group rejected when <10 remain', 'allowed', 'rejected')
} catch {
  eq('group rejected when <10 remain', 'rejected', 'rejected')
}
// now leave exactly 6 seats: group of 10 must still be rejected, standard fits
const db3 = db()
db3.categories.standard.sold = 794
db3.categories.standard.reserved = 0
db3.categories.group.reserved = 0
s.saveDb(db3)
eq('pool remaining = 6', eventState(db()).remaining, 6)
try {
  createBooking({ categoryId: 'group', qty: 1, buyer, attendees: att(10) })
  eq('group rejected with 6 seats left', 'allowed', 'rejected')
} catch (e) {
  eq('group rejected with 6 seats left', e.message.includes('needs 10 seats'), true)
}
const std = createBooking({ categoryId: 'standard', qty: 6, buyer, attendees: att(6) })
eq('6 standard seats fit exactly', std.seats, 6)
try {
  createBooking({ categoryId: 'standard', qty: 1, buyer, attendees: att(1) })
  eq('booking rejected at full pool', 'allowed', 'rejected')
} catch {
  eq('booking rejected at full pool', 'rejected', 'rejected')
}
try {
  createBooking({ categoryId: 'standard', qty: 12, buyer, attendees: att(12) })
  eq('qty > maxPerBooking rejected', 'allowed', 'rejected')
} catch (e) {
  eq('qty > maxPerBooking rejected', 'rejected', 'rejected')
}
// restore realistic state: wipe db and redo small bookings
globalThis.localStorage.removeItem('mtv_db_v2')
const a = createBooking({ categoryId: 'standard', qty: 1, buyer, attendees: att(1) })
const grp = createBooking({ categoryId: 'group', qty: 1, buyer, attendees: att(10) })

console.log('— payment confirmation —')
confirmPayment(a.ref, 'QGTEST1')
confirmPayment(grp.ref, 'QGTEST2')
eq('pool sold after payment', eventState(db()).sold, 11)
eq('pool reserved after payment', eventState(db()).reserved, 0)

console.log('— per-seat check-in —')
let r = checkIn(a.ref, 1)
eq('individual admits', r.ok, true)
r = checkIn(a.ref, 1)
eq('duplicate scan blocked', r.code, 'used')
r = checkIn(grp.ref, 5)
eq('group seat 5 admitted', r.ok && r.seat === 5, true)
r = checkIn(grp.ref, 5)
eq('group seat 5 dup blocked', r.code, 'used')
eq('group partial count', admittedCount(loadDb().bookings.find(x => x.ref === grp.ref)), 1)
r = checkIn(grp.ref, 99)
eq('invalid seat rejected', r.ok, false)
r = checkIn(grp.ref) // bare ref admits all outstanding
eq('bare ref admits remaining 9', r.admitted, 9)
eq('group fully in', admittedCount(loadDb().bookings.find(x => x.ref === grp.ref)), 10)
r = checkIn(grp.ref)
eq('re-scan after full = used', r.code, 'used')

console.log('— cancel releases seats —')
const c = createBooking({ categoryId: 'vip', qty: 2, buyer, attendees: att(2) })
eq('vip reserved', loadDb().categories.vip.reserved, 2)
failBooking(c.ref, 'test cancel')
eq('vip released', loadDb().categories.vip.reserved, 0)

console.log('— book order (no seats) —')
const book = createBooking({ categoryId: 'book', qty: 2, buyer, attendees: [] })
eq('book seats = 0', book.seats, 0)
eq('book does not consume pool', eventState(db()).reserved, 0)
const paidBook = confirmPayment(book.ref, 'QGBOOK1')
eq('book payment confirms', paidBook.status, 'paid')
const bookCheck = checkIn(book.ref)
eq('book check-in rejected', bookCheck.code, 'invalid')

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
