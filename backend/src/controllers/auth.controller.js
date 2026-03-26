import User, { ROLES } from '../models/User.js'
import { signToken } from '../utils/token.js'
import { demoAddUser, demoFindByEmail } from '../utils/demoStore.js'

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, gender, hometown, dateOfBirth, rollNumber, contactNumber, yearOfPassing } = req.body
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' })
    }
    if (role && !ROLES.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' })
    }
    if (role === 'Admin') {
      return res.status(403).json({ message: 'Admin registration not allowed' })
    }
    const finalRole = role || 'Student'
    if (finalRole === 'Student') {
      const y = Number(yearOfPassing)
      if (!Number.isInteger(y) || y < 1950 || y > 2100) {
        return res.status(400).json({ message: 'Invalid or missing year of passing' })
      }
    }
    if (process.env.DEMO_MODE === '1') {
      const existing = demoFindByEmail(email)
      if (existing) return res.status(409).json({ message: 'Email already registered' })
      const user = demoAddUser({ firstName, lastName, email, password, role: finalRole, gender, hometown, dateOfBirth, rollNumber, contactNumber, yearOfPassing })
      return res.status(201).json({
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          rollNumber: user.rollNumber,
          role: user.role,
          approved: user.approved,
          gender: user.gender,
          hometown: user.hometown,
          dateOfBirth: user.dateOfBirth,
          contactNumber: user.contactNumber,
          yearOfPassing: user.yearOfPassing
        }
      })
    }
    const existing = await User.findOne({ email })
    if (existing) return res.status(409).json({ message: 'Email already registered' })
    const passwordHash = await User.hashPassword(password)
    const approved = false
    const user = await User.create({
      firstName,
      lastName,
      email,
      passwordHash,
      role: finalRole,
      approved,
      gender,
      hometown,
      dateOfBirth,
      rollNumber,
      contactNumber,
      yearOfPassing: yearOfPassing ? Number(yearOfPassing) : undefined
    })
    const token = signToken(user)
    res.status(201).json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        rollNumber: user.rollNumber,
        role: user.role,
        approved: user.approved,
        gender: user.gender,
        hometown: user.hometown,
        dateOfBirth: user.dateOfBirth,
        contactNumber: user.contactNumber,
        yearOfPassing: user.yearOfPassing
      }
    })
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' })
    if (email === 'admin.organization@gmail.com' && password === 'admin') {
      const token = signToken({ _id: 'ADMIN_FIXED', role: 'Admin' })
      return res.json({
        token,
        user: {
          id: 'ADMIN_FIXED',
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin.organization@gmail.com',
          rollNumber: null,
          role: 'Admin',
          approved: true,
          gender: null,
          hometown: null,
          dateOfBirth: null,
          contactNumber: null
        }
      })
    }
    if (process.env.DEMO_MODE === '1') {
      const user = demoFindByEmail(email)
      if (!user || user.password !== password) return res.status(401).json({ message: 'Invalid email or password' })
      if (user.role !== 'Admin' && !user.approved) return res.status(403).json({ message: 'Account not approved by admin yet' })
      const token = signToken({ _id: user._id, role: user.role })
      return res.json({
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          rollNumber: user.rollNumber,
          role: user.role,
          approved: user.approved,
          gender: user.gender,
          hometown: user.hometown,
          dateOfBirth: user.dateOfBirth,
          contactNumber: user.contactNumber
        }
      })
    }
    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ message: 'Invalid email or password' })
    const ok = await user.comparePassword(password)
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' })
    if (user.role !== 'Admin' && !user.approved) return res.status(403).json({ message: 'Account not approved by admin yet' })
    const token = signToken(user)
    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        rollNumber: user.rollNumber,
        role: user.role,
        approved: user.approved,
        gender: user.gender,
        hometown: user.hometown,
        dateOfBirth: user.dateOfBirth,
        contactNumber: user.contactNumber
      }
    })
  } catch (err) {
    res.status(500).json({ message: 'Login failed' })
  }
}
