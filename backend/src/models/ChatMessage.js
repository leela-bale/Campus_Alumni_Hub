import mongoose from 'mongoose'

const ChatMessageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: { type: String, required: true, trim: true },
    name: { type: String },
    role: { type: String }
  },
  { timestamps: true }
)

export default mongoose.model('ChatMessage', ChatMessageSchema)
