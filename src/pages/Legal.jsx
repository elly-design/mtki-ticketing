import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from '../components/Icons'
import { EVENT } from '../data/content'

const SECTIONS = [
  {
    id: 'privacy',
    title: 'Privacy Policy',
    icon: 'shield',
    body: [
      `${EVENT.company} collects personal information — such as your name, contact details, organisation and order preferences — solely to administer event registration, fulfil book orders, process payments and communicate about the inauguration and related programmes.`,
      'We do not sell, trade or share your personal information with third parties except where required to fulfil your order (for example, payment processing) or by law. Customer data is retained for order administration and follow-up, after which it is securely disposed of.',
      'You may request access to, correction of, or deletion of your personal data at any time by contacting the events team. By using this site you consent to this policy.',
    ],
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    icon: 'book',
    body: [
      `Book orders are confirmed only after payment is verified. Order references must be kept confidential — present yours at the book signing to collect your copies.`,
      `The organiser reserves the right to alter the programme, speakers or venue where circumstances require. Attendance is at the guest's own risk; the organiser is not liable for loss, damage or injury except where required by law.`,
      'By ordering a copy you agree to be photographed or filmed during the event for the organiser’s records and publicity, unless you notify the events team in advance.',
    ],
  },
  {
    id: 'refunds',
    title: 'Refund & Cancellation Policy',
    icon: 'card',
    body: [
      `Unopened book copies may be returned for a full refund up to 14 days before the event (by 13 February 2027). Refund requests after that date are reviewed case-by-case.`,
      `If the event is cancelled or rescheduled by the organiser, all paid orders will be refunded in full to the original payment method within 14 working days.`,
      `Duplicate or mistaken payments are refundable upon proof of the double charge. To request a refund, contact the events team with your order reference — see RSVP contacts below.`,
      'Donations and sponsorship gifts are non-refundable except where made in error; please contact us promptly if you believe a gift was charged incorrectly.',
    ],
  },
]

export default function Legal() {
  const { hash } = useLocation()
  const active = SECTIONS.find((s) => s.id === hash.slice(1)) || SECTIONS[0]

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [hash])

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 pb-24 pt-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <Link to="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300 hover:text-gold-300">
            ← Back to event
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Legal &amp; Policies
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-brand-200">
            The policies that govern book orders, donations and the use of this website.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                to={`/legal#${s.id}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  s.id === active.id
                    ? 'border-gold-400 bg-gold-500/15 text-gold-300'
                    : 'border-white/15 text-brand-200 hover:border-gold-400 hover:text-gold-300'
                }`}
              >
                {s.title}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <section
            key={active.id}
            id={active.id}
            className="rounded-3xl border border-white/10 bg-white p-7 shadow-xl sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-950 text-gold-400">
                <Icon name={active.icon} className="h-5 w-5" />
              </span>
              <h2 className="font-display text-xl font-bold text-brand-950">{active.title}</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              {active.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        </div>

        <p className="mt-8 text-center text-xs text-brand-300">
          Questions about these policies? Call {EVENT.contact.phone} — the events team will assist.
        </p>
      </div>
    </main>
  )
}
