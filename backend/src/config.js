import 'dotenv/config'

function bool(v, fallback = false) {
  if (v === undefined || v === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase())
}

/** Comma-separated browser origins allowed by CORS (e.g. local + Vercel). */
function parseOrigins(raw) {
  return String(raw || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

const isProduction =
  process.env.NODE_ENV === 'production' || !!process.env.RAILWAY_ENVIRONMENT_NAME

/** Values published in this repo — never acceptable on a deployed API. */
const PUBLISHED_SECRETS = ['moledecc2027', 'change-me-to-a-long-random-string', 'dev-only-change-me']

function requiredSecret(name) {
  const value = process.env[name]
  if (!value?.trim()) throw new Error(`${name} must be set`)
  if (isProduction && PUBLISHED_SECRETS.includes(value.trim())) {
    throw new Error(`${name} is using a publicly known default — choose a new value`)
  }
  return value
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/moledecc',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  jwtSecret: requiredSecret('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: requiredSecret('ADMIN_PASSWORD'),
  // Total copies of the book for sale; unset = no limit (only 'sold' is shown)
  bookStock: Number(process.env.BOOK_STOCK) > 0 ? Math.floor(Number(process.env.BOOK_STOCK)) : null,
  pendingTtlMinutes: Number(process.env.PENDING_TTL_MINUTES) || 15,
  mpesa: {
    mock: bool(process.env.MPESA_MOCK, true),
    env: process.env.MPESA_ENV || 'sandbox',
    consumerKey: process.env.MPESA_CONSUMER_KEY || '',
    consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
    shortcode: process.env.MPESA_SHORTCODE || '174379',
    passkey: process.env.MPESA_PASSKEY || '',
    callbackUrl: process.env.MPESA_CALLBACK_URL || 'http://localhost:4000/api/webhooks/mpesa',
  },
  email: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'MOLEDECC <moledeccleadership@gmail.com>',
  },
}
