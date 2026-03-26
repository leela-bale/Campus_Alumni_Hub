import Job from '../models/Job.js'
import StudentProfile from '../models/StudentProfile.js'
import AlumniProfile from '../models/AlumniProfile.js'

const tokenize = (arr = []) => {
  return (arr || []).map(s => (s || '').toLowerCase().trim()).filter(Boolean)
}

const similarity = (a, b) => {
  const setA = new Set(tokenize(a))
  const setB = new Set(tokenize(b))
  const intersection = [...setA].filter(x => setB.has(x)).length
  const denom = Math.sqrt(setA.size || 1) * Math.sqrt(setB.size || 1)
  return intersection / denom
}

export const recommendJobs = async (req, res) => {
  const userId = req.user.id
  const student = await StudentProfile.findOne({ user: userId })
  const alumni = await AlumniProfile.findOne({ user: userId })
  const skills = student?.skills || alumni?.skills || []
  const interests = student?.interests || []
  const queryVector = [...skills, ...interests]

  const jobs = await Job.find().limit(200)
  const ranked = jobs
    .map(j => ({
      job: j,
      score: similarity(queryVector, j.requirements)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map(({ job, score }) => ({ ...job.toObject(), score }))
  res.json(ranked)
}

