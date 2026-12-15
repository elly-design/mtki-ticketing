import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icons'
import TicketCard from '../components/TicketCard'
import { EVENT } from '../data/content'
import { api, fmtKsh } from '../lib/api'

export default function TicketView() {
  const { ref } = useParams()
  const [booking, setBooking] = useState(undefined)

  useEffect(() => {
    let cancelled = false
    window.scrollTo(0, 0)
    api
      .getBooking(ref)
      .then((b) => {
        if (!cancelled) setBooking(b)
      })
      .catch(() => {
        if (!cancelled) setBooking(null)
      })
    return () => {
      cancelled = true
    }
  }, [ref])

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 px-6 pb-24 pt-28">
      <div className="mx-auto max-w-2xl">
        {booking === undefined ? null : booking === null ? (
          <div className="rounded-3xl bg-white p-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-600">
              <Icon name="search" className="h-7 w-7" />
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-brand-950">Ticket not found</h1>
            <p className="mt-2 text-sm text-slate-500">
              We couldn't find a booking with reference <span className="font-mono font-semibold">{ref}</span>.
              Check the code or look up your booking by email and phone.
            </p>
            <Link
              to="/find-ticket"
              className="mt-6 inline-block rounded-full bg-brand-800 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
            >
              Find my ticket
            </Link>
          </div>
        ) : (
          <div>
            <div className="mb-8 text-center">
              {booking.status === 'paid' ? (
                <>
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <Icon name="check" className="h-4 w-4" /> Confirmed
                  </span>
                  <h1 className="mt-4 font-display text-3xl font-bold text-white">
                    {booking.categoryId === 'book' ? 'Order confirmed!' : "You're all set!"}
                  </h1>
                  <p className="mt-2 text-sm text-brand-200">
                    {booking.categoryId === 'book'
                      ? 'Present this order at the book signing on the day to collect your copies.'
                      : `Present ${booking.seats > 1 ? 'each guest\'s QR code' : 'this QR code'} at ${EVENT.venue} on ${EVENT.dateLabel}.`}
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Icon name="clock" className="h-4 w-4" /> {booking.status}
                  </span>
                  <h1 className="mt-4 font-display text-3xl font-bold text-white">Payment pending</h1>
                  <p className="mt-2 text-sm text-brand-200">
                    This booking hasn't been paid yet — the QR will be valid once payment is verified.
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-col items-center gap-6">
              {booking.categoryId === 'book' ? (
                <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-brand-950/20 ring-1 ring-slate-200">
                  <div className="bg-brand-950 px-6 py-4 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-300">
                      Book order
                    </p>
                    <p className="font-display text-lg font-bold text-white">MOLEDECC</p>
                  </div>
                  <div className="flex items-center gap-5 px-6 py-5">
                    <img
                      src={EVENT.book.cover}
                      alt={`${EVENT.book.title} cover`}
                      className="h-28 w-auto shrink-0 rounded-lg shadow"
                    />
                    <div className="flex-1 space-y-1.5 text-sm">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Book</p>
                      <p className="font-display text-base font-bold leading-snug text-brand-950">
                        “{EVENT.book.title}”
                      </p>
                      <p className="text-xs text-slate-500">by {EVENT.ceo}</p>
                      <p className="pt-1 text-xs font-semibold text-slate-600">
                        {booking.qty} cop{booking.qty > 1 ? 'ies' : 'y'} · {fmtKsh(booking.total)}
                      </p>
                      <p className="font-mono text-[11px] font-bold tracking-widest text-brand-800">
                        {booking.ref}
                      </p>
                    </div>
                  </div>
                  <div className="ticket-notch h-[11px] bg-slate-200" />
                  <p className="bg-slate-50 px-6 py-3 text-center text-[11px] font-medium text-slate-500">
                    Collect at the book signing — 12:35–1:30 p.m., ACK Mombasa Memorial Cathedral
                  </p>
                </div>
              ) : (
                booking.attendees.map((_, i) => (
                  <TicketCard key={i} booking={booking} seatIndex={i} printable={i === 0} />
                ))
              )}

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  <Icon name="printer" className="h-4 w-4" /> Print / Save PDF
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(booking.ref)
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  <Icon name="copy" className="h-4 w-4" /> Copy reference
                </button>
              </div>

              {booking.categoryId !== 'book' && booking.qty > 1 && (
                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">
                    Guests on this booking
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-brand-100">
                    {booking.attendees.map((a, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Icon name="users" className="h-3.5 w-3.5 text-gold-400" /> {a}
                        {booking.checkedInSeats?.[i] && (
                          <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                            <Icon name="check" className="h-2.5 w-2.5" /> Admitted
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="w-full max-w-md rounded-2xl border border-gold-400/30 bg-gold-500/10 p-5 text-sm text-gold-100">
                <p className="font-semibold text-gold-300">{booking.categoryId === 'book' ? 'Collection' : 'On the day'}</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
                  {booking.categoryId === 'book' ? (
                    <>
                      <li>• Collect your copies at the book signing — 12:35–1:30 p.m.</li>
                      <li>• Keep your reference ({booking.ref}) handy for collection.</li>
                    </>
                  ) : (
                    <>
                      <li>• Arrive from 9:00 a.m. — check-in closes at 9:50 a.m.</li>
                      <li>• Each QR code admits one guest once; screenshots are fine.</li>
                      <li>• Keep your reference ({booking.ref}) handy for assistance.</li>
                    </>
                  )}
                </ul>
              </div>

              <Link to="/" className="text-sm font-semibold text-brand-300 hover:text-gold-300">
                ← Back to event page
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
