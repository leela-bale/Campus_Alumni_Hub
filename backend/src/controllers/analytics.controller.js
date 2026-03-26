import User from '../models/User.js'
import Event from '../models/Event.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'

export const getAnalyticsMetadata = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'Student' })
    const totalAlumni = await User.countDocuments({ role: 'Alumni' })
    
    const events = await Event.find({}, 'title _id date').sort({ date: -1 })
    const jobs = await Job.find({}, 'title _id createdAt').sort({ createdAt: -1 })

    res.json({
      totalStudents,
      totalAlumni,
      totalUsers: totalStudents + totalAlumni,
      events,
      jobs
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

export const getEntityAnalytics = async (req, res) => {
  const { type, id } = req.query

  try {
    const totalStudents = await User.countDocuments({ role: 'Student' })
    const totalAlumni = await User.countDocuments({ role: 'Alumni' })
    const totalUsers = totalStudents + totalAlumni

    if (type === 'event') {
      const event = await Event.findById(id)
      if (!event) return res.status(404).json({ message: 'Event not found' })

      const registeredCount = event.interests ? event.interests.length : 0
      
      // Group students by yearOfPassing
      const studentsByYear = {}
      if (event.interests) {
        event.interests.forEach(interest => {
          const year = interest.yearOfPassing || 'Unknown'
          if (!studentsByYear[year]) {
            studentsByYear[year] = []
          }
          studentsByYear[year].push({
            name: interest.name,
            email: interest.email,
            contactNumber: interest.contactNumber
          })
        })
      }

      // Calculate percentage based on total users
      const percentage = totalUsers > 0 ? ((registeredCount / totalUsers) * 100).toFixed(1) : 0

      return res.json({
        title: event.title,
        totalUsers,
        registered: registeredCount,
        percentage,
        studentsByYear
      })
    } else if (type === 'job') {
      const job = await Job.findById(id)
      if (!job) return res.status(404).json({ message: 'Job not found' })

      const applications = await Application.find({ job: id })
      const applicationCount = applications.length
      
      // Group students by yearOfPassing
      const studentsByYear = {}
      applications.forEach(app => {
        const year = app.yearOfPassing || 'Unknown'
        if (!studentsByYear[year]) {
          studentsByYear[year] = []
        }
        studentsByYear[year].push({
          name: app.name,
          email: app.email,
          contactNumber: app.contactNumber
        })
      })

      const percentage = totalUsers > 0 ? ((applicationCount / totalUsers) * 100).toFixed(1) : 0

      return res.json({
        title: job.title,
        totalUsers,
        registered: applicationCount,
        percentage,
        studentsByYear
      })
    } else {
      return res.status(400).json({ message: 'Invalid type' })
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}
