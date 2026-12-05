import { Link } from 'react-router-dom'
import Icon from '../components/Icons'
import Reveal from '../components/Reveal'
import { BOARD, EVENT } from '../data/content'

export default function Board() {
  return (
    <main>
      {/* ============ HEADER ============ */}
      <section className="relative overflow-hidden bg-brand-950 pb-16 pt-28 text-white sm:pt-32">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-brand-600/30 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-[320px] w-[320px] rounded-full bg-gold-500/15 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <Link
            to="/"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300 hover:text-gold-300"
          >
            ← Back to event
          </Link>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-gold-300">
            Leadership
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl lg:text-5xl">
            Board of Directors
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-brand-200 sm:text-base">
            Providing governance and oversight for {EVENT.company} — the Board will be
            officially unveiled at the inauguration ceremony.
          </p>
        </div>
        <svg
          viewBox="0 0 1440 80"
          className="absolute bottom-0 left-0 w-full text-cream"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 80h1440V40c-240 40-720 40-960 10C300 22 120 30 0 55v25z" fill="currentColor" />
        </svg>
      </section>

      {/* ============ MEMBERS ============ */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BOARD.map((m, i) => (
              <Reveal key={m.photo} delay={i * 50}>
                <div className="group h-full overflow-hidden rounded-3xl border border-cream-dark bg-white shadow-sm transition-all hover:border-gold-300 hover:shadow-xl">
                  <div className="aspect-[4/5] overflow-hidden bg-brand-100">
                    <img
                      src={m.photo}
                      alt={m.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 text-center">
                    <h2 className="font-display text-lg font-bold text-brand-950">{m.name}</h2>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                      {m.role}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <div className="mt-14 overflow-hidden rounded-3xl border border-gold-300/60 bg-gradient-to-br from-gold-100 to-cream px-8 py-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold-500 text-brand-950 shadow-md">
                <Icon name="heart" className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold text-brand-950 sm:text-3xl">
                Partner with this vision
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                This work was born on the streets of Makadara and has been carried this far by the
                generosity of friends like you. Every gift — however small — sows into moulded
                leaders, empowered communities and transformed lives. We humbly appeal to you to
                stand with us through a donation, a partnership, or sponsorship of this
                inauguration.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/donate"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-8 py-4 font-bold text-white shadow-lg transition-all hover:bg-brand-700"
                >
                  <Icon name="heart" className="h-5 w-5" />
                  Give / Partner with us
                </Link>
                <Link
                  to="/apply"
                  className="inline-flex items-center gap-2 rounded-full border border-brand-300 px-7 py-3.5 text-sm font-semibold text-brand-800 transition-colors hover:border-brand-500 hover:bg-white"
                >
                  <Icon name="users" className="h-4 w-4" />
                  Application form
                </Link>
              </div>
              <p className="mt-5 text-xs text-slate-500">
                Prefer to attend instead?{' '}
                <Link to="/book" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-gold-700">
                  Book your inauguration tickets
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
