import { QRCodeSVG } from 'qrcode.react'
import { EVENT } from '../data/content'
import { fmtKsh } from '../lib/store'
import Icon from './Icons'

/**
 * The digital ticket — one per seat, shown after payment and printable.
 * The QR encodes a self-describing payload the check-in desk can verify:
 * MOLEDECC|TICKET|<ref>|<seat no.>|<category>
 */
export default function TicketCard({ booking, seatIndex = 0, printable = false }) {
  const seatCount = booking.seats ?? booking.qty
  const seatNo = seatIndex + 1
  const payload = `MOLEDECC|TICKET|${booking.ref}|${seatNo}|${booking.categoryId.toUpperCase()}`
  const guestName = booking.attendees[seatIndex] || booking.buyer.name

  return (
    <div
      id={printable ? 'printable-ticket' : undefined}
      className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-brand-950/20 ring-1 ring-slate-200"
    >
      {/* Header */}
      <div className="relative bg-brand-950 px-6 py-5 text-white">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-500/20 blur-2xl" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-300">
              Official Inauguration
            </p>
            <p className="font-display text-xl font-bold">MOLEDECC</p>
          </div>
          <span className="rounded-full bg-gold-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-950">
            {booking.categoryName}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex items-stretch gap-5 px-6 py-5">
        <div className="flex-1 space-y-3 text-sm">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Guest</p>
            <p className="font-semibold text-brand-950">
              {seatIndex === 0 && booking.buyer.title ? `${booking.buyer.title} ` : ''}
              {guestName}
            </p>
            {seatIndex === 0 && booking.buyer.designation && (
              <p className="text-xs text-slate-500">
                {booking.buyer.designation}
                {booking.buyer.organization ? ` · ${booking.buyer.organization}` : ''}
              </p>
            )}
            {seatCount > 1 && (
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-600">
                Seat {seatNo} of {seatCount} · {booking.ref}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Date</p>
              <p className="font-medium text-slate-700">27 Feb 2027</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Time</p>
              <p className="font-medium text-slate-700">10:00 a.m.</p>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Venue</p>
            <p className="font-medium text-slate-700">{EVENT.venue}</p>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2">
            <Icon name="users" className="h-4 w-4 text-brand-600" />
            <p className="text-xs font-semibold text-brand-800">Admits 1 guest</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 border-l border-dashed border-slate-300 pl-5">
          <QRCodeSVG value={payload} size={104} level="M" fgColor="#1e3a8a" />
          <p className="font-mono text-[11px] font-bold tracking-widest text-brand-800">{booking.ref}</p>
        </div>
      </div>

      {/* Tear line */}
      <div className="ticket-notch h-[11px] bg-slate-200" />

      {/* Footer */}
      <div className="flex items-center justify-between bg-slate-50 px-6 py-3 text-[11px] text-slate-500">
        <span>Paid {fmtKsh(booking.total)} · {booking.channel === 'mpesa' ? `M-Pesa ${booking.mpesaRef}` : 'Free'}</span>
        <span className="font-semibold text-brand-700">
          {seatCount > 1 ? `Seat ${seatNo}/${seatCount} · one scan` : 'One scan per ticket'}
        </span>
      </div>
    </div>
  )
}
