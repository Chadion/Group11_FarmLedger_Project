import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Chip,
  LinearProgress,
  Alert,
  IconButton,
  Container,
} from '@mui/material';
import {
  CheckCircle,
  Upload,
  LocationOn,
  Scale,
  CalendarToday,
  ArrowForward,
  Agriculture,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useBlockchain } from '../contexts/BlockchainContext';
// import { PRODUCE_CATEGORIES } from '../contracts/contracts';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const CreateBatch = () => {
  const { user } = useAuth();
  const { account, isConnected, blockchainService, isBlockchainReady } = useBlockchain();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    category: '',
    produceType: '',
    quantity: '',
    farmLocation: '',
    harvestDate: '',
    moistureContent: '',
    freshnessScore: '',
    description: '',
    farmingMethods: '',
    certifications: [],
    ipfsHash: '',
  });

  const categories = [
    { value: 'GRAINS', label: 'Grains' },
    { value: 'VEGETABLES', label: 'Vegetables' },
    { value: 'FRUITS', label: 'Fruits' },
    { value: 'LEGUMES', label: 'Legumes' },
    { value: 'SPICES', label: 'Spices' },
    { value: 'OTHER', label: 'Other' },
  ];

  const produceTypes = {
    GRAINS: ['Maize', 'Rice', 'Wheat', 'Barley', 'Sorghum'],
    VEGETABLES: ['Tomatoes', 'Onions', 'Potatoes', 'Carrots', 'Cabbage'],
    FRUITS: ['Bananas', 'Mangoes', 'Oranges', 'Pineapples', 'Papayas'],
    LEGUMES: ['Beans', 'Lentils', 'Peas', 'Groundnuts', 'Soybeans'],
    SPICES: ['Pepper', 'Turmeric', 'Cinnamon', 'Clove', 'Cardamom'],
    OTHER: ['Coffee', 'Tea', 'Sugar', 'Honey', 'Other'],
  };

  const certificationOptions = [
    'Organic',
    'Fair Trade',
    'Non-GMO',
    'Rainforest Alliance',
    'UTZ Certified',
    'GlobalG.A.P.',
  ];

  const steps = [
    'Basic Information',
    'Quality Details',
    'Certifications',
    'Review & Submit',
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleCertificationToggle = (cert) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.includes(cert)
        ? prev.certifications.filter(c => c !== cert)
        : [...prev.certifications, cert]
    }));
  };

  const handleNext = () => {
    if (validateStep()) {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const validateStep = () => {
    setError('');
    
    switch (activeStep) {
      case 0:
        if (!formData.category || !formData.produceType || !formData.quantity || !formData.farmLocation) {
          setError('Please fill in all required fields');
          return false;
        }
        if (formData.quantity <= 0) {
          setError('Quantity must be greater than 0');
          return false;
        }
        break;
      case 1:
        if (!formData.harvestDate) {
          setError('Harvest date is required');
          return false;
        }
        if (formData.moistureContent && (formData.moistureContent < 0 || formData.moistureContent > 100)) {
          setError('Moisture content must be between 0 and 100');
          return false;
        }
        if (formData.freshnessScore && (formData.freshnessScore < 1 || formData.freshnessScore > 100)) {
          setError('Freshness score must be between 1 and 100');
          return false;
        }
        break;
      case 2:
        // Certifications are optional
        break;
      default:
        break;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      setError('Please connect your wallet to create a batch');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Temporarily use mock API instead of blockchain
      toast.success('Batch created successfully! (Demo mode - blockchain integration coming soon)');
      // Reset form
      setActiveStep(0);
      setFormData({
        category: '',
        produceType: '',
        quantity: '',
        farmLocation: '',
        harvestDate: '',
        moistureContent: '',
        freshnessScore: '',
        certifications: [],
        ipfsHash: '',
      });
    } catch (error) {
      console.error('Batch creation error:', error);
      setError('Failed to create batch. Please try again.');
      toast.error('Batch creation failed');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Category</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  label="Category"
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Produce Type</InputLabel>
                <Select
                  name="produceType"
                  value={formData.produceType}
                  onChange={handleInputChange}
                  label="Produce Type"
                  disabled={!formData.category}
                >
                  {formData.category && produceTypes[formData.category]?.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                name="quantity"
                label="Quantity (kg)"
                type="number"
                value={formData.quantity}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: <Scale sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                name="farmLocation"
                label="Farm Location"
                value={formData.farmLocation}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: <LocationOn sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                name="description"
                label="Description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your produce, farming methods, etc."
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                name="harvestDate"
                label="Harvest Date"
                type="date"
                value={formData.harvestDate}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: <CalendarToday sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="moistureContent"
                label="Moisture Content (%)"
                type="number"
                value={formData.moistureContent}
                onChange={handleInputChange}
                inputProps={{ min: 0, max: 100 }}
                helperText="Optional: Leave empty if unknown"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="freshnessScore"
                label="Freshness Score (1-100)"
                type="number"
                value={formData.freshnessScore}
                onChange={handleInputChange}
                inputProps={{ min: 1, max: 100 }}
                helperText="Optional: Self-assessment of produce freshness"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="farmingMethods"
                label="Farming Methods"
                value={formData.farmingMethods}
                onChange={handleInputChange}
                placeholder="e.g., Organic, Conventional, Hydroponic"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="ipfsHash"
                label="IPFS Hash (Optional)"
                value={formData.ipfsHash}
                onChange={handleInputChange}
                placeholder="Hash for supporting documents/images"
                helperText="Upload documents to IPFS and enter the hash here"
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Certifications (Optional)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Select all certifications that apply to this produce batch
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {certificationOptions.map((cert) => (
                  <Chip
                    key={cert}
                    label={cert}
                    clickable
                    color={formData.certifications.includes(cert) ? 'primary' : 'default'}
                    onClick={() => handleCertificationToggle(cert)}
                    variant={formData.certifications.includes(cert) ? 'filled' : 'outlined'}
                  />
                ))}
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  Having certifications can help you get better prices and attract more buyers.
                  Upload supporting documents to IPFS for verification.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Review Batch Information
              </Typography>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Category
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {formData.category}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Produce Type
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {formData.produceType}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Quantity
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {formData.quantity} kg
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Farm Location
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {formData.farmLocation}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Harvest Date
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {formData.harvestDate}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Your Wallet Address
                      </Typography>
                      <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.8rem' }}>
                        {account}
                      </Typography>
                    </Grid>
                    {formData.certifications.length > 0 && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Certifications
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          {formData.certifications.map((cert) => (
                            <Chip key={cert} label={cert} size="small" sx={{ mr: 1 }} />
                          ))}
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Card>
              <Alert severity="warning">
                <Typography variant="body2">
                  By submitting this batch, you agree to have this information recorded on the blockchain.
                  This data will be publicly visible and cannot be altered once submitted.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Layout>
      <Container component="main" maxWidth="md">
        <Box sx={{ mt: 4, mb: 4 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography component="h1" variant="h4" align="center" gutterBottom>
              🌾 Create New Produce Batch
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
              Record your agricultural produce on the blockchain for transparency and traceability
            </Typography>

            {!isConnected && (
              <Alert severity="warning" sx={{ mb: 3 }}>
                Please connect your wallet to create a batch on the blockchain.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {renderStepContent(activeStep)}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                variant="outlined"
              >
                Back
              </Button>
              <Box>
                {activeStep === steps.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading || !isConnected}
                    startIcon={<CheckCircle />}
                  >
                    {loading ? 'Creating...' : 'Submit Batch'}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    endIcon={<ArrowForward />}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Layout>
  );
};

export default CreateBatch;
