import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Avatar,
  Chip,
  Tabs,
  Tab,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Assessment,
  Agriculture,
  AttachMoney,
  People,
  ShoppingCart,
  Star,
  CalendarToday,
  LocationOn,
  BarChart,
  PieChart,
  Timeline,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';

const Analytics = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('month');
  const [tabValue, setTabValue] = useState(0);

  // Mock analytics data
  const marketTrends = [
    { produce: 'Tomatoes', currentPrice: 2.50, previousPrice: 2.30, change: 8.7, volume: 12500 },
    { produce: 'Maize', currentPrice: 1.80, previousPrice: 1.95, change: -7.7, volume: 8900 },
    { produce: 'Potatoes', currentPrice: 1.20, previousPrice: 1.15, change: 4.3, volume: 6700 },
    { produce: 'Bananas', currentPrice: 1.50, previousPrice: 1.45, change: 3.4, volume: 4300 },
    { produce: 'Coffee', currentPrice: 5.00, previousPrice: 4.80, change: 4.2, volume: 1200 },
  ];

  const qualityMetrics = [
    { grade: 'A', count: 145, percentage: 65, avgPrice: 2.80 },
    { grade: 'B', count: 67, percentage: 30, avgPrice: 1.90 },
    { grade: 'C', count: 10, percentage: 4.5, avgPrice: 1.20 },
    { grade: 'D', count: 0, percentage: 0, avgPrice: 0.80 },
  ];

  const regionalData = [
    { region: 'Arusha', farmers: 45, batches: 89, totalVolume: 15600, avgQuality: 87 },
    { region: 'Dar es Salaam', farmers: 38, batches: 76, totalVolume: 12300, avgQuality: 91 },
    { region: 'Mbeya', farmers: 28, batches: 54, totalVolume: 9800, avgQuality: 85 },
    { region: 'Kilimanjaro', farmers: 22, batches: 41, totalVolume: 7200, avgQuality: 89 },
    { region: 'Morogoro', farmers: 18, batches: 35, totalVolume: 5400, avgQuality: 83 },
  ];

  const topFarmers = [
    { name: 'John Doe', farmName: 'Green Valley Farm', batches: 12, totalVolume: 4500, avgQuality: 94, revenue: 12600 },
    { name: 'Jane Smith', farmName: 'Sunrise Agriculture', batches: 10, totalVolume: 3800, avgQuality: 92, revenue: 6840 },
    { name: 'Robert Johnson', farmName: 'Highland Farms', batches: 8, totalVolume: 3200, avgQuality: 88, revenue: 3840 },
    { name: 'Maria Garcia', farmName: 'Tropical Paradise', batches: 7, totalVolume: 2100, avgQuality: 90, revenue: 3150 },
    { name: 'Ahmed Hassan', farmName: 'Spice Garden', batches: 6, totalVolume: 1800, avgQuality: 96, revenue: 9000 },
  ];

  const monthlyStats = {
    totalBatches: 295,
    totalVolume: 50300,
    totalRevenue: 134200,
    avgQuality: 87.5,
    activeFarmers: 151,
    avgPrice: 2.67,
    gradeDistribution: { A: 65, B: 30, C: 4.5, D: 0.5 },
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const getChangeColor = (change) => {
    return change >= 0 ? 'success' : 'error';
  };

  const getChangeIcon = (change) => {
    return change >= 0 ? <TrendingUp /> : <TrendingDown />;
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A':
        return 'success';
      case 'B':
        return 'warning';
      case 'C':
        return 'error';
      case 'D':
        return 'error';
      default:
        return 'default';
    }
  };

  const renderMarketTrends = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Market Price Trends
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Produce</TableCell>
                    <TableCell align="right">Current Price</TableCell>
                    <TableCell align="right">Previous Price</TableCell>
                    <TableCell align="right">Change</TableCell>
                    <TableCell align="right">Volume (kg)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {marketTrends.map((trend) => (
                    <TableRow key={trend.produce}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Agriculture sx={{ mr: 1, color: 'primary.main' }} />
                          {trend.produce}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="bold">
                          ${trend.currentPrice}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="text.secondary">
                          ${trend.previousPrice}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          {getChangeIcon(trend.change)}
                          <Typography
                            variant="body2"
                            color={getChangeColor(trend.change)}
                            sx={{ ml: 1 }}
                          >
                            {Math.abs(trend.change)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">
                          {trend.volume.toLocaleString()}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderQualityAnalytics = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quality Grade Distribution
            </Typography>
            {qualityMetrics.map((grade) => (
              <Box key={grade.grade} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    Grade {grade.grade}
                  </Typography>
                  <Typography variant="body2">
                    {grade.count} batches ({grade.percentage}%)
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={grade.percentage}
                  color={getGradeColor(grade.grade)}
                />
                <Typography variant="caption" color="text.secondary">
                  Avg Price: ${grade.avgPrice}/kg
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quality Metrics Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="primary.main">
                    {monthlyStats.avgQuality}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Average Quality Score
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="success.main">
                    65%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Grade A Produce
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="warning.main">
                    30%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Grade B Produce
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="info.main">
                    5%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Lower Grades
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderRegionalAnalytics = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Regional Performance
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Region</TableCell>
                    <TableCell align="right">Farmers</TableCell>
                    <TableCell align="right">Batches</TableCell>
                    <TableCell align="right">Volume (kg)</TableCell>
                    <TableCell align="right">Avg Quality</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {regionalData.map((region) => (
                    <TableRow key={region.region}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LocationOn sx={{ mr: 1, fontSize: 16, color: 'action.active' }} />
                          {region.region}
                        </Box>
                      </TableCell>
                      <TableCell align="right">{region.farmers}</TableCell>
                      <TableCell align="right">{region.batches}</TableCell>
                      <TableCell align="right">{region.totalVolume.toLocaleString()}</TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          <Typography variant="body2">
                            {region.avgQuality}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={region.avgQuality}
                            sx={{ ml: 2, width: 60 }}
                          />
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderTopPerformers = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Performing Farmers
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Farmer</TableCell>
                    <TableCell>Farm Name</TableCell>
                    <TableCell align="right">Batches</TableCell>
                    <TableCell align="right">Volume (kg)</TableCell>
                    <TableCell align="right">Avg Quality</TableCell>
                    <TableCell align="right">Revenue</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topFarmers.map((farmer, index) => (
                    <TableRow key={farmer.name}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 32, height: 32 }}>
                            {index + 1}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {farmer.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {farmer.farmName}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{farmer.farmName}</TableCell>
                      <TableCell align="right">{farmer.batches}</TableCell>
                      <TableCell align="right">{farmer.totalVolume.toLocaleString()}</TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          <Typography variant="body2">
                            {farmer.avgQuality}%
                          </Typography>
                          <Star sx={{ ml: 1, fontSize: 16, color: 'warning.main' }} />
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="bold" color="success.main">
                          ${farmer.revenue.toLocaleString()}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <Layout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              📊 Market Analytics
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Comprehensive insights into agricultural market trends and performance
            </Typography>
          </Box>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Time Range"
            >
              <MenuItem value="week">Last Week</MenuItem>
              <MenuItem value="month">Last Month</MenuItem>
              <MenuItem value="quarter">Last Quarter</MenuItem>
              <MenuItem value="year">Last Year</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <Assessment />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{monthlyStats.totalBatches}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Batches
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  +12% from last month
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
                    <Typography variant="h6">${monthlyStats.totalRevenue.toLocaleString()}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Revenue
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  +8% from last month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                    <People />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{monthlyStats.activeFarmers}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Farmers
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  +5 new this month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                    <BarChart />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">${monthlyStats.avgPrice}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Price/kg
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="error.main">
                  -2% from last month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Market Trends" />
            <Tab label="Quality Analytics" />
            <Tab label="Regional Data" />
            <Tab label="Top Performers" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        {tabValue === 0 && renderMarketTrends()}
        {tabValue === 1 && renderQualityAnalytics()}
        {tabValue === 2 && renderRegionalAnalytics()}
        {tabValue === 3 && renderTopPerformers()}
      </Box>
    </Layout>
  );
};

export default Analytics;
