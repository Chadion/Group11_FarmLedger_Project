const express = require('express');
const { body, validationResult } = require('express-validator');
const ProduceBatch = require('../models/ProduceBatch');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get transactions for current user
router.get('/my', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    
    if (req.user.role === 'farmer') {
      query['farmerAddress'] = req.user.address;
    } else if (req.user.role === 'buyer') {
      query['transactionHistory.buyerAddress'] = req.user.address;
    }

    const batches = await ProduceBatch.find(query)
      .select('batchId produceType farmerAddress transactionHistory')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Flatten transactions
    const transactions = [];
    batches.forEach(batch => {
      batch.transactionHistory.forEach(tx => {
        transactions.push({
          ...tx.toObject(),
          batchId: batch.batchId,
          produceType: batch.produceType,
          farmerAddress: batch.farmerAddress
        });
      });
    });

    // Sort by transaction date
    transactions.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));

    const total = transactions.length;

    res.json({
      transactions: transactions.slice(skip, skip + parseInt(limit)),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Create transaction
router.post('/', auth, authorize('buyer'), [
  body('batchId').isNumeric().withMessage('Valid batch ID required'),
  body('quantity').isNumeric().withMessage('Quantity must be a number'),
  body('pricePerKg').isNumeric().withMessage('Price per kg must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { batchId, quantity, pricePerKg } = req.body;

    const batch = await ProduceBatch.findOne({ 
      batchId: parseInt(batchId),
      isActive: true,
      isInspected: true 
    });

    if (!batch) {
      return res.status(404).json({ error: 'Batch not found or not available' });
    }

    if (batch.remainingQuantity < quantity) {
      return res.status(400).json({ error: 'Insufficient quantity available' });
    }

    const totalPrice = quantity * pricePerKg;

    // Create transaction record
    const transactionData = {
      transactionId: Date.now(), // Simple ID generation
      buyerAddress: req.user.address,
      quantity,
      pricePerKg,
      totalPrice,
      transactionDate: new Date(),
      transactionHash: ''
    };

    await batch.addTransaction(transactionData);

    // If blockchain contract is available, create transaction on blockchain
    if (req.farmLedgerContract) {
      try {
        const tx = await req.farmLedgerContract.createTransaction(
          batchId,
          req.user.address,
          quantity,
          pricePerKg
        );
        
        transactionData.transactionHash = tx.hash;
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

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction: transactionData
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// Complete transaction
router.put('/:transactionId/complete', auth, [
  body('transactionHash').notEmpty().withMessage('Transaction hash is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { transactionId } = req.params;
    const { transactionHash } = req.body;

    // Find batch containing this transaction
    const batch = await ProduceBatch.findOne({
      'transactionHistory.transactionId': parseInt(transactionId)
    });

    if (!batch) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Update transaction
    const transaction = batch.transactionHistory.id(transactionId);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Check authorization
    const canComplete = 
      batch.farmerAddress === req.user.address ||
      transaction.buyerAddress === req.user.address;

    if (!canComplete) {
      return res.status(403).json({ error: 'Access denied' });
    }

    transaction.transactionHash = transactionHash;
    await batch.save();

    // If blockchain contract is available, complete transaction on blockchain
    if (req.farmLedgerContract) {
      try {
        await req.farmLedgerContract.completeTransaction(
          transactionId,
          transactionHash
        );
      } catch (blockchainError) {
        console.error('Blockchain completion error:', blockchainError);
      }
    }

    res.json({
      message: 'Transaction completed successfully',
      transaction
    });
  } catch (error) {
    console.error('Complete transaction error:', error);
    res.status(500).json({ error: 'Failed to complete transaction' });
  }
});

module.exports = router;
