import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { config } from './config.js'
import { AdminUser } from './models/AdminUser.js'

export async function connectDb() {
  mongoose.set('strictQuery', true)
  await mongoose.connect(config.mongoUri)
  // Never log the URI itself — it contains the database password
  const { host, name } = mongoose.connection
  console.log(`[db] connected ${host}/${name}`)
}

export async function seedAdmin() {
  const existing = await AdminUser.findOne({ username: config.adminUsername })
  if (existing) return
  const passwordHash = await bcrypt.hash(config.adminPassword, 10)
  await AdminUser.create({
    username: config.adminUsername,
    passwordHash,
  })
  console.log(`[db] seeded admin user "${config.adminUsername}"`)
}

// test
