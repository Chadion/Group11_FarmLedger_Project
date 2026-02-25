const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');

const router = express.Router();

// Mock user data
let mockUsers = [
  {
    address: '0x1234567890123456789012345678901234567890',
    email: 'farmer@farmledger.com',
    password: 'password123',
    role: 'farmer',
    profile: {
      firstName: 'John',
      lastName: 'Doe',
      phone: '+255123456789',
      location: 'Arusha, Tanzania'
    },
    isVerified: true,
    reputationScore: 100
  },
  {
    address: '0x0987654321098765432109876543210987654321',
    email: 'inspector@farmledger.com',
    password: 'password123',
    role: 'inspector',
    profile: {
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+255987654321',
      location: 'Dar es Salaam, Tanzania'
    },
    isVerified: true,
    reputationScore: 100
  }
];

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      address: user.address,
      role: user.role 
    },
    process.env.JWT_SECRET || 'farmledger_super_secret_key',
    { expiresIn: '7d' }
  );
};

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
    const user = mockUsers.find(u => u.email === email.toLowerCase());

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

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

// Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'farmledger_super_secret_key');
    const user = mockUsers.find(u => u.address === decoded.address);

    if (!user) {
      return res.status(401).json({ error: 'Invalid token. User not found.' });
    }

    res.json({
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
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Blockchain wallet login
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

    // Find user by wallet address (case insensitive)
    const user = mockUsers.find(u => u.address.toLowerCase() === address.toLowerCase());

    if (!user) {
      return res.status(401).json({ error: 'Wallet address not registered. Use demo addresses: 0x1234567890123456789012345678901234567890 or 0x0987654321098765432109876543210987654321' });
    }

    // Verify signature
    try {
      // For demo addresses, skip signature verification
      const demoAddresses = [
        '0x1234567890123456789012345678901234567890',
        '0x0987654321098765432109876543210987654321'
      ];
      
      if (demoAddresses.includes(address.toLowerCase())) {
        console.log('Demo address detected - skipping signature verification');
      } else {
        // Verify signature for non-demo addresses
        const recoveredAddress = ethers.utils.verifyMessage(message, signature);
        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
          return res.status(401).json({ error: 'Invalid signature' });
        }
        console.log('Signature verified successfully');
      }
    } catch (error) {
      console.error('Signature verification error:', error);
      return res.status(401).json({ error: 'Signature verification failed' });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Wallet login successful',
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
    console.error('Wallet login error:', error);
    res.status(500).json({ error: 'Wallet login failed' });
  }
});

// Register new user
router.post('/register', [
  body('address').isEthereumAddress().withMessage('Valid Ethereum address required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['farmer', 'inspector', 'buyer', 'regulator']).withMessage('Valid role required'),
  body('profile.firstName').notEmpty().withMessage('First name is required'),
  body('profile.lastName').notEmpty().withMessage('Last name is required'),
  body('profile.phone').notEmpty().withMessage('Phone number is required'),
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
    const existingUser = mockUsers.find(u => 
      u.email.toLowerCase() === email.toLowerCase() || 
      u.address.toLowerCase() === address.toLowerCase()
    );

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email or wallet address already exists' });
    }

    // Create new user
    const newUser = {
      address: address.toLowerCase(),
      email: email.toLowerCase(),
      password, // In production, hash this password
      role,
      profile,
      isVerified: false, // New users need verification
      reputationScore: 50 // Starting reputation score
    };

    // Add to mock users array
    mockUsers.push(newUser);

    // Generate token
    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        address: newUser.address,
        email: newUser.email,
        role: newUser.role,
        profile: newUser.profile,
        isVerified: newUser.isVerified,
        reputationScore: newUser.reputationScore
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

module.exports = router;
