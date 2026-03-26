import User from '../models/User.js'
import { demoApprove, demoDelete, demoGetById, demoListUsers } from '../utils/demoStore.js'

export const me = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    const user = demoGetById(req.user.id)
    return res.json({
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
      avatarUrl: user.avatarUrl || null,
      createdAt: user.createdAt
    })
  }
  if (req.user.id === 'ADMIN_FIXED') {
    return res.json({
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
      contactNumber: null,
      avatarUrl: null,
      createdAt: new Date(0)
    })
  }
  const user = await User.findById(req.user.id)
  res.json({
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
    avatarUrl: user.avatarUrl || null,
    createdAt: user.createdAt
  })
}

export const updateMe = async (req, res) => {
  const allowed = ['firstName', 'lastName', 'gender', 'hometown', 'dateOfBirth', 'contactNumber']
  const updates = {}
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) {
      updates[key] = req.body[key]
    }
  }
  if (process.env.DEMO_MODE === '1') {
    const user = demoGetById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    Object.assign(user, updates)
    return res.json({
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
    })
  }
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true })
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json({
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
    avatarUrl: user.avatarUrl || null,
    createdAt: user.createdAt
  })
}

export const listUsers = async (req, res) => {
  const { role } = req.query
  const filter = role ? { role } : {}
  if (process.env.DEMO_MODE === '1') {
    const users = demoListUsers(filter).map(u => ({
      _id: u._id, firstName: u.firstName, lastName: u.lastName, email: u.email, role: u.role, approved: u.approved, hometown: u.hometown, rollNumber: u.rollNumber, yearOfPassing: u.yearOfPassing
    }))
    return res.json(users)
  }
  const users = await User.find(filter).select('firstName lastName email role approved hometown rollNumber yearOfPassing')
  res.json(users)
}

export const approveAlumni = async (req, res) => {
  const { id } = req.params
  if (process.env.DEMO_MODE === '1') {
    const user = demoApprove(id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.json({ id: user._id, approved: user.approved })
  }
  const user = await User.findByIdAndUpdate(id, { approved: true }, { new: true })
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json({ id: user._id, approved: user.approved })
}

export const removeUser = async (req, res) => {
  const { id } = req.params
  if (process.env.DEMO_MODE === '1') {
    const ok = demoDelete(id)
    if (!ok) return res.status(404).json({ message: 'User not found' })
    return res.json({ message: 'User deleted' })
  }
  const user = await User.findByIdAndDelete(id)
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json({ message: 'User deleted' })
}

// Update avatar (profile image)
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const updateMyAvatar = async (req, res) => {
  try {
    if (req.user.id === 'ADMIN_FIXED') {
      return res.status(400).json({ message: 'Admin avatar is not editable' })
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }
    const file = req.file
    if (file.size > 2 * 1024 * 1024) {
      try { fs.unlinkSync(file.path) } catch {}
      return res.status(400).json({ message: 'File too large. Max 2MB' })
    }
    const avatarPath = `/uploads/${file.filename}`
    const user = await User.findByIdAndUpdate(req.user.id, { avatarUrl: avatarPath }, { new: true })
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.json({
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
      avatarUrl: user.avatarUrl || null,
      createdAt: user.createdAt
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
}

export const removeMyAvatar = async (req, res) => {
  try {
    if (req.user.id === 'ADMIN_FIXED') {
      return res.status(400).json({ message: 'Admin avatar is not editable' })
    }
    const user = await User.findByIdAndUpdate(req.user.id, { avatarUrl: null }, { new: true })
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.json({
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
      avatarUrl: user.avatarUrl || null,
      createdAt: user.createdAt
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
}

export const listYearsOfPassing = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    const all = demoListUsers({})
    const years = Array.from(
      new Set(
        all
          .filter(u => u.role === 'Student' && u.yearOfPassing)
          .map(u => Number(u.yearOfPassing))
          .filter(y => Number.isInteger(y))
      )
    ).sort((a, b) => b - a)
    return res.json(years)
  }
  const years = await User.distinct('yearOfPassing', {
    role: 'Student',
    yearOfPassing: { $ne: null }
  })
  const normalized = years
    .map(y => Number(y))
    .filter(y => Number.isInteger(y))
    .sort((a, b) => b - a)
  res.json(normalized)
}
