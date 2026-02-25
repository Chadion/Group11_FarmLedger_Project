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
} from '@mui/material';
import {
  Agriculture,
  Inventory,
  TrendingUp,
  Add,
  LocalFlorist,
  WaterDrop,
  Star,
  CheckCircle,
  Pending,
  Error,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

import { useAuth } from '../contexts/AuthContext';
import { produceAPI } from '../services/api';
import Layout from '../components/Layout';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('month');

  // Fetch farmer's batches
  const { data: batchesData, isLoading: batchesLoading } = useQuery(
    'farmerBatches',
    () => produceAPI.get('/produce/batches/my'),
    {
      select: (response) => response.data,
    }
  );

  // Fetch market prices
  const { data: marketData } = useQuery(
    'marketPrices',
    () => produceAPI.get('/market/prices'),
    {
      select: (response) => response.data,
    }
  );

  const batches = batchesData?.batches || [];
  const marketPrices = marketData?.prices || [];

  // Calculate statistics
  const totalBatches = batches.length;
  const activeBatches = batches.filter(batch => batch.isActive).length;
  const inspectedBatches = batches.filter(batch => batch.isInspected).length;
  const totalQuantity = batches.reduce((sum, batch) => sum + batch.quantity, 0);

  // Get recent batches
  const recentBatches = batches.slice(0, 5);

  // Get grade distribution
  const gradeDistribution = batches.reduce((acc, batch) => {
    acc[batch.grade] = (acc[batch.grade] || 0) + 1;
    return acc;
  }, {});

  const getGradeColor = (grade) => {
    const colors = {
      A: '#4caf50',
      B: '#8bc34a',
      C: '#ff9800',
      D: '#f44336',
      REJECTED: '#9e9e9e',
    };
    return colors[grade] || '#9e9e9e';
  };

  const getStatusIcon = (batch) => {
    if (!batch.isInspected) return <Pending color="warning" />;
    if (batch.grade === 'REJECTED') return <Error color="error" />;
    return <CheckCircle color="success" />;
  };

  return (
    <Layout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Welcome back, {user?.profile?.firstName}! 👨‍🌾
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your produce batches and track market performance
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/create-batch')}
            sx={{ borderRadius: 2 }}
          >
            Create New Batch
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <Inventory />
                  </Avatar>
                  <Typography variant="h6">Total Batches</Typography>
                </Box>
                <Typography variant="h4" color="primary.main">
                  {totalBatches}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {activeBatches} active
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                    <LocalFlorist />
                  </Avatar>
                  <Typography variant="h6">Total Quantity</Typography>
                </Box>
                <Typography variant="h4" color="secondary.main">
                  {totalQuantity.toLocaleString()} kg
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Across all batches
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                    <CheckCircle />
                  </Avatar>
                  <Typography variant="h6">Inspected</Typography>
                </Box>
                <Typography variant="h4" color="success.main">
                  {inspectedBatches}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {totalBatches > 0 ? Math.round((inspectedBatches / totalBatches) * 100) : 0}% completion
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                    <Star />
                  </Avatar>
                  <Typography variant="h6">Reputation</Typography>
                </Box>
                <Typography variant="h4" color="warning.main">
                  {user?.reputationScore || 100}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Score points
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Recent Batches */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Recent Batches
              </Typography>
              {batchesLoading ? (
                <LinearProgress />
              ) : recentBatches.length > 0 ? (
                <List>
                  {recentBatches.map((batch) => (
                    <ListItem
                      key={batch._id}
                      button
                      onClick={() => navigate(`/batch/${batch.batchId}`)}
                      sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}
                    >
                      <ListItemIcon>
                        {getStatusIcon(batch)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle1">
                              {batch.produceType} - Batch #{batch.batchId}
                            </Typography>
                            <Chip
                              label={batch.grade}
                              size="small"
                              sx={{
                                backgroundColor: getGradeColor(batch.grade),
                                color: 'white',
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Quantity: {batch.quantity} kg | Harvested: {format(new Date(batch.harvestDate), 'MMM dd, yyyy')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Location: {batch.farmLocation}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    No batches yet. Create your first batch to get started!
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={() => navigate('/create-batch')}
                    sx={{ mt: 2 }}
                  >
                    Create First Batch
                  </Button>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Grade Distribution & Quick Actions */}
          <Grid item xs={12} md={4}>
            {/* Grade Distribution */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Grade Distribution
              </Typography>
              {Object.entries(gradeDistribution).length > 0 ? (
                <Box>
                  {Object.entries(gradeDistribution).map(([grade, count]) => (
                    <Box key={grade} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Grade {grade}</Typography>
                        <Typography variant="body2">{count} batches</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={(count / totalBatches) * 100}
                        sx={{
                          backgroundColor: 'grey.300',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: getGradeColor(grade),
                          },
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No grade data available
                </Typography>
              )}
            </Paper>

            {/* Quick Actions */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={() => navigate('/create-batch')}
                  fullWidth
                >
                  Create New Batch
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Inventory />}
                  onClick={() => navigate('/transactions')}
                  fullWidth
                >
                  View Transactions
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<TrendingUp />}
                  onClick={() => navigate('/analytics')}
                  fullWidth
                >
                  Market Analytics
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
};

export default FarmerDashboard;
