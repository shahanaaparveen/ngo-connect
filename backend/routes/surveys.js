import express from 'express';
import Survey from '../models/Survey.js';
import User from '../models/User.js';

const router = express.Router();

// Get all surveys
router.get('/', async (req, res) => {
  try {
    const surveys = await Survey.find().sort({ createdAt: -1 }).lean();
    res.json(surveys);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new survey
router.post('/', async (req, res) => {
  try {
    const survey = new Survey(req.body);
    const newSurvey = await survey.save();
    res.status(201).json(newSurvey);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update emergency status only
router.patch('/:id/emergency-status', async (req, res) => {
  try {
    const { emergencyStatus } = req.body
    const survey = await Survey.findByIdAndUpdate(
      req.params.id,
      { $set: { emergencyStatus } },
      { new: true }
    ).lean()
    if (!survey) return res.status(404).json({ message: 'Survey not found' })
    res.json(survey)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Publish a survey — makes it visible to all users
router.post('/:id/publish', async (req, res) => {
  try {
    const survey = await Survey.findByIdAndUpdate(
      req.params.id,
      { status: 'Published', publishedAt: new Date() },
      { new: true }
    ).lean()
    if (!survey) return res.status(404).json({ message: 'Survey not found' })
    res.json({ message: 'Survey published successfully', survey })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Submit a user response — MUST be before /:id routes
router.post('/:id/respond', async (req, res) => {
  try {
    const { answers, userId } = req.body;
    const result = await Survey.findByIdAndUpdate(
      req.params.id,
      { $push: { responses: { answers, submittedAt: new Date() } } },
      { new: true }
    ).lean();
    if (!result) return res.status(404).json({ message: 'Survey not found' });

    // Track completion on the user
    if (userId) {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { completedSurveys: req.params.id }
      });
    }

    res.json({ message: 'Response submitted successfully', survey: result });
  } catch (error) {
    console.error('Respond error:', error);
    res.status(400).json({ message: error.message });
  }
});

// Get a single survey with responses
router.get('/:id', async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id).lean();
    if (!survey) return res.status(404).json({ message: 'Survey not found' });
    res.json(survey);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a survey
router.put('/:id', async (req, res) => {
  try {
    const survey = await Survey.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: false }
    ).lean();
    if (!survey) return res.status(404).json({ message: 'Survey not found' });
    res.json(survey);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a survey
router.delete('/:id', async (req, res) => {
  try {
    const survey = await Survey.findByIdAndDelete(req.params.id);
    if (!survey) return res.status(404).json({ message: 'Survey not found' });
    res.json({ message: 'Survey deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
