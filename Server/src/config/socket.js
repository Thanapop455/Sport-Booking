import { Server } from 'socket.io'

let socketServer = null

export const createSocketServer = (httpServer, clientUrl) => {
  socketServer = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      methods: ['GET', 'POST'],
    },
  })

  socketServer.on('connection', (socket) => {
    socket.emit('connected', { socketId: socket.id })
  })

  return socketServer
}

export const emitAvailabilityUpdated = (payload) => {
  socketServer?.emit('availability-updated', payload)
}

export const emitBookingUpdated = (payload) => {
  socketServer?.emit('booking-updated', payload)
}
