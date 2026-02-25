const express = require('express');
const { body, validationResult } = require('express-validator');
// const ProduceBatch = require('../models/ProduceBatch');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Create new produce batch
router.post('/batches', auth, authorize('farmer'), [
  body('category').isIn(['GRAINS', 'VEGETABLES', 'FRUITS', 'LEGUMES', 'SPICES', 'OTHER']).withMessage('Valid category required'),
  body('produceType').notEmpty().withMessage('Produce type is required'),
  body('quantity').isNumeric().withMessage('Quantity must be a number'),
  body('farmLocation').notEmpty().withMessage('Farm location is required'),
  body('coordinates.latitude').optional().isFloat().withMessage('Valid latitude required'),
  body('coordinates.longitude').optional().isFloat().withMessage('Valid longitude required'),
  body('farmingPractices.isOrganic').optional().isBoolean().withMessage('Must be boolean'),
  body('farmingPractices.pesticidesUsed').optional().isBoolean().withMessage('Must be boolean')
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
      coordinates,
      farmingPractices,
      ipfsHash
    } = req.body;

    // Create produce batch
    const produceBatch = new ProduceBatch({
      farmerAddress: req.user.address,
      category,
      produceType,
      quantity,
      harvestDate: new Date(),
      farmLocation,
      coordinates,
      farmingPractices: farmingPractices || {},
      ipfsHash
    });

    await produceBatch.save();

    // If blockchain contract is available, create batch on blockchain
    if (req.farmLedgerContract) {
      try {
        const tx = await req.farmLedgerContract.createProduceBatch(
          category,
          produceType,
          quantity,
          farmLocation,
          ipfsHash || ''
        );
        
        // Update blockchain metadata
        produceBatch.metadata.blockchainTxHash = tx.hash;
        produceBatch.metadata.syncStatus = 'synced';
        produceBatch.metadata.lastSynced = new Date();
        await produceBatch.save();
      } catch (blockchainError) {
        console.error('Blockchain sync error:', blockchainError);
        produceBatch.metadata.syncStatus = 'failed';
        await produceBatch.save();
      }
    }

    res.status(201).json({
      message: 'Produce batch created successfully',
      batch: produceBatch
    });
  } catch (error) {
    console.error('Create batch error:', error);
    res.status(500).json({ error: 'Failed to create produce batch' });
  }
});

// Get all batches for current farmer
router.get('/batches/my', auth, authorize('farmer'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'all' } = req.query;
    const skip = (page - 1) * limit;

    let query = { farmerAddress: req.user.address };
    
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const batches = await ProduceBatch.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ProduceBatch.countDocuments(query);

    res.json({
      batches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get farmer batches error:', error);
    res.status(500).json({ error: 'Failed to fetch batches' });
  }
});

// Get batch details by ID
router.get('/batches/:batchId', auth, async (req, res) => {
  try {
    const { batchId } = req.params;

    const batch = await ProduceBatch.findOne({ batchId: parseInt(batchId) });

    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    // Check authorization - only farmer owner, inspectors, regulators, or buyers can view
    const canView = 
      batch.farmerAddress === req.user.address ||
      req.user.role === 'inspector' ||
      req.user.role === 'regulator' ||
      req.user.role === 'buyer';

    if (!canView) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ batch });
  } catch (error) {
    console.error('Get batch error:', error);
    res.status(500).json({ error: 'Failed to fetch batch' });
  }
});

// Get all active batches (for buyers and regulators)
router.get('/batches/active', auth, authorize('buyer', 'regulator', 'inspector'), async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      produceType, 
      grade,
      minPrice,
      maxPrice 
    } = req.query;
    
    const skip = (page - 1) * limit;

    let query = { 
      isActive: true, 
      isInspected: true 
    };

    if (category) {
      query.category = category;
    }

    if (produceType) {
      query.produceType = new RegExp(produceType, 'i');
    }

    if (grade) {
      query.grade = grade;
    }

    const batches = await ProduceBatch.find(query)
      .sort({ harvestDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ProduceBatch.countDocuments(query);

    res.json({
      batches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get active batches error:', error);
    res.status(500).json({ error: 'Failed to fetch active batches' });
  }
});

// Update batch (add images, certifications)
router.put('/batches/:batchId', auth, authorize('farmer'), [
  body('images').optional().isArray().withMessage('Images must be an array'),
  body('certifications').optional().isArray().withMessage('Certifications must be an array')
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
    const { images, certifications } = req.body;

    const batch = await ProduceBatch.findOne({ 
      batchId: parseInt(batchId),
      farmerAddress: req.user.address 
    });

    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    // Add images
    if (images && Array.isArray(images)) {
      for (const image of images) {
        await batch.addImage(image.url, image.caption);
      }
    }

    // Add certifications
    if (certifications && Array.isArray(certifications)) {
      for (const cert of certifications) {
        await batch.addCertification(cert);
      }
    }

    await batch.save();

    res.json({
      message: 'Batch updated successfully',
      batch
    });
  } catch (error) {
    console.error('Update batch error:', error);
    res.status(500).json({ error: 'Failed to update batch' });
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
    console.error('Get statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Search produce batches
router.get('/search', auth, async (req, res) => {
  try {
    const { 
      q, 
      category, 
      grade, 
      location,
      page = 1, 
      limit = 10 
    } = req.query;
    
    const skip = (page - 1) * limit;

    let query = { 
      isActive: true, 
      isInspected: true 
    };

    if (q) {
      query.$or = [
        { produceType: new RegExp(q, 'i') },
        { farmLocation: new RegExp(q, 'i') }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (grade) {
      query.grade = grade;
    }

    if (location) {
      query.farmLocation = new RegExp(location, 'i');
    }

    const batches = await ProduceBatch.find(query)
      .sort({ harvestDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ProduceBatch.countDocuments(query);

    res.json({
      batches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Search batches error:', error);
    res.status(500).json({ error: 'Failed to search batches' });
  }
});

// Get batch traceability
router.get('/batches/:batchId/traceability', auth, async (req, res) => {
  try {
    const { batchId } = req.params;

    const batch = await ProduceBatch.findOne({ 
      batchId: parseInt(batchId) 
    }).populate('farmerAddress', 'profile');

    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    // Build traceability information
    const traceability = {
      batch: {
        batchId: batch.batchId,
        produceType: batch.produceType,
        category: batch.category,
        quantity: batch.quantity,
        harvestDate: batch.harvestDate,
        farmLocation: batch.farmLocation,
        coordinates: batch.coordinates
      },
      farmer: {
        address: batch.farmerAddress,
        name: batch.farmerAddress.profile?.fullName || 'Unknown',
        location: batch.farmerAddress.profile?.location || 'Unknown'
      },
      quality: {
        grade: batch.grade,
        moistureContent: batch.moistureContent,
        freshnessScore: batch.freshnessScore,
        inspectionDate: batch.inspectionDate,
        inspectedBy: batch.inspectedBy,
        inspectionNotes: batch.inspectionNotes
      },
      farming: {
        isOrganic: batch.farmingPractices.isOrganic,
        pesticidesUsed: batch.farmingPractices.pesticidesUsed,
        fertilizerType: batch.farmingPractices.fertilizerType,
        irrigationMethod: batch.farmingPractices.irrigationMethod,
        soilType: batch.farmingPractices.soilType
      },
      certifications: batch.certifications,
      images: batch.images,
      transactionHistory: batch.transactionHistory,
      blockchain: {
        txHash: batch.metadata.blockchainTxHash,
        syncStatus: batch.metadata.syncStatus,
        lastSynced: batch.metadata.lastSynced
      }
    };

    res.json({ traceability });
  } catch (error) {
    console.error('Get traceability error:', error);
    res.status(500).json({ error: 'Failed to fetch traceability information' });
  }
});

module.exports = router;
