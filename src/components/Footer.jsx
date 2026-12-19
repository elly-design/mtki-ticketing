import { Link } from 'react-router-dom'
import { EVENT } from '../data/content'
import Icon from './Icons'

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src="/images/moledecc-emblem.png"
              alt="Moledecc Transformation Ventures Limited"
              className="h-12 sm:h-14 w-auto shrink-0"
            />
            <span className="leading-none">
              <span className="block font-display text-xl sm:text-2xl font-bold tracking-wide text-white">MOLEDECC</span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300 sm:text-[11px]">
                Transformation Ventures Limited
              </span>
            </span>
          </div>
          <p className="mt-4 font-display text-base italic leading-snug text-gold-300">
            {EVENT.tagline}.
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-300">
            From a street ministry at Makadara Grounds in 2007 to a
            Government-recognised company — join us as we celebrate the official inauguration.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            The Event
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <Icon name="calendar" className="mt-0.5 h-4 w-4 text-gold-400" />
              <span>{EVENT.dateLabel} · {EVENT.timeLabel}</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="pin" className="mt-0.5 h-4 w-4 text-gold-400" />
              <span>{EVENT.venue}, {EVENT.city}</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="book" className="mt-0.5 h-4 w-4 text-gold-400" />
              <span>Book launch: “{EVENT.book.title}”</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Contact &amp; Help
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <Icon name="phone" className="mt-0.5 h-4 w-4 text-gold-400" />
              <div>
                <p className="font-semibold text-brand-100">RSVP</p>
                <ul className="mt-1 space-y-1">
                  {EVENT.contact.rsvp.map((c) => (
                    <li key={c.phone}>
                      <span className="font-medium text-brand-200">{c.name}</span>
                      <span className="text-brand-400"> — {c.phone}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="ticket" className="mt-0.5 h-4 w-4 text-gold-400" />
              <Link to="/find-ticket" className="hover:text-gold-300">Find my order</Link>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="shield" className="mt-0.5 h-4 w-4 text-gold-400" />
              <Link to="/admin" className="hover:text-gold-300">Staff login</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Legal
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <Icon name="shield" className="mt-0.5 h-4 w-4 text-gold-400" />
              <Link to="/legal#privacy" className="hover:text-gold-300">Privacy Policy</Link>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="book" className="mt-0.5 h-4 w-4 text-gold-400" />
              <Link to="/legal#terms" className="hover:text-gold-300">Terms &amp; Conditions</Link>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="card" className="mt-0.5 h-4 w-4 text-gold-400" />
              <Link to="/legal#refunds" className="hover:text-gold-300">Refund Policy</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-brand-400 sm:flex-row">
          <p>© 2027 {EVENT.company}. All rights reserved.</p>
          <p>Developed by Owiti TechAfrica Solutions</p>
        </div>
      </div>
    </footer>
  )
}
