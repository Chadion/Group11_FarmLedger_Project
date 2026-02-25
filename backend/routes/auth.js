const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      address: user.address,
      role: user.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Register user
router.post('/register', [
  body('address').isEthereumAddress().withMessage('Valid Ethereum address required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['farmer', 'inspector', 'buyer', 'regulator']).withMessage('Valid role required'),
  body('profile.firstName').notEmpty().withMessage('First name is required'),
  body('profile.lastName').notEmpty().withMessage('Last name is required'),
  body('profile.phone').isMobilePhone().withMessage('Valid phone number required'),
  body('profile.location').notEmpty().withMessage('Location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { address, email, password, role, profile } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { address: address.toLowerCase() },
        { email: email.toLowerCase() }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'User already exists with this address or email' 
      });
    }

    // Create new user
    const user = new User({
      address: address.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role,
      profile,
      isBlockchainUser: false
    });

    await user.save();

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        address: user.address,
        email: user.email,
        role: user.role,
        profile: user.profile,
        isVerified: user.isVerified,
        reputationScore: user.reputationScore
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login user
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ 
      email: email.toLowerCase(), 
      isActive: true 
    });

    if (!user || user.isBlockchainUser) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await user.updateLastLogin();

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: {
        address: user.address,
        email: user.email,
        role: user.role,
        profile: user.profile,
        isVerified: user.isVerified,
        reputationScore: user.reputationScore
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Blockchain user login (signature-based)
router.post('/blockchain-login', [
  body('address').isEthereumAddress().withMessage('Valid Ethereum address required'),
  body('signature').notEmpty().withMessage('Signature is required'),
  body('message').notEmpty().withMessage('Message is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { address, signature, message } = req.body;

    // Verify signature (this would require ethers.js or web3.js)
    // For now, we'll assume signature verification is done elsewhere
    // In a real implementation, you would verify the signature here

    // Find or create user
    let user = await User.findOne({ 
      address: address.toLowerCase(),
      isActive: true 
    });

    if (!user) {
      // Create new blockchain user
      user = new User({
        address: address.toLowerCase(),
        email: `${address.toLowerCase()}@blockchain.user`,
        role: 'farmer', // Default role, can be updated by regulator
        profile: {
          firstName: 'Blockchain',
          lastName: 'User',
          phone: '',
          location: 'TBD'
        },
        isBlockchainUser: true,
        isVerified: false
      });
      await user.save();
    }

    // Update last login
    await user.updateLastLogin();

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Blockchain login successful',
      token,
      user: {
        address: user.address,
        email: user.email,
        role: user.role,
        profile: user.profile,
        isVerified: user.isVerified,
        reputationScore: user.reputationScore
      }
    });
  } catch (error) {
    console.error('Blockchain login error:', error);
    res.status(500).json({ error: 'Blockchain login failed' });
  }
});

// Get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    res.json({
      user: {
        address: req.user.address,
        email: req.user.email,
        role: req.user.role,
        profile: req.user.profile,
        isVerified: req.user.isVerified,
        reputationScore: req.user.reputationScore,
        isProfileComplete: req.user.isProfileComplete,
        preferences: req.user.preferences
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('profile.firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('profile.lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('profile.phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('profile.location').optional().notEmpty().withMessage('Location cannot be empty'),
  body('profile.bio').optional().isLength({ max: 500 }).withMessage('Bio must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { profile, preferences } = req.body;

    // Update profile
    if (profile) {
      req.user.profile = { ...req.user.profile, ...profile };
    }

    // Update preferences
    if (preferences) {
      req.user.preferences = { ...req.user.preferences, ...preferences };
    }

    await req.user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        address: req.user.address,
        email: req.user.email,
        role: req.user.role,
        profile: req.user.profile,
        isVerified: req.user.isVerified,
        reputationScore: req.user.reputationScore,
        preferences: req.user.preferences
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Refresh token
router.post('/refresh', auth, async (req, res) => {
  try {
    const token = generateToken(req.user);
    res.json({ token });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({ error: 'Failed to refresh token' });
  }
});

// Logout (client-side token removal)
router.post('/logout', auth, async (req, res) => {
  try {
    // In a stateless JWT system, logout is typically handled client-side
    // However, we can implement token blacklisting if needed
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;
