import 'dotenv/config'
import { createServer } from 'node:http'

import { app } from './app.js'
import { env } from './config/env.js'
import { createSocketServer } from './config/socket.js'

const httpServer = createServer(app)
const io = createSocketServer(httpServer, env.clientUrl)

httpServer.listen(env.port, () => {
  console.log(`API server listening on http://localhost:${env.port}`)
})

const shutdown = (signal) => {
  console.log(`${signal} received. Closing the server...`)

  io.close(() => {
    httpServer.close((error) => {
      if (error) {
        console.error(error)
        process.exitCode = 1
      }
    })
  })
}

process.once('SIGINT', () => shutdown('SIGINT'))
process.once('SIGTERM', () => shutdown('SIGTERM'))
