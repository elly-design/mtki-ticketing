import { useEffect, useState } from 'react'

const ADMIN_TOKEN_KEY = 'mtv_admin_token'

/**
 * API base URL.
 * - Local: leave unset → `/api` (Vite proxy to localhost:4000)
 * - Vercel: set VITE_API_URL to the Railway public URL, e.g. https://xxx.up.railway.app
 *   Requests go to `${VITE_API_URL}/api/...`
 */
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

function apiUrl(path) {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${API_ORIGIN}/api${p}`
}

export function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminToken(token) {
  if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
  else sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}

export function isAdmin() {
  return !!getAdminToken()
}

export function adminLogout() {
  setAdminToken(null)
}

async function request(path, { method = 'GET', body, auth = false, headers = {} } = {}) {
  const opts = {
    method,
    headers: {
      Accept: 'application/json',
      ...headers,
    },
  }
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  if (auth) {
    const token = getAdminToken()
    if (token) opts.headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(apiUrl(path), opts)
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { error: text || res.statusText }
  }

  if (!res.ok) {
    const err = new Error(data?.error || res.statusText || 'Request failed')
    err.status = res.status
    err.code = data?.code
    err.data = data
    throw err
  }
  return data
}

/** Live book stock ({ total, sold, reserved, available }); null until loaded or on error. */
export function useBookStock() {
  const [stock, setStock] = useState(null)
  useEffect(() => {
    let cancelled = false
    request('/event')
      .then((d) => {
        if (!cancelled) setStock(d?.bookStock ?? null)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])
  return stock
}

export const api = {
  getEvent: () => request('/event'),

  createBooking: (payload) => request('/bookings', { method: 'POST', body: payload }),
  getBooking: (ref) => request(`/bookings/${encodeURIComponent(ref)}`),
  findBookingsByContact: (email, phone) => {
    const q = new URLSearchParams()
    if (email) q.set('email', email)
    if (phone) q.set('phone', phone)
    return request(`/bookings?${q}`).then((d) => d.bookings || [])
  },
  cancelBooking: (ref, reason) =>
    request(`/bookings/${encodeURIComponent(ref)}/cancel`, {
      method: 'POST',
      body: { reason },
    }),

  createDonation: (payload) => request('/donations', { method: 'POST', body: payload }),
  createApplication: (payload) =>
    request('/applications', { method: 'POST', body: payload }),

  stkPush: ({ type, ref, phone }) =>
    request('/payments/stk-push', { method: 'POST', body: { type, ref, phone } }),
  paymentStatus: (ref) => request(`/payments/${encodeURIComponent(ref)}/status`),

  /** Poll until paid/failed/cancelled or timeout. */
  async waitForPayment(ref, { intervalMs = 1200, timeoutMs = 90_000 } = {}) {
    const started = Date.now()
    while (Date.now() - started < timeoutMs) {
      const status = await api.paymentStatus(ref)
      if (status.status === 'paid' || status.status === 'failed' || status.status === 'cancelled') {
        return status
      }
      await new Promise((r) => setTimeout(r, intervalMs))
    }
    const last = await api.paymentStatus(ref)
    return last
  },

  adminLogin: async (username, password) => {
    const data = await request('/admin/login', {
      method: 'POST',
      body: { username, password },
    })
    setAdminToken(data.token)
    return data
  },
  adminStats: () => request('/admin/stats', { auth: true }),
  adminCheckIn: (ref, seatIndex = null) =>
    request('/admin/check-in', {
      method: 'POST',
      auth: true,
      body: { ref, seatIndex },
    }),
  adminExportCsvUrl: apiUrl('/admin/export/bookings.csv'),
}

export async function downloadBookingsCsv() {
  const token = getAdminToken()
  const res = await fetch(api.adminExportCsvUrl, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) throw new Error('Export failed')
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `moledecc-bookings-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/** Format KSh amounts for display. */
export const fmtKsh = (n) => `KSh ${Number(n || 0).toLocaleString('en-KE')}`

export function admittedCount(b) {
  if (Array.isArray(b?.checkedInSeats) && b.checkedInSeats.length) {
    return b.checkedInSeats.filter(Boolean).length
  }
  return b?.checkedIn ? b.qty : 0
}
