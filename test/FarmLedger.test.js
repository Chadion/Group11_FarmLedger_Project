const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FarmLedger", function () {
  let farmLedger;
  let priceOracle;
  let owner;
  let farmer;
  let inspector;
  let buyer;
  let regulator;

  beforeEach(async function () {
    [owner, farmer, inspector, buyer, regulator] = await ethers.getSigners();

    // Deploy PriceOracle
    const PriceOracle = await ethers.getContractFactory("PriceOracle");
    priceOracle = await PriceOracle.deploy();
    await priceOracle.deployed();

    // Deploy FarmLedger
    const FarmLedger = await ethers.getContractFactory("FarmLedger");
    farmLedger = await FarmLedger.deploy();
    await farmLedger.deployed();

    // Setup roles
    await farmLedger.addUserRole(inspector.address, 1); // INSPECTOR
    await farmLedger.addUserRole(buyer.address, 2); // BUYER
    await farmLedger.addUserRole(regulator.address, 3); // REGULATOR

    // Add supported produce types
    await priceOracle.addSupportedProduce("maize");
    await priceOracle.addSupportedProduce("tomatoes");
  });

  describe("Farmer Registration", function () {
    it("Should register a new farmer successfully", async function () {
      await expect(farmLedger.connect(farmer).registerFarmer(
        "John Doe",
        "Arusha, Tanzania",
        "+255123456789"
      ))
        .to.emit(farmLedger, "FarmerRegistered")
        .withArgs(farmer.address, "John Doe", "Arusha, Tanzania");

      const farmerData = await farmLedger.farmers(farmer.address);
      expect(farmerData.name).to.equal("John Doe");
      expect(farmerData.location).to.equal("Arusha, Tanzania");
      expect(farmerData.isVerified).to.be.false;
    });

    it("Should not allow duplicate registration", async function () {
      await farmLedger.connect(farmer).registerFarmer(
        "John Doe",
        "Arusha, Tanzania",
        "+255123456789"
      );

      await expect(farmLedger.connect(farmer).registerFarmer(
        "Jane Doe",
        "Dar es Salaam, Tanzania",
        "+255987654321"
      )).to.be.revertedWith("Farmer already registered");
    });
  });

  describe("Farmer Verification", function () {
    beforeEach(async function () {
      await farmLedger.connect(farmer).registerFarmer(
        "John Doe",
        "Arusha, Tanzania",
        "+255123456789"
      );
    });

    it("Should verify farmer by regulator", async function () {
      await farmLedger.connect(regulator).verifyFarmer(farmer.address);
      
      const farmerData = await farmLedger.farmers(farmer.address);
      expect(farmerData.isVerified).to.be.true;
    });

    it("Should not allow non-regulator to verify farmer", async function () {
      await expect(farmLedger.connect(buyer).verifyFarmer(farmer.address))
        .to.be.revertedWith("Only regulators can perform this action");
    });
  });

  describe("Produce Batch Creation", function () {
    beforeEach(async function () {
      await farmLedger.connect(farmer).registerFarmer(
        "John Doe",
        "Arusha, Tanzania",
        "+255123456789"
      );
      await farmLedger.connect(regulator).verifyFarmer(farmer.address);
    });

    it("Should create produce batch successfully", async function () {
      await expect(farmLedger.connect(farmer).createProduceBatch(
        0, // GRAINS
        "maize",
        1000,
        "Arusha Farm",
        "QmHash123"
      ))
        .to.emit(farmLedger, "ProduceBatchCreated");

      const batchDetails = await farmLedger.getBatchDetails(1);
      expect(batchDetails.farmerAddress).to.equal(farmer.address);
      expect(batchDetails.produceType).to.equal("maize");
      expect(batchDetails.quantity).to.equal(1000);
      expect(batchDetails.isInspected).to.be.false;
    });

    it("Should not allow unverified farmer to create batch", async function () {
      const unverifiedFarmer = (await ethers.getSigners())[5];
      await farmLedger.connect(unverifiedFarmer).registerFarmer(
        "Jane Doe",
        "Dar es Salaam, Tanzania",
        "+255987654321"
      );

      await expect(farmLedger.connect(unverifiedFarmer).createProduceBatch(
        0, // GRAINS
        "maize",
        1000,
        "Dar es Salaam Farm",
        "QmHash456"
      )).to.be.revertedWith("Farmer is not verified");
    });
  });

  describe("Quality Inspection", function () {
    beforeEach(async function () {
      await farmLedger.connect(farmer).registerFarmer(
        "John Doe",
        "Arusha, Tanzania",
        "+255123456789"
      );
      await farmLedger.connect(regulator).verifyFarmer(farmer.address);
      await farmLedger.connect(farmer).createProduceBatch(
        0, // GRAINS
        "maize",
        1000,
        "Arusha Farm",
        "QmHash123"
      );
    });

    it("Should conduct quality inspection successfully", async function () {
      await expect(farmLedger.connect(inspector).conductQualityInspection(
        1, // batchId
        0, // Grade A
        12, // moisture content
        85, // freshness score
        "Good quality maize"
      ))
        .to.emit(farmLedger, "QualityInspectionCompleted")
        .withArgs(1, 1, 0); // inspectionId, batchId, grade

      const batchDetails = await farmLedger.getBatchDetails(1);
      expect(batchDetails.grade).to.equal(0); // Grade A
      expect(batchDetails.moistureContent).to.equal(12);
      expect(batchDetails.freshnessScore).to.equal(85);
      expect(batchDetails.isInspected).to.be.true;
    });

    it("Should not allow non-inspector to conduct inspection", async function () {
      await expect(farmLedger.connect(buyer).conductQualityInspection(
        1, // batchId
        0, // Grade A
        12, // moisture content
        85, // freshness score
        "Good quality maize"
      )).to.be.revertedWith("Only inspectors can perform this action");
    });

    it("Should not allow inspection of already inspected batch", async function () {
      await farmLedger.connect(inspector).conductQualityInspection(
        1, // batchId
        0, // Grade A
        12, // moisture content
        85, // freshness score
        "Good quality maize"
      );

      await expect(farmLedger.connect(inspector).conductQualityInspection(
        1, // batchId
        1, // Grade B
        15, // moisture content
        75, // freshness score
        "Lower quality"
      )).to.be.revertedWith("Batch already inspected");
    });
  });

  describe("Market Price Management", function () {
    it("Should update market price successfully", async function () {
      const price = ethers.utils.parseUnits("0.5", "ether");
      
      await expect(farmLedger.connect(regulator).updateMarketPrice(
        0, // GRAINS
        "maize",
        0, // Grade A
        price
      ))
        .to.emit(farmLedger, "MarketPriceUpdated");

      const [pricePerKg, lastUpdated] = await farmLedger.getMarketPrice(
        0, // GRAINS
        "maize",
        0  // Grade A
      );
      
      expect(pricePerKg).to.equal(price);
      expect(lastUpdated).to.be.gt(0);
    });

    it("Should not allow non-regulator to update market price", async function () {
      const price = ethers.utils.parseUnits("0.5", "ether");
      
      await expect(farmLedger.connect(buyer).updateMarketPrice(
        0, // GRAINS
        "maize",
        0, // Grade A
        price
      )).to.be.revertedWith("Only regulators can perform this action");
    });
  });

  describe("Transaction Management", function () {
    beforeEach(async function () {
      await farmLedger.connect(farmer).registerFarmer(
        "John Doe",
        "Arusha, Tanzania",
        "+255123456789"
      );
      await farmLedger.connect(regulator).verifyFarmer(farmer.address);
      await farmLedger.connect(farmer).createProduceBatch(
        0, // GRAINS
        "maize",
        1000,
        "Arusha Farm",
        "QmHash123"
      );
      await farmLedger.connect(inspector).conductQualityInspection(
        1, // batchId
        0, // Grade A
        12, // moisture content
        85, // freshness score
        "Good quality maize"
      );
      
      const price = ethers.utils.parseUnits("0.5", "ether");
      await farmLedger.connect(regulator).updateMarketPrice(
        0, // GRAINS
        "maize",
        0, // Grade A
        price
      );
    });

    it("Should create transaction successfully", async function () {
      const price = ethers.utils.parseUnits("0.5", "ether");
      
      await farmLedger.connect(buyer).createTransaction(
        1, // batchId
        buyer.address,
        500, // quantity
        price // pricePerKg
      );

      const transactionDetails = await farmLedger.getTransactionDetails(1);
      expect(transactionDetails.batchId).to.equal(1);
      expect(transactionDetails.buyer).to.equal(buyer.address);
      expect(transactionDetails.quantity).to.equal(500);
      expect(transactionDetails.isCompleted).to.be.false;
    });

    it("Should complete transaction successfully", async function () {
      const price = ethers.utils.parseUnits("0.5", "ether");
      
      await farmLedger.connect(buyer).createTransaction(
        1, // batchId
        buyer.address,
        500, // quantity
        price // pricePerKg
      );

      await expect(farmLedger.connect(buyer).completeTransaction(
        1, // transactionId
        "0xTransactionHash123"
      ))
        .to.emit(farmLedger, "TransactionCompleted");

      const transactionDetails = await farmLedger.getTransactionDetails(1);
      expect(transactionDetails.isCompleted).to.be.true;
      expect(transactionDetails.transactionHash).to.equal("0xTransactionHash123");

      const batchDetails = await farmLedger.getBatchDetails(1);
      expect(batchDetails.quantity).to.equal(500); // 1000 - 500
    });

    it("Should not allow transaction for uninspected batch", async function () {
      await farmLedger.connect(farmer).createProduceBatch(
        1, // VEGETABLES
        "tomatoes",
        500,
        "Arusha Farm",
        "QmHash456"
      );

      const price = ethers.utils.parseUnits("1.2", "ether");
      
      await expect(farmLedger.connect(buyer).createTransaction(
        2, // batchId (uninspected)
        buyer.address,
        200, // quantity
        price // pricePerKg
      )).to.be.revertedWith("Batch must be inspected before transaction");
    });
  });
});
