import express from 'express';
import { body, validationResult } from 'express-validator';
import {
  createInvitation,
  getInvitationById,
  updateInvitation
} from '../db/database.js';
import { sendPushNotification } from '../services/pushService.js';
import {
  createOwnerCredential,
  hashOwnerCredential,
  publicInvitation
} from '../services/ownerCredentials.js';

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Create new invitation
router.post('/',
  [
    body('senderName').trim().notEmpty().withMessage('Sender name is required'),
    body('recipientName').trim().notEmpty().withMessage('Recipient name is required'),
    body('message').optional().trim(),
    body('locations').optional().isArray()
  ],
  validateRequest,
  async (req, res) => {
    try {
      const { senderName, recipientName, message, locations } = req.body;
      const ownerCredential = createOwnerCredential();

      const invitation = await createInvitation({
        senderName,
        recipientName,
        message: message || 'Хочу пригласить тебя на свидание! ❤️',
        locations: locations || [],
        currentStep: 1,
        responses: {},
        ownerCredentialHash: hashOwnerCredential(ownerCredential)
      });

      res.status(201).json({
        success: true,
        invitation: publicInvitation(invitation),
        ownerCredential,
        shareUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/invite/${invitation.id}`
      });
    } catch (error) {
      console.error('Error creating invitation:', error);
      res.status(500).json({ error: 'Failed to create invitation' });
    }
  }
);

// Get invitation by ID
router.get('/:id', async (req, res) => {
  try {
    const invitation = await getInvitationById(req.params.id);
    if (!invitation) {
      return res.status(404).json({ error: 'Invitation not found' });
    }
    res.json({ success: true, invitation: publicInvitation(invitation) });
  } catch (error) {
    console.error('Error fetching invitation:', error);
    res.status(500).json({ error: 'Failed to fetch invitation' });
  }
});

// Update invitation step/response
router.patch('/:id',
  [
    body('step').optional().isInt({ min: 1, max: 4 }),
    body('responses').optional().isObject()
  ],
  validateRequest,
  async (req, res) => {
    try {
      const { step, responses } = req.body;
      const updates = {};

      if (step) updates.currentStep = step;
      if (responses) updates.responses = responses;

      const invitation = await updateInvitation(req.params.id, updates);
      if (!invitation) {
        return res.status(404).json({ error: 'Invitation not found' });
      }

      const io = req.app.get('io');
      io.to(`invitation:${req.params.id}`).emit('invitation:updated', publicInvitation(invitation));

      // If completed (step 4), send push notification
      if (step === 4 && responses?.dateTime && responses?.location) {
        await sendPushNotification(invitation, responses);
      }

      res.json({ success: true, invitation: publicInvitation(invitation) });
    } catch (error) {
      console.error('Error updating invitation:', error);
      res.status(500).json({ error: 'Failed to update invitation' });
    }
  }
);

// Decline invitation (for the runaway button tracking)
router.post('/:id/decline', async (req, res) => {
  try {
    const currentInvitation = await getInvitationById(req.params.id);
    if (!currentInvitation) {
      return res.status(404).json({ error: 'Invitation not found' });
    }

    const invitation = await updateInvitation(req.params.id, {
      status: 'declined',
      currentStep: 1,
      responses: {
        ...(currentInvitation.responses || {}),
        declinedAt: new Date().toISOString()
      }
    });

    const io = req.app.get('io');
    io.to(`invitation:${req.params.id}`).emit('invitation:declined', publicInvitation(invitation));

    res.json({ success: true, invitation: publicInvitation(invitation) });
  } catch (error) {
    console.error('Error declining invitation:', error);
    res.status(500).json({ error: 'Failed to decline invitation' });
  }
});

export default router;