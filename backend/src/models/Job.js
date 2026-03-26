import mongoose from 'mongoose'

const JobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String },
    location: { type: String },
    description: { type: String },
    requirements: { type: [String], index: true },
    targetYears: { type: [Number], index: true },
    images: { type: [String] },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['Full-time', 'Internship', 'Part-time', 'Contract'], default: 'Full-time' },
    deadline: { type: Date }
  },
  { timestamps: true }
)

export default mongoose.model('Job', JobSchema)
