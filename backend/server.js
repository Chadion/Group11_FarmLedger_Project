require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const { ethers } = require('ethers');
const winston = require('winston');

// Import routes
const authRoutes = require('./routes/auth-simple');
// const farmerRoutes = require('./routes/farmers');
const produceRoutes = require('./routes/produce-simple');
// const inspectionRoutes = require('./routes/inspections');
// const transactionRoutes = require('./routes/transactions');
// const marketRoutes = require('./routes/market');
// const analyticsRoutes = require('./routes/analytics');

// Import blockchain contracts
// const FarmLedger = require('./contracts/FarmLedger.json');
// const PriceOracle = require('./contracts/PriceOracle.json');

// Initialize Express app
const app = express();

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'farmledger-backend' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database connection - commented out for demo
// mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/farmledger', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// })
// .then(() => {
//   logger.info('Connected to MongoDB database');
// })
// .catch((error) => {
//   logger.error('Database connection error:', error);
//   process.exit(1);
// });

logger.info('Starting server without MongoDB (demo mode)');

// Blockchain provider setup
let provider;
let farmLedgerContract;
let priceOracleContract;

async function initializeBlockchain() {
  try {
    // Use Polygon Mumbai for testing, Polygon Mainnet for production
    const networkUrl = process.env.NODE_ENV === 'production' 
      ? process.env.POLYGON_MAINNET_URL 
      : 'http://localhost:8545';

    provider = new ethers.providers.JsonRpcProvider(networkUrl);

    // Contract deployment addresses (these would come from deployment)
    const farmLedgerAddress = process.env.FARMLEDGER_CONTRACT_ADDRESS;
    const priceOracleAddress = process.env.PRICEORACLE_CONTRACT_ADDRESS;

    // Contracts are currently commented out - uncomment when ready
    // if (farmLedgerAddress && priceOracleAddress) {
    //   farmLedgerContract = new ethers.Contract(
    //     farmLedgerAddress,
    //     FarmLedger.abi,
    //     provider
    //   );

    //   priceOracleContract = new ethers.Contract(
    //     priceOracleAddress,
    //     PriceOracle.abi,
    //     provider
    //   );

    //   logger.info('Blockchain contracts initialized successfully');
    // } else {
    //   logger.warn('Contract addresses not found in environment variables');
    // }
    
    logger.info('Blockchain provider initialized. Contracts pending deployment.');
  } catch (error) {
    logger.error('Blockchain initialization error:', error);
  }
}

// Initialize blockchain on startup
initializeBlockchain();

// Make blockchain contracts available to routes
app.use((req, res, next) => {
  req.provider = provider;
  req.farmLedgerContract = farmLedgerContract;
  req.priceOracleContract = priceOracleContract;
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/auth', authRoutes);
// app.use('/api/farmers', farmerRoutes);
app.use('/api/produce', produceRoutes);
// app.use('/api/inspections', inspectionRoutes);
// app.use('/api/transactions', transactionRoutes);
// app.use('/api/market', marketRoutes);
// app.use('/api/analytics', analyticsRoutes);

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: error.message
    });
  }
  
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }
  
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired'
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  // mongoose.connection.close(() => {
  //   logger.info('MongoDB connection closed');
    process.exit(0);
  // });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  // mongoose.connection.close(() => {
  //   logger.info('MongoDB connection closed');
    process.exit(0);
  // });
});

module.exports = app;
