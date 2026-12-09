const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function genRef(prefix = 'MTV') {
  let code = ''
  for (let i = 0; i < 6; i++) code += CHARS[Math.floor(Math.random() * CHARS.length)]
  return `${prefix}-${code}`
}

export async function uniqueRef(Model, prefix = 'MTV', attempts = 8) {
  for (let i = 0; i < attempts; i++) {
    const ref = genRef(prefix)
    const exists = await Model.exists({ ref })
    if (!exists) return ref
  }
  throw new Error('Could not allocate a unique reference')
}
