import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Survey from '../models/Survey.js';

const router = express.Router();

// Get all users (admin use)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password').lean()
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, organization, skills, availability, age, gender, location, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists with this email' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const allowedRoles = ['admin', 'user', 'volunteer'];

    const user = new User({
      name, email, password: hashedPassword, phone, organization,
      skills, availability, age, gender, location,
      role: allowedRoles.includes(role) ? role : 'user'
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Return user data without password
    const { password: _, ...userData } = user.toObject();
    res.status(201).json({
      message: 'User registered successfully',
      user: userData,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const query = role ? { email, role } : { email };
    const user = await User.findOne(query);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials or role mismatch' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    const { password: _, ...userData } = user.toObject();
    res.json({ message: 'Login successful', user: userData, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    // In a real app, you'd get userId from JWT token
    // For now, we'll assume it's passed in headers or query
    const userId = req.headers['user-id'] || req.query.userId;
    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const user = await User.findById(userId).populate('assignedSurveys');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password: _, ...userData } = user.toObject();
    res.json(userData);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID (full profile)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password: _, ...userData } = user.toObject();
    res.json(userData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile by ID
router.put('/:id', async (req, res) => {
  try {
    const updates = { ...req.body }
    delete updates.password

    // Handle volunteerProfile as nested update
    const updateObj = { ...updates, isProfileComplete: true, updatedAt: new Date() }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateObj },
      { new: true, runValidators: false }
    )

    if (!user) return res.status(404).json({ message: 'User not found' })

    const { password: _, ...userData } = user.toObject()
    res.json({ message: 'Profile updated successfully', user: userData })
  } catch (error) {
    console.error('Profile update error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Assign survey to user
router.post('/assign-survey', async (req, res) => {
  try {
    const { userId, surveyId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.assignedSurveys.includes(surveyId)) {
      user.assignedSurveys.push(surveyId);
      await user.save();
    }

    res.json({ message: 'Survey assigned successfully' });
  } catch (error) {
    console.error('Survey assignment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get surveys for user's area
router.get('/area-surveys', async (req, res) => {
  try {
    const userId = req.headers['user-id'] || req.query.userId;
    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find surveys that match user's location
    const surveys = await Survey.find({
      $or: [
        { 'location.state': user.location?.state },
        { 'location.district': user.location?.district },
        { 'location.city': user.location?.city }
      ]
    });

    res.json(surveys);
  } catch (error) {
    console.error('Area surveys fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;