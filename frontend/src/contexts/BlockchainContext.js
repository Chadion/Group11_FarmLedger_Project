import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ethers } from 'ethers';
// import blockchainService from '../services/blockchain';

const BlockchainContext = createContext();

export const BlockchainProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isBlockchainReady, setIsBlockchainReady] = useState(false);

  const handleAccountsChanged = useCallback((accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      setAccount(accounts[0]);
      if (provider) {
        setSigner(provider.getSigner());
      }
    }
  }, [provider]);

  const handleChainChanged = useCallback((chainId) => {
    setChainId(parseInt(chainId));
    // Reload page to ensure proper state
    window.location.reload();
  }, []);

  // Initialize provider on mount
  useEffect(() => {
    initializeProvider();
    
    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [handleAccountsChanged, handleChainChanged]);

  const initializeProvider = async () => {
    try {
      if (window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        setProvider(provider);
        
        // Get current account
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setSigner(provider.getSigner());
        }
        
        // Get chain ID
        const network = await provider.getNetwork();
        setChainId(network.chainId);

        // Initialize blockchain service
        // const initResult = await blockchainService.initialize();
        // if (initResult.success) {
        //   setIsBlockchainReady(true);
        // } else {
        //   setError(initResult.error);
        // }
        setIsBlockchainReady(true); // Temporarily set to true
      } else {
        setError('MetaMask is not installed');
      }
    } catch (error) {
      console.error('Provider initialization error:', error);
      setError('Failed to initialize blockchain provider');
    }
  };

  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
      }
      
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();
      
      setProvider(provider);
      setSigner(signer);
      setAccount(address);
      setChainId(network.chainId);

      // Initialize blockchain service
      // const initResult = await blockchainService.initialize();
      // if (initResult.success) {
      //   setIsBlockchainReady(true);
      // } else {
      //   setError(initResult.error);
      // }
      setIsBlockchainReady(true); // Temporarily set to true
      
      return { success: true, address };
    } catch (error) {
      console.error('Wallet connection error:', error);
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setSigner(null);
    setChainId(null);
    setIsBlockchainReady(false);
  };

  const signMessage = async (message) => {
    try {
      if (!signer) {
        throw new Error('Wallet not connected');
      }
      
      const signature = await signer.signMessage(message);
      return { success: true, signature };
    } catch (error) {
      console.error('Message signing error:', error);
      return { success: false, error: error.message };
    }
  };

  const switchNetwork = async (chainId) => {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
      }
      
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      });
    } catch (error) {
      if (error.code === 4902) {
        // Chain not added, add it
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: `0x${chainId.toString(16)}`,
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
      } else {
        throw error;
      }
      return { success: false, error: error.message };
    }
  };

  const isCorrectNetwork = () => {
    // Polygon Mumbai (testnet) = 80001, Polygon Mainnet = 137
    const supportedNetworks = [80001, 137];
    return supportedNetworks.includes(chainId);
  };

  const getNetworkName = () => {
    switch (chainId) {
      case 80001:
        return 'Polygon Mumbai (Testnet)';
      case 137:
        return 'Polygon Mainnet';
      case 1:
        return 'Ethereum Mainnet';
      case 31337:
        return 'Local Hardhat';
      default:
        return `Chain ID: ${chainId}`;
    }
  };

  const switchToGanache = async () => {
    // return await blockchainService.switchToGanache();
    return { success: true }; // Temporarily return success
  };

  const value = {
    account,
    provider,
    signer,
    chainId,
    isConnecting,
    error,
    isConnected: !!account,
    isBlockchainReady,
    connectWallet,
    disconnectWallet,
    signMessage,
    switchNetwork,
    switchToGanache,
    // blockchainService: blockchainService
    blockchainService: null // Temporarily disabled
  };

  return (
    <BlockchainContext.Provider value={value}>
      {children}
    </BlockchainContext.Provider>
  );
};

export const useBlockchain = () => {
  const context = useContext(BlockchainContext);
  if (!context) {
    throw new Error('useBlockchain must be used within a BlockchainProvider');
  }
  return context;
};

export default BlockchainContext;
