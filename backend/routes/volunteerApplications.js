import express from 'express';
import VolunteerApplication from '../models/VolunteerApplication.js';
import User from '../models/User.js';

const router = express.Router();

// Express interest in a sector+area
router.post('/', async (req, res) => {
  try {
    const { volunteerId, surveyId, sector, category } = req.body;
    const existing = await VolunteerApplication.findOne({ volunteerId, surveyId, sector, category });
    if (existing) return res.status(400).json({ message: 'Already expressed interest for this' });

    const volunteer = await User.findById(volunteerId);
    const app = new VolunteerApplication({
      ...req.body,
      volunteerName: volunteer?.name,
      volunteerEmail: volunteer?.email,
      volunteerPhone: volunteer?.phone,
      volunteerProfile: volunteer?.volunteerProfile,
    });
    await app.save();
    res.status(201).json({ message: 'Interest submitted', application: app });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all interests for a volunteer
router.get('/volunteer/:volunteerId', async (req, res) => {
  try {
    const apps = await VolunteerApplication.find({ volunteerId: req.params.volunteerId })
      .populate('surveyId', 'area location date volunteerNeeds');
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all interests (admin)
router.get('/', async (req, res) => {
  try {
    const apps = await VolunteerApplication.find()
      .populate('volunteerId', 'name email phone volunteerProfile')
      .populate('surveyId', 'area location date');
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update status (admin approve/reject)
router.patch('/:id', async (req, res) => {
  try {
    const app = await VolunteerApplication.findByIdAndUpdate(
      req.params.id, { status: req.body.status }, { new: true }
    );
    res.json(app);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
