import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../utils/db.js'
import User from '../models/User.js'
import AlumniProfile from '../models/AlumniProfile.js'
import StudentProfile from '../models/StudentProfile.js'
import Job from '../models/Job.js'
import Event from '../models/Event.js'

const run = async () => {
  await connectDB()
  await Promise.all([
    User.deleteMany({}),
    AlumniProfile.deleteMany({}),
    StudentProfile.deleteMany({}),
    Job.deleteMany({}),
    Event.deleteMany({})
  ])

  const admin = await User.create({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@demo.edu',
    passwordHash: await User.hashPassword('Admin@123'),
    role: 'Admin',
    approved: true
  })

  const alumni = await User.create({
    firstName: 'Alice',
    lastName: 'Alumni',
    email: 'alice@demo.edu',
    passwordHash: await User.hashPassword('Password1!'),
    role: 'Alumni',
    approved: true,
    hometown: 'Texas'
  })

  const student = await User.create({
    firstName: 'Bob',
    lastName: 'Student',
    email: 'bob@student.edu',
    passwordHash: await User.hashPassword('Password1!'),
    role: 'Student',
    rollNumber: 'CS2023-001',
    approved: true,
    hometown: 'Perth'
  })

  await AlumniProfile.create({
    user: alumni._id,
    company: 'TechCorp',
    designation: 'Software Engineer',
    skills: ['javascript', 'react', 'node', 'mongodb'],
    experienceYears: 4,
    location: 'Dallas'
  })

  await StudentProfile.create({
    user: student._id,
    skills: ['javascript', 'react'],
    interests: ['web', 'frontend'],
    academicDetails: { course: 'CS', year: 3, cgpa: 3.6 }
  })

  await Job.insertMany([
    {
      title: 'Frontend Developer',
      company: 'TechCorp',
      location: 'Remote',
      description: 'Build React apps',
      requirements: ['react', 'javascript', 'css'],
      postedBy: alumni._id,
      type: 'Full-time'
    },
    {
      title: 'Node.js Intern',
      company: 'Innovate Ltd',
      location: 'Singapore',
      description: 'Assist in backend development',
      requirements: ['node', 'mongodb', 'express'],
      postedBy: alumni._id,
      type: 'Internship'
    }
  ])

  await Event.insertMany([
    {
      title: 'Alumni Meetup',
      description: 'Reconnect with batchmates',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      location: 'Campus Hall',
      createdBy: admin._id
    },
    {
      title: 'Career Workshop',
      description: 'Resume and interview tips',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      location: 'Auditorium',
      createdBy: alumni._id
    }
  ])

  console.log('Seed completed')
  await mongoose.connection.close()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
