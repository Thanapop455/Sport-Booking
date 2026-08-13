import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'
import { pagination } from '../utils/validation.js'

export const createInAppNotification = (db, { userId, type, title, message, data }) =>
  db.notification.create({
    data: {
      userId,
      channel: 'IN_APP',
      type,
      title,
      message,
      data: data ?? undefined,
      status: 'SENT',
      sentAt: new Date(),
    },
  })

export const notifySafely = async (payload) => {
  try {
    return await createInAppNotification(prisma, payload)
  } catch (error) {
    console.error('Notification delivery failed:', error)
    return null
  }
}

export const listMyNotifications = async (userId, query) => {
  const { page, limit, skip } = pagination(query)
  const where = {
    userId,
    ...(query.unread === 'true' ? { readAt: null } : {}),
  }

  const [items, total, unread] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ])

  return { items, unread, pagination: { page, limit, total } }
}

export const markNotificationRead = async (userId, notificationId) => {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { readAt: new Date() },
  })

  if (result.count === 0) {
    throw new AppError(404, 'Notification was not found.', 'NOTIFICATION_NOT_FOUND')
  }
}

export const markAllNotificationsRead = (userId) =>
  prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  })
