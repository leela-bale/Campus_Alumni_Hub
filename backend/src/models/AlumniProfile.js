import mongoose from 'mongoose'

const AlumniProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    company: { type: String },
    designation: { type: String },
    skills: { type: [String], index: true },
    experienceYears: { type: Number, default: 0 },
    bio: { type: String },
    location: { type: String },
    linkedin: { type: String },
    website: { type: String }
  },
  { timestamps: true }
)

export default mongoose.model('AlumniProfile', AlumniProfileSchema)

