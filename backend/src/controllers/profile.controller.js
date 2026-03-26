import AlumniProfile from '../models/AlumniProfile.js'
import StudentProfile from '../models/StudentProfile.js'
import User from '../models/User.js'

export const upsertAlumniProfile = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    return res.json({ message: 'Profiles are not persisted in demo mode' })
  }
  const data = { ...req.body, user: req.user.id }
  const profile = await AlumniProfile.findOneAndUpdate({ user: req.user.id }, data, { upsert: true, new: true, setDefaultsOnInsert: true })
  res.json(profile)
}

export const getAlumniProfile = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    return res.status(404).json({ message: 'Profile not available in demo mode' })
  }
  const profile = await AlumniProfile.findOne({ user: req.params.userId || req.user.id }).populate('user', 'firstName lastName email')
  if (!profile) return res.status(404).json({ message: 'Profile not found' })
  res.json(profile)
}

export const listAlumni = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    return res.json([])
  }
  const { q } = req.query
  
  const alumniFilter = {}
  const studentFilter = {}
  const userFilter = { approved: true }

  if (q) {
    const regex = new RegExp(q, 'i')
    
    // Find users matching name first
    const usersMatchingName = await User.find({
      $or: [
        { firstName: regex },
        { lastName: regex }
      ],
      approved: true
    }).select('_id')
    const userIds = usersMatchingName.map(u => u._id)

    alumniFilter.$or = [
      { user: { $in: userIds } },
      { company: regex },
      { designation: regex },
      { skills: regex },
      { yearOfPassing: regex }
    ]
    studentFilter.$or = [
      { user: { $in: userIds } },
      { 'academicDetails.course': regex },
      { placementCompany: regex },
      { skills: regex }
    ]
    userFilter.$or = [
      { firstName: regex },
      { lastName: regex }
    ]
  }

  const [alumni, students, studentUsers] = await Promise.all([
    AlumniProfile.find(alumniFilter).populate('user', 'firstName lastName hometown role approved avatarUrl'),
    StudentProfile.find(studentFilter).populate('user', 'firstName lastName hometown role approved avatarUrl'),
    User.find({ ...userFilter, role: 'Student' }).select('firstName lastName hometown role approved avatarUrl')
  ])

  const alumniMapped = alumni
    .map(p => {
      if (!p.user || p.user.role !== 'Alumni' || !p.user.approved) return null
      return {
        _id: p._id,
        user: p.user,
        location: p.location,
        company: p.company,
        designation: p.designation,
        skills: p.skills,
        type: 'Alumni'
      }
    })
    .filter(Boolean)

  const studentsMappedFromProfiles = students
    .map(p => {
      if (!p.user || p.user.role !== 'Student' || !p.user.approved) return null
      return {
        _id: p._id,
        user: p.user,
        location: p.placementLocation || p.user.hometown,
        company: p.placementCompany || 'Student',
        designation: p.placementRole || (p.academicDetails ? `${p.academicDetails.course || ''} ${p.academicDetails.year ? '- Year ' + p.academicDetails.year : ''}` : ''),
        skills: p.skills,
        type: 'Student'
      }
    })
    .filter(Boolean)

  const profiledStudentIds = new Set(
    studentsMappedFromProfiles.map(p => p.user._id.toString())
  )

  const studentsMappedFromUsers = studentUsers
    .filter(u => !profiledStudentIds.has(u._id.toString()))
    .map(u => ({
      _id: u._id,
      user: u,
      location: u.hometown || '',
      company: 'Student',
      designation: '',
      skills: [],
      type: 'Student'
    }))

  const combined = [...alumniMapped, ...studentsMappedFromProfiles, ...studentsMappedFromUsers]
    .filter(p => p.user._id.toString() !== req.user.id) // Exclude self
    .sort((a, b) => (a.user.firstName || '').localeCompare(b.user.firstName || ''))

  res.json(combined)
}

export const upsertStudentProfile = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    return res.json({ message: 'Profiles are not persisted in demo mode' })
  }
  const data = { ...req.body, user: req.user.id }
  const profile = await StudentProfile.findOneAndUpdate({ user: req.user.id }, data, { upsert: true, new: true, setDefaultsOnInsert: true })
  res.json(profile)
}

export const getStudentProfile = async (req, res) => {
  if (process.env.DEMO_MODE === '1') {
    return res.status(404).json({ message: 'Profile not available in demo mode' })
  }
  const profile = await StudentProfile.findOne({ user: req.params.userId || req.user.id }).populate('user', 'firstName lastName email')
  if (!profile) return res.status(404).json({ message: 'Profile not found' })
  res.json(profile)
}
