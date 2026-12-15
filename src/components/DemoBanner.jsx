import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import Icon from './Icons'

/** Warns visitors whenever the API is running with simulated M-Pesa (MPESA_MOCK=true). */
export default function DemoBanner() {
  const [mock, setMock] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .getEvent()
      .then((d) => {
        if (!cancelled) setMock(!!d?.mockPayments)
      })
      .catch(() => {
        /* API unreachable — payments cannot be made either */
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!mock) return null

  return (
    <div
      role="alert"
      className="fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-2 bg-amber-400 px-4 py-3 text-center text-sm font-bold text-brand-950 shadow-2xl"
    >
      <Icon name="alert" className="h-5 w-5 shrink-0" />
      DEMO SITE — payments are simulated. No money is taken and orders are not real.
    </div>
  )
}
