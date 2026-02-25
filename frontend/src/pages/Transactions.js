import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  Visibility,
  LocalShipping,
  CheckCircle,
  Pending,
  Error,
  Refresh,
  FilterList,
  Download,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { format } from 'date-fns';

import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';

const Transactions = () => {
  const { user } = useAuth();
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  // Mock transactions data
  const mockTransactions = [
    {
      id: 'TRANS-001',
      batchId: 'BATCH-001',
      buyerAddress: '0x3456789012345678901234567890123456789012',
      sellerAddress: '0x1234567890123456789012345678901234567890',
      produceType: 'Tomatoes',
      quantity: 500,
      pricePerKg: 2.50,
      totalPrice: 1250.00,
      status: 'pending',
      deliveryLocation: 'Dar es Salaam, Tanzania',
      createdAt: '2026-02-01T10:30:00Z',
      updatedAt: '2026-02-01T10:30:00Z',
      buyerName: 'Maria Garcia',
      sellerName: 'John Doe',
      farmName: 'Green Valley Farm',
    },
    {
      id: 'TRANS-002',
      batchId: 'BATCH-002',
      buyerAddress: '0x4567890123456789012345678901234567890123',
      sellerAddress: '0x0987654321098765432109876543210987654321',
      produceType: 'Maize',
      quantity: 800,
      pricePerKg: 1.80,
      totalPrice: 1440.00,
      status: 'in_transit',
      deliveryLocation: 'Arusha, Tanzania',
      createdAt: '2026-01-30T14:15:00Z',
      updatedAt: '2026-02-01T09:20:00Z',
      buyerName: 'Ahmed Hassan',
      sellerName: 'Jane Smith',
      farmName: 'Sunrise Agriculture',
    },
    {
      id: 'TRANS-003',
      batchId: 'BATCH-003',
      buyerAddress: '0x5678901234567890123456789012345678901234',
      sellerAddress: '0x1234567890123456789012345678901234567890',
      produceType: 'Potatoes',
      quantity: 300,
      pricePerKg: 1.20,
      totalPrice: 360.00,
      status: 'completed',
      deliveryLocation: 'Mbeya, Tanzania',
      createdAt: '2026-01-28T11:45:00Z',
      updatedAt: '2026-01-31T16:30:00Z',
      buyerName: 'Robert Johnson',
      sellerName: 'John Doe',
      farmName: 'Green Valley Farm',
    },
    {
      id: 'TRANS-004',
      batchId: 'BATCH-004',
      buyerAddress: '0x6789012345678901234567890123456789012345',
      sellerAddress: '0x3456789012345678901234567890123456789012',
      produceType: 'Bananas',
      quantity: 200,
      pricePerKg: 1.50,
      totalPrice: 300.00,
      status: 'disputed',
      deliveryLocation: 'Kilimanjaro, Tanzania',
      createdAt: '2026-01-25T08:20:00Z',
      updatedAt: '2026-01-29T13:15:00Z',
      buyerName: 'Sarah Williams',
      sellerName: 'Maria Garcia',
      farmName: 'Tropical Paradise',
    },
  ];

  // Filter transactions based on user role
  const getFilteredTransactions = () => {
    let filtered = mockTransactions;
    
    // Filter by user role
    if (user?.role === 'farmer') {
      filtered = filtered.filter(t => t.sellerAddress === user.address);
    } else if (user?.role === 'buyer') {
      filtered = filtered.filter(t => t.buyerAddress === user.address);
    }
    
    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }
    
    return filtered;
  };

  const transactions = getFilteredTransactions();

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      in_transit: 'info',
      completed: 'success',
      disputed: 'error',
      cancelled: 'default',
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Pending />,
      in_transit: <LocalShipping />,
      completed: <CheckCircle />,
      disputed: <Error />,
      cancelled: <Error />,
    };
    return icons[status] || <Pending />;
  };

  const handleViewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setDetailsDialog(true);
  };

  const handleCloseDetails = () => {
    setDetailsDialog(false);
    setSelectedTransaction(null);
  };

  // Calculate statistics
  const stats = {
    total: transactions.length,
    pending: transactions.filter(t => t.status === 'pending').length,
    inTransit: transactions.filter(t => t.status === 'in_transit').length,
    completed: transactions.filter(t => t.status === 'completed').length,
    totalValue: transactions.reduce((sum, t) => sum + t.totalPrice, 0),
  };

  return (
    <Layout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Typography variant="h4" gutterBottom>
          📦 Transactions
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Manage and track all agricultural produce transactions
        </Typography>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="primary.main">
                  {stats.total}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Transactions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="warning.main">
                  {stats.pending}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pending
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="info.main">
                  {stats.inTransit}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  In Transit
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" color="success.main">
                  ${stats.totalValue.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Value
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">Filter by status:</Typography>
            <Button
              variant={statusFilter === 'all' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter('all')}
            >
              All
            </Button>
            <Button
              variant={statusFilter === 'pending' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter('pending')}
            >
              Pending
            </Button>
            <Button
              variant={statusFilter === 'in_transit' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter('in_transit')}
            >
              In Transit
            </Button>
            <Button
              variant={statusFilter === 'completed' ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter('completed')}
            >
              Completed
            </Button>
          </Box>
        </Paper>

        {/* Transactions Table */}
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Transaction ID</TableCell>
                  <TableCell>Batch</TableCell>
                  <TableCell>Produce</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Total Price</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {transaction.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.batchId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ width: 24, height: 24, mr: 1, bgcolor: 'primary.main' }}>
                          {transaction.produceType[0]}
                        </Avatar>
                        {transaction.produceType}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.quantity} kg
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        ${transaction.totalPrice.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(transaction.status)}
                        label={transaction.status.replace('_', ' ').toUpperCase()}
                        color={getStatusColor(transaction.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {format(new Date(transaction.createdAt), 'MMM dd, yyyy')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleViewDetails(transaction)}
                      >
                        <Visibility />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Transaction Details Dialog */}
        <Dialog
          open={detailsDialog}
          onClose={handleCloseDetails}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Transaction Details</DialogTitle>
          <DialogContent>
            {selectedTransaction && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Transaction ID
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedTransaction.id}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    icon={getStatusIcon(selectedTransaction.status)}
                    label={selectedTransaction.status.replace('_', ' ').toUpperCase()}
                    color={getStatusColor(selectedTransaction.status)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Buyer
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction.buyerName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selectedTransaction.buyerAddress}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Seller
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction.sellerName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selectedTransaction.farmName}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Produce Type
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction.produceType}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Quantity
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction.quantity} kg @ ${selectedTransaction.pricePerKg}/kg
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total Price
                  </Typography>
                  <Typography variant="h6" color="primary.main">
                    ${selectedTransaction.totalPrice.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Delivery Location
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction.deliveryLocation}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Created
                  </Typography>
                  <Typography variant="body1">
                    {format(new Date(selectedTransaction.createdAt), 'PPPpp')}
                  </Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDetails}>Close</Button>
            <Button variant="contained" startIcon={<Download />}>
              Download Receipt
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default Transactions;
