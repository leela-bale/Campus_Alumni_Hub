import mongoose from 'mongoose'

const ApplicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String },
    contactNumber: { type: String },
    email: { type: String },
    gender: { type: String },
    yearOfPassing: { type: String },
    message: { type: String },
    status: { type: String, enum: ['Applied', 'Interested', 'Reviewed', 'Accepted', 'Rejected'], default: 'Applied' }
  },
  { timestamps: true }
)

export default mongoose.model('Application', ApplicationSchema)
