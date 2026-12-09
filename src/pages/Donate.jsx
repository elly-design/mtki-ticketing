import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons'
import { EVENT } from '../data/content'
import { api, fmtKsh } from '../lib/api'

const PRESETS = [500, 1000, 2500, 5000, 10000]
const KINDS = ['Donate', 'Partner', 'Sponsor']

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-500">{error}</span>}
    </label>
  )
}

function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
}
function validatePhone(v) {
  return /^(\+?254|0)(7|1)\d{8}$/.test(v.replace(/[\s-]/g, ''))
}

export default function Donate() {
  const [kind, setKind] = useState('Donate')
  const [preset, setPreset] = useState(2500)
  const [custom, setCustom] = useState('')
  const [donor, setDonor] = useState({ name: '', email: '', phone: '' })
  const [anonymous, setAnonymous] = useState(false)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [phase, setPhase] = useState('form') // form | waiting | done
  const [waitPct, setWaitPct] = useState(0)
  const [donation, setDonation] = useState(null)

  const amount = custom === '' ? preset : Number(custom) || 0
  const valid =
    amount >= 10 &&
    (anonymous || donor.name.trim().length >= 2) &&
    validateEmail(donor.email) &&
    validatePhone(donor.phone)

  async function give() {
    setTouched(true)
    if (!valid) {
      setError('Please complete all required fields before giving.')
      return
    }
    setError('')
    setPhase('waiting')
    setWaitPct(0)
    const started = Date.now()
    const DURATION = 5500
    const tick = setInterval(() => {
      setWaitPct(Math.min(95, ((Date.now() - started) / DURATION) * 100))
    }, 120)
    try {
      const pending = await api.createDonation({
        amount,
        kind,
        name: donor.name.trim(),
        email: donor.email.trim(),
        phone: donor.phone.trim(),
        anonymous,
      })
      await api.stkPush({ type: 'donation', ref: pending.ref, phone: donor.phone.trim() })
      const status = await api.waitForPayment(pending.ref)
      clearInterval(tick)
      setWaitPct(100)
      if (status.status === 'paid') {
        setDonation({
          ...pending,
          status: 'paid',
          mpesaRef: status.mpesaRef,
          paidAt: status.paidAt,
        })
        setPhase('done')
      } else {
        setError('Payment was not completed. Please try again.')
        setPhase('form')
      }
    } catch (e) {
      clearInterval(tick)
      setError(e.message || 'Could not process your gift. Please try again.')
      setPhase('form')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 pb-24 pt-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <Link to="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300 hover:text-gold-300">
            ← Back to event
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Partner with the vision
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-brand-200">
            Your gift sows into moulded leaders, empowered communities and transformed lives —
            from Makadara Grounds to the nations.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white p-6 shadow-2xl sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {phase === 'done' && donation ? (
            <div className="py-6 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <Icon name="check" className="h-8 w-8" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-brand-950">
                Asante sana — thank you!
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                Your {kind.toLowerCase()} gift of{' '}
                <strong className="text-brand-800">{fmtKsh(donation.amount)}</strong> has been
                received. A confirmation has been sent to{' '}
                <strong className="text-brand-800">{donation.email}</strong>.
              </p>
              <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-brand-50 px-5 py-2.5 font-mono text-sm font-bold tracking-widest text-brand-800">
                {donation.ref}
              </div>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/25 hover:bg-gold-400"
                >
                  Book your tickets <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-600 hover:border-brand-400"
                >
                  Back to home
                </Link>
              </div>
            </div>
          ) : phase === 'waiting' ? (
            <div className="py-6 text-center">
              <span className="mx-auto grid h-20 w-20 animate-pulse-ring place-items-center rounded-full bg-emerald-600 text-white">
                <Icon name="phone" className="h-9 w-9" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-brand-950">
                Check your phone
              </h3>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
                An M-Pesa prompt has been sent to{' '}
                <strong className="text-brand-800">{donor.phone}</strong>. Enter your PIN to give{' '}
                {fmtKsh(amount)}.
              </p>
              <div className="mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                  style={{ width: `${waitPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">Waiting for confirmation…</p>
              <button
                onClick={() => setPhase('form')}
                className="mt-6 text-xs font-medium text-slate-400 hover:text-red-500"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div>
              {/* Purpose */}
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                I would like to
              </p>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {KINDS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`rounded-2xl border-2 px-3 py-3 text-sm font-semibold transition-all ${
                      kind === k
                        ? 'border-gold-500 bg-gold-100/40 text-brand-950 ring-2 ring-gold-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {kind === 'Donate' && 'A one-time gift toward the work of Moledecc.'}
                {kind === 'Partner' && 'Walk with us — the team will contact you about partnership.'}
                {kind === 'Sponsor' && 'Sponsor the inauguration — the team will contact you about sponsorship packages.'}
              </p>

              {/* Amount */}
              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Amount (KSh)
              </p>
              <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => { setPreset(p); setCustom('') }}
                    className={`rounded-2xl border-2 px-3 py-3 text-sm font-bold transition-all ${
                      custom === '' && preset === p
                        ? 'border-gold-500 bg-gold-100/40 text-brand-950 ring-2 ring-gold-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'
                    }`}
                  >
                    {p.toLocaleString('en-KE')}
                  </button>
                ))}
              </div>
              <input
                className={`${inputCls} mt-3`}
                inputMode="numeric"
                placeholder="Or enter a custom amount (KSh)"
                value={custom}
                onChange={(e) => setCustom(e.target.value.replace(/\D/g, ''))}
              />
              {touched && amount < 10 && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  Enter an amount of at least KSh 10.
                </p>
              )}

              {/* Donor details */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full name"
                  error={touched && !anonymous && donor.name.trim().length < 2 ? 'Enter your full name' : ''}
                >
                  <input
                    className={inputCls}
                    value={anonymous ? 'Anonymous' : donor.name}
                    disabled={anonymous}
                    onChange={(e) => setDonor({ ...donor, name: e.target.value })}
                  />
                </Field>
                <Field
                  label="Phone (M-Pesa)"
                  error={touched && !validatePhone(donor.phone) ? 'Enter a valid Kenyan number (e.g. 0712 345 678)' : ''}
                >
                  <input
                    className={inputCls}
                    inputMode="tel"
                    placeholder="0712 345 678"
                    value={donor.phone}
                    onChange={(e) => setDonor({ ...donor, phone: e.target.value })}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label="Email address"
                    error={touched && !validateEmail(donor.email) ? 'Enter a valid email address' : ''}
                  >
                    <input
                      className={inputCls}
                      inputMode="email"
                      value={donor.email}
                      onChange={(e) => setDonor({ ...donor, email: e.target.value })}
                    />
                  </Field>
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="h-4 w-4 accent-brand-700"
                />
                Make my gift anonymous — my name will not appear on the donors list.
              </label>

              <button
                onClick={give}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition-all hover:bg-emerald-500"
              >
                <Icon name="heart" className="h-5 w-5" />
                Give {fmtKsh(amount)} via M-Pesa
              </button>
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
                <Icon name="shield" className="h-4 w-4" />
                Demo build — the M-Pesa push is simulated. Prefer another method? Call {EVENT.contact.phone}.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
