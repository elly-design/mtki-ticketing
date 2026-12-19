import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BookStock from '../components/BookStock'
import Countdown from '../components/Countdown'
import Icon from '../components/Icons'
import Reveal from '../components/Reveal'
import { useBookStock } from '../lib/api'
import { EVENT, FAQS, GUESTS, HERO_SLIDES, JOURNEY, PROGRAM, SERVICES } from '../data/content'

function SectionHeading({ kicker, title, center = false, dark = false }) {
  return (
    <div className={center ? 'text-center' : ''}>
      <p className={`text-xs font-bold uppercase tracking-[0.25em] ${dark ? 'text-gold-300' : 'text-gold-600'}`}>
        {kicker}
      </p>
      <h2 className={`mt-2 font-display text-3xl font-bold sm:text-4xl ${dark ? 'text-white' : 'text-brand-950'}`}>
        {title}
      </h2>
    </div>
  )
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0)
  const [slide, setSlide] = useState(0)
  const bookStock = useBookStock()
  const bookSoldOut = bookStock?.total != null && bookStock.available === 0

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 6000)
    return () => clearInterval(t)
  }, [])

  return (
    <main>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden pb-20 pt-32 text-white sm:pt-36">
        {/* Decorative backdrop */}
        <div className="pointer-events-none absolute inset-0">
          {HERO_SLIDES.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[2000ms] ${
                i === slide ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/55" />
          <div className="absolute -bottom-32 -right-32 h-[420px] w-[420px] rounded-full bg-gold-500/20 blur-3xl" />
          <svg className="absolute inset-0 h-full w-full opacity-[0.05]" aria-hidden="true">
            <defs>
              <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M48 0H0v48" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <div className="animate-fade-up">
            <h1 className="font-display text-4xl font-bold leading-[1.1] [text-shadow:0_2px_16px_rgb(0_0_0/60%)] sm:text-5xl lg:text-6xl">
              From <span className="italic text-gold-400">Makadara Grounds</span> to a Global
              Transformation Vision
            </h1>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/book"
                className="group inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 font-bold text-brand-950 shadow-lg shadow-gold-500/25 transition-all hover:bg-gold-400"
              >
                Register
                <Icon name="arrowRight" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/board"
                className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 px-7 py-3.5 font-semibold text-gold-300 transition-colors hover:border-gold-400 hover:bg-gold-500/10"
              >
                <Icon name="users" className="h-5 w-5" />
                Meet our board
              </Link>
              <a
                href="#story"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-semibold text-white transition-colors hover:border-gold-400 hover:text-gold-300"
              >
                Our story
              </a>
            </div>

            <div className="mt-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-white [text-shadow:0_1px_8px_rgb(0_0_0/70%)]">
                Countdown to the big day
              </p>
              <div className="flex justify-center">
                <Countdown />
              </div>
            </div>
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-16 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {HERO_SLIDES.map((src, i) => (
            <button
              key={src}
              onClick={() => setSlide(i)}
              aria-label={`Show slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === slide ? 'w-7 bg-gold-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        {/* Bottom wave */}
        <svg viewBox="0 0 1440 80" className="absolute bottom-0 left-0 w-full text-cream" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 80h1440V40c-240 40-720 40-960 10C300 22 120 30 0 55v25z" fill="currentColor" />
        </svg>
      </section>

      {/* ============ TAGLINE STRIP ============ */}
      <section className="border-b border-cream-dark bg-cream py-8">
        <p className="mx-auto max-w-4xl px-6 text-center font-display text-xl italic leading-relaxed text-brand-800 sm:text-2xl">
          “{EVENT.tagline}.”
        </p>
      </section>

      {/* ============ STORY / JOURNEY ============ */}
      <section id="story" className="bg-cream py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHeading
              kicker="Our Journey"
              title="From Makadara Grounds to a global transformation vision"
            />
          </Reveal>
          <Reveal delay={80}>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
              In 2007, it was just a simple habit — a car taken to be cleaned by the car wash boys at
              Makadara Grounds. Then came a word that changed everything:{' '}
              <em>“Why not start a ministry to these boys?”</em> What followed is a story of doors
              opening, one faithful step at a time.
            </p>
          </Reveal>

          <div className="relative mt-14">
            {/* vertical line */}
            <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-gold-400 via-brand-300 to-transparent sm:left-1/2" />
            <div className="space-y-10">
              {JOURNEY.map((step, i) => (
                <Reveal key={step.year} delay={i * 40}>
                  <div
                    className={`relative flex gap-6 pl-12 sm:w-1/2 sm:pl-0 ${
                      i % 2 === 0
                        ? 'sm:pr-14 sm:text-right'
                        : 'sm:ml-auto sm:pl-14'
                    }`}
                  >
                    {/* node */}
                    <span
                      className={`absolute top-1 grid h-8 w-8 place-items-center rounded-full border-2 border-gold-500 bg-cream text-gold-600 ${
                        i % 2 === 0
                          ? 'left-0 sm:-right-4 sm:left-auto'
                          : 'left-0 sm:-left-4'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">{step.year}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-brand-950">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ WHAT WE DO ============ */}
      <section className="bg-brand-950 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHeading kicker="What we do" title="Six pillars of transformation" center dark />
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title} delay={i * 60}>
                <div className="group h-full rounded-2xl border border-white/10 bg-white/[0.05] p-6 transition-all hover:border-gold-400/50 hover:bg-white/[0.08]">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-500/15 text-gold-400 transition-colors group-hover:bg-gold-500 group-hover:text-brand-950">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-brand-200">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PROGRAMME ============ */}
      <section id="programme" className="bg-cream py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Reveal>
              <SectionHeading kicker="The Day" title="Inauguration programme" />
              <p className="mt-4 leading-relaxed text-slate-600">
                Doors open at 9:00 a.m. for QR check-in. The ceremony includes the unveiling of the Board
                of Directors and the launch of the CEO's book —{' '}
                <em className="font-medium text-brand-800">“{EVENT.book.title}”</em>, the story of a man
                who endured years of hardship as preparation for ministry.
              </p>
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-8 rounded-2xl border border-gold-300/60 bg-gradient-to-br from-gold-100 to-cream p-6">
                <div className="flex items-start gap-5">
                  <img
                    src={EVENT.book.cover}
                    alt={`“${EVENT.book.title}” book cover`}
                    className="w-20 shrink-0 rounded-lg shadow-md ring-1 ring-black/10 sm:w-24"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-700">
                      Book launch
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-brand-950">
                      “{EVENT.book.title}”
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{EVENT.book.blurb}</p>
                    <p className="mt-2 text-xs font-semibold text-brand-700">— {EVENT.ceo}, CEO</p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-brand-200 bg-white p-5 text-sm">
                <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div>
                  <p className="font-semibold text-brand-950">{EVENT.venue}</p>
                  <p className="text-slate-500">{EVENT.city} — arrive early; check-in closes at 9:50 a.m.</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={100}>
            <ol className="relative space-y-0 rounded-3xl border border-cream-dark bg-white p-2 shadow-sm">
              {PROGRAM.map((p, i) => (
                <li
                  key={p.time}
                  className={`flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors hover:bg-brand-50 ${
                    i !== PROGRAM.length - 1 ? 'border-b border-dashed border-slate-200' : ''
                  }`}
                >
                  <span className="w-24 shrink-0 rounded-lg bg-brand-950 py-1.5 text-center font-mono text-[11px] font-bold text-gold-300">
                    {p.time}
                  </span>
                  <p className="text-sm font-medium text-slate-700">{p.item}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ============ SPECIAL GUESTS ============ */}
      <section id="guests" className="bg-cream py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHeading kicker="Special guests" title="Honouring the day" center />
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-500">
              Joining us to grace the inauguration and the launch of “{EVENT.book.title}.”
            </p>
          </Reveal>
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GUESTS.map((g, i) => (
              <Reveal key={g.photo} delay={i * 80}>
                <div
                  className={`group h-full overflow-hidden rounded-3xl border bg-white shadow-sm transition-all hover:shadow-xl ${
                    i === 0
                      ? 'border-gold-400 ring-1 ring-gold-300'
                      : 'border-cream-dark hover:border-gold-300'
                  }`}
                >
                  <div className="aspect-[4/5] overflow-hidden bg-brand-100">
                    <img
                      src={g.photo}
                      alt={g.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 text-center">
                    <h3 className="font-display text-lg font-bold text-brand-950">{g.name}</h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                      {g.role}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ BOOK PURCHASE ============ */}
      <section id="tickets" className="bg-gradient-to-b from-cream to-brand-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHeading kicker="Book launch" title="Own a copy" center />
            <p className="mx-auto mt-3 max-w-xl text-center text-sm text-slate-500">
              Signed copies will be available at the launch and book signing — or order yours online
              and collect on the day.
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="mx-auto mt-12 grid max-w-4xl gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 lg:grid-cols-[220px_1fr] lg:items-center">
              <div className="mx-auto w-fit">
                <img
                  src={EVENT.book.cover}
                  alt={`${EVENT.book.title} book cover`}
                  className="h-56 w-auto rounded-xl shadow-xl ring-1 ring-slate-200 sm:h-64"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600">
                  {EVENT.book.tagline || 'Book launch special'}
                </p>
                <h3 className="mt-2 font-display text-3xl font-bold text-brand-950">
                  “{EVENT.book.title}”
                </h3>
                <p className="mt-1 text-sm text-slate-500">by {EVENT.ceo}</p>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">{EVENT.book.blurb}</p>

                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  {[
                    'Signed copies at the launch and book signing',
                    'Order online — collect at the ceremony, no need to carry it',
                    'Every copy supports the Moledecc transformation mission',
                  ].map((b) => (
                    <li key={b} className="flex gap-2.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                      {b}
                    </li>
                  ))}
                </ul>

                <BookStock stock={bookStock} className="mt-6 max-w-sm" />

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <p>
                    <span className="font-display text-4xl font-bold text-brand-950">KSh 1,000</span>
                    <span className="text-sm text-slate-500"> / copy</span>
                  </p>
                  {bookSoldOut ? (
                    <span className="rounded-full bg-slate-200 px-8 py-3.5 text-sm font-bold text-slate-500">
                      Sold out
                    </span>
                  ) : (
                    <Link
                      to="/book"
                      className="rounded-full bg-gold-500 px-8 py-3.5 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/25 transition-colors hover:bg-gold-400"
                    >
                      Buy a copy
                    </Link>
                  )}
                  <a
                    href="/Moledecc_Inauguration_Programme_Executive.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-brand-600 underline-offset-2 hover:underline"
                  >
                    Attending the ceremony? See the programme →
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="bg-cream py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-6">
          <Reveal>
            <SectionHeading kicker="Good to know" title="Frequently asked questions" center />
          </Reveal>
          <div className="mt-10 space-y-3">
            {FAQS.map((f, i) => (
              <Reveal key={f.q} delay={i * 40}>
                <div className="overflow-hidden rounded-2xl border border-cream-dark bg-white">
                  <button
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  >
                    <span className="font-semibold text-brand-950">{f.q}</span>
                    <Icon
                      name="chevronDown"
                      className={`h-5 w-5 shrink-0 text-gold-600 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openFaq === i && (
                    <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {f.a}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gold-400 to-gold-600 py-20 text-center text-brand-950">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-72 w-[640px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-6">
          <Reveal>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              We joyfully invite you.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-brand-900">
              Partners, sponsors, friends and well-wishers — come witness the unveiling of the Board and
              the launch of “{EVENT.book.title}.”
            </p>
            <Link
              to="/donate"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-950 px-8 py-4 font-bold text-gold-300 shadow-lg shadow-brand-950/25 transition-all hover:bg-brand-900"
            >
              Donate / Partner with us
              <Icon name="heart" className="h-5 w-5" />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
