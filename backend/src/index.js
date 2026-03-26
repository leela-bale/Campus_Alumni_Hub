import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { connectDB } from './utils/db.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import profileRoutes from './routes/profile.routes.js'
import jobRoutes from './routes/job.routes.js'
import eventRoutes from './routes/event.routes.js'
import recommendationRoutes from './routes/recommendation.routes.js'
import chatRoutes from './routes/chat.routes.js'
import analyticsRoutes from './routes/analytics.routes.js'

import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use(helmet({ crossOriginResourcePolicy: false })) // Allow loading images from same origin
app.use(morgan('dev'))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Alumni Management API' })
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/profiles', profileRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/recommendations', recommendationRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/analytics', analyticsRoutes)

const PORT = process.env.PORT || 5000

connectDB().catch((err) => {
  console.error('Database connection error:', err)
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
