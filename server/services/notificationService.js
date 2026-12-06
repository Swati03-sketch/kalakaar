const crypto = require('node:crypto');
const { FieldValue } = require('firebase-admin/firestore');
const { db } = require('../config/firebase');

function notificationDocumentId(userId, bookingId, type) {
  return crypto.createHash('sha256').update(`${userId}:${bookingId}:${type}`).digest('hex');
}

function writeBookingNotification(transaction, { userId, bookingId, type, title, message }) {
  if (!userId || !bookingId) return;
  const id = notificationDocumentId(userId, bookingId, type);
  const ref = db.collection('notifications').doc(id);
  transaction.set(ref, {
    userId,
    title,
    message,
    type,
    bookingId,
    isRead: false,
    createdAt: FieldValue.serverTimestamp(),
    readAt: null
  });
}

function millis(value) {
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  const date = value instanceof Date ? value : typeof value === 'string' || typeof value === 'number' ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.getTime() : 0;
}

function serializeNotification(id, notification) {
  const createdAt = notification.createdAt && typeof notification.createdAt.toDate === 'function'
    ? notification.createdAt.toDate().toISOString()
    : notification.createdAt || null;
  const readAt = notification.readAt && typeof notification.readAt.toDate === 'function'
    ? notification.readAt.toDate().toISOString()
    : notification.readAt || null;
  return {
    id,
    title: String(notification.title || ''),
    message: String(notification.message || ''),
    type: String(notification.type || ''),
    bookingId: notification.bookingId || null,
    isRead: notification.isRead === true,
    createdAt,
    readAt
  };
}

async function listNotifications(userId, { isRead, type, page, limit }) {
  const snapshot = await db.collection('notifications').where('userId', '==', userId).get();
  const all = snapshot.docs.map((doc) => ({ id: doc.id, notification: doc.data() }))
    .sort((a, b) => millis(b.notification.createdAt) - millis(a.notification.createdAt) || b.id.localeCompare(a.id));
  const unreadCount = all.reduce((count, item) => count + (item.notification.isRead === true ? 0 : 1), 0);
  const filtered = all.filter(({ notification }) => (isRead === undefined || (notification.isRead === true) === isRead)
    && (!type || notification.type === type));
  const start = (page - 1) * limit;
  return {
    notifications: filtered.slice(start, start + limit).map(({ id, notification }) => serializeNotification(id, notification)),
    total: filtered.length,
    unreadCount
  };
}

async function markNotificationRead(userId, notificationId) {
  const ref = db.collection('notifications').doc(notificationId);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return { error: 'NOTIFICATION_NOT_FOUND' };
    const notification = snapshot.data();
    if (notification.userId !== userId) return { error: 'NOTIFICATION_FORBIDDEN' };
    if (notification.isRead === true) return { notification: serializeNotification(snapshot.id, notification) };
    const timestamp = FieldValue.serverTimestamp();
    transaction.update(ref, { isRead: true, readAt: timestamp, updatedAt: timestamp });
    return {
      notification: {
        ...serializeNotification(snapshot.id, notification),
        isRead: true,
        readAt: new Date().toISOString()
      }
    };
  });
}

module.exports = { writeBookingNotification, listNotifications, markNotificationRead };
