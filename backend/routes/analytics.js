const express = require('express');
const ProduceBatch = require('../models/ProduceBatch');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', auth, authorize('regulator', 'inspector'), async (req, res) => {
  try {
    // Get overall statistics
    const totalBatches = await ProduceBatch.countDocuments();
    const totalFarmers = await User.countDocuments({ role: 'farmer' });
    const totalInspectors = await User.countDocuments({ role: 'inspector' });
    const totalBuyers = await User.countDocuments({ role: 'buyer' });
    
    const inspectedBatches = await ProduceBatch.countDocuments({ isInspected: true });
    const activeBatches = await ProduceBatch.countDocuments({ isActive: true });
    const verifiedFarmers = await User.countDocuments({ role: 'farmer', isVerified: true });

    // Get quality distribution
    const qualityDistribution = await ProduceBatch.aggregate([
      { $match: { isInspected: true } },
      {
        $group: {
          _id: '$grade',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get produce type distribution
    const produceDistribution = await ProduceBatch.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$produceType',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      { $sort: { totalQuantity: -1 } }
    ]);

    // Get monthly trends (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await ProduceBatch.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          batches: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    res.json({
      overview: {
        totalBatches,
        totalFarmers,
        totalInspectors,
        totalBuyers,
        inspectedBatches,
        activeBatches,
        verifiedFarmers,
        inspectionRate: totalBatches > 0 ? (inspectedBatches / totalBatches * 100).toFixed(2) : 0,
        verificationRate: totalFarmers > 0 ? (verifiedFarmers / totalFarmers * 100).toFixed(2) : 0
      },
      qualityDistribution,
      produceDistribution,
      monthlyTrends
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard analytics' });
  }
});

// Get farmer performance analytics
router.get('/farmers', auth, authorize('regulator', 'inspector'), async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'quantity' } = req.query;
    const skip = (page - 1) * limit;

    let sortField = {};
    switch (sortBy) {
      case 'quantity':
        sortField = { totalQuantity: -1 };
        break;
      case 'batches':
        sortField = { batchCount: -1 };
        break;
      case 'quality':
        sortField = { averageGrade: 1 };
        break;
      default:
        sortField = { totalQuantity: -1 };
    }

    const farmerAnalytics = await ProduceBatch.aggregate([
      {
        $match: { isInspected: true }
      },
      {
        $group: {
          _id: '$farmerAddress',
          batchCount: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          averageMoisture: { $avg: '$moistureContent' },
          averageFreshness: { $avg: '$freshnessScore' },
          gradeDistribution: {
            $push: '$grade'
          }
        }
      },
      {
        $addFields: {
          averageGrade: {
            $switch: {
              branches: [
                { case: { $eq: [{ $arrayElemAt: ['$gradeDistribution', 0] }, 'A'] }, then: 1 },
                { case: { $eq: [{ $arrayElemAt: ['$gradeDistribution', 0] }, 'B'] }, then: 2 },
                { case: { $eq: [{ $arrayElemAt: ['$gradeDistribution', 0] }, 'C'] }, then: 3 },
                { case: { $eq: [{ $arrayElemAt: ['$gradeDistribution', 0] }, 'D'] }, then: 4 }
              ],
              default: 5
            }
          }
        }
      },
      { $sort: sortField },
      { $skip: skip },
      { $limit: parseInt(limit) }
    ]);

    // Get farmer details
    const farmerAddresses = farmerAnalytics.map(f => f._id);
    const farmers = await User.find({ 
      address: { $in: farmerAddresses },
      role: 'farmer' 
    }).select('address profile isVerified reputationScore');

    // Combine analytics with farmer details
    const result = farmerAnalytics.map(analytics => {
      const farmer = farmers.find(f => f.address === analytics._id);
      return {
        ...analytics,
        farmerDetails: farmer || null
      };
    });

    const total = await ProduceBatch.aggregate([
      { $match: { isInspected: true } },
      { $group: { _id: '$farmerAddress' } },
      { $count: 'total' }
    ]);

    res.json({
      farmers: result,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total[0]?.total || 0,
        pages: Math.ceil((total[0]?.total || 0) / limit)
      }
    });
  } catch (error) {
    console.error('Get farmer analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch farmer analytics' });
  }
});

// Get quality metrics analytics
router.get('/quality', auth, authorize('regulator', 'inspector'), async (req, res) => {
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

    // Quality trends over time
    const qualityTrends = await ProduceBatch.aggregate([
      {
        $match: {
          inspectionDate: { $gte: startDate },
          isInspected: true
        }
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$inspectionDate'
              }
            },
            grade: '$grade'
          },
          count: { $sum: 1 },
          averageMoisture: { $avg: '$moistureContent' },
          averageFreshness: { $avg: '$freshnessScore' }
        }
      },
      {
        $sort: { '_id.date': 1 }
      }
    ]);

    // Quality metrics by produce type
    const qualityByProduce = await ProduceBatch.aggregate([
      { $match: { isInspected: true } },
      {
        $group: {
          _id: '$produceType',
          totalBatches: { $sum: 1 },
          gradeDistribution: {
            $push: '$grade'
          },
          averageMoisture: { $avg: '$moistureContent' },
          averageFreshness: { $avg: '$freshnessScore' }
        }
      },
      {
        $addFields: {
          gradeA: {
            $size: {
              $filter: {
                input: '$gradeDistribution',
                cond: { $eq: ['$$this', 'A'] }
              }
            }
          },
          gradeB: {
            $size: {
              $filter: {
                input: '$gradeDistribution',
                cond: { $eq: ['$$this', 'B'] }
              }
            }
          },
          gradeC: {
            $size: {
              $filter: {
                input: '$gradeDistribution',
                cond: { $eq: ['$$this', 'C'] }
              }
            }
          },
          gradeD: {
            $size: {
              $filter: {
                input: '$gradeDistribution',
                cond: { $eq: ['$$this', 'D'] }
              }
            }
          },
          rejected: {
            $size: {
              $filter: {
                input: '$gradeDistribution',
                cond: { $eq: ['$$this', 'REJECTED'] }
              }
            }
          }
        }
      },
      {
        $addFields: {
          qualityScore: {
            $add: [
              { $multiply: ['$gradeA', 100] },
              { $multiply: ['$gradeB', 80] },
              { $multiply: ['$gradeC', 60] },
              { $multiply: ['$gradeD', 40] }
            ]
          }
        }
      },
      { $sort: { qualityScore: -1 } }
    ]);

    res.json({
      qualityTrends,
      qualityByProduce,
      period,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get quality analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch quality analytics' });
  }
});

module.exports = router;
