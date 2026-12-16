import express from 'express';
import { body, validationResult } from 'express-validator';
import {
  getInvitationById,
  getNotifications,
  markNotificationRead,
  setOwnerSubscription,
  removeOwnerSubscription
} from '../db/database.js';
import { hasValidOwnerCredential } from '../services/ownerCredentials.js';
import { getVapidConfiguration } from '../services/vapidConfig.js';

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Get VAPID public key for client
router.get('/vapid-public-key', (req, res) => {
  res.json({ publicKey: getVapidConfiguration()?.publicKey || '' });
});

async function getAuthorizedInvitation(req, res) {
  const invitation = await getInvitationById(req.params.invitationId);
  if (!invitation) {
    res.status(404).json({ error: 'Invitation not found' });
    return null;
  }
  if (!hasValidOwnerCredential(invitation, req.get('x-invitation-owner-credential'))) {
    res.status(403).json({ error: 'Owner credential is invalid' });
    return null;
  }
  return invitation;
}

router.post('/owner/:invitationId/subscribe',
  [
    body('subscription').optional().isObject(),
    body('subscription.endpoint').optional().isURL(),
    body('subscription.keys.p256dh').optional().isString().notEmpty(),
    body('subscription.keys.auth').optional().isString().notEmpty(),
    body('expoPushToken').optional().isString().isLength({ min: 1, max: 512 })
  ],
  validateRequest,
  async (req, res) => {
    try {
      const invitation = await getAuthorizedInvitation(req, res);
      if (!invitation) return;

      const { subscription, expoPushToken } = req.body;
      if (subscription?.endpoint && subscription?.keys?.p256dh && subscription?.keys?.auth) {
        await setOwnerSubscription(invitation.id, {
          type: 'web',
          endpoint: subscription.endpoint,
          keys: subscription.keys
        });
      } else if (typeof expoPushToken === 'string' && expoPushToken.length > 0) {
        await setOwnerSubscription(invitation.id, {
          type: 'expo',
          token: expoPushToken
        });
      } else {
        return res.status(400).json({ error: 'A web subscription or Expo push token is required' });
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Error subscribing:', error);
      res.status(500).json({ error: 'Failed to subscribe' });
    }
  }
);

router.delete('/owner/:invitationId/subscribe', async (req, res) => {
  try {
    const invitation = await getAuthorizedInvitation(req, res);
    if (!invitation) return;
    await removeOwnerSubscription(invitation.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error unsubscribing:', error);
    res.status(500).json({ error: 'Failed to unsubscribe' });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const notifications = await getNotifications(req.params.userId);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.patch('/:id/read', async (req, res) => {
  try {
    const notification = await markNotificationRead(req.params.id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json({ success: true, notification });
  } catch (error) {
    console.error('Error marking notification read:', error);
    res.status(500).json({ error: 'Failed to mark notification read' });
  }
});

export default router;