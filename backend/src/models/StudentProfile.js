import mongoose from 'mongoose'

const StudentProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    skills: { type: [String], index: true },
    interests: { type: [String], index: true },
    academicDetails: {
      course: String,
      year: Number,
      cgpa: Number
    },
    placementCompany: { type: String },
    placementRole: { type: String },
    placementLocation: { type: String },
    bio: { type: String }
  },
  { timestamps: true }
)

export default mongoose.model('StudentProfile', StudentProfileSchema)
