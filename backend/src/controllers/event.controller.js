import Event from '../models/Event.js'

export const createEvent = async (req, res) => {
  try {
    const body = { ...req.body }
    if (!body.title || !body.date) {
      return res.status(400).json({ message: 'Missing required fields: title and date' })
    }
    if (body.targetYears && !Array.isArray(body.targetYears)) {
      // If sent as multipart form data, arrays might come as separate fields or a single string if only one value
      // We need to handle comma separated strings or array-like objects if necessary, 
      // but usually with simple FormData appending array items, they appear as array or single value.
      // However, for FormData, non-file fields are strings. So if we send multiple targetYears, it might be an array or multiple entries.
      // Let's assume frontend sends it as a JSON string or individual fields.
      // Actually, standard FormData handles arrays by appending multiple keys. 
      // Express urlencoded/json body parser handles it. But multer processes the body.
      // Multer populates req.body. 
    }
    // Handle targetYears from FormData (it might be a string if one item, or array if multiple)
    if (body.targetYears) {
       let years = body.targetYears
       if (typeof years === 'string') {
          // Check if it's comma separated or just one value
          if (years.includes(',')) years = years.split(',')
          else years = [years]
       }
       body.targetYears = years.map(y => Number(y)).filter(y => Number.isInteger(y))
    }

    // Handle Images
    if (req.files && req.files.length > 0) {
      const urls = req.files.map(file => `${req.protocol}://${req.get('host')}/uploads/${file.filename}`)
      body.images = urls
    } else if (typeof body.images === 'string') {
        // Fallback for manual URLs if any (though user asked to replace)
        body.images = body.images.split(',').map(s => s.trim()).filter(Boolean)
    } else {
        body.images = []
    }

    if (typeof body.date === 'string' || typeof body.date === 'number') {
      const d = new Date(body.date)
      if (isNaN(d.getTime())) {
        return res.status(400).json({ message: 'Invalid date' })
      }
      body.date = d
    }
    if (req.user.id !== 'ADMIN_FIXED') {
      body.createdBy = req.user.id
    }
    const event = await Event.create(body)
    res.status(201).json(event)
  } catch (err) {
    console.error(err)
    res.status(400).json({ message: 'Event validation failed' })
  }
}

export const updateEvent = async (req, res) => {
  const { id } = req.params
  const body = { ...req.body }
  const event = await Event.findById(id)
  if (!event) return res.status(404).json({ message: 'Event not found' })

  if (body.title) event.title = body.title
  if (body.description) event.description = body.description
  if (body.location) event.location = body.location
  if (body.date) event.date = new Date(body.date)
  
  if (body.targetYears !== undefined) {
       let years = body.targetYears
       if (typeof years === 'string') {
          if (years.includes(',')) years = years.split(',')
          else years = [years]
       }
       event.targetYears = years.map(y => Number(y)).filter(y => Number.isInteger(y))
  }

  // Handle Images: Append new uploads to existing or replace? 
  // Usually with a "file upload" UI, we might want to Add to existing or Replace. 
  // Let's assume we Append new files to existing images.
  if (req.files && req.files.length > 0) {
    const newUrls = req.files.map(file => `${req.protocol}://${req.get('host')}/uploads/${file.filename}`)
    event.images = [...(event.images || []), ...newUrls]
  }
  
  // If we want to clear images, we might need a separate flag or logic, but for now just appending.
  // The user didn't specify deletion logic, just "upload images".

  if (body.report !== undefined) event.report = body.report
  if (body.participantsDetails !== undefined) event.participantsDetails = body.participantsDetails

  await event.save()
  res.json(event)
}

export const listEvents = async (req, res) => {
  const { q } = req.query
  let filter = {}
  const userYear = req.user?.yearOfPassing
  if (Number.isInteger(userYear)) {
    filter = {
      $or: [
        { targetYears: { $exists: false } },
        { targetYears: { $size: 0 } },
        { targetYears: { $in: [userYear] } }
      ]
    }
  }
  let query = Event.find(filter).sort({ date: 1 }).populate('interests.user', 'firstName lastName email')
  if (q) {
    query = query.find({
      $or: [
        { title: new RegExp(q, 'i') },
        { description: new RegExp(q, 'i') }
      ]
    })
  }
  const items = await query.limit(100)
  res.json(items)
}

export const removeEvent = async (req, res) => {
  const event = await Event.findById(req.params.id)
  if (!event) return res.status(404).json({ message: 'Event not found' })
  if (req.user.role !== 'Admin' && event.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' })
  }
  await event.deleteOne()
  res.json({ message: 'Event deleted' })
}

export const registerInterest = async (req, res) => {
  const { id } = req.params
  const { name, contactNumber, email, gender, yearOfPassing, message } = req.body
  const event = await Event.findById(id)
  if (!event) return res.status(404).json({ message: 'Event not found' })
  const already = event.interests.some(i => i.user && i.user.toString() === req.user.id)
  if (already) return res.status(409).json({ message: 'Already expressed interest for this event' })
  event.interests.push({
    user: req.user.id,
    name,
    contactNumber,
    email,
    gender,
    yearOfPassing,
    message
  })
  await event.save()
  res.status(201).json({ message: 'Interest recorded' })
}

export const listMyEventInterests = async (req, res) => {
  if (req.user.id === 'ADMIN_FIXED') {
    return res.json([])
  }
  const events = await Event.find({ 'interests.user': req.user.id }).select('_id')
  res.json(events.map(e => e._id.toString()))
}
