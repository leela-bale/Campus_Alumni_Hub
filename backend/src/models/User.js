import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

export const ROLES = ['Admin', 'Alumni', 'Student']

const UserSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    rollNumber: { type: String, trim: true },
    role: { type: String, enum: ROLES, default: 'Student', required: true },
    approved: { type: Boolean, default: false }, // admin approves alumni
    avatarUrl: { type: String },
    hometown: { type: String },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    dateOfBirth: { type: Date },
    contactNumber: { type: String },
    yearOfPassing: { type: Number }
  },
  { timestamps: true }
)

UserSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash)
}

UserSchema.statics.hashPassword = async function (password) {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export default mongoose.model('User', UserSchema)
