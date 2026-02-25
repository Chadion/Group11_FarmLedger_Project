const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying FarmLedger contracts...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Deploy PriceOracle first
  const PriceOracle = await ethers.getContractFactory("PriceOracle");
  const priceOracle = await PriceOracle.deploy();
  await priceOracle.deployed();
  console.log("PriceOracle deployed to:", priceOracle.address);

  // Deploy FarmLedger
  const FarmLedger = await ethers.getContractFactory("FarmLedgerUltraMinimal");
  const farmLedger = await FarmLedger.deploy();
  await farmLedger.deployed();
  console.log("FarmLedger deployed to:", farmLedger.address);

  // Initialize with some supported produce types
  const produceTypes = [
    "maize", "rice", "wheat", "tomatoes", "onions", "potatoes",
    "bananas", "mangoes", "oranges", "beans", "lentils", "coffee"
  ];

  console.log("Adding supported produce types...");
  for (const produceType of produceTypes) {
    try {
      await priceOracle.addSupportedProduce(produceType);
      console.log(`Added ${produceType} to supported produce`);
    } catch (error) {
      console.log(`${produceType} already supported, skipping...`);
    }
  }

  // Set initial prices (example prices in wei)
  const initialPrices = {
    "maize": ethers.utils.parseUnits("0.5", "ether"), // $0.50 per kg
    "rice": ethers.utils.parseUnits("0.8", "ether"),   // $0.80 per kg
    "wheat": ethers.utils.parseUnits("0.6", "ether"),  // $0.60 per kg
    "tomatoes": ethers.utils.parseUnits("1.2", "ether"), // $1.20 per kg
    "onions": ethers.utils.parseUnits("0.9", "ether"),   // $0.90 per kg
    "potatoes": ethers.utils.parseUnits("0.7", "ether"), // $0.70 per kg
    "bananas": ethers.utils.parseUnits("1.5", "ether"),  // $1.50 per kg
    "mangoes": ethers.utils.parseUnits("2.0", "ether"),  // $2.00 per kg
    "oranges": ethers.utils.parseUnits("1.8", "ether"),  // $1.80 per kg
    "beans": ethers.utils.parseUnits("1.1", "ether"),    // $1.10 per kg
    "lentils": ethers.utils.parseUnits("1.3", "ether"),  // $1.30 per kg
    "coffee": ethers.utils.parseUnits("5.0", "ether")    // $5.00 per kg
  };

  console.log("Setting initial market prices...");
  for (const [produceType, price] of Object.entries(initialPrices)) {
    await priceOracle.updatePrice(produceType, price, 95, deployer.address);
    console.log(`Set price for ${produceType}: ${ethers.utils.formatEther(price)} ETH per kg`);
  }

  // Save deployment addresses to a file
  const deploymentInfo = {
    network: network.name,
    deployer: deployer.address,
    priceOracle: priceOracle.address,
    farmLedger: farmLedger.address,
    deployedAt: new Date().toISOString()
  };

  const fs = require("fs");
  fs.writeFileSync(
    `deployment-${network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Deployment completed!");
  console.log("Deployment info saved to deployment-" + network.name + ".json");

  return {
    priceOracle: priceOracle.address,
    farmLedger: farmLedger.address
  };
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
