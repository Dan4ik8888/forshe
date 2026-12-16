import express from 'express';
import { body, validationResult } from 'express-validator';
import { getLocations, addLocation } from '../db/database.js';

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.get('/', async (req, res) => {
  try {
    const locations = await getLocations();
    res.json({ success: true, locations });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

router.post('/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('type').isIn(['park', 'rooftop', 'waterfront', 'cinema', 'workshop', 'boat', 'custom', 'restaurant', 'cafe', 'museum', 'other']).withMessage('Invalid type'),
    body('icon').optional().isString(),
    body('romantic').optional().isBoolean(),
    body('address').optional().isString(),
    body('description').optional().isString()
  ],
  validateRequest,
  async (req, res) => {
    try {
      const location = await addLocation(req.body);
      res.status(201).json({ success: true, location });
    } catch (error) {
      console.error('Error adding location:', error);
      res.status(500).json({ error: 'Failed to add location' });
    }
  }
);

export default router;