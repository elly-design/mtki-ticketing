import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons'
import { EVENT } from '../data/content'
import {
  adminLogout,
  admittedCount,
  api,
  downloadBookingsCsv,
  fmtKsh,
  isAdmin,
} from '../lib/api'

/* ---------------- Login ---------------- */

function Login({ onSuccess }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await api.adminLogin(user, pass)
      onSuccess()
    } catch {
      setErr('Invalid credentials. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const inputCls =
    'w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-950 px-6">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold-500 text-brand-950">
            <Icon name="shield" className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">Staff Dashboard</h1>
          <p className="mt-1 text-sm text-brand-300">{EVENT.company}</p>
        </div>
        <form onSubmit={submit} className="mt-8 space-y-4 rounded-3xl bg-white p-7 shadow-2xl">
          {err && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{err}</p>}
          <input className={inputCls} placeholder="Username" value={user} onChange={(e) => setUser(e.target.value)} autoFocus />
          <input className={inputCls} type="password" placeholder="Password" value={pass} onChange={(e) => setPass(e.target.value)} />
          <button
            disabled={busy}
            className="w-full rounded-full bg-brand-800 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link to="/" className="mt-6 block text-center text-sm text-brand-300 hover:text-gold-300">
          ← Back to public site
        </Link>
      </div>
    </main>
  )
}

/* ---------------- Badges ---------------- */

function StatusBadge({ status }) {
  const styles = {
    paid: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    failed: 'bg-red-100 text-red-600',
    cancelled: 'bg-slate-100 text-slate-500',
  }
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${styles[status] || styles.pending}`}>
      {status}
    </span>
  )
}

/* ---------------- Tabs ---------------- */

function Overview({ s }) {
  const cards = [
    { label: 'Revenue collected', value: fmtKsh(s.revenue), icon: 'chart', tint: 'bg-emerald-100 text-emerald-600' },
    {
      label: s.bookStock?.total != null ? `Copies sold · ${s.bookStock.available} left` : 'Copies sold',
      value: s.bookStock?.total != null ? `${s.itemsSold} / ${s.bookStock.total}` : s.itemsSold,
      icon: 'book',
      tint: 'bg-brand-100 text-brand-600',
    },
    { label: 'Guests checked in', value: s.checkedIn, icon: 'scan', tint: 'bg-gold-100 text-gold-600' },
    { label: 'Paid bookings', value: s.paidCount, icon: 'inbox', tint: 'bg-violet-100 text-violet-600' },
  ]
  const maxSold = Math.max(1, ...(s.byCategory || []).map((c) => c.sold))

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${c.tint}`}>
              <Icon name={c.icon} className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-2xl font-bold text-brand-950">{c.value}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-bold text-brand-950">Sales by category</h3>
          <div className="mt-5 space-y-5">
            {(s.byCategory || []).map((c) => (
              <div key={c.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-700">{c.name}</span>
                  <span className="text-xs text-slate-500">
                    {c.capacity == null
                      ? `${c.sold} sold`
                      : `${c.sold}/${c.capacity} sold · ${c.remaining} left${c.reserved ? ` (${c.reserved} awaiting payment)` : ''}`}{' '}
                    · {fmtKsh(c.revenue)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${c.accent === 'gold' ? 'bg-gold-500' : 'bg-brand-600'}`}
                    style={{ width: `${(c.sold / (c.capacity || maxSold)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-bold text-brand-950">Recent activity</h3>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-2">
            {(s.audit || []).length === 0 && <li className="text-sm text-slate-400">No activity yet.</li>}
            {(s.audit || []).slice(0, 12).map((a, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold-500" />
                <div>
                  <p className="text-slate-700">{a.detail}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(a.ts).toLocaleString()} · {a.actor} · {a.action}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Bookings({ s }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (s.bookings || []).filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false
      if (!needle) return true
      return (
        b.ref.toLowerCase().includes(needle) ||
        b.buyer.name.toLowerCase().includes(needle) ||
        b.buyer.email.toLowerCase().includes(needle) ||
        b.buyer.phone.includes(needle)
      )
    })
  }, [s.bookings, q, filter])

  async function download() {
    try {
      await downloadBookingsCsv()
    } catch (e) {
      alert(e.message || 'Export failed')
    }
  }

  const inputCls =
    'rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
        <div className="relative flex-1 min-w-52">
          <Icon name="search" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className={`${inputCls} w-full pl-10`}
            placeholder="Search name, email, phone or reference…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select className={inputCls} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button
          onClick={download}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        >
          <Icon name="download" className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="px-5 py-3">Reference</th>
              <th className="px-5 py-3">Guest</th>
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Checked in</th>
              <th className="px-5 py-3">Ordered</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                  No bookings match your search.
                </td>
              </tr>
            )}
            {rows.map((b) => (
              <tr key={b.ref} className="border-b border-slate-50 transition-colors hover:bg-brand-50/50">
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-brand-800">{b.ref}</td>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-800">{b.buyer.name}</p>
                  <p className="text-xs text-slate-400">
                    {b.buyer.designation ? `${b.buyer.designation} · ` : ''}
                    {b.buyer.organization ? `${b.buyer.organization} · ` : ''}
                    {b.buyer.email}
                  </p>
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  {b.qty} × {b.categoryName}
                  {(b.seats ?? b.qty) > 1 && (
                    <span className="block text-xs text-slate-400">{b.seats ?? b.qty} seats</span>
                  )}
                </td>
                <td className="px-5 py-3.5 font-medium text-slate-800">{fmtKsh(b.total)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                <td className="px-5 py-3.5">
                  {admittedCount(b) > 0 ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <Icon name="check" className="h-3.5 w-3.5" />
                      {admittedCount(b)}/{b.seats ?? b.qty} in
                    </span>
                  ) : (
                    <span className="text-xs text-slate-300">—</span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500">
                  {new Date(b.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
        {rows.length} booking{rows.length === 1 ? '' : 's'} shown
      </p>
    </div>
  )
}

function CheckInDesk({ refresh }) {
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)

  async function submit(e) {
    e.preventDefault()
    if (!code.trim()) return
    const parts = code.trim().split('|')
    const isPayload = parts[0].toUpperCase() === 'MOLEDECC'
    const ref = isPayload ? parts[2] : code
    const seat = isPayload ? parseInt(parts[3], 10) : null
    const res = await api.adminCheckIn(ref, Number.isInteger(seat) ? seat : null)
    setResult(res)
    if (res.ok) {
      setCode('')
      refresh()
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-950 text-gold-400">
          <Icon name="scan" className="h-8 w-8" />
        </span>
        <h3 className="mt-4 font-display text-xl font-bold text-brand-950">Entrance check-in</h3>
        <p className="mt-1 text-sm text-slate-500">
          Scan a guest&apos;s QR code or type the booking reference (e.g. MTV-AB12CD).
        </p>
        <form onSubmit={submit} className="mt-6 flex gap-2">
          <input
            className="flex-1 rounded-xl border border-slate-300 px-4 py-3.5 font-mono text-sm uppercase outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            placeholder="Scan or type reference…"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
          />
          <button className="rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white transition-colors hover:bg-emerald-500">
            Admit
          </button>
        </form>
        <p className="mt-3 text-[11px] text-slate-400">
          Hardware scanners act as keyboards — point, scan, and the code is submitted automatically.
        </p>
      </div>

      {result && (
        <div
          className={`mt-5 rounded-2xl border p-5 ${
            result.ok
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-red-300 bg-red-50'
          }`}
        >
          {result.ok ? (
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                <Icon name="check" className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-emerald-800">Welcome in!</p>
                <p className="text-sm text-emerald-700">
                  <strong>
                    {result.seat ? result.booking.attendees[result.seat - 1] : result.booking.buyer.name}
                  </strong>
                  {result.seat
                    ? ` — seat ${result.seat} of ${result.booking.seats ?? result.booking.qty} admitted.`
                    : ` — ${result.admitted} guest(s) admitted.`}{' '}
                  Ref <span className="font-mono">{result.booking.ref}</span> ·{' '}
                  {admittedCount(result.booking)}/{result.booking.seats ?? result.booking.qty} in.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-red-500 text-white">
                <Icon name={result.code === 'used' ? 'alert' : 'x'} className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-red-800">
                  {result.code === 'used' ? 'Already used' : 'Entry denied'}
                </p>
                <p className="text-sm text-red-700">{result.message}</p>
                {result.booking && (
                  <p className="mt-1 text-xs text-red-500">
                    {result.booking.buyer.name} · {result.booking.ref}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------------- Shell ---------------- */

const emptyStats = {
  revenue: 0,
  itemsSold: 0,
  checkedIn: 0,
  paidCount: 0,
  bookings: [],
  byCategory: [],
  audit: [],
}

export default function Admin() {
  const [authed, setAuthed] = useState(isAdmin)
  const [tab, setTab] = useState('overview')
  const [s, setS] = useState(emptyStats)
  const [loadError, setLoadError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const stats = await api.adminStats()
      setS(stats)
      setLoadError('')
    } catch (e) {
      if (e.status === 401) {
        adminLogout()
        setAuthed(false)
      } else {
        setLoadError(e.message || 'Failed to load stats')
      }
    }
  }, [])

  useEffect(() => {
    if (!authed) return
    refresh()
    const id = setInterval(refresh, 8000)
    return () => clearInterval(id)
  }, [authed, refresh])

  if (!authed) return <Login onSuccess={() => setAuthed(true)} />

  const tabs = [
    ['overview', 'Overview', 'chart'],
    ['bookings', 'Bookings', 'inbox'],
    ['checkin', 'Check-in desk', 'scan'],
  ]

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-500 font-display font-bold text-brand-950">M</span>
            <div>
              <p className="font-display text-sm font-semibold text-white">MOLEDECC Admin</p>
              <p className="text-[10px] uppercase tracking-widest text-brand-300">Inauguration · 27 Feb 2027</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden rounded-full px-4 py-2 text-xs font-semibold text-brand-200 hover:text-white sm:block">
              View public site
            </Link>
            <button
              onClick={() => { adminLogout(); setAuthed(false) }}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <Icon name="logout" className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 px-6 pb-2">
          {tabs.map(([key, label, icon]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                tab === key ? 'bg-gold-500 text-brand-950' : 'text-brand-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon name={icon} className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {loadError && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </p>
        )}
        {tab === 'overview' && <Overview s={s} />}
        {tab === 'bookings' && <Bookings s={s} />}
        {tab === 'checkin' && <CheckInDesk refresh={refresh} />}
      </div>
    </main>
  )
}
