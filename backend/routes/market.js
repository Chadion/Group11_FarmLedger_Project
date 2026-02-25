const express = require('express');
const { body, validationResult } = require('express-validator');
const ProduceBatch = require('../models/ProduceBatch');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get market prices
router.get('/prices', auth, async (req, res) => {
  try {
    // For now, return static prices. In production, this would integrate with PriceOracle
    const prices = [
      { produceType: 'maize', grade: 'A', pricePerKg: 0.50, currency: 'USD' },
      { produceType: 'maize', grade: 'B', pricePerKg: 0.40, currency: 'USD' },
      { produceType: 'maize', grade: 'C', pricePerKg: 0.30, currency: 'USD' },
      { produceType: 'tomatoes', grade: 'A', pricePerKg: 1.20, currency: 'USD' },
      { produceType: 'tomatoes', grade: 'B', pricePerKg: 1.00, currency: 'USD' },
      { produceType: 'tomatoes', grade: 'C', pricePerKg: 0.80, currency: 'USD' },
      { produceType: 'onions', grade: 'A', pricePerKg: 0.90, currency: 'USD' },
      { produceType: 'onions', grade: 'B', pricePerKg: 0.70, currency: 'USD' },
      { produceType: 'onions', grade: 'C', pricePerKg: 0.50, currency: 'USD' },
    ];

    res.json({ prices });
  } catch (error) {
    console.error('Get market prices error:', error);
    res.status(500).json({ error: 'Failed to fetch market prices' });
  }
});

// Update market price (regulators only)
router.put('/prices', auth, authorize('regulator'), [
  body('produceType').notEmpty().withMessage('Produce type is required'),
  body('grade').isIn(['A', 'B', 'C', 'D', 'REJECTED']).withMessage('Valid grade required'),
  body('pricePerKg').isNumeric().withMessage('Price must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { produceType, grade, pricePerKg } = req.body;

    // If blockchain contract is available, update price on blockchain
    if (req.farmLedgerContract) {
      try {
        const categoryMap = {
          'maize': 0, // GRAINS
          'tomatoes': 1, // VEGETABLES
          'onions': 1, // VEGETABLES
          'potatoes': 1, // VEGETABLES
          'bananas': 2, // FRUITS
          'mangoes': 2, // FRUITS
          'oranges': 2, // FRUITS
          'beans': 3, // LEGUMES
          'lentils': 3, // LEGUMES
          'coffee': 4, // SPICES
        };

        const gradeMap = {
          'A': 0,
          'B': 1,
          'C': 2,
          'D': 3,
          'REJECTED': 4
        };

        const category = categoryMap[produceType.toLowerCase()] || 5; // OTHER
        const gradeValue = gradeMap[grade];

        const priceInWei = ethers.utils.parseUnits(pricePerKg.toString(), 'ether');
        
        await req.farmLedgerContract.updateMarketPrice(
          category,
          produceType,
          gradeValue,
          priceInWei
        );
      } catch (blockchainError) {
        console.error('Blockchain price update error:', blockchainError);
      }
    }

    res.json({
      message: 'Market price updated successfully',
      produceType,
      grade,
      pricePerKg
    });
  } catch (error) {
    console.error('Update market price error:', error);
    res.status(500).json({ error: 'Failed to update market price' });
  }
});

// Get market statistics
router.get('/statistics', auth, authorize('regulator', 'inspector'), async (req, res) => {
  try {
    const statistics = await ProduceBatch.getMarketStatistics();
    
    res.json({
      statistics,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get market statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch market statistics' });
  }
});

// Get market trends
router.get('/trends', auth, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get trends data
    const trends = await ProduceBatch.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          isInspected: true
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
            produceType: '$produceType',
            grade: '$grade'
          },
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          averageMoisture: { $avg: '$moistureContent' },
          averageFreshness: { $avg: '$freshnessScore' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    res.json({
      trends,
      period,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get market trends error:', error);
    res.status(500).json({ error: 'Failed to fetch market trends' });
  }
});

module.exports = router;
