import express from 'express';
import { body, validationResult } from 'express-validator';
import webpush from 'web-push';
import {
  getNotifications,
  createNotification,
  markNotificationRead,
  addSubscription,
  removeSubscription,
  getSubscriptions
} from '../db/database.js';

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Configure web-push
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:your-email@example.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// Get VAPID public key for client
router.get('/vapid-public-key', (req, res) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY || '' });
});

// Subscribe to push notifications
router.post('/subscribe',
  [
    body('endpoint').isURL().withMessage('Valid endpoint URL required'),
    body('keys.p256dh').notEmpty().withMessage('p256dh key required'),
    body('keys.auth').notEmpty().withMessage('auth key required'),
    body('userId').optional().isString()
  ],
  validateRequest,
  async (req, res) => {
    try {
      const { endpoint, keys, userId } = req.body;
      const subscription = await addSubscription({ endpoint, keys, userId });
      res.json({ success: true, subscription });
    } catch (error) {
      console.error('Error subscribing:', error);
      res.status(500).json({ error: 'Failed to subscribe' });
    }
  }
);

// Unsubscribe
router.post('/unsubscribe',
  [
    body('endpoint').isURL().withMessage('Valid endpoint URL required')
  ],
  validateRequest,
  async (req, res) => {
    try {
      await removeSubscription(req.body.endpoint);
      res.json({ success: true });
    } catch (error) {
      console.error('Error unsubscribing:', error);
      res.status(500).json({ error: 'Failed to unsubscribe' });
    }
  }
);

// Get user notifications
router.get('/user/:userId', async (req, res) => {
  try {
    const notifications = await getNotifications(req.params.userId);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark as read
router.patch('/:id/read', async (req, res) => {
  try {
    const notification = await markNotificationRead(req.params.id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    res.json({ success: true, notification });
  } catch (error) {
    console.error('Error marking notification read:', error);
    res.status(500).json({ error: 'Failed to mark notification read' });
  }
});

// Send test notification
router.post('/test',
  [
    body('title').notEmpty().withMessage('Title required'),
    body('body').notEmpty().withMessage('Body required'),
    body('userId').optional().isString()
  ],
  validateRequest,
  async (req, res) => {
    try {
      const { title, body: bodyText, userId, data } = req.body;
      const subscriptions = await getSubscriptions();

      const userSubscriptions = userId
        ? subscriptions.filter(s => s.userId === userId)
        : subscriptions;

      const payload = JSON.stringify({
        title,
        body: bodyText,
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-72.png',
        data: data || {},
        actions: [
          { action: 'open', title: 'Открыть' },
          { action: 'close', title: 'Закрыть' }
        ]
      });

      const results = await Promise.allSettled(
        userSubscriptions.map(sub =>
          webpush.sendNotification(sub, payload).catch(err => {
            if (err.statusCode === 410 || err.statusCode === 404) {
              removeSubscription(sub.endpoint);
            }
            throw err;
          })
        )
      );

      const sent = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      res.json({ success: true, sent, failed });
    } catch (error) {
      console.error('Error sending test notification:', error);
      res.status(500).json({ error: 'Failed to send notification' });
    }
  }
);

export default router;