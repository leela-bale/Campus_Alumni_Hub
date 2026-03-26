import mongoose from 'mongoose'

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    date: { type: Date, required: true },
    location: { type: String },
    targetYears: { type: [Number], index: true },
    images: { type: [String] },
    report: { type: String },
    participantsDetails: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    interests: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        name: { type: String },
        contactNumber: { type: String },
        email: { type: String },
        gender: { type: String },
        yearOfPassing: { type: String },
        message: { type: String },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
)

export default mongoose.model('Event', EventSchema)
