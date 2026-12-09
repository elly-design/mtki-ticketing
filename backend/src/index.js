import cors from 'cors'
import express from 'express'
import morgan from 'morgan'
import { config } from './config.js'
import { connectDb, seedAdmin } from './db.js'
import { startExpireJob } from './jobs/expirePending.js'
import { errorHandler, notFound } from './middleware/error.js'
import adminRoutes from './routes/admin.js'
import applicationsRoutes from './routes/applications.js'
import bookingsRoutes from './routes/bookings.js'
import donationsRoutes from './routes/donations.js'
import eventRoutes from './routes/event.js'
import paymentsRoutes, { webhookRouter } from './routes/payments.js'

async function main() {
  await connectDb()
  await seedAdmin()
  startExpireJob()

  const app = express()
  // Railway / reverse proxies
  app.set('trust proxy', 1)
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
  app.use(
    cors({
      origin(origin, cb) {
        // Non-browser clients (curl, health checks) send no Origin
        if (!origin) return cb(null, true)
        if (config.corsOrigins.includes('*') || config.corsOrigins.includes(origin)) {
          return cb(null, true)
        }
        console.warn(`[cors] blocked origin: ${origin}`)
        return cb(null, false)
      },
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mockMpesa: config.mpesa.mock })
  })

  app.use('/api/event', eventRoutes)
  app.use('/api/bookings', bookingsRoutes)
  app.use('/api/donations', donationsRoutes)
  app.use('/api/applications', applicationsRoutes)
  app.use('/api/payments', paymentsRoutes)
  app.use('/api/webhooks', webhookRouter)
  app.use('/api/admin', adminRoutes)

  app.use(notFound)
  app.use(errorHandler)

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`[api] listening on 0.0.0.0:${config.port}`)
    console.log(`[api] MPESA_MOCK=${config.mpesa.mock}`)
    console.log(`[api] CORS origins: ${config.corsOrigins.join(', ')}`)
  })
}

main().catch((err) => {
  console.error('[api] failed to start', err)
  process.exit(1)
})
