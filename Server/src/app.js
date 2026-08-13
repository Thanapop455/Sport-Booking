import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

import { env } from './config/env.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import { authRateLimit } from './middlewares/rateLimits.js'
import { adminManagementRouter } from './routes/adminManagementRoutes.js'
import { adminSportTypeRouter } from './routes/adminSportTypeRoutes.js'
import { authRouter } from './routes/authRoutes.js'
import { branchRouter } from './routes/branchRoutes.js'
import { courtRouter } from './routes/courtRoutes.js'
import { sportTypeRouter } from './routes/sportTypeRoutes.js'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
)
app.use(
  express.json({
    limit: '1mb',
    verify: (req, res, buffer) => {
      void res
      req.rawBody = Buffer.from(buffer)
    },
  }),
)
app.use(express.urlencoded({ extended: true, limit: '1mb' }))
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'))

app.get('/api/health', (req, res) => {
  void req

  res.status(200).json({
    status: 'ok',
  })
})

app.use('/api/sport-types', sportTypeRouter)
app.use('/api/branches', branchRouter)
app.use('/api/courts', courtRouter)
app.use('/api/admin/sport-types', adminSportTypeRouter)
app.use('/api/admin', adminManagementRouter)
app.use('/api/auth', authRateLimit, authRouter)

app.use(notFound)
app.use(errorHandler)
