import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icons'
import { BOOK_PRODUCT, EVENT } from '../data/content'
import BookStock from '../components/BookStock'
import { api, fmtKsh, useBookStock } from '../lib/api'

const STEPS = ['Order', 'Registration', 'Review', 'Payment']

function Stepper({ step }) {
  return (
    <ol className="mx-auto flex max-w-xl items-center">
      {STEPS.map((label, i) => {
        const n = i + 1
        const done = step > n
        const active = step === n
        return (
          <li key={label} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
            <div className="flex flex-col items-center">
              <span
                className={`grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-bold transition-all ${
                  done
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : active
                      ? 'border-gold-500 bg-gold-500 text-brand-950'
                      : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                {done ? <Icon name="check" className="h-4 w-4" /> : n}
              </span>
              <span
                className={`mt-1.5 hidden text-[10px] font-semibold uppercase tracking-wider sm:block ${
                  active ? 'text-brand-900' : 'text-slate-400'
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`mx-2 mb-4 h-0.5 flex-1 rounded sm:mb-5 ${step > n ? 'bg-emerald-400' : 'bg-slate-200'}`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}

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

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
}
function validatePhone(v) {
  return /^(\+?254|0)(7|1)\d{8}$/.test(v.replace(/[\s-]/g, ''))
}

export default function Book() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')

  const [qty, setQty] = useState(1)
  const [buyer, setBuyer] = useState({
    title: '',
    name: '',
    designation: '',
    organization: '',
    gender: '',
    county: '',
    email: '',
    phone: '',
    dietary: '',
    referral: '',
    partnership: '',
  })
  const [agree, setAgree] = useState(false)
  const [touched, setTouched] = useState(false)

  // payment
  const [booking, setBooking] = useState(null)
  const [mpesaPhone, setMpesaPhone] = useState('')
  const [payPhase, setPayPhase] = useState('enter') // enter | waiting | done | failed
  const [waitPct, setWaitPct] = useState(0)
  const [failReason, setFailReason] = useState('')

  const cat = BOOK_PRODUCT
  const stock = useBookStock()
  const soldOut = stock?.total != null && stock.available === 0
  const maxQty =
    stock?.total != null ? Math.min(EVENT.maxPerBooking, stock.available) : EVENT.maxPerBooking
  const subtotal = cat.price * qty
  const total = subtotal

  useEffect(() => {
    if (qty > maxQty) setQty(Math.max(1, maxQty))
  }, [qty, maxQty])

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const detailsValid =
    buyer.title !== '' &&
    buyer.name.trim().length >= 2 &&
    buyer.designation.trim().length >= 2 &&
    buyer.organization.trim().length >= 2 &&
    buyer.gender !== '' &&
    buyer.county.trim().length >= 2 &&
    validateEmail(buyer.email) &&
    validatePhone(buyer.phone) &&
    buyer.partnership !== ''

  const fieldErrors = useMemo(
    () => ({
      title: buyer.title === '' ? 'Select a title' : '',
      name: buyer.name.trim().length < 2 ? 'Enter your full name' : '',
      designation: buyer.designation.trim().length < 2 ? 'Enter your designation' : '',
      organization: buyer.organization.trim().length < 2 ? 'Enter your organisation or church' : '',
      gender: buyer.gender === '' ? 'Select your gender' : '',
      county: buyer.county.trim().length < 2 ? 'Enter your county or country of residence' : '',
      email: !validateEmail(buyer.email) ? 'Enter a valid email address' : '',
      phone: !validatePhone(buyer.phone)
        ? 'Enter a valid Kenyan number (e.g. 0712 345 678)'
        : '',
      partnership: buyer.partnership === '' ? 'Select an option' : '',
    }),
    [buyer],
  )

  async function toPayment() {
    setError('')
    try {
      const b = await api.createBooking({
        categoryId: BOOK_PRODUCT.id,
        qty,
        buyer: {
          ...buyer,
          name: buyer.name.trim(),
          designation: buyer.designation.trim(),
          organization: buyer.organization.trim(),
          county: buyer.county.trim(),
          dietary: buyer.dietary.trim(),
        },
        attendees: [],
      })
      setBooking(b)
      setMpesaPhone(buyer.phone)
      setPayPhase('enter')
      setStep(4)
    } catch (e) {
      setError(e.message)
    }
  }

  async function startStkPush() {
    if (!validatePhone(mpesaPhone)) {
      setError('Enter a valid M-Pesa number (e.g. 0712 345 678)')
      return
    }
    setError('')
    setPayPhase('waiting')
    setWaitPct(0)
    const started = Date.now()
    const DURATION = 6500
    const tick = setInterval(() => {
      setWaitPct(Math.min(95, ((Date.now() - started) / DURATION) * 100))
    }, 120)
    try {
      await api.stkPush({ type: 'booking', ref: booking.ref, phone: mpesaPhone })
      const status = await api.waitForPayment(booking.ref)
      clearInterval(tick)
      setWaitPct(100)
      if (status.status === 'paid') {
        const paid = await api.getBooking(booking.ref)
        setBooking({ ...booking, ...paid })
        setPayPhase('done')
      } else {
        setPayPhase('failed')
        setFailReason('The M-Pesa prompt was declined or timed out. Your order was not placed.')
      }
    } catch (e) {
      clearInterval(tick)
      setPayPhase('failed')
      setFailReason(e.message || 'Could not verify the payment. Please try again.')
    }
  }

  async function cancelPayment() {
    if (booking?.status === 'pending') {
      try {
        await api.cancelBooking(booking.ref, 'Guest cancelled checkout')
      } catch {
        /* ignore */
      }
    }
    setBooking(null)
    setPayPhase('enter')
    setStep(3)
  }

  async function simulateDecline() {
    if (booking?.status === 'pending') {
      try {
        await api.cancelBooking(booking.ref, 'M-Pesa request declined by user')
      } catch {
        /* ignore */
      }
    }
    setPayPhase('failed')
    setFailReason('The M-Pesa prompt was declined or timed out. Your order was not placed.')
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 pb-24 pt-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <Link to="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300 hover:text-gold-300">
            ← Back to event
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Order your copy</h1>
          <p className="mt-2 text-sm text-brand-200">
            “{EVENT.book.title}” by {EVENT.ceo} · {EVENT.dateLabel} · {EVENT.venue}
          </p>
        </div>

        <div className="mt-8">
          <Stepper step={step} />
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white p-6 shadow-2xl sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* ============ STEP 1 — ORDER ============ */}
          {step === 1 && (
            <div>
              <h2 className="font-display text-xl font-bold text-brand-950">Your order</h2>
              <div className="mt-5 flex items-center gap-4 rounded-2xl border-2 border-gold-500 bg-gold-100/40 p-5 ring-2 ring-gold-200">
                <img
                  src={EVENT.book.cover}
                  alt={`${EVENT.book.title} cover`}
                  className="h-20 w-auto shrink-0 rounded-lg shadow"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-700">
                    Book launch special
                  </p>
                  <p className="font-display text-lg font-bold leading-snug text-brand-950">
                    “{EVENT.book.title}”
                  </p>
                  <p className="text-xs text-slate-500">
                    {fmtKsh(BOOK_PRODUCT.price)} per copy · collect at the book signing — 12:35–1:30 p.m.
                  </p>
                </div>
              </div>

              <BookStock stock={stock} className="mt-4" />

              <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-brand-950">Number of copies</p>
                  <p className="text-xs text-slate-500">
                    Up to {Math.max(1, maxQty)} per order · collect them all at the signing
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-600 transition-colors hover:border-brand-500 hover:text-brand-700 disabled:opacity-40"
                    disabled={qty <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Icon name="minus" className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-display text-xl font-bold text-brand-950">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(maxQty, qty + 1))}
                    className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-600 transition-colors hover:border-brand-500 hover:text-brand-700 disabled:opacity-40"
                    disabled={qty >= maxQty}
                    aria-label="Increase quantity"
                  >
                    <Icon name="plus" className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  Subtotal: <strong className="text-brand-950">{fmtKsh(subtotal)}</strong>
                </p>
                <button
                  onClick={() => setStep(2)}
                  disabled={soldOut}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {soldOut ? 'Sold out' : 'Continue'} <Icon name="arrowRight" className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
          {/* ============ STEP 2 — REGISTRATION ============ */}
          {step === 2 && (
            <div>
              <h2 className="font-display text-xl font-bold text-brand-950">Registration</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fill in your details for this order. Your order confirmation and receipt will be
                sent to the email and phone number provided.
              </p>

              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-gold-300 bg-gold-100/40 p-4">
                <img
                  src={EVENT.book.cover}
                  alt={`${EVENT.book.title} book cover`}
                  className="h-24 w-auto shrink-0 rounded-lg shadow-md"
                />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-700">
                    Book launch
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold leading-snug text-brand-950">
                    “{EVENT.book.title}”
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">by {EVENT.ceo}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Title" error={touched && fieldErrors.title}>
                  <select
                    className={inputCls}
                    value={buyer.title}
                    onChange={(e) => setBuyer({ ...buyer, title: e.target.value })}
                  >
                    <option value="" disabled>Select…</option>
                    {['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'Rev.', 'Canon', 'Pastor', 'Hon.'].map(
                      (t) => (
                        <option key={t} value={t}>{t}</option>
                      ),
                    )}
                  </select>
                </Field>
                <Field label="Full name" error={touched && fieldErrors.name}>
                  <input
                    className={inputCls}
                    value={buyer.name}
                    onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                  />
                </Field>
                <Field label="Designation" error={touched && fieldErrors.designation}>
                  <input
                    className={inputCls}
                    value={buyer.designation}
                    onChange={(e) => setBuyer({ ...buyer, designation: e.target.value })}
                  />
                </Field>
                <Field label="Organisation / Church" error={touched && fieldErrors.organization}>
                  <input
                    className={inputCls}
                    value={buyer.organization}
                    onChange={(e) => setBuyer({ ...buyer, organization: e.target.value })}
                  />
                </Field>
                <Field label="Gender" error={touched && fieldErrors.gender}>
                  <select
                    className={inputCls}
                    value={buyer.gender}
                    onChange={(e) => setBuyer({ ...buyer, gender: e.target.value })}
                  >
                    <option value="" disabled>Select…</option>
                    {['Male', 'Female', 'Prefer not to say'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </Field>
                <Field label="County / Country of residence" error={touched && fieldErrors.county}>
                  <input
                    className={inputCls}
                    value={buyer.county}
                    onChange={(e) => setBuyer({ ...buyer, county: e.target.value })}
                  />
                </Field>
                <Field label="Phone (M-Pesa)" error={touched && fieldErrors.phone}>
                  <input
                    className={inputCls}
                    placeholder="0712 345 678"
                    inputMode="tel"
                    value={buyer.phone}
                    onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                  />
                </Field>
                <Field label="Email address" error={touched && fieldErrors.email}>
                  <input
                    className={inputCls}
                    inputMode="email"
                    value={buyer.email}
                    onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                  />
                </Field>
                <Field label="Dietary / accessibility needs (optional)">
                  <input
                    className={inputCls}
                    value={buyer.dietary}
                    onChange={(e) => setBuyer({ ...buyer, dietary: e.target.value })}
                  />
                </Field>
                <Field label="How did you hear about us? (optional)">
                  <select
                    className={inputCls}
                    value={buyer.referral}
                    onChange={(e) => setBuyer({ ...buyer, referral: e.target.value })}
                  >
                    <option value="">Select…</option>
                    {['Church', 'Friend or family', 'Colleague / workplace', 'Social media', 'Associate Member', 'Other'].map(
                      (r) => (
                        <option key={r} value={r}>{r}</option>
                      ),
                    )}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label="Would you like to partner, donate or be a sponsor?"
                    error={touched ? fieldErrors.partnership : ''}
                  >
                    <select
                      className={inputCls}
                      value={buyer.partnership}
                      onChange={(e) => setBuyer({ ...buyer, partnership: e.target.value })}
                    >
                      <option value="">Select…</option>
                      {['Not at this time', 'Partner', 'Donate', 'Sponsor'].map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"
                >
                  <Icon name="arrowLeft" className="h-4 w-4" /> Back
                </button>
                <button
                  onClick={() => {
                    setTouched(true)
                    if (detailsValid) setStep(3)
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700"
                >
                  Review order <Icon name="arrowRight" className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ============ STEP 3 — REVIEW ============ */}
          {step === 3 && (
            <div>
              <h2 className="font-display text-xl font-bold text-brand-950">Review your order</h2>
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <span>Order summary</span>
                  <button onClick={() => setStep(1)} className="text-brand-600 hover:underline">Edit</button>
                </div>
                <div className="space-y-2.5 px-5 py-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      {qty} × {cat.name} — book cop{qty > 1 ? 'ies' : 'y'}
                    </span>
                    <span className="font-medium text-slate-800">{fmtKsh(subtotal)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-2.5">
                    <span className="font-bold text-brand-950">Total payable</span>
                    <span className="font-display text-lg font-bold text-brand-950">{fmtKsh(total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-slate-200 px-5 py-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Ordered by</span>
                  <button onClick={() => setStep(2)} className="text-xs text-brand-600 hover:underline">Edit</button>
                </div>
                <p className="mt-2 font-semibold text-brand-950">
                  {buyer.title} {buyer.name}
                  {buyer.designation && (
                    <span className="font-normal text-slate-500"> — {buyer.designation}</span>
                  )}
                </p>
                <p className="text-slate-500">
                  {buyer.organization} · {buyer.county}
                </p>
                <p className="text-slate-500">{buyer.email} · {buyer.phone}</p>
                {buyer.partnership && buyer.partnership !== 'Not at this time' && (
                  <p className="mt-1.5 text-xs font-semibold text-brand-700">
                    Interested in: {buyer.partnership}
                  </p>
                )}
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-brand-700"
                />
                <span>
                  I confirm my details are correct, and I accept the event terms and the approved refund
                  policy. I understand my order is confirmed only after payment is verified, and copies
                  are collected at the book signing.
                </span>
              </label>

              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"
                >
                  <Icon name="arrowLeft" className="h-4 w-4" /> Back
                </button>
                <button
                  onClick={toPayment}
                  disabled={!agree}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition-all hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Pay {fmtKsh(total)} <Icon name="arrowRight" className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ============ STEP 4 — PAYMENT ============ */}
          {step === 4 && booking && (
            <div>
              {payPhase === 'done' ? (
                <PaymentSuccess booking={booking} onView={() => navigate(`/ticket/${booking.ref}`)} />
              ) : payPhase === 'failed' ? (
                <div className="py-6 text-center">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-red-100 text-red-500">
                    <Icon name="x" className="h-8 w-8" />
                  </span>
                  <h2 className="mt-4 font-display text-xl font-bold text-brand-950">Payment not completed</h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">{failReason}</p>
                  <div className="mt-6 flex justify-center gap-3">
                    <button
                      onClick={toPayment}
                      className="rounded-full bg-brand-800 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
                    >
                      Try again
                    </button>
                    <button
                      onClick={() => { setBooking(null); setStep(3) }}
                      className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:border-brand-400"
                    >
                      Review order
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-600 text-white">
                      <Icon name="phone" className="h-6 w-6" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-brand-950">Pay with M-Pesa</h2>
                      <p className="text-xs text-slate-500">Order {booking.ref} · {fmtKsh(booking.total)}</p>
                    </div>
                  </div>

                  {payPhase === 'enter' && (
                    <div className="mt-6">
                      <Field label="M-Pesa phone number">
                        <input
                          className={inputCls}
                          inputMode="tel"
                          value={mpesaPhone}
                          onChange={(e) => setMpesaPhone(e.target.value)}
                          placeholder="0712 345 678"
                        />
                      </Field>
                      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-800">
                        <strong>How it works:</strong> tap “Send prompt” and an STK push will appear on
                        the phone above. Enter your M-Pesa PIN to pay {fmtKsh(booking.total)}.
                      </div>
                      <div className="mt-6 flex items-center justify-between">
                        <button onClick={cancelPayment} className="text-sm font-semibold text-slate-500 hover:text-red-500">
                          Cancel order
                        </button>
                        <button
                          onClick={startStkPush}
                          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-500"
                        >
                          Send prompt to phone <Icon name="arrowRight" className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {payPhase === 'waiting' && (
                    <div className="mt-8 text-center">
                      <span className="mx-auto grid h-20 w-20 animate-pulse-ring place-items-center rounded-full bg-emerald-600 text-white">
                        <Icon name="phone" className="h-9 w-9" />
                      </span>
                      <h3 className="mt-5 font-display text-lg font-bold text-brand-950">
                        Check your phone
                      </h3>
                      <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
                        An M-Pesa prompt has been sent to <strong className="text-brand-800">{mpesaPhone}</strong>.
                        Enter your PIN to complete the payment of {fmtKsh(booking.total)}.
                      </p>
                      <div className="mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                          style={{ width: `${waitPct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-slate-400">Waiting for confirmation…</p>
                      <div className="mt-6 flex justify-center gap-4 text-xs">
                        <button onClick={simulateDecline} className="font-medium text-slate-400 hover:text-red-500">
                          Decline / simulate failure
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-brand-300">
          <Icon name="shield" className="h-4 w-4" />
          Your order is confirmed only after payment is verified.
        </p>
      </div>
    </main>
  )
}

function PaymentSuccess({ booking, onView }) {
  return (
    <div className="py-6 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
        <Icon name="check" className="h-8 w-8" />
      </span>
      <h2 className="mt-4 font-display text-2xl font-bold text-brand-950">Payment confirmed</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
        M-Pesa receipt <strong className="font-mono text-brand-800">{booking.mpesaRef}</strong> verified.
        Your order has been confirmed and sent to <strong className="text-brand-800">{booking.buyer.email}</strong>.
      </p>
      <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-brand-50 px-5 py-2.5 font-mono text-sm font-bold tracking-widest text-brand-800">
        <Icon name="qr" className="h-4 w-4" />
        {booking.ref}
      </div>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          onClick={onView}
          className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/25 hover:bg-gold-400"
        >
          View my order <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
