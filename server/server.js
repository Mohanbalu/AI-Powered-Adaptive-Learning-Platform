import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import assessmentRoutes from './routes/assessment.js'
import moduleRoutes from './routes/module.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'Server is running' })
})

app.use('/api/assessment', assessmentRoutes)
app.use('/api/modules', moduleRoutes)

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

export default app
