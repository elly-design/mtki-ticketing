import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons'
import { EVENT } from '../data/content'
import { api } from '../lib/api'

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

function Field({ label, optional = false, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
        {optional && <span className="ml-1.5 font-normal normal-case tracking-normal text-slate-400">(optional)</span>}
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

const BENEFITS = [
  { icon: 'users', title: 'A community of leaders', text: 'Join Associate Members across the globe — pastors, professionals, mentors and change-makers united by one mission.' },
  { icon: 'layers', title: 'Capacity building', text: 'Access leadership training, mentorship programmes and capacity-building sessions that sharpen your calling.' },
  { icon: 'mic', title: 'Serve & speak', text: 'Lend your expertise at forums, school programmes, conferences and community outreaches under the Moledecc banner.' },
  { icon: 'globe', title: 'Global reach', text: 'Be part of a transformation vision born in Makadara and now reaching communities and nations.' },
  { icon: 'sparkles', title: 'Priority access', text: 'Receive early invitations to ceremonies, launches and member gatherings — plus the members’ programme.' },
  { icon: 'heart', title: 'Kingdom impact', text: 'Every skill you bring multiplies into moulded leaders, empowered communities and transformed lives.' },
]

const EXPERTISE = [
  'Ministry & Theology',
  'Leadership & Governance',
  'Business & Entrepreneurship',
  'Education & Mentorship',
  'Finance & Administration',
  'Media & Communications',
  'Health & Community Care',
  'Legal & Compliance',
  'Technology & Innovation',
  'Other',
]

const CONTRIBUTIONS = [
  'Mentorship & discipleship',
  'Speaking at forums & conferences',
  'Partnership & resource mobilisation',
  'Programme & event volunteering',
  'Media, design & communications',
  'Prayer & pastoral support',
]

export default function Apply() {
  const [form, setForm] = useState({
    title: '',
    name: '',
    designation: '',
    organization: '',
    gender: '',
    county: '',
    email: '',
    phone: '',
    expertise: '',
    expertiseOther: '',
    bio: '',
    motivation: '',
    referral: '',
  })
  const [contributions, setContributions] = useState([])
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)

  const fieldErrors = useMemo(
    () => ({
      title: form.title === '' ? 'Select a title' : '',
      name: form.name.trim().length < 2 ? 'Enter your full name' : '',
      designation: form.designation.trim().length < 2 ? 'Enter your designation or role' : '',
      gender: form.gender === '' ? 'Select your gender' : '',
      county: form.county.trim().length < 2 ? 'Enter your county or country of residence' : '',
      email: !validateEmail(form.email) ? 'Enter a valid email address' : '',
      phone: !validatePhone(form.phone) ? 'Enter a valid Kenyan number (e.g. 0712 345 678)' : '',
      expertise:
        form.expertise === ''
          ? 'Select your area of expertise'
          : form.expertise === 'Other' && form.expertiseOther.trim().length < 2
            ? 'Tell us your area of expertise'
            : '',
      bio: form.bio.trim().length < 30 ? 'Tell us a little more — at least 30 characters' : '',
    }),
    [form],
  )
  const valid = Object.values(fieldErrors).every((e) => e === '')

  function toggle(c) {
    setContributions((xs) => (xs.includes(c) ? xs.filter((x) => x !== c) : [...xs, c]))
  }

  async function submit() {
    setTouched(true)
    if (!valid) {
      setError('Please complete all required fields before submitting.')
      return
    }
    setError('')
    try {
      const record = await api.createApplication({
        title: form.title,
        name: form.name.trim(),
        designation: form.designation.trim(),
        organization: form.organization.trim(),
        gender: form.gender,
        county: form.county.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        expertise: form.expertise === 'Other' ? form.expertiseOther.trim() : form.expertise,
        bio: form.bio.trim(),
        motivation: form.motivation.trim(),
        contributions,
        referral: form.referral,
      })
      setDone(record)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setError(e.message || 'Could not submit your application. Please try again.')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 pb-24 pt-28">
      <div className="mx-auto max-w-4xl px-6">
        <div className="text-center">
          <Link to="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300 hover:text-gold-300">
            ← Back to event
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Become an Associate Member
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-brand-200">
            Do you wish to be part of the Moledecc team? Associate Members carry this vision into their
            churches, workplaces and communities — tell us about yourself and how you would serve.
          </p>
        </div>

        {/* Benefits */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-500/15 text-gold-400">
                <Icon name={b.icon} className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-white">{b.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-200">{b.text}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="mt-10 rounded-3xl border border-white/10 bg-white p-6 shadow-2xl sm:p-8">
          {done ? (
            <div className="py-6 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <Icon name="check" className="h-8 w-8" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-brand-950">
                Application received!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Thank you, <strong className="text-brand-800">{done.name}</strong>. The membership
                team will review your application and reach out on{' '}
                <strong className="text-brand-800">{done.email}</strong> or{' '}
                <strong className="text-brand-800">{done.phone}</strong>.
              </p>
              <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-brand-50 px-5 py-2.5 font-mono text-sm font-bold tracking-widest text-brand-800">
                {done.ref}
              </div>
              <p className="mt-3 text-xs text-slate-400">Keep this reference for your records.</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/25 hover:bg-gold-400"
                >
                  Book your inauguration tickets <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-600 hover:border-brand-400"
                >
                  Back to home
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-display text-xl font-bold text-brand-950">Application form</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fields are required unless marked optional. Your details go to the membership team —
                nothing is shared publicly.
              </p>

              {error && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Title" error={touched && fieldErrors.title}>
                  <select
                    className={inputCls}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  >
                    <option value="" disabled>Select…</option>
                    {['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'Rev.', 'Canon', 'Pastor', 'Hon.'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Full name" error={touched && fieldErrors.name}>
                  <input
                    className={inputCls}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </Field>
                <Field label="Designation / role" error={touched && fieldErrors.designation}>
                  <input
                    className={inputCls}
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  />
                </Field>
                <Field label="Organisation / Church" optional>
                  <input
                    className={inputCls}
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  />
                </Field>
                <Field label="Gender" error={touched && fieldErrors.gender}>
                  <select
                    className={inputCls}
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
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
                    value={form.county}
                    onChange={(e) => setForm({ ...form, county: e.target.value })}
                  />
                </Field>
                <Field label="Email address" error={touched && fieldErrors.email}>
                  <input
                    className={inputCls}
                    inputMode="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </Field>
                <Field label="Phone number" error={touched && fieldErrors.phone}>
                  <input
                    className={inputCls}
                    inputMode="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </Field>
              </div>

              <div className="mt-6 grid gap-4">
                <Field label="Area of expertise" error={touched && fieldErrors.expertise}>
                  <select
                    className={inputCls}
                    value={form.expertise}
                    onChange={(e) => setForm({ ...form, expertise: e.target.value })}
                  >
                    <option value="" disabled>Select…</option>
                    {EXPERTISE.map((x) => (
                      <option key={x} value={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                {form.expertise === 'Other' && (
                  <Field label="Tell us your area of expertise" error={touched && fieldErrors.expertise}>
                    <input
                      className={inputCls}
                      value={form.expertiseOther}
                      onChange={(e) => setForm({ ...form, expertiseOther: e.target.value })}
                    />
                  </Field>
                )}
                <Field label="A brief bio about yourself" error={touched && fieldErrors.bio}>
                  <textarea
                    className={`${inputCls} min-h-28 resize-y`}
                    placeholder="Who you are, what you do, and what drives you…"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                </Field>
                <Field label="Why do you wish to become an Associate Member?" optional>
                  <textarea
                    className={`${inputCls} min-h-24 resize-y`}
                    value={form.motivation}
                    onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                  />
                </Field>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  How would you like to contribute? <span className="font-normal normal-case tracking-normal text-slate-400">(optional — select any)</span>
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {CONTRIBUTIONS.map((c) => {
                    const on = contributions.includes(c)
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggle(c)}
                        className={`flex items-center gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-all ${
                          on
                            ? 'border-gold-500 bg-gold-100/40 text-brand-950'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'
                        }`}
                      >
                        <span
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${
                            on ? 'border-gold-600 bg-gold-500' : 'border-slate-300'
                          }`}
                        >
                          {on && <Icon name="check" className="h-3 w-3 text-brand-950" />}
                        </span>
                        {c}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-6">
                <Field label="How did you hear about us?" optional>
                  <select
                    className={inputCls}
                    value={form.referral}
                    onChange={(e) => setForm({ ...form, referral: e.target.value })}
                  >
                    <option value="">Select…</option>
                    {['Church', 'Friend or family', 'Colleague / workplace', 'Social media', 'Associate Member', 'Other'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <button
                onClick={submit}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-brand-800 py-4 text-sm font-bold text-white shadow-lg shadow-brand-800/25 transition-all hover:bg-brand-700"
              >
                <Icon name="users" className="h-5 w-5" />
                Submit application
              </button>
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
                <Icon name="shield" className="h-4 w-4" />
                The membership team reviews every application personally. Questions? Call {EVENT.contact.phone}.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
