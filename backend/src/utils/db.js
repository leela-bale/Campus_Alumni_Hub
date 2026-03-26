import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/alumni_db'
  mongoose.set('strictQuery', true)
  try {
    await mongoose.connect(uri, { autoIndex: true })
    console.log('MongoDB connected:', uri)
  } catch (err) {
    if (process.env.MONGO_IN_MEMORY === '1' || process.env.NODE_ENV === 'development') {
      const mem = await MongoMemoryServer.create()
      const memUri = mem.getUri()
      await mongoose.connect(memUri, { autoIndex: true })
      console.log('MongoDB Memory Server connected')
    } else {
      throw err
    }
  }
}
