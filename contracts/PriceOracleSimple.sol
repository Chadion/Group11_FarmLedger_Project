// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title PriceOracle - Market Price Feed
 * @dev Provides market prices for agricultural produce
 * @notice Simplified version for deployment without Chainlink dependencies
 */
contract PriceOracle is Ownable, Pausable {
    // Struct for price data
    struct PriceData {
        uint256 price; // Price in wei
        uint256 timestamp;
        uint256 confidence; // Confidence score 1-100
        address source; // Source of price data
    }

    // Mappings
    mapping(string => PriceData) public priceData;
    mapping(string => bool) public supportedProduce;
    string[] public supportedProduceList;
    mapping(address => bool) public authorizedUpdaters;

    // Events
    event ProduceSupported(string produceType);
    event PriceUpdated(string produceType, uint256 price, uint256 confidence, address source);
    event UpdaterAdded(address updater);

    // Modifiers
    modifier onlyAuthorized() {
        require(authorizedUpdaters[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }

    modifier onlySupportedProduce(string memory _produceType) {
        require(supportedProduce[_produceType], "Produce type not supported");
        _;
    }

    constructor() {
        // Initialize with some supported produce types
        supportedProduceList = [
            "maize", "rice", "wheat", "tomatoes", "onions", "potatoes",
            "bananas", "mangoes", "oranges", "beans", "lentils", "coffee"
        ];
        
        for (uint i = 0; i < supportedProduceList.length; i++) {
            supportedProduce[supportedProduceList[i]] = true;
        }
        
        // Add owner as authorized updater
        authorizedUpdaters[msg.sender] = true;
    }

    /**
     * @dev Add support for a produce type
     */
    function addSupportedProduce(string memory _produceType) external onlyOwner {
        require(!supportedProduce[_produceType], "Produce type already supported");
        
        supportedProduce[_produceType] = true;
        supportedProduceList.push(_produceType);
        
        emit ProduceSupported(_produceType);
    }

    /**
     * @dev Add authorized price updater
     */
    function addAuthorizedUpdater(address _updater) external onlyOwner {
        authorizedUpdaters[_updater] = true;
        emit UpdaterAdded(_updater);
    }

    /**
     * @dev Remove authorized price updater
     */
    function removeAuthorizedUpdater(address _updater) external onlyOwner {
        authorizedUpdaters[_updater] = false;
    }

    /**
     * @dev Update price
     */
    function updatePrice(
        string memory _produceType,
        uint256 _price,
        uint256 _confidence,
        address _source
    ) external onlyAuthorized onlySupportedProduce(_produceType) whenNotPaused {
        require(_price > 0, "Price must be greater than 0");
        require(_confidence >= 1 && _confidence <= 100, "Confidence must be between 1 and 100");
        require(_source != address(0), "Invalid source address");

        priceData[_produceType] = PriceData({
            price: _price,
            timestamp: block.timestamp,
            confidence: _confidence,
            source: _source
        });

        emit PriceUpdated(_produceType, _price, _confidence, _source);
    }

    /**
     * @dev Get price for produce type
     */
    function getPrice(string memory _produceType) 
        external 
        view 
        onlySupportedProduce(_produceType) 
        returns (uint256 price, uint256 timestamp, uint256 confidence, address source) 
    {
        PriceData memory data = priceData[_produceType];
        return (data.price, data.timestamp, data.confidence, data.source);
    }

    /**
     * @dev Check if produce type is supported
     */
    function isProduceSupported(string memory _produceType) external view returns (bool) {
        return supportedProduce[_produceType];
    }

    /**
     * @dev Get all supported produce types
     */
    function getSupportedProduce() external view returns (string[] memory) {
        return supportedProduceList;
    }

    /**
     * @dev Get price data age in seconds
     */
    function getPriceAge(string memory _produceType) 
        external 
        view 
        onlySupportedProduce(_produceType) 
        returns (uint256) 
    {
        PriceData memory data = priceData[_produceType];
        if (data.timestamp == 0) {
            return type(uint256).max;
        }
        return block.timestamp - data.timestamp;
    }
}
