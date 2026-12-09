export class HttpError extends Error {
  constructor(status, message, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' })
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500
  if (status >= 500) console.error('[api]', err)
  res.status(status).json({
    error: err.message || 'Internal server error',
    code: err.code,
  })
}
