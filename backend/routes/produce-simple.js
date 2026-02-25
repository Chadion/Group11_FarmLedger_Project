const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Mock data for demo
let mockBatches = [
  {
    batchId: 1,
    farmerAddress: '0x1234567890123456789012345678901234567890',
    category: 'GRAINS',
    produceType: 'maize',
    quantity: 1000,
    harvestDate: new Date(),
    farmLocation: 'Arusha, Tanzania',
    grade: 'A',
    moistureContent: 12,
    freshnessScore: 85,
    isInspected: true,
    inspectedBy: '0x0987654321098765432109876543210987654321',
    inspectionDate: new Date(),
    isActive: true
  }
];

// Create new produce batch
router.post('/batches', auth, authorize('farmer'), [
  body('category').isIn(['GRAINS', 'VEGETABLES', 'FRUITS', 'LEGUMES', 'SPICES', 'OTHER']).withMessage('Valid category required'),
  body('produceType').notEmpty().withMessage('Produce type is required'),
  body('quantity').isNumeric().withMessage('Quantity must be a number'),
  body('farmLocation').notEmpty().withMessage('Farm location is required'),
  body('harvestDate').isISO8601().withMessage('Valid harvest date required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const {
      category,
      produceType,
      quantity,
      farmLocation,
      harvestDate,
      moistureContent,
      freshnessScore,
      description,
      farmingMethods,
      certifications,
      ipfsHash,
      farmerAddress,
    } = req.body;

    // Create new batch
    const newBatch = {
      batchId: mockBatches.length + 1,
      farmerAddress: farmerAddress || req.user.address,
      category,
      produceType,
      quantity: parseFloat(quantity),
      harvestDate: new Date(harvestDate),
      farmLocation,
      grade: 'PENDING', // Will be set after inspection
      moistureContent: moistureContent ? parseFloat(moistureContent) : 0,
      freshnessScore: freshnessScore ? parseFloat(freshnessScore) : 0,
      description: description || '',
      farmingMethods: farmingMethods || '',
      certifications: certifications || [],
      ipfsHash: ipfsHash || '',
      isInspected: false,
      inspectedBy: null,
      inspectionDate: null,
      isActive: true,
      createdAt: new Date(),
    };

    // Add to mock data
    mockBatches.push(newBatch);

    res.status(201).json({
      message: 'Batch created successfully',
      batch: newBatch,
    });
  } catch (error) {
    console.error('Batch creation error:', error);
    res.status(500).json({ error: 'Failed to create batch' });
  }
});

// Get all batches
router.get('/batches', async (req, res) => {
  try {
    const { category, grade, farmer } = req.query;
    
    let filteredBatches = [...mockBatches];
    
    if (category) {
      filteredBatches = filteredBatches.filter(batch => batch.category === category);
    }
    
    if (grade) {
      filteredBatches = filteredBatches.filter(batch => batch.grade === grade);
    }
    
    if (farmer) {
      filteredBatches = filteredBatches.filter(batch => batch.farmerAddress === farmer);
    }

    res.json({
      batches: filteredBatches,
      total: filteredBatches.length,
    });
  } catch (error) {
    console.error('Get batches error:', error);
    res.status(500).json({ error: 'Failed to fetch batches' });
  }
});

// Get farmer's batches
router.get('/batches/my', auth, authorize('farmer'), async (req, res) => {
  try {
    const farmerBatches = mockBatches.filter(
      batch => batch.farmerAddress === req.user.address
    );

    res.json({
      batches: farmerBatches,
      total: farmerBatches.length,
    });
  } catch (error) {
    console.error('Get farmer batches error:', error);
    res.status(500).json({ error: 'Failed to fetch farmer batches' });
  }
});

// Get batch details
router.get('/batches/:batchId', async (req, res) => {
  try {
    const { batchId } = req.params;
    const batch = mockBatches.find(b => b.batchId === parseInt(batchId));
    
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    res.json({ batch });
  } catch (error) {
    console.error('Get batch details error:', error);
    res.status(500).json({ error: 'Failed to fetch batch details' });
  }
});

// Update batch (for inspection)
router.put('/batches/:batchId/inspect', auth, authorize('inspector'), [
  body('grade').isIn(['A', 'B', 'C', 'D', 'REJECTED']).withMessage('Valid grade required'),
  body('moistureContent').isNumeric().withMessage('Moisture content must be a number'),
  body('freshnessScore').isNumeric().withMessage('Freshness score must be a number'),
  body('notes').notEmpty().withMessage('Inspection notes are required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { batchId } = req.params;
    const { grade, moistureContent, freshnessScore, notes } = req.body;
    
    const batchIndex = mockBatches.findIndex(b => b.batchId === parseInt(batchId));
    
    if (batchIndex === -1) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    // Update batch with inspection results
    mockBatches[batchIndex] = {
      ...mockBatches[batchIndex],
      grade,
      moistureContent: parseFloat(moistureContent),
      freshnessScore: parseFloat(freshnessScore),
      isInspected: true,
      inspectedBy: req.user.address,
      inspectionDate: new Date(),
      inspectionNotes: notes,
    };

    res.json({
      message: 'Inspection completed successfully',
      batch: mockBatches[batchIndex],
    });
  } catch (error) {
    console.error('Batch inspection error:', error);
    res.status(500).json({ error: 'Failed to update batch' });
  }
});

// Get market prices
router.get('/market/prices', async (req, res) => {
  try {
    // Mock market prices
    const marketPrices = [
      { produceType: 'Tomatoes', price: 2.50, grade: 'A', category: 'VEGETABLES' },
      { produceType: 'Maize', price: 1.80, grade: 'A', category: 'GRAINS' },
      { produceType: 'Potatoes', price: 1.20, grade: 'B', category: 'VEGETABLES' },
      { produceType: 'Bananas', price: 1.50, grade: 'A', category: 'FRUITS' },
      { produceType: 'Coffee', price: 5.00, grade: 'A', category: 'OTHER' },
      { produceType: 'Onions', price: 0.90, grade: 'B', category: 'VEGETABLES' },
      { produceType: 'Rice', price: 0.80, grade: 'B', category: 'GRAINS' },
      { produceType: 'Wheat', price: 0.60, grade: 'C', category: 'GRAINS' },
      { produceType: 'Beans', price: 1.10, grade: 'A', category: 'LEGUMES' },
      { produceType: 'Lentils', price: 1.30, grade: 'B', category: 'LEGUMES' },
    ];

    res.json({ prices: marketPrices });
  } catch (error) {
    console.error('Get market prices error:', error);
    res.status(500).json({ error: 'Failed to fetch market prices' });
  }
});

// Create transaction
router.post('/transactions', auth, authorize('buyer'), [
  body('batchId').isNumeric().withMessage('Valid batch ID required'),
  body('quantity').isNumeric().withMessage('Valid quantity required'),
  body('pricePerKg').isNumeric().withMessage('Valid price required'),
  body('deliveryLocation').notEmpty().withMessage('Delivery location required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { batchId, quantity, pricePerKg, deliveryLocation } = req.body;
    
    const batch = mockBatches.find(b => b.batchId === parseInt(batchId));
    
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    
    if (!batch.isInspected) {
      return res.status(400).json({ error: 'Batch must be inspected before transaction' });
    }
    
    if (quantity > batch.quantity) {
      return res.status(400).json({ error: 'Insufficient quantity available' });
    }

    // Create transaction
    const transaction = {
      transactionId: `TRANS-${Date.now()}`,
      batchId: parseInt(batchId),
      buyerAddress: req.user.address,
      sellerAddress: batch.farmerAddress,
      quantity: parseFloat(quantity),
      pricePerKg: parseFloat(pricePerKg),
      totalPrice: parseFloat(quantity) * parseFloat(pricePerKg),
      deliveryLocation,
      status: 'pending',
      createdAt: new Date(),
    };

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction,
    });
  } catch (error) {
    console.error('Transaction creation error:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

module.exports = router;
