const mongoose = require('mongoose');

const produceBatchSchema = new mongoose.Schema({
  batchId: {
    type: Number,
    required: true,
    unique: true
  },
  farmerAddress: {
    type: String,
    required: true,
    ref: 'User'
  },
  category: {
    type: String,
    enum: ['GRAINS', 'VEGETABLES', 'FRUITS', 'LEGUMES', 'SPICES', 'OTHER'],
    required: true
  },
  produceType: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  harvestDate: {
    type: Date,
    required: true
  },
  farmLocation: {
    type: String,
    required: true
  },
  coordinates: {
    latitude: { type: Number },
    longitude: { type: Number }
  },
  grade: {
    type: String,
    enum: ['A', 'B', 'C', 'D', 'REJECTED'],
    default: 'REJECTED'
  },
  moistureContent: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  freshnessScore: {
    type: Number,
    min: 1,
    max: 100,
    default: 0
  },
  isInspected: {
    type: Boolean,
    default: false
  },
  inspectedBy: {
    type: String,
    ref: 'User'
  },
  inspectionDate: {
    type: Date
  },
  inspectionNotes: {
    type: String
  },
  ipfsHash: {
    type: String,
    trim: true
  },
  images: [{
    url: String,
    caption: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  certifications: [{
    name: String,
    issuer: String,
    issuedDate: Date,
    expiryDate: Date,
    certificateUrl: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  transactionHistory: [{
    transactionId: Number,
    buyerAddress: String,
    quantity: Number,
    pricePerKg: Number,
    totalPrice: Number,
    transactionDate: Date,
    transactionHash: String
  }],
  qualityMetrics: {
    color: { type: String },
    size: { type: String },
    weight: { type: Number },
    appearance: { type: String },
    taste: { type: String },
    shelfLife: { type: Number }, // in days
    storageConditions: { type: String }
  },
  farmingPractices: {
    isOrganic: { type: Boolean, default: false },
    pesticidesUsed: { type: Boolean, default: false },
    fertilizerType: { type: String },
    irrigationMethod: { type: String },
    soilType: { type: String },
    climateConditions: { type: String }
  },
  metadata: {
    blockchainTxHash: String,
    lastSynced: Date,
    syncStatus: {
      type: String,
      enum: ['pending', 'synced', 'failed'],
      default: 'pending'
    }
  }
}, {
  timestamps: true
});

// Indexes
produceBatchSchema.index({ batchId: 1 });
produceBatchSchema.index({ farmerAddress: 1 });
produceBatchSchema.index({ category: 1 });
produceBatchSchema.index({ produceType: 1 });
produceBatchSchema.index({ grade: 1 });
produceBatchSchema.index({ isInspected: 1 });
produceBatchSchema.index({ isActive: 1 });
produceBatchSchema.index({ harvestDate: -1 });

// Compound indexes
produceBatchSchema.index({ farmerAddress, isActive: 1 });
produceBatchSchema.index({ category, grade: 1 });
produceBatchSchema.index({ produceType, isInspected: 1 });

// Virtual fields
produceBatchSchema.virtual('remainingQuantity').get(function() {
  const soldQuantity = this.transactionHistory.reduce((total, tx) => total + tx.quantity, 0);
  return Math.max(0, this.quantity - soldQuantity);
});

produceBatchSchema.virtual('averagePrice').get(function() {
  if (this.transactionHistory.length === 0) return 0;
  const totalRevenue = this.transactionHistory.reduce((total, tx) => total + tx.totalPrice, 0);
  const totalSold = this.transactionHistory.reduce((total, tx) => total + tx.quantity, 0);
  return totalSold > 0 ? totalRevenue / totalSold : 0;
});

produceBatchSchema.virtual('isSoldOut').get(function() {
  return this.remainingQuantity === 0;
});

// Instance methods
produceBatchSchema.methods.addTransaction = function(transactionData) {
  this.transactionHistory.push(transactionData);
  if (this.remainingQuantity === 0) {
    this.isActive = false;
  }
  return this.save();
};

produceBatchSchema.methods.updateQualityGrade = function(grade, inspectionData) {
  this.grade = grade;
  this.isInspected = true;
  this.inspectionDate = new Date();
  this.inspectedBy = inspectionData.inspectedBy;
  this.inspectionNotes = inspectionData.notes;
  this.moistureContent = inspectionData.moistureContent;
  this.freshnessScore = inspectionData.freshnessScore;
  
  if (inspectionData.qualityMetrics) {
    this.qualityMetrics = { ...this.qualityMetrics, ...inspectionData.qualityMetrics };
  }
  
  return this.save();
};

produceBatchSchema.methods.addImage = function(imageUrl, caption) {
  this.images.push({
    url: imageUrl,
    caption: caption,
    uploadedAt: new Date()
  });
  return this.save();
};

produceBatchSchema.methods.addCertification = function(certificationData) {
  this.certifications.push(certificationData);
  return this.save();
};

// Static methods
produceBatchSchema.statics.findByFarmer = function(farmerAddress, options = {}) {
  const query = { farmerAddress, isActive: options.active !== false };
  return this.find(query).sort({ createdAt: -1 });
};

produceBatchSchema.statics.findActiveBatches = function(category = null) {
  const query = { isActive: true, isInspected: true };
  if (category) {
    query.category = category;
  }
  return this.find(query).sort({ harvestDate: -1 });
};

produceBatchSchema.statics.findByProduceType = function(produceType) {
  return this.find({ 
    produceType: new RegExp(produceType, 'i'), 
    isActive: true 
  }).sort({ harvestDate: -1 });
};

produceBatchSchema.statics.getMarketStatistics = function() {
  return this.aggregate([
    { $match: { isActive: true, isInspected: true } },
    {
      $group: {
        _id: {
          category: '$category',
          produceType: '$produceType',
          grade: '$grade'
        },
        totalBatches: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        averageMoisture: { $avg: '$moistureContent' },
        averageFreshness: { $avg: '$freshnessScore' }
      }
    },
    { $sort: { '_id.category': 1, '_id.produceType': 1 } }
  ]);
};

// Pre-save middleware
produceBatchSchema.pre('save', function(next) {
  if (this.isNew) {
    // Generate unique batch ID if not provided
    if (!this.batchId) {
      return this.constructor.findOne({}, {}, { sort: { batchId: -1 } })
        .then(lastBatch => {
          this.batchId = lastBatch ? lastBatch.batchId + 1 : 1;
          next();
        })
        .catch(next);
    }
  }
  next();
});

module.exports = mongoose.model('ProduceBatch', produceBatchSchema);
