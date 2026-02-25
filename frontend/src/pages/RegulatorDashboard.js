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
  Tabs,
  Tab,
  Alert,
} from '@mui/material';
import {
  Gavel,
  Assessment,
  TrendingUp,
  Warning,
  CheckCircle,
  Error,
  Visibility,
  Assignment,
  Security,
  Timeline,
  People,
  Agriculture,
  LocalShipping,
  Report,
  Refresh,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

import { useAuth } from '../contexts/AuthContext';
import { produceAPI } from '../services/api';
import Layout from '../components/Layout';

const RegulatorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportDialog, setReportDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  // Mock compliance data
  const mockCompliance = [
    {
      id: 1,
      farmerName: 'John Doe',
      farmName: 'Green Valley Farm',
      location: 'Arusha, Tanzania',
      complianceScore: 92,
      lastInspection: '2026-01-28',
      status: 'compliant',
      issues: 0,
      certifications: ['Organic', 'Fair Trade'],
    },
    {
      id: 2,
      farmerName: 'Jane Smith',
      farmName: 'Sunrise Agriculture',
      location: 'Dar es Salaam, Tanzania',
      complianceScore: 78,
      lastInspection: '2026-02-01',
      status: 'warning',
      issues: 2,
      certifications: ['Non-GMO'],
    },
    {
      id: 3,
      farmerName: 'Robert Johnson',
      farmName: 'Highland Farms',
      location: 'Mbeya, Tanzania',
      complianceScore: 45,
      lastInspection: '2026-01-25',
      status: 'non-compliant',
      issues: 5,
      certifications: [],
    },
  ];

  // Mock incidents
  const mockIncidents = [
    {
      id: 'INC-001',
      type: 'Quality Violation',
      severity: 'high',
      farmerName: 'Robert Johnson',
      description: 'Pesticide levels above acceptable limits',
      reportedDate: '2026-02-03',
      status: 'under-investigation',
    },
    {
      id: 'INC-002',
      type: 'Documentation Issue',
      severity: 'medium',
      farmerName: 'Jane Smith',
      description: 'Missing harvest records for batch BATCH-002',
      reportedDate: '2026-02-02',
      status: 'resolved',
    },
    {
      id: 'INC-003',
      type: 'Labeling Violation',
      severity: 'low',
      farmerName: 'John Doe',
      description: 'Incorrect organic certification display',
      reportedDate: '2026-02-01',
      status: 'pending',
    },
  ];

  // Mock statistics
  const stats = {
    totalFarmers: 156,
    compliantFarms: 142,
    nonCompliantFarms: 14,
    averageCompliance: 87.5,
    activeIncidents: 8,
    resolvedThisMonth: 23,
  };

  const handleReportSubmit = () => {
    // Mock report submission
    console.log('Report submitted');
    setReportDialog(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'compliant':
        return 'success';
      case 'warning':
        return 'warning';
      case 'non-compliant':
        return 'error';
      default:
        return 'default';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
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
              Regulator Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Agricultural Compliance & Regulatory Oversight
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={() => queryClient.invalidateQueries()}
          >
            Refresh Data
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <People />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.totalFarmers}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Registered Farmers
                    </Typography>
                  </Box>
                </Box>
                <LinearProgress variant="determinate" value={91} />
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
                  <Box>
                    <Typography variant="h6">{stats.compliantFarms}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Compliant Farms
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  91% compliance rate
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                    <Warning />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.activeIncidents}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Incidents
                    </Typography>
                  </Box>
                </Box>
                <Button size="small" variant="outlined" fullWidth>
                  View All
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                    <Assessment />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.averageCompliance}%</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Compliance
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  +3.2% from last month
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
                    <Tab label="Farm Compliance" />
                    <Tab label="Incidents" />
                    <Tab label="Audit Trail" />
                  </Tabs>
                </Box>

                {tabValue === 0 && (
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Farm</TableCell>
                          <TableCell>Farmer</TableCell>
                          <TableCell>Location</TableCell>
                          <TableCell>Compliance Score</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Issues</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {mockCompliance.map((farm) => (
                          <TableRow key={farm.id} hover>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                {farm.farmName}
                              </Typography>
                            </TableCell>
                            <TableCell>{farm.farmerName}</TableCell>
                            <TableCell>{farm.location}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography variant="body2" fontWeight="bold">
                                  {farm.complianceScore}%
                                </Typography>
                                <LinearProgress
                                  variant="determinate"
                                  value={farm.complianceScore}
                                  sx={{ ml: 2, width: 60 }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={farm.status}
                                color={getStatusColor(farm.status)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" color={farm.issues > 0 ? 'error' : 'success.main'}>
                                {farm.issues} issues
                              </Typography>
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

                {tabValue === 1 && (
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Incident ID</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell>Farmer</TableCell>
                          <TableCell>Severity</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Date</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {mockIncidents.map((incident) => (
                          <TableRow key={incident.id} hover>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                {incident.id}
                              </Typography>
                            </TableCell>
                            <TableCell>{incident.type}</TableCell>
                            <TableCell>{incident.farmerName}</TableCell>
                            <TableCell>
                              <Chip
                                label={incident.severity}
                                color={getSeverityColor(incident.severity)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={incident.status}
                                color={getStatusColor(incident.status)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {format(new Date(incident.reportedDate), 'MMM dd, yyyy')}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedReport(incident);
                                  setReportDialog(true);
                                }}
                              >
                                <Visibility />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {tabValue === 2 && (
                  <Box>
                    <Alert severity="info" sx={{ mb: 3 }}>
                      Audit trail shows all regulatory actions and compliance checks
                    </Alert>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <Gavel color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Regulatory Inspection"
                          secondary="Green Valley Farm - Compliance verified (92%)"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <Warning color="warning" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Violation Report Filed"
                          secondary="Highland Farms - Pesticide levels exceeded"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <CheckCircle color="success" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Certification Approved"
                          secondary="Sunrise Agriculture - Non-GMO certification renewed"
                        />
                      </ListItem>
                    </List>
                  </Box>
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
                  <ListItem button onClick={() => navigate('/analytics')}>
                    <ListItemIcon>
                      <Assessment color="primary" />
                    </ListItemIcon>
                    <ListItemText primary="Analytics" secondary="Compliance trends" />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/inspections')}>
                    <ListItemIcon>
                      <Assignment color="success" />
                    </ListItemIcon>
                    <ListItemText primary="Inspections" secondary="Schedule reviews" />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/traceability')}>
                    <ListItemIcon>
                      <Security color="info" />
                    </ListItemIcon>
                    <ListItemText primary="Security" secondary="Audit logs" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Alerts */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Active Alerts
                </Typography>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <Error color="error" />
                    </ListItemIcon>
                    <ListItemText
                      primary="High Priority"
                      secondary="3 farms require immediate attention"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Medium Priority"
                      secondary="8 compliance issues pending review"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <CheckCircle color="success" />
                    </ListItemIcon>
                    <ListItemText
                      primary="System Health"
                      secondary="All monitoring systems operational"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Recent Reports */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Reports
                </Typography>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <Report color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Monthly Compliance Report"
                      secondary="Generated Feb 1, 2026"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Timeline color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Audit Summary"
                      secondary="23 farms audited this week"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <TrendingUp color="success" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Trend Analysis"
                      secondary="Compliance improving by 3.2%"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Report Dialog */}
        <Dialog open={reportDialog} onClose={() => setReportDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Incident Report - {selectedReport?.id}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Incident Type"
                  value={selectedReport?.type}
                  disabled
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Description"
                  value={selectedReport?.description}
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Severity"
                  value={selectedReport?.severity}
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Status"
                  value={selectedReport?.status}
                  disabled
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Regulatory Notes"
                  placeholder="Add your regulatory assessment and actions taken..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setReportDialog(false)}>Close</Button>
            <Button onClick={handleReportSubmit} variant="contained">
              Update Report
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default RegulatorDashboard;
