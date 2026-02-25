// FarmLedger ABI - Simplified for frontend integration
const FARMLEDGER_ABI = [
  // View functions
  "function getBatchDetails(uint256 _batchId) external view returns (address farmerAddress, uint8 category, string produceType, uint256 quantity, uint8 grade, bool isInspected, bool isActive)",
  "function getFarmerBatches(address _farmerAddress) external view returns (uint256[] memory)",
  "function getActiveBatches() external view returns (uint256[] memory)",
  "function userRoles(address) external view returns (uint8)",
  
  // Write functions
  "function registerFarmer(string memory _name, string memory _location, string memory _contactInfo) external",
  "function createProduceBatch(uint8 _category, string memory _produceType, uint256 _quantity, string memory _farmLocation) external",
  "function conductQualityInspection(uint256 _batchId, uint8 _grade, string memory _notes) external",
  "function createTransaction(uint256 _batchId, address _buyer, uint256 _quantity, uint256 _pricePerKg) external",
  "function completeTransaction(uint256 _transactionId) external",
  "function addUserRole(address _userAddress, uint8 _role) external",
  
  // Events
  "event FarmerRegistered(address indexed farmerAddress, string name, string location)",
  "event ProduceBatchCreated(uint256 indexed batchId, address indexed farmerAddress, string produceType, uint256 quantity)",
  "event QualityInspectionCompleted(uint256 indexed inspectionId, uint256 indexed batchId, uint8 grade)",
  "event TransactionCompleted(uint256 indexed transactionId, uint256 indexed batchId, address indexed buyer, uint256 totalPrice)"
];

// PriceOracle ABI - Simplified for frontend integration
const PRICEORACLE_ABI = [
  "function getPrice(string memory _produceType) external view returns (uint256 price, uint256 timestamp, uint256 confidence, address source)",
  "function isProduceSupported(string memory _produceType) external view returns (bool)",
  "function getSupportedProduce() external view returns (string[] memory)",
  "function updatePrice(string memory _produceType, uint256 _price, uint256 _confidence, address _source) external",
  "function addSupportedProduce(string memory _produceType) external",
  "function addAuthorizedUpdater(address _updater) external",
  "function removeAuthorizedUpdater(address _updater) external",
  
  // Events
  "event PriceUpdated(string produceType, uint256 price, uint256 confidence, address source)",
  "event ProduceSupported(string produceType)",
  "event UpdaterAdded(address updater)"
];

// Contract addresses from deployment
const CONTRACT_ADDRESSES = {
  FARMLEDGER: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9",
  PRICEORACLE: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  NETWORK_ID: 1337 // Ganache local network
};

// Enums matching smart contracts
export const PRODUCE_CATEGORIES = {
  GRAINS: 0,
  VEGETABLES: 1,
  FRUITS: 2,
  LEGUMES: 3,
  SPICES: 4,
  OTHER: 5
};

export const QUALITY_GRADES = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  REJECTED: 4
};

export const USER_ROLES = {
  FARMER: 0,
  INSPECTOR: 1,
  BUYER: 2,
  REGULATOR: 3
};

export { FARMLEDGER_ABI, PRICEORACLE_ABI, CONTRACT_ADDRESSES };
