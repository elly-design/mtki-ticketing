import { useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import DemoBanner from './components/DemoBanner'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import Admin from './pages/Admin'
import Board from './pages/Board'
import Book from './pages/Book'
import Donate from './pages/Donate'
import Apply from './pages/Apply'
import Legal from './pages/Legal'
import FindTicket from './pages/FindTicket'
import Home from './pages/Home'
import TicketView from './pages/TicketView'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // Let the route render before scrolling to the anchor
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60)
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-950 px-6 text-center">
      <p className="font-display text-7xl font-bold text-gold-400">404</p>
      <p className="mt-3 text-brand-200">This page wandered off before the inauguration.</p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-gold-500 px-6 py-3 text-sm font-bold text-brand-950 hover:bg-gold-400"
      >
        Back to the event
      </Link>
    </main>
  )
}

function Shell() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/book" element={<Book />} />
        <Route path="/board" element={<Board />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/ticket/:ref" element={<TicketView />} />
        <Route path="/find-ticket" element={<FindTicket />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isAdmin && <Footer />}
      <DemoBanner />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
