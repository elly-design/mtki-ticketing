import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './Icons'

const links = [
  { to: '/#story', label: 'Our Story', hash: 'story', icon: 'compass' },
  { to: '/board', label: 'Board', icon: 'users' },
  { to: '/donate', label: 'Donate', icon: 'heart' },
]

const actions = [
  { to: '/book', label: 'Register', desc: '“From the Valley to the Pulpit” — KSh 1,000', icon: 'book' },
  { to: '/donate', label: 'Donate', desc: 'Partner with the vision — give', icon: 'heart' },
  { to: '/apply', label: 'Apply', desc: 'Become an Associate Member', icon: 'users' },
]

const desktopLink =
  'relative text-sm font-medium text-brand-100 transition-colors hover:text-gold-300 ' +
  'after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-0 after:rounded-full ' +
  'after:bg-gold-400 after:transition-all after:duration-300 hover:after:w-full'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [ddOpen, setDdOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => setDdOpen(false), [pathname])

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const goTo = (hash) => (e) => {
    if (pathname === '/') {
      e.preventDefault()
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
      setOpen(false)
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? 'bg-brand-950/90 shadow-lg shadow-black/20 backdrop-blur-md'
          : 'bg-transparent'
      } ${scrolled ? 'py-2' : 'py-4'}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3" aria-label="Moledecc Transformation Ventures Limited — home">
          <img
            src="/images/moledecc-emblem.png"
            alt=""
            className="h-10 sm:h-12 w-auto shrink-0"
          />
          <span className="leading-none">
            <span className="block font-display text-lg sm:text-xl font-bold tracking-wide text-white">MOLEDECC</span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300 sm:text-[11px]">
              Transformation Ventures Limited
            </span>
          </span>
        </Link>

        {/* ---- Desktop & large tablet nav (lg+) ---- */}
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.label}
              to={l.to}
              onClick={l.hash ? goTo(l.hash) : undefined}
              className={({ isActive }) =>
                `${desktopLink} ${!l.hash && isActive ? 'text-gold-300 after:w-full' : ''}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/find-ticket" className={desktopLink}>
            Find my order
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setDdOpen(true)}
            onMouseLeave={() => setDdOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDdOpen((o) => !o)}
              aria-expanded={ddOpen}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-bold text-brand-950 shadow-md transition-all hover:bg-gold-400 hover:shadow-lg"
            >
              Register
              <Icon
                name="chevronDown"
                className={`h-3.5 w-3.5 transition-transform duration-200 ${ddOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              className={`absolute right-0 top-full pt-2.5 transition-all duration-200 ${
                ddOpen ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
            >
              <div className="w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl">
                <p className="border-b border-slate-100 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Get involved
                </p>
                <div className="p-2">
                  {actions.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setDdOpen(false)}
                      className="group/item flex items-center gap-3.5 rounded-xl px-3 py-3 transition-colors hover:bg-brand-50"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-950 text-gold-400 transition-colors group-hover/item:bg-gold-500 group-hover/item:text-brand-950">
                        <Icon name={item.icon} className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-brand-950 transition-colors group-hover/item:text-brand-700">
                          {item.label}
                        </span>
                        <span className="block text-xs text-slate-400">{item.desc}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                <Link
                  to="/find-ticket"
                  onClick={() => setDdOpen(false)}
                  className="flex items-center justify-center gap-1.5 border-t border-slate-100 px-5 py-3 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  Already ordered? Find my order
                  <Icon name="arrowRight" className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* ---- Mobile & tablet toggle ---- */}
        <button
          className="grid h-10 w-10 place-items-center rounded-lg text-white transition-colors hover:bg-white/10 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <Icon name={open ? 'x' : 'menu'} className="h-6 w-6" />
        </button>
      </div>

      {/* ---- Mobile & tablet menu ---- */}
      <nav
        className={`overflow-hidden border-white/10 bg-brand-950/95 backdrop-blur-md transition-all duration-300 lg:hidden ${
          open ? 'max-h-[600px] border-t opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 py-4">
          {[...links, { to: '/find-ticket', label: 'Find my order', icon: 'search' }].map((l) => (
            <NavLink
              key={l.label}
              to={l.to}
              onClick={l.hash ? goTo(l.hash) : undefined}
              className="group flex items-center justify-between border-b border-white/5 py-3 text-sm font-medium text-brand-100 transition-colors last:border-0 hover:text-gold-300"
            >
              <span className="flex items-center gap-3">
                <Icon name={l.icon} className="h-4 w-4 text-gold-500" />
                {l.label}
              </span>
              <Icon
                name="arrowRight"
                className="h-3.5 w-3.5 -translate-x-1 text-brand-400 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
              />
            </NavLink>
          ))}

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 pb-2">
            <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-400">
              Get involved
            </p>
            <div className="space-y-1">
              {actions.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group/item flex items-center gap-3.5 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-white/10"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-500 text-brand-950">
                    <Icon name={item.icon} className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-bold text-white">{item.label}</span>
                    <span className="block text-xs text-brand-300">{item.desc}</span>
                  </span>
                  <Icon name="arrowRight" className="h-4 w-4 text-gold-400 transition-transform group-hover/item:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
