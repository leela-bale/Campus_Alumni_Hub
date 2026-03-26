import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { demoGetById } from '../utils/demoStore.js'

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ message: 'Missing token' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (payload.id === 'ADMIN_FIXED') {
      req.user = { id: 'ADMIN_FIXED', role: 'Admin', approved: true }
      return next()
    }
    if (process.env.DEMO_MODE === '1') {
      const u = demoGetById(payload.id)
      if (!u) return res.status(401).json({ message: 'User not found' })
      req.user = { id: String(u._id), role: u.role, approved: u.approved, yearOfPassing: u.yearOfPassing }
    } else {
      const user = await User.findById(payload.id)
      if (!user) return res.status(401).json({ message: 'User not found' })
      req.user = { id: user._id.toString(), role: user.role, approved: user.approved, yearOfPassing: user.yearOfPassing }
    }
    next()
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' })
  }
}

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' })
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }
    next()
  }
}
