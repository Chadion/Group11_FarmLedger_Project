import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Paper,
  Alert,
} from '@mui/material';
import {
  Search,
  ShoppingCart,
  Agriculture,
  LocationOn,
  Star,
  Visibility,
  AttachMoney,
  Scale,
  FilterList,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { format } from 'date-fns';

import { useAuth } from '../contexts/AuthContext';
import { useBlockchain } from '../contexts/BlockchainContext';
import { produceAPI } from '../services/api';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const MarketPlace = () => {
  const { user } = useAuth();
  const { isConnected } = useBlockchain();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedProduce, setSelectedProduce] = useState(null);
  const [orderDialog, setOrderDialog] = useState(false);
  const [orderForm, setOrderForm] = useState({
    quantity: '',
    priceOffer: '',
    deliveryLocation: '',
    notes: '',
  });

  // Fetch batches from backend
  const { data: batchesData, isLoading: batchesLoading, error: batchesError } = useQuery(
    'marketplaceBatches',
    () => produceAPI.get('/produce/batches'),
    {
      select: (response) => response.data,
    }
  );

  // Fetch market prices
  const { data: pricesData } = useQuery(
    'marketPrices',
    () => produceAPI.get('/market/prices'),
    {
      select: (response) => response.data,
    }
  );

  const batches = batchesData?.batches || [];
  const marketPrices = pricesData?.prices || [];

  // Transform batches into marketplace format
  const marketplaceData = batches.map(batch => {
    const marketPrice = marketPrices.find(p => p.produceType === batch.produceType);
    return {
      id: batch.batchId,
      batchId: batch.batchId,
      farmerName: `Farmer ${batch.farmerAddress?.slice(0, 6)}`,
      farmerAddress: batch.farmerAddress,
      farmName: `${batch.produceType} Farm`,
      produceType: batch.produceType,
      category: batch.category,
      quantity: batch.quantity,
      availableQuantity: batch.quantity,
      price: marketPrice?.price || 2.0,
      grade: batch.grade || 'PENDING',
      quality: batch.freshnessScore || 85,
      location: batch.farmLocation,
      harvestDate: batch.harvestDate,
      certifications: batch.certifications || [],
      description: batch.description || `High quality ${batch.produceType} from ${batch.farmLocation}`,
      moistureContent: batch.moistureContent || 12,
      freshnessScore: batch.freshnessScore || 85,
      reputationScore: 90,
      reviews: Math.floor(Math.random() * 50) + 10,
      averageRating: (Math.random() * 1.5 + 3.5).toFixed(1),
    };
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'GRAINS', label: 'Grains' },
    { value: 'VEGETABLES', label: 'Vegetables' },
    { value: 'FRUITS', label: 'Fruits' },
    { value: 'LEGUMES', label: 'Legumes' },
    { value: 'SPICES', label: 'Spices' },
    { value: 'OTHER', label: 'Other' },
  ];

  const grades = [
    { value: 'all', label: 'All Grades' },
    { value: 'A', label: 'Grade A' },
    { value: 'B', label: 'Grade B' },
    { value: 'C', label: 'Grade C' },
  ];

  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '0-1', label: 'Under $1/kg' },
    { value: '1-2', label: '$1-$2/kg' },
    { value: '2-3', label: '$2-$3/kg' },
    { value: '3+', label: 'Above $3/kg' },
  ];

  const filteredMarketplace = marketplaceData.filter(item => {
    const matchesSearch = item.produceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.farmName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesGrade = gradeFilter === 'all' || item.grade === gradeFilter;
    
    let matchesPrice = true;
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(p => p === '+' ? Infinity : parseFloat(p));
      if (max === undefined) {
        matchesPrice = item.price >= min;
      } else {
        matchesPrice = item.price >= min && item.price <= max;
      }
    }
    
    return matchesSearch && matchesCategory && matchesGrade && matchesPrice;
  });

  const handleOrderSubmit = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet to place an order');
      return;
    }

    try {
      // Create transaction via API
      const transactionData = {
        batchId: selectedProduce.batchId,
        quantity: parseFloat(orderForm.quantity),
        pricePerKg: parseFloat(orderForm.priceOffer),
        deliveryLocation: orderForm.deliveryLocation,
      };

      const response = await produceAPI.post('/transactions', transactionData);
      
      toast.success('Order placed successfully!');
      setOrderDialog(false);
      setOrderForm({ quantity: '', priceOffer: '', deliveryLocation: '', notes: '' });
    } catch (error) {
      console.error('Order submission error:', error);
      toast.error('Failed to place order');
    }
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A':
        return 'success';
      case 'B':
        return 'warning';
      case 'C':
        return 'error';
      default:
        return 'default';
    }
  };

  const renderMarketplaceCard = (item) => (
    <Grid item xs={12} sm={6} md={4} key={item.id}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
              <Agriculture />
            </Avatar>
            <Chip
              label={`Grade ${item.grade}`}
              color={getGradeColor(item.grade)}
              size="small"
            />
          </Box>
          
          <Typography variant="h6" gutterBottom>
            {item.produceType}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {item.description}
          </Typography>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Farm: {item.farmName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
              <LocationOn sx={{ fontSize: 16, mr: 0.5 }} />
              {item.location}
            </Typography>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Available: {item.availableQuantity} kg of {item.quantity} kg
            </Typography>
            <LinearProgress
              variant="determinate"
              value={(item.availableQuantity / item.quantity) * 100}
              sx={{ mt: 1 }}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" color="primary.main">
              ${item.price}/kg
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Star sx={{ fontSize: 16, color: 'warning.main', mr: 0.5 }} />
              <Typography variant="body2">
                {item.averageRating} ({item.reviews})
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            {item.certifications.map((cert) => (
              <Chip key={cert} label={cert} size="small" variant="outlined" />
            ))}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button
              size="small"
              startIcon={<Visibility />}
              onClick={() => setSelectedProduce(item)}
            >
              View Details
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<ShoppingCart />}
              onClick={() => {
                setSelectedProduce(item);
                setOrderDialog(true);
              }}
            >
              Order
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Layout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              🌾 Agricultural Marketplace
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Connect directly with farmers and buy quality produce
            </Typography>
          </Box>
          {!isConnected && (
            <Button variant="outlined" color="warning">
              Connect Wallet to Trade
            </Button>
          )}
        </Box>

        {/* Search and Filters */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search produce, farms, or farmers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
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
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Grade</InputLabel>
                <Select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  label="Grade"
                >
                  {grades.map((grade) => (
                    <MenuItem key={grade.value} value={grade.value}>
                      {grade.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Price Range</InputLabel>
                <Select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  label="Price Range"
                >
                  {priceRanges.map((range) => (
                    <MenuItem key={range.value} value={range.value}>
                      {range.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterList />}
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setGradeFilter('all');
                  setPriceRange('all');
                }}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Market Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Agriculture sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">{filteredMarketplace.length}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Available Batches
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ mr: 1, color: 'success.main' }} />
                  <Typography variant="h6">
                    ${filteredMarketplace.length > 0 ? 
                      (filteredMarketplace.reduce((sum, item) => sum + item.price, 0) / filteredMarketplace.length).toFixed(2) : 
                      '0.00'
                    }
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Avg Price/kg
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Star sx={{ mr: 1, color: 'warning.main' }} />
                  <Typography variant="h6">
                    {filteredMarketplace.length > 0 ? 
                      (filteredMarketplace.reduce((sum, item) => sum + parseFloat(item.averageRating), 0) / filteredMarketplace.length).toFixed(1) : 
                      '0.0'
                    }
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Avg Rating
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Scale sx={{ mr: 1, color: 'info.main' }} />
                  <Typography variant="h6">
                    {filteredMarketplace.reduce((sum, item) => sum + item.availableQuantity, 0).toLocaleString()}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Total kg Available
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {batchesLoading && (
          <Box sx={{ width: '100%', mb: 2 }}>
            <LinearProgress />
          </Box>
        )}

        {batchesError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to load marketplace data
          </Alert>
        )}

        {/* Marketplace Grid */}
        <Grid container spacing={3}>
          {filteredMarketplace.map(renderMarketplaceCard)}
        </Grid>

        {/* Order Dialog */}
        <Dialog open={orderDialog} onClose={() => setOrderDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Place Order - {selectedProduce?.produceType}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Farmer: {selectedProduce?.farmerName} ({selectedProduce?.farmName})
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Available: {selectedProduce?.availableQuantity} kg @ ${selectedProduce?.price}/kg
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Quantity (kg)"
                  type="number"
                  value={orderForm.quantity}
                  onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                  inputProps={{ min: 1, max: selectedProduce?.availableQuantity }}
                  helperText={`Available: ${selectedProduce?.availableQuantity} kg`}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Price Offer per kg ($)"
                  type="number"
                  value={orderForm.priceOffer}
                  onChange={(e) => setOrderForm({ ...orderForm, priceOffer: e.target.value })}
                  helperText={`Current price: $${selectedProduce?.price}/kg`}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Delivery Location"
                  value={orderForm.deliveryLocation}
                  onChange={(e) => setOrderForm({ ...orderForm, deliveryLocation: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Additional Notes"
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOrderDialog(false)}>Cancel</Button>
            <Button onClick={handleOrderSubmit} variant="contained">
              Place Order
            </Button>
          </DialogActions>
        </Dialog>

        {/* Details Dialog */}
        <Dialog open={!!selectedProduce && !orderDialog} onClose={() => setSelectedProduce(null)} maxWidth="md" fullWidth>
          <DialogTitle>{selectedProduce?.produceType} - Details</DialogTitle>
          <DialogContent>
            {selectedProduce && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Batch ID</Typography>
                  <Typography variant="body1">{selectedProduce.batchId}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Grade</Typography>
                  <Chip label={`Grade ${selectedProduce.grade}`} color={getGradeColor(selectedProduce.grade)} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Quality Score</Typography>
                  <Typography variant="body1">{selectedProduce.quality}%</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Freshness Score</Typography>
                  <Typography variant="body1">{selectedProduce.freshnessScore}%</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Moisture Content</Typography>
                  <Typography variant="body1">{selectedProduce.moistureContent}%</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Harvest Date</Typography>
                  <Typography variant="body1">{format(new Date(selectedProduce.harvestDate), 'MMM dd, yyyy')}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">Description</Typography>
                  <Typography variant="body1">{selectedProduce.description}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">Certifications</Typography>
                  <Box sx={{ mt: 1 }}>
                    {selectedProduce.certifications.map((cert) => (
                      <Chip key={cert} label={cert} sx={{ mr: 1 }} />
                    ))}
                  </Box>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSelectedProduce(null)}>Close</Button>
            <Button
              variant="contained"
              onClick={() => {
                setOrderDialog(true);
              }}
            >
              Place Order
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default MarketPlace;
