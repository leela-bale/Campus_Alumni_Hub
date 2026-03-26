import jwt from 'jsonwebtoken'

export const signToken = (user) => {
  const payload = { id: user._id, role: user.role }
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d'
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn })
}

