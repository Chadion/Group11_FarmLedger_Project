import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
} from '@mui/material';
import {
  Agriculture,
  Assessment,
  Search,
  People,
  TrendingUp,
} from '@mui/icons-material';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getRoleBasedContent = () => {
    switch (user?.role) {
      case 'farmer':
        return {
          title: 'Farmer Dashboard',
          subtitle: 'Manage your produce and track quality assessments',
          actions: [
            { title: 'Create New Batch', icon: <Agriculture />, path: '/create-batch' },
            { title: 'View My Batches', icon: <Agriculture />, path: '/farmer' },
            { title: 'Market Prices', icon: <TrendingUp />, path: '/market' },
            { title: 'Transactions', icon: <Assessment />, path: '/transactions' },
          ],
        };
      case 'inspector':
        return {
          title: 'Inspector Dashboard',
          subtitle: 'Conduct quality inspections and assessments',
          actions: [
            { title: 'Pending Inspections', icon: <Search />, path: '/inspections' },
            { title: 'My Inspections', icon: <Assessment />, path: '/inspections' },
            { title: 'Analytics', icon: <Assessment />, path: '/analytics' },
          ],
        };
      case 'buyer':
        return {
          title: 'Buyer Dashboard',
          subtitle: 'Browse marketplace and purchase quality produce',
          actions: [
            { title: 'Marketplace', icon: <Search />, path: '/marketplace' },
            { title: 'My Orders', icon: <Assessment />, path: '/buyer' },
            { title: 'Transactions', icon: <Assessment />, path: '/transactions' },
          ],
        };
      case 'regulator':
        return {
          title: 'Regulator Dashboard',
          subtitle: 'Monitor market activities and enforce standards',
          actions: [
            { title: 'Analytics', icon: <Assessment />, path: '/analytics' },
            { title: 'Farmers', icon: <People />, path: '/farmers' },
            { title: 'Market Overview', icon: <TrendingUp />, path: '/market' },
            { title: 'Inspections', icon: <Search />, path: '/inspections' },
          ],
        };
      default:
        return {
          title: 'Dashboard',
          subtitle: 'Welcome to FarmLedger',
          actions: [],
        };
    }
  };

  const { title, subtitle, actions } = getRoleBasedContent();

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>

      {/* User Welcome Card */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ width: 64, height: 64, mr: 3 }}>
            {user?.profile?.firstName?.[0] || 'U'}
          </Avatar>
          <Box>
            <Typography variant="h5">
              Welcome back, {user?.profile?.firstName}! 👋
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Role: {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Status: {user?.isVerified ? '✅ Verified' : '⏳ Pending Verification'}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Quick Actions */}
      <Grid container spacing={3}>
        {actions.map((action, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                height: '100%',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
              onClick={() => navigate(action.path)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    {action.icon}
                  </Avatar>
                  <Typography variant="h6">{action.title}</Typography>
                </Box>
                <Button variant="outlined" fullWidth>
                  Go to {action.title}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* System Information */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          🌾 About FarmLedger
        </Typography>
        <Typography variant="body2" color="text.secondary">
          FarmLedger is a blockchain-based system that ensures transparent, secure, and verifiable 
          agricultural produce quality assessment and pricing. Our mission is to promote fairness, 
          trust, and accountability in Tanzania's agricultural supply chain.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Dashboard;
