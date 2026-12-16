import webpush from 'web-push';
import { getSubscriptions, removeSubscription } from '../db/database.js';

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:romantic-date@example.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

export async function sendPushNotification(invitation, responses) {
  const subscriptions = await getSubscriptions();

  // In a real app, you'd match subscriptions to the sender/recipient
  // For now, send to all subscriptions
  const payload = JSON.stringify({
    title: '💕 Приглашение принято!',
    body: `${invitation.recipientName} согласилась на свидание! Подробности внутри.`,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    image: '/images/notification-hero.jpg',
    data: {
      invitationId: invitation.id,
      type: 'invitation_accepted',
      dateTime: responses.dateTime,
      location: responses.location,
      url: `/invite/${invitation.id}?step=4`
    },
    actions: [
      { action: 'view', title: 'Посмотреть' },
      { action: 'dismiss', title: 'Позже' }
    ],
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 200],
    timestamp: Date.now()
  });

  const results = await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, payload);
        return { success: true, endpoint: sub.endpoint };
      } catch (error) {
        if (error.statusCode === 410 || error.statusCode === 404) {
          await removeSubscription(sub.endpoint);
        }
        return { success: false, endpoint: sub.endpoint, error: error.message };
      }
    })
  );

  const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
  const failed = results.length - successful;

  console.log(`📱 Push notifications sent: ${successful} success, ${failed} failed`);
  return { successful, failed };
}

export async function sendCustomNotification(userId, notification) {
  const subscriptions = await getSubscriptions();
  const userSubscriptions = subscriptions.filter(s => s.userId === userId);

  const payload = JSON.stringify({
    ...notification,
    icon: notification.icon || '/icons/icon-192.png',
    badge: notification.badge || '/icons/badge-72.png',
    timestamp: Date.now()
  });

  const results = await Promise.allSettled(
    userSubscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, payload);
        return { success: true };
      } catch (error) {
        if (error.statusCode === 410 || error.statusCode === 404) {
          await removeSubscription(sub.endpoint);
        }
        return { success: false, error: error.message };
      }
    })
  );

  return results;
}

export async function generateVapidKeys() {
  return webpush.generateVAPIDKeys();
}