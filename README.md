# FarmLedger - Blockchain-Based Agricultural Quality Assessment and Pricing System

A comprehensive blockchain-based system that ensures transparent, secure, and verifiable agricultural produce quality assessment and pricing, promoting fairness, trust, and accountability in the agricultural supply chain in Tanzania.

## 🌾 Project Overview

FarmLedger addresses long-standing issues in Tanzania's agricultural market including:
- Lack of transparency in produce grading
- Inaccurate quality assessments
- Absence of dependable market price information
- Lack of verification tools for buyers and regulators
- Middlemen interference and dishonest practices
- Paper-based records that are easily altered or lost

## 🏗️ System Architecture

### Blockchain Layer
- **Smart Contracts**: Ethereum/Polygon-based contracts for immutable record-keeping
- **Price Oracle**: Real-time market price feeds with Chainlink integration
- **Digital Identity**: Blockchain-based user authentication and verification

### Backend Layer
- **Node.js/Express**: RESTful API server
- **MongoDB**: Database for off-chain data and metadata
- **JWT Authentication**: Secure user session management
- **IPFS Integration**: Decentralized storage for documents and images

### Frontend Layer
- **React.js**: Modern web application interface
- **Material-UI**: Responsive and accessible UI components
- **Ethers.js**: Blockchain interaction library
- **React Query**: Efficient data fetching and caching

## 🚀 Features

### For Farmers
- ✅ Digital identity creation and verification
- ✅ Produce batch registration with quality metrics
- ✅ Real-time market price visibility
- ✅ Transaction history and earnings tracking
- ✅ Reputation system based on quality

### For Quality Inspectors
- ✅ Mobile-friendly inspection interface
- ✅ Standardized quality assessment tools
- ✅ Photo and document capture
- ✅ Blockchain-verified inspection records

### For Buyers/Traders
- ✅ Transparent produce marketplace
- ✅ Verified quality information
- ✅ Complete traceability from farm to market
- ✅ Fair pricing based on quality grades

### For Regulators
- ✅ Market monitoring and analytics
- ✅ Fraud detection and prevention
- ✅ Compliance enforcement tools
- ✅ Real-time market insights

## 🛠️ Technology Stack

### Blockchain
- **Solidity**: Smart contract development
- **Hardhat**: Development and testing framework
- **Polygon Network**: Cost-effective and scalable blockchain
- **OpenZeppelin**: Secure contract libraries
- **Chainlink**: Reliable price oracle services

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: Authentication tokens
- **Ethers.js**: Ethereum interaction

### Frontend
- **React.js**: User interface library
- **Material-UI**: React component library
- **React Router**: Navigation management
- **React Query**: Server state management
- **Axios**: HTTP client library

### Development Tools
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Jest**: Testing framework
- **Docker**: Containerization

## 📋 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/farmledger.git
cd farmledger
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Configuration
```bash
# Copy environment templates
cp .env.example .env
cp backend/.env.example backend/.env

# Edit environment files with your configuration
nano .env
nano backend/.env
```

### 4. Blockchain Setup
```bash
# Compile smart contracts
npm run compile

# Deploy contracts (testnet)
npm run deploy -- --network polygon_mumbai

# Run local blockchain node (optional)
npm run node
```

### 5. Database Setup
```bash
# Start MongoDB service
sudo systemctl start mongod

# Create database (optional - will be created automatically)
mongo
use farmledger
```

### 6. Start the Application
```bash
# Start backend server
cd backend
npm run dev

# Start frontend application (in new terminal)
cd frontend
npm start
```

## 🧪 Testing

### Smart Contract Tests
```bash
# Run all contract tests
npm test

# Run specific test file
npx hardhat test test/FarmLedger.test.js
```

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📊 System Components

### Smart Contracts

#### FarmLedger.sol
Main contract handling:
- Farmer registration and verification
- Produce batch creation and management
- Quality inspection recording
- Transaction processing
- Role-based access control

#### PriceOracle.sol
Price management contract:
- Real-time price feeds
- Chainlink integration
- Price validation and updates
- Historical price data

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/blockchain-login` - Blockchain signature login
- `GET /api/auth/profile` - Get user profile

#### Produce Management
- `POST /api/produce/batches` - Create produce batch
- `GET /api/produce/batches/my` - Get farmer's batches
- `GET /api/produce/batches/:batchId` - Get batch details
- `GET /api/produce/batches/active` - Get active batches

#### Market & Analytics
- `GET /api/market/prices` - Get market prices
- `GET /api/analytics/statistics` - Get market statistics
- `GET /api/produce/search` - Search produce batches

## 🔐 Security Features

### Blockchain Security
- Immutable transaction records
- Cryptographic verification
- Smart contract audit compliance
- Multi-signature authorization for critical operations

### Application Security
- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting and DDoS protection
- Encrypted data transmission (HTTPS)

## 📱 User Roles & Permissions

### Farmer
- Register and manage produce batches
- View quality inspection results
- Track transactions and earnings
- Update profile information

### Inspector
- Conduct quality inspections
- Upload inspection photos and documents
- Verify produce quality metrics
- Access inspection history

### Buyer
- Browse marketplace listings
- View verified quality information
- Make purchase transactions
- Track order history

### Regulator
- Monitor market activities
- Access comprehensive analytics
- Manage user verifications
- Enforce compliance standards

## 🌍 Deployment

### Development Environment
```bash
# Start development servers
npm run dev
```

### Production Deployment
```bash
# Build frontend
cd frontend
npm run build

# Deploy smart contracts to mainnet
npm run deploy -- --network polygon_mainnet

# Start production server
cd backend
npm start
```

### Docker Deployment
```bash
# Build Docker image
docker build -t farmledger .

# Run container
docker run -p 3000:3000 -p 5000:5000 farmledger
```

## 📈 Monitoring & Analytics

### System Monitoring
- Application performance metrics
- Blockchain transaction monitoring
- Database performance tracking
- Error logging and alerting

### Business Analytics
- Market price trends
- Quality grade distribution
- Transaction volume analysis
- Farmer performance metrics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and inquiries:
- Email: support@farmledger.co.tz
- Website: https://farmledger.co.tz
- Documentation: https://docs.farmledger.co.tz

## 🙏 Acknowledgments

- Tanzania Ministry of Agriculture
- Agricultural stakeholders and farmers
- Open source community
- Blockchain development community

---

**FarmLedger** - Transforming Tanzanian agriculture through blockchain technology 🌱
=======
# Group11_FarmLedger_Project
Block Chain Project
>>>>>>> c424674b959038cf0abbb50473969d58d0f6ce82
