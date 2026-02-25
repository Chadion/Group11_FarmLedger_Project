const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all farmers (for regulators)
router.get('/', auth, authorize('regulator'), async (req, res) => {
  try {
    const { page = 1, limit = 10, verified } = req.query;
    const skip = (page - 1) * limit;

    let query = { role: 'farmer' };
    if (verified !== undefined) {
      query.isVerified = verified === 'true';
    }

    const farmers = await User.find(query)
      .select('-password -twoFactorSecret')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      farmers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get farmers error:', error);
    res.status(500).json({ error: 'Failed to fetch farmers' });
  }
});

// Verify farmer
router.put('/:address/verify', auth, authorize('regulator'), async (req, res) => {
  try {
    const { address } = req.params;
    
    const farmer = await User.findOne({ 
      address: address.toLowerCase(), 
      role: 'farmer' 
    });

    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    farmer.isVerified = true;
    await farmer.save();

    res.json({
      message: 'Farmer verified successfully',
      farmer
    });
  } catch (error) {
    console.error('Verify farmer error:', error);
    res.status(500).json({ error: 'Failed to verify farmer' });
  }
});

// Get farmer profile
router.get('/profile/:address', auth, async (req, res) => {
  try {
    const { address } = req.params;
    
    const farmer = await User.findOne({ 
      address: address.toLowerCase(), 
      role: 'farmer' 
    }).select('-password -twoFactorSecret');

    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    res.json({ farmer });
  } catch (error) {
    console.error('Get farmer profile error:', error);
    res.status(500).json({ error: 'Failed to fetch farmer profile' });
  }
});

module.exports = router;
