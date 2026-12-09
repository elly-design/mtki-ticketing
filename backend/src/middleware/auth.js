import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { HttpError } from './error.js'

export function requireAdmin(req, _res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return next(new HttpError(401, 'Authentication required'))
  try {
    const payload = jwt.verify(token, config.jwtSecret)
    req.admin = { username: payload.sub }
    next()
  } catch {
    next(new HttpError(401, 'Invalid or expired token'))
  }
}

export function signAdminToken(username) {
  return jwt.sign({ role: 'admin' }, config.jwtSecret, {
    subject: username,
    expiresIn: config.jwtExpiresIn,
  })
}
