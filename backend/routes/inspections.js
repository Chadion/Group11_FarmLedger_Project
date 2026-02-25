const express = require('express');
const { body, validationResult } = require('express-validator');
const ProduceBatch = require('../models/ProduceBatch');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get inspections for inspector
router.get('/my', auth, authorize('inspector'), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const batches = await ProduceBatch.find({ 
      inspectedBy: req.user.address 
    })
    .sort({ inspectionDate: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const total = await ProduceBatch.countDocuments({ 
      inspectedBy: req.user.address 
    });

    res.json({
      inspections: batches,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get inspections error:', error);
    res.status(500).json({ error: 'Failed to fetch inspections' });
  }
});

// Get pending inspections
router.get('/pending', auth, authorize('inspector'), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const batches = await ProduceBatch.find({ 
      isInspected: false,
      isActive: true 
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const total = await ProduceBatch.countDocuments({ 
      isInspected: false,
      isActive: true 
    });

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
    console.error('Get pending inspections error:', error);
    res.status(500).json({ error: 'Failed to fetch pending inspections' });
  }
});

// Conduct inspection
router.post('/:batchId', auth, authorize('inspector'), [
  body('grade').isIn(['A', 'B', 'C', 'D', 'REJECTED']).withMessage('Valid grade required'),
  body('moistureContent').isFloat({ min: 0, max: 100 }).withMessage('Moisture content must be between 0 and 100'),
  body('freshnessScore').isInt({ min: 1, max: 100 }).withMessage('Freshness score must be between 1 and 100'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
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
    const { grade, moistureContent, freshnessScore, notes, qualityMetrics } = req.body;

    const batch = await ProduceBatch.findOne({ 
      batchId: parseInt(batchId),
      isInspected: false,
      isActive: true 
    });

    if (!batch) {
      return res.status(404).json({ error: 'Batch not found or already inspected' });
    }

    // Update batch with inspection results
    await batch.updateQualityGrade(grade, {
      inspectedBy: req.user.address,
      notes,
      moistureContent,
      freshnessScore,
      qualityMetrics
    });

    // If blockchain contract is available, record inspection on blockchain
    if (req.farmLedgerContract) {
      try {
        const tx = await req.farmLedgerContract.conductQualityInspection(
          batchId,
          grade,
          moistureContent,
          freshnessScore,
          notes || ''
        );
        
        batch.metadata.blockchainTxHash = tx.hash;
        batch.metadata.syncStatus = 'synced';
        batch.metadata.lastSynced = new Date();
        await batch.save();
      } catch (blockchainError) {
        console.error('Blockchain sync error:', blockchainError);
        batch.metadata.syncStatus = 'failed';
        await batch.save();
      }
    }

    res.json({
      message: 'Inspection completed successfully',
      batch
    });
  } catch (error) {
    console.error('Conduct inspection error:', error);
    res.status(500).json({ error: 'Failed to conduct inspection' });
  }
});

module.exports = router;
