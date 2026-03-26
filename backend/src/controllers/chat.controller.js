import ChatMessage from '../models/ChatMessage.js'

export const listMessages = async (req, res) => {
  const items = await ChatMessage.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('user', 'firstName lastName role')
  res.json(items.reverse())
}

export const postMessage = async (req, res) => {
  const { message } = req.body
  if (!message || !String(message).trim()) {
    return res.status(400).json({ message: 'Message is required' })
  }
  const trimmed = String(message).trim()
  let item
  if (req.user.id === 'ADMIN_FIXED') {
    item = await ChatMessage.create({
      message: trimmed,
      name: 'Admin User',
      role: 'Admin'
    })
  } else {
    item = await ChatMessage.create({
      user: req.user.id,
      message: trimmed
    })
  }
  const populated = await item.populate('user', 'firstName lastName role')
  res.status(201).json(populated)
}
