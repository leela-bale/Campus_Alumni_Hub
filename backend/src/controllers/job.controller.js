import Job from '../models/Job.js'
import Application from '../models/Application.js'

export const createJob = async (req, res) => {
  const body = { ...req.body }
  if (Array.isArray(body.targetYears)) {
    body.targetYears = body.targetYears
      .map(y => Number(y))
      .filter(y => Number.isInteger(y))
  }
  
  if (req.user.id !== 'ADMIN_FIXED') {
    body.postedBy = req.user.id
  }
  
  if (req.files && req.files.length > 0) {
    body.images = req.files.map(file => `/uploads/${file.filename}`)
  }

  const job = await Job.create(body)
  res.status(201).json(job)
}

export const listJobs = async (req, res) => {
  const { q, type } = req.query
  const filter = {}
  const userYear = req.user?.yearOfPassing
  if (Number.isInteger(userYear)) {
    filter.$or = [
      { targetYears: { $exists: false } },
      { targetYears: { $size: 0 } },
      { targetYears: { $in: [userYear] } }
    ]
  }
  if (type) filter.type = type
  let query = Job.find(filter).sort({ createdAt: -1 })
  if (q) {
    query = query.find({
      $or: [
        { title: new RegExp(q, 'i') },
        { company: new RegExp(q, 'i') },
        { requirements: new RegExp(q, 'i') }
      ]
    })
  }
  const items = await query.limit(100)
  res.json(items)
}

export const getJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) return res.status(404).json({ message: 'Job not found' })
  res.json(job)
}

export const removeJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) return res.status(404).json({ message: 'Job not found' })
  if (req.user.role !== 'Admin' && (!job.postedBy || job.postedBy.toString() !== req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' })
  }
  await job.deleteOne()
  res.json({ message: 'Job deleted' })
}

export const applyJob = async (req, res) => {
  const { id } = req.params
  const { name, contactNumber, email, gender, yearOfPassing, message, status } = req.body
  const exists = await Application.findOne({ job: id, applicant: req.user.id })
  if (exists) return res.status(409).json({ message: 'Already applied' })
  const app = await Application.create({
    job: id,
    applicant: req.user.id,
    name,
    contactNumber,
    email,
    gender,
    yearOfPassing,
    message,
    status: status || 'Applied'
  })
  res.status(201).json(app)
}

export const listApplications = async (req, res) => {
  let query = Application.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .populate('job', 'title company location postedBy')
    .populate('applicant', 'firstName lastName email')
  const items = await query
  res.json(items)
}

export const listMyApplications = async (req, res) => {
  if (req.user.id === 'ADMIN_FIXED') return res.json([])
  const items = await Application.find({ applicant: req.user.id }).select('job')
  res.json(items.map(a => a.job.toString()))
}
