import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons'
import TicketCard from '../components/TicketCard'
import { api, fmtKsh } from '../lib/api'

export default function FindTicket() {
  const [mode, setMode] = useState('ref') // ref | contact
  const [ref, setRef] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [results, setResults] = useState(null)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  const inputCls =
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200'

  async function search(e) {
    e.preventDefault()
    setError('')
    setSearched(true)
    try {
      if (mode === 'ref') {
        try {
          const b = await api.getBooking(ref)
          setResults(b ? [b] : [])
        } catch {
          setResults([])
        }
      } else {
        setResults(await api.findBookingsByContact(email, phone))
      }
    } catch (err) {
      setResults([])
      setError(err.message || 'Lookup failed')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 px-6 pb-24 pt-28">
      <div className="mx-auto max-w-xl">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">Find my order</h1>
          <p className="mt-2 text-sm text-brand-200">
            Enter your order reference, or both the email and phone used when ordering.
          </p>
        </div>

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {[
              ['ref', 'By reference'],
              ['contact', 'By email + phone'],
            ].map(([m, label]) => (
              <button
                key={m}
                onClick={() => { setMode(m); setResults(null); setSearched(false) }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  mode === m ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500 hover:text-brand-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={search} className="mt-6 space-y-4">
            {mode === 'ref' ? (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Booking reference
                </span>
                <input
                  className={`${inputCls} font-mono uppercase`}
                  placeholder="MTV-XXXXXX"
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                  required
                />
              </label>
            ) : (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email used for the order
                  </span>
                  <input className={inputCls} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Phone number used for the order
                  </span>
                  <input className={inputCls} placeholder="0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </label>
              </>
            )}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-800 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
            >
              <Icon name="search" className="h-4 w-4" /> Find my order
            </button>
          </form>

          {searched && results && results.length === 0 && (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-700">
              No paid orders matched. Double-check your details or contact the events team.
            </p>
          )}
        </div>

        {results && results.length > 0 && (
          <div className="mt-8 space-y-8">
            {results.map((b) => (
              <div key={b.ref} className="flex flex-col items-center gap-4">
                {b.categoryId === 'book' ? (
                  <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                      <Icon name="check" className="h-6 w-6" />
                    </span>
                    <p className="mt-3 font-display text-lg font-bold text-brand-950">
                      Order confirmed
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {b.qty} × {b.categoryName} · {fmtKsh(b.total)}
                    </p>
                    <p className="mt-3 font-mono text-sm font-bold tracking-widest text-brand-800">
                      {b.ref}
                    </p>
                  </div>
                ) : (
                  <TicketCard booking={b} seatIndex={0} printable />
                )}
                <Link
                  to={`/ticket/${b.ref}`}
                  className="text-sm font-semibold text-gold-300 hover:text-gold-200"
                >
                  Open full order page →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
