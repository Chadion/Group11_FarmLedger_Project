import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Rating,
  Tabs,
  Tab,
} from '@mui/material';
import {
  ShoppingCart,
  TrendingUp,
  LocalShipping,
  Star,
  Visibility,
  FilterList,
  Search,
  Agriculture,
  AttachMoney,
  Assessment,
  History,
  Warning,
  CheckCircle,
  Schedule,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

import { useAuth } from '../contexts/AuthContext';
import { produceAPI } from '../services/api';
import Layout from '../components/Layout';

const BuyerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedProduce, setSelectedProduce] = useState(null);
  const [orderDialog, setOrderDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [orderForm, setOrderForm] = useState({
    quantity: '',
    priceOffer: '',
    deliveryLocation: '',
    notes: '',
  });

  // Mock marketplace data
  const mockMarketplace = [
    {
      id: 1,
      batchId: 'BATCH-001',
      farmerName: 'John Doe',
      produceType: 'Tomatoes',
      quantity: 500,
      availableQuantity: 350,
      price: 2.50,
      grade: 'A',
      quality: 95,
      location: 'Arusha, Tanzania',
      harvestDate: '2026-02-01',
      certifications: ['Organic', 'Fair Trade'],
    },
    {
      id: 2,
      batchId: 'BATCH-002',
      farmerName: 'Jane Smith',
      produceType: 'Maize',
      quantity: 1000,
      availableQuantity: 800,
      price: 1.80,
      grade: 'A',
      quality: 92,
      location: 'Dar es Salaam, Tanzania',
      harvestDate: '2026-01-28',
      certifications: ['Non-GMO'],
    },
    {
      id: 3,
      batchId: 'BATCH-003',
      farmerName: 'Robert Johnson',
      produceType: 'Potatoes',
      quantity: 750,
      availableQuantity: 750,
      price: 1.20,
      grade: 'B',
      quality: 85,
      location: 'Mbeya, Tanzania',
      harvestDate: '2026-02-02',
      certifications: ['Organic'],
    },
  ];

  // Mock order history
  const mockOrders = [
    {
      id: 'ORD-001',
      batchId: 'BATCH-002',
      farmerName: 'Jane Smith',
      produceType: 'Maize',
      quantity: 200,
      totalAmount: 360,
      status: 'delivered',
      orderDate: '2026-01-25',
      deliveryDate: '2026-01-28',
    },
    {
      id: 'ORD-002',
      batchId: 'BATCH-001',
      farmerName: 'John Doe',
      produceType: 'Tomatoes',
      quantity: 150,
      totalAmount: 375,
      status: 'in-transit',
      orderDate: '2026-02-02',
      deliveryDate: '2026-02-05',
    },
  ];

  // Mock statistics
  const stats = {
    totalOrders: 28,
    activeOrders: 3,
    totalSpent: 15420,
    avgPricePerKg: 2.15,
    savedThisMonth: 850,
  };

  const handleOrderSubmit = () => {
    // Mock order submission
    console.log('Order submitted:', orderForm);
    setOrderDialog(false);
    setOrderForm({ quantity: '', priceOffer: '', deliveryLocation: '', notes: '' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'success';
      case 'in-transit':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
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

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Layout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Buyer Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Agricultural Marketplace & Trading Platform
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<ShoppingCart />}
            onClick={() => navigate('/marketplace')}
          >
            Go to Marketplace
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <ShoppingCart />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.totalOrders}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Orders
                    </Typography>
                  </Box>
                </Box>
                <LinearProgress variant="determinate" value={65} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                    <LocalShipping />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.activeOrders}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Orders
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="info.main">
                  2 in transit, 1 pending
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                    <AttachMoney />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">${stats.totalSpent.toLocaleString()}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Spent
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  This month: $2,340
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                    <TrendingUp />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">${stats.avgPricePerKg}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Price/kg
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  Saved ${stats.savedThisMonth} this month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Main Content */}
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                  <Tabs value={tabValue} onChange={handleTabChange}>
                    <Tab label="Available Produce" />
                    <Tab label="My Orders" />
                  </Tabs>
                </Box>

                {tabValue === 0 && (
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Batch ID</TableCell>
                          <TableCell>Farmer</TableCell>
                          <TableCell>Produce</TableCell>
                          <TableCell>Quantity</TableCell>
                          <TableCell>Price/kg</TableCell>
                          <TableCell>Grade</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {mockMarketplace.map((produce) => (
                          <TableRow key={produce.id} hover>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                {produce.batchId}
                              </Typography>
                            </TableCell>
                            <TableCell>{produce.farmerName}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Agriculture sx={{ mr: 1, fontSize: 16, color: 'success.main' }} />
                                {produce.produceType}
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box>
                                <Typography variant="body2">
                                  {produce.availableQuantity} kg available
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  of {produce.quantity} kg total
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold" color="success.main">
                                ${produce.price}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={`Grade ${produce.grade}`}
                                color={getGradeColor(produce.grade)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedProduce(produce);
                                  setOrderDialog(true);
                                }}
                              >
                                <ShoppingCart />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {tabValue === 1 && (
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Order ID</TableCell>
                          <TableCell>Batch ID</TableCell>
                          <TableCell>Farmer</TableCell>
                          <TableCell>Quantity</TableCell>
                          <TableCell>Total</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {mockOrders.map((order) => (
                          <TableRow key={order.id} hover>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                {order.id}
                              </Typography>
                            </TableCell>
                            <TableCell>{order.batchId}</TableCell>
                            <TableCell>{order.farmerName}</TableCell>
                            <TableCell>{order.quantity} kg</TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                ${order.totalAmount}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={order.status}
                                color={getStatusColor(order.status)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <IconButton size="small">
                                <Visibility />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={4}>
            {/* Quick Actions */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <List>
                  <ListItem button onClick={() => navigate('/marketplace')}>
                    <ListItemIcon>
                      <ShoppingCart color="primary" />
                    </ListItemIcon>
                    <ListItemText primary="Marketplace" secondary="Browse all produce" />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/transactions')}>
                    <ListItemIcon>
                      <History color="success" />
                    </ListItemIcon>
                    <ListItemText primary="Transaction History" secondary="View all orders" />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/traceability')}>
                    <ListItemIcon>
                      <Visibility color="info" />
                    </ListItemIcon>
                    <ListItemText primary="Traceability" secondary="Track shipments" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Activity
                </Typography>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <CheckCircle color="success" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Order Delivered"
                      secondary="ORD-001 - Maize from Jane Smith"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <LocalShipping color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Order Shipped"
                      secondary="ORD-002 - Tomatoes from John Doe"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Price Alert"
                      secondary="Tomatoes price dropped by 5%"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Price Trends */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Price Trends
                </Typography>
                <List>
                  <ListItem>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <Typography variant="body2">Tomatoes</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <TrendingUp color="success" sx={{ mr: 1, fontSize: 16 }} />
                        <Typography variant="body2" color="success.main">
                          +2.5%
                        </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                  <ListItem>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <Typography variant="body2">Maize</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <TrendingUp color="error" sx={{ mr: 1, fontSize: 16, transform: 'rotate(180deg)' }} />
                        <Typography variant="body2" color="error.main">
                          -1.2%
                        </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                  <ListItem>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <Typography variant="body2">Potatoes</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          Stable
                        </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Order Dialog */}
        <Dialog open={orderDialog} onClose={() => setOrderDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Place Order - {selectedProduce?.batchId}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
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
      </Box>
    </Layout>
  );
};

export default BuyerDashboard;
