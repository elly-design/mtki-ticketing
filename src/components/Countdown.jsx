import { useEffect, useState } from 'react'
import { EVENT } from '../data/content'

function diff() {
  const ms = Math.max(0, new Date(EVENT.dateISO) - Date.now())
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    mins: Math.floor((ms / 60_000) % 60),
    secs: Math.floor((ms / 1_000) % 60),
  }
}

export default function Countdown({ dark = true }) {
  const [t, setT] = useState(diff)

  useEffect(() => {
    const id = setInterval(() => setT(diff()), 1000)
    return () => clearInterval(id)
  }, [])

  const cells = [
    ['Days', t.days],
    ['Hours', t.hours],
    ['Minutes', t.mins],
    ['Seconds', t.secs],
  ]

  return (
    <div className="flex gap-3 sm:gap-4">
      {cells.map(([label, val]) => (
        <div
          key={label}
          className={`min-w-[70px] rounded-2xl border px-3 py-3 text-center backdrop-blur-sm sm:min-w-[84px] ${
            dark
              ? 'border-white/15 bg-white/10 text-white'
              : 'border-brand-200 bg-white text-brand-900'
          }`}
        >
          <p className="font-display text-2xl font-bold tabular-nums sm:text-3xl">
            {String(val).padStart(2, '0')}
          </p>
          <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${dark ? 'text-gold-300' : 'text-brand-500'}`}>
            {label}
          </p>
        </div>
      ))}
    </div>
  )
}
