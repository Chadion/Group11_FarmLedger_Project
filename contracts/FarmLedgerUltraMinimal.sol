// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title FarmLedger - Ultra Minimal Blockchain Agricultural System
 * @dev Ultra minimal version to avoid stack depth issues
 */
contract FarmLedgerUltraMinimal is Ownable, ReentrancyGuard, Pausable {
    using Counters for Counters.Counter;

    // Enums
    enum ProduceCategory { GRAINS, VEGETABLES, FRUITS, LEGUMES, SPICES, OTHER }
    enum QualityGrade { A, B, C, D, REJECTED }
    enum UserRole { FARMER, INSPECTOR, BUYER, REGULATOR }

    // Counters
    Counters.Counter private _produceBatchIds;
    Counters.Counter private _transactionIds;

    // Simplified structs
    struct ProduceBatch {
        uint256 batchId;
        address farmerAddress;
        ProduceCategory category;
        string produceType;
        uint256 quantity;
        QualityGrade grade;
        bool isInspected;
        bool isActive;
    }

    struct Transaction {
        uint256 transactionId;
        uint256 batchId;
        address seller;
        address buyer;
        uint256 quantity;
        uint256 pricePerKg;
        bool isCompleted;
    }

    // Mappings
    mapping(address => UserRole) public userRoles;
    mapping(uint256 => ProduceBatch) public produceBatches;
    mapping(uint256 => Transaction) public transactions;
    mapping(address => uint256[]) public farmerBatches;
    mapping(address => uint256[]) public buyerTransactions;

    // Events
    event FarmerRegistered(address indexed farmerAddress, string name, string location);
    event ProduceBatchCreated(uint256 indexed batchId, address indexed farmerAddress, string produceType, uint256 quantity);
    event QualityInspectionCompleted(uint256 indexed inspectionId, uint256 indexed batchId, QualityGrade grade);
    event TransactionCompleted(uint256 indexed transactionId, uint256 indexed batchId, address indexed buyer, uint256 totalPrice);

    // Modifiers
    modifier onlyFarmer() {
        require(userRoles[msg.sender] == UserRole.FARMER, "Only farmers can perform this action");
        _;
    }

    modifier onlyInspector() {
        require(userRoles[msg.sender] == UserRole.INSPECTOR, "Only inspectors can perform this action");
        _;
    }

    modifier onlyBuyer() {
        require(userRoles[msg.sender] == UserRole.BUYER, "Only buyers can perform this action");
        _;
    }

    modifier onlyRegulator() {
        require(userRoles[msg.sender] == UserRole.REGULATOR, "Only regulators can perform this action");
        _;
    }

    modifier batchExists(uint256 _batchId) {
        require(_batchId > 0 && _batchId <= _produceBatchIds.current(), "Batch does not exist");
        _;
    }

    modifier batchActive(uint256 _batchId) {
        require(produceBatches[_batchId].isActive, "Batch is not active");
        _;
    }

    constructor() {
        // Contract deployed successfully
    }

    /**
     * @dev Register a new farmer
     */
    function registerFarmer(
        string memory _name,
        string memory _location,
        string memory _contactInfo
    ) external {
        userRoles[msg.sender] = UserRole.FARMER;
        emit FarmerRegistered(msg.sender, _name, _location);
    }

    /**
     * @dev Create a new produce batch
     */
    function createProduceBatch(
        ProduceCategory _category,
        string memory _produceType,
        uint256 _quantity,
        string memory _farmLocation
    ) external onlyFarmer whenNotPaused {
        require(_quantity > 0, "Quantity must be greater than 0");
        require(bytes(_produceType).length > 0, "Produce type cannot be empty");

        _produceBatchIds.increment();
        uint256 newBatchId = _produceBatchIds.current();

        produceBatches[newBatchId] = ProduceBatch({
            batchId: newBatchId,
            farmerAddress: msg.sender,
            category: _category,
            produceType: _produceType,
            quantity: _quantity,
            grade: QualityGrade.REJECTED,
            isInspected: false,
            isActive: true
        });

        farmerBatches[msg.sender].push(newBatchId);

        emit ProduceBatchCreated(newBatchId, msg.sender, _produceType, _quantity);
    }

    /**
     * @dev Conduct quality inspection
     */
    function conductQualityInspection(
        uint256 _batchId,
        QualityGrade _grade,
        string memory _notes
    ) external onlyInspector batchExists(_batchId) batchActive(_batchId) whenNotPaused {
        require(!produceBatches[_batchId].isInspected, "Batch already inspected");

        produceBatches[_batchId].grade = _grade;
        produceBatches[_batchId].isInspected = true;

        emit QualityInspectionCompleted(_batchId, _batchId, _grade);
    }

    /**
     * @dev Create a transaction
     */
    function createTransaction(
        uint256 _batchId,
        address _buyer,
        uint256 _quantity,
        uint256 _pricePerKg
    ) external onlyBuyer batchExists(_batchId) batchActive(_batchId) whenNotPaused nonReentrant {
        require(_quantity > 0 && _quantity <= produceBatches[_batchId].quantity, "Invalid quantity");
        require(produceBatches[_batchId].isInspected, "Batch must be inspected before transaction");
        require(_buyer != address(0), "Invalid buyer address");

        _transactionIds.increment();
        uint256 newTransactionId = _transactionIds.current();

        transactions[newTransactionId] = Transaction({
            transactionId: newTransactionId,
            batchId: _batchId,
            seller: produceBatches[_batchId].farmerAddress,
            buyer: _buyer,
            quantity: _quantity,
            pricePerKg: _pricePerKg,
            isCompleted: false
        });

        buyerTransactions[_buyer].push(newTransactionId);
    }

    /**
     * @dev Complete transaction
     */
    function completeTransaction(uint256 _transactionId) 
        external 
        batchExists(transactions[_transactionId].batchId) 
        whenNotPaused 
    {
        require(!transactions[_transactionId].isCompleted, "Transaction already completed");
        require(
            transactions[_transactionId].buyer == msg.sender || 
            transactions[_transactionId].seller == msg.sender, 
            "Only buyer or seller can complete transaction"
        );

        transactions[_transactionId].isCompleted = true;

        // Update batch quantity
        uint256 batchId = transactions[_transactionId].batchId;
        produceBatches[batchId].quantity -= transactions[_transactionId].quantity;

        uint256 totalPrice = transactions[_transactionId].quantity * transactions[_transactionId].pricePerKg;
        emit TransactionCompleted(_transactionId, batchId, transactions[_transactionId].buyer, totalPrice);
    }

    /**
     * @dev Get batch details - minimal return values
     */
    function getBatchDetails(uint256 _batchId) 
        external 
        view 
        batchExists(_batchId) 
        returns (
            address farmerAddress,
            ProduceCategory category,
            string memory produceType,
            uint256 quantity,
            QualityGrade grade,
            bool isInspected,
            bool isActive
        ) 
    {
        ProduceBatch storage batch = produceBatches[_batchId];
        return (
            batch.farmerAddress,
            batch.category,
            batch.produceType,
            batch.quantity,
            batch.grade,
            batch.isInspected,
            batch.isActive
        );
    }

    /**
     * @dev Get farmer's batches
     */
    function getFarmerBatches(address _farmerAddress) external view returns (uint256[] memory) {
        return farmerBatches[_farmerAddress];
    }

    /**
     * @dev Add user role (only owner)
     */
    function addUserRole(address _userAddress, UserRole _role) external onlyOwner {
        userRoles[_userAddress] = _role;
    }

    /**
     * @dev Pause contract (only owner)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract (only owner)
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}
