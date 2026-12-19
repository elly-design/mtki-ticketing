import Icon from './Icons'

/** "X of Y copies available · Z sold" — hides itself until stock has loaded. */
export default function BookStock({ stock, dark = false, className = '' }) {
  if (!stock) return null
  const { total, sold, available } = stock
  const soldOut = total != null && available === 0
  const pct = total ? Math.min(100, Math.round(((total - available) / total) * 100)) : 0
  const muted = dark ? 'text-brand-200' : 'text-slate-500'
  const strong = dark ? 'text-white' : 'text-brand-950'

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className={`inline-flex items-center gap-1.5 ${muted}`}>
          <Icon name="book" className="h-4 w-4 text-gold-500" />
          {total == null ? null : soldOut ? (
            <strong className="text-red-600">Sold out</strong>
          ) : (
            <>
              <strong className={strong}>{available.toLocaleString('en-KE')}</strong> of{' '}
              {total.toLocaleString('en-KE')} copies available
            </>
          )}
        </span>
        <span className={muted}>
          <strong className={strong}>{sold.toLocaleString('en-KE')}</strong> sold
        </span>
      </div>
      {total != null && (
        <div className={`mt-2 h-2 overflow-hidden rounded-full ${dark ? 'bg-white/15' : 'bg-slate-200'}`}>
          <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  )
}
