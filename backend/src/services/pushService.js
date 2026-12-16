import webpush from 'web-push';
import { getSubscriptions, removeOwnerSubscription } from '../db/database.js';
import { getVapidConfiguration } from './vapidConfig.js';

const vapidConfiguration = getVapidConfiguration();
if (vapidConfiguration) {
  webpush.setVapidDetails(
    'mailto:romantic-date@example.com',
    vapidConfiguration.publicKey,
    vapidConfiguration.privateKey
  );
}

export function selectOwnerSubscription(subscriptions, invitationId) {
  return subscriptions.find(subscription => subscription.invitationId === invitationId) || null;
}

export async function sendPushNotification(invitation, responses) {
  const subscription = selectOwnerSubscription(await getSubscriptions(), invitation.id);
  if (!subscription) {
    console.info(`No owner push subscription for invitation ${invitation.id}`);
    return { successful: 0, failed: 0 };
  }

  const payload = {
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
  };

  try {
    if (subscription.type === 'expo') {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          to: subscription.token,
          sound: 'default',
          title: payload.title,
          body: payload.body,
          data: payload.data,
          priority: 'high',
          channelId: 'default'
        })
      });
      const result = await response.json();
      const ticket = Array.isArray(result.data) ? result.data[0] : result.data;
      if (!response.ok || ticket?.status !== 'ok') {
        if (ticket?.details?.error === 'DeviceNotRegistered') {
          await removeOwnerSubscription(invitation.id);
        }
        throw new Error(ticket?.message || `Expo push request failed with status ${response.status}`);
      }
    } else {
      await webpush.sendNotification(subscription, JSON.stringify(payload));
    }

    console.log(`📱 Owner push sent for invitation ${invitation.id}`);
    return { successful: 1, failed: 0 };
  } catch (error) {
    if (subscription.type === 'web' && (error.statusCode === 410 || error.statusCode === 404)) {
      await removeOwnerSubscription(invitation.id);
    }
    console.error(`Owner push failed for invitation ${invitation.id}:`, error.message);
    return { successful: 0, failed: 1 };
  }
}

export async function generateVapidKeys() {
  return webpush.generateVAPIDKeys();
}