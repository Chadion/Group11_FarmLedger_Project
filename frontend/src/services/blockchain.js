import { ethers } from 'ethers';
import { FARMLEDGER_ABI, PRICEORACLE_ABI, CONTRACT_ADDRESSES, PRODUCE_CATEGORIES, QUALITY_GRADES, USER_ROLES } from '../contracts/contracts';

class BlockchainService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.farmLedgerContract = null;
    this.priceOracleContract = null;
    this.isInitialized = false;
  }

  // Initialize blockchain connection
  async initialize() {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
      }

      // Create provider and signer
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();

      // Get network
      const network = await this.provider.getNetwork();
      
      // Check if we're on the correct network (Ganache)
      if (Number(network.chainId) !== CONTRACT_ADDRESSES.NETWORK_ID) {
        throw new Error(`Please connect to Ganache network (Chain ID: ${CONTRACT_ADDRESSES.NETWORK_ID})`);
      }

      // Initialize contracts
      this.farmLedgerContract = new ethers.Contract(
        CONTRACT_ADDRESSES.FARMLEDGER,
        FARMLEDGER_ABI,
        this.signer
      );

      this.priceOracleContract = new ethers.Contract(
        CONTRACT_ADDRESSES.PRICEORACLE,
        PRICEORACLE_ABI,
        this.signer
      );

      this.isInitialized = true;
      console.log('Blockchain service initialized successfully');
      
      return { success: true };
    } catch (error) {
      console.error('Blockchain initialization error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get user role from blockchain
  async getUserRole(address) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const role = await this.farmLedgerContract.userRoles(address);
      return role.toNumber();
    } catch (error) {
      console.error('Error getting user role:', error);
      return null;
    }
  }

  // Register farmer on blockchain
  async registerFarmer(name, location, contactInfo) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const tx = await this.farmLedgerContract.registerFarmer(name, location, contactInfo);
      const receipt = await tx.wait();
      
      console.log('Farmer registered:', receipt.hash);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      console.error('Error registering farmer:', error);
      return { success: false, error: error.message };
    }
  }

  // Create produce batch on blockchain
  async createProduceBatch(category, produceType, quantity, farmLocation) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const tx = await this.farmLedgerContract.createProduceBatch(
        category,
        produceType,
        ethers.utils.parseUnits(quantity.toString(), 'wei'),
        farmLocation
      );
      const receipt = await tx.wait();
      
      console.log('Batch created:', receipt.hash);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      console.error('Error creating batch:', error);
      return { success: false, error: error.message };
    }
  }

  // Get batch details from blockchain
  async getBatchDetails(batchId) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const details = await this.farmLedgerContract.getBatchDetails(batchId);
      return {
        farmerAddress: details[0],
        category: details[1].toNumber(),
        produceType: details[2],
        quantity: ethers.utils.formatUnits(details[3], 'wei'),
        grade: details[4].toNumber(),
        isInspected: details[5],
        isActive: details[6]
      };
    } catch (error) {
      console.error('Error getting batch details:', error);
      return null;
    }
  }

  // Get farmer's batches from blockchain
  async getFarmerBatches(farmerAddress) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const batchIds = await this.farmLedgerContract.getFarmerBatches(farmerAddress);
      return batchIds.map(id => id.toNumber());
    } catch (error) {
      console.error('Error getting farmer batches:', error);
      return [];
    }
  }

  // Get all active batches from blockchain
  async getActiveBatches() {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const batchIds = await this.farmLedgerContract.getActiveBatches();
      return batchIds.map(id => id.toNumber());
    } catch (error) {
      console.error('Error getting active batches:', error);
      return [];
    }
  }

  // Conduct quality inspection on blockchain
  async conductQualityInspection(batchId, grade, notes) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const tx = await this.farmLedgerContract.conductQualityInspection(batchId, grade, notes);
      const receipt = await tx.wait();
      
      console.log('Inspection completed:', receipt.hash);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      console.error('Error conducting inspection:', error);
      return { success: false, error: error.message };
    }
  }

  // Create transaction on blockchain
  async createTransaction(batchId, buyer, quantity, pricePerKg) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const tx = await this.farmLedgerContract.createTransaction(
        batchId,
        buyer,
        ethers.utils.parseUnits(quantity.toString(), 'wei'),
        ethers.utils.parseUnits(pricePerKg.toString(), 'wei')
      );
      const receipt = await tx.wait();
      
      console.log('Transaction created:', receipt.hash);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      console.error('Error creating transaction:', error);
      return { success: false, error: error.message };
    }
  }

  // Complete transaction on blockchain
  async completeTransaction(transactionId) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const tx = await this.farmLedgerContract.completeTransaction(transactionId);
      const receipt = await tx.wait();
      
      console.log('Transaction completed:', receipt.hash);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      console.error('Error completing transaction:', error);
      return { success: false, error: error.message };
    }
  }

  // Get market price from blockchain
  async getMarketPrice(produceType) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const priceData = await this.priceOracleContract.getPrice(produceType);
      return {
        price: ethers.utils.formatUnits(priceData[0], 'wei'),
        timestamp: priceData[1].toNumber(),
        confidence: priceData[2].toNumber(),
        source: priceData[3]
      };
    } catch (error) {
      console.error('Error getting market price:', error);
      return null;
    }
  }

  // Get all supported produce types from blockchain
  async getSupportedProduce() {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const produceTypes = await this.priceOracleContract.getSupportedProduce();
      return produceTypes;
    } catch (error) {
      console.error('Error getting supported produce:', error);
      return [];
    }
  }

  // Switch to Ganache network
  async switchToGanache() {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${CONTRACT_ADDRESSES.NETWORK_ID.toString(16)}` }],
      });
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${CONTRACT_ADDRESSES.NETWORK_ID.toString(16)}`,
                chainName: 'Ganache Local',
                rpcUrls: ['http://localhost:8545'],
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
              },
            ],
          });
        } catch (addError) {
          console.error('Error adding Ganache network:', addError);
          return { success: false, error: addError.message };
        }
      } else {
        console.error('Error switching to Ganache:', switchError);
        return { success: false, error: switchError.message };
      }
    }
    
    return { success: true };
  }

  // Get transaction details
  async getTransactionDetails(transactionId) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const details = await this.farmLedgerContract.getTransactionDetails(transactionId);
      return {
        batchId: details[0].toNumber(),
        seller: details[1],
        buyer: details[2],
        quantity: ethers.utils.formatUnits(details[3], 'wei'),
        pricePerKg: ethers.utils.formatUnits(details[4], 'wei'),
        totalPrice: ethers.utils.formatUnits(details[5], 'wei'),
        transactionDate: details[6].toNumber(),
        isCompleted: details[7],
        transactionHash: details[8]
      };
    } catch (error) {
      console.error('Error getting transaction details:', error);
      return null;
    }
  }
}

export default new BlockchainService();
