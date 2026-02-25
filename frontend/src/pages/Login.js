import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useBlockchain } from '../contexts/BlockchainContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [tab, setTab] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [blockchainData, setBlockchainData] = useState({
    address: '',
    message: '',
    signature: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login, blockchainLogin } = useAuth();
  const { account, connectWallet, signMessage, isConnected } = useBlockchain();

  const handleTabChange = (event, newValue) => {
    setTab(newValue);
    setError('');
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleBlockchainInputChange = (e) => {
    setBlockchainData({
      ...blockchainData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData);
      if (result.success) {
        navigate('/');
      }
    } catch (error) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectWallet = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await connectWallet();
      if (result.success) {
        setBlockchainData({
          ...blockchainData,
          address: result.address,
        });
        toast.success('Wallet connected successfully!');
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  };

  const handleSignMessage = async () => {
    if (!blockchainData.address) {
      setError('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const message = `Welcome to FarmLedger! Sign this message to authenticate your wallet.\n\nTimestamp: ${Date.now()}`;
      const result = await signMessage(message);
      
      if (result.success) {
        setBlockchainData({
          ...blockchainData,
          message,
          signature: result.signature,
        });
        toast.success('Message signed successfully!');
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Failed to sign message');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockchainLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const address = blockchainData.address;
      if (!address) {
        setError('Please enter a wallet address');
        return;
      }

      // Check if it's a demo address
      const demoAddresses = [
        '0x1234567890123456789012345678901234567890',
        '0x0987654321098765432109876543210987654321'
      ];
      
      const isDemoAddress = demoAddresses.includes(address.toLowerCase());
      
      if (isDemoAddress) {
        // For demo addresses, login without signature
        const result = await blockchainLogin(address, 'demo-signature', 'demo-message');
        
        if (result.success) {
          navigate('/');
        }
      } else {
        // For real addresses, require signature
        if (!blockchainData.signature) {
          setError('Please sign the message first');
          return;
        }

        const result = await blockchainLogin(
          address,
          blockchainData.signature,
          blockchainData.message
        );
        
        if (result.success) {
          navigate('/');
        }
      }
    } catch (error) {
      setError('Blockchain login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            🌾 FarmLedger
          </Typography>
          <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 3 }}>
            Blockchain-Based Agricultural Quality Assessment System
          </Typography>

          <Tabs value={tab} onChange={handleTabChange} centered sx={{ mb: 3 }}>
            <Tab label="Email Login" />
            <Tab label="Blockchain Login" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {tab === 0 && (
            <Box component="form" onSubmit={handleEmailLogin}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                autoFocus
                value={formData.email}
                onChange={handleInputChange}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleInputChange}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
              <Box textAlign="center">
                <Typography variant="body2">
                  Don't have an account? <a href="/register">Sign Up</a>
                </Typography>
              </Box>
            </Box>
          )}

          {tab === 1 && (
            <Box component="form" onSubmit={handleBlockchainLogin}>
              <TextField
                margin="normal"
                fullWidth
                id="address"
                label="Wallet Address"
                name="address"
                value={blockchainData.address}
                onChange={handleBlockchainInputChange}
                helperText="Enter demo address or connect wallet"
                placeholder="0x1234567890123456789012345678901234567890"
              />
              
              <Button
                fullWidth
                variant="outlined"
                onClick={handleConnectWallet}
                disabled={loading}
                sx={{ mt: 2, mb: 2 }}
              >
                {loading ? 'Connecting...' : 'Connect Wallet (Optional)'}
              </Button>

              {blockchainData.address && (
                <>
                  <TextField
                    margin="normal"
                    fullWidth
                    multiline
                    rows={3}
                    id="message"
                    label="Message to Sign"
                    name="message"
                    value={blockchainData.message}
                    onChange={handleBlockchainInputChange}
                    disabled
                    helperText="This message will be generated when you click 'Sign Message'"
                  />
                  
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={handleSignMessage}
                    disabled={loading || !blockchainData.address}
                    sx={{ mt: 2, mb: 2 }}
                  >
                    {loading ? 'Signing...' : 'Sign Message'}
                  </Button>

                  <TextField
                    margin="normal"
                    fullWidth
                    multiline
                    rows={2}
                    id="signature"
                    label="Signature"
                    name="signature"
                    value={blockchainData.signature}
                    onChange={handleBlockchainInputChange}
                    disabled
                    helperText="Signature will appear here after signing"
                  />
                </>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading || !blockchainData.address}
              >
                {loading ? 'Authenticating...' : 'Authenticate with Blockchain'}
              </Button>

              <Divider sx={{ my: 2 }} />
              
              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  🔐 Secure blockchain authentication using wallet signature
                </Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Demo: Enter 0x1234567890123456789012345678901234567890 (Farmer) or 0x0987654321098765432109876543210987654321 (Inspector)
                </Typography>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;
