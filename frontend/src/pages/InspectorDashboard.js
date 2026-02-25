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
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  Science,
  CheckCircle,
  Pending,
  Error,
  Visibility,
  Assignment,
  TrendingUp,
  LocalFlorist,
  Warning,
  Schedule,
  Star,
  Refresh,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

import { useAuth } from '../contexts/AuthContext';
import { produceAPI } from '../services/api';
import Layout from '../components/Layout';

const InspectorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [inspectionDialog, setInspectionDialog] = useState(false);
  const [inspectionForm, setInspectionForm] = useState({
    quality: '',
    grade: '',
    notes: '',
    recommendations: '',
  });

  // Mock data for inspections
  const mockInspections = [
    {
      id: 1,
      batchId: 'BATCH-001',
      farmerName: 'John Doe',
      produceType: 'Tomatoes',
      status: 'pending',
      submittedDate: '2026-02-04',
      location: 'Arusha, Tanzania',
      quantity: 500,
    },
    {
      id: 2,
      batchId: 'BATCH-002',
      farmerName: 'Jane Smith',
      produceType: 'Maize',
      status: 'completed',
      submittedDate: '2026-02-03',
      location: 'Dar es Salaam, Tanzania',
      quantity: 1000,
      grade: 'A',
      quality: 95,
    },
    {
      id: 3,
      batchId: 'BATCH-003',
      farmerName: 'Robert Johnson',
      produceType: 'Potatoes',
      status: 'in-progress',
      submittedDate: '2026-02-04',
      location: 'Mbeya, Tanzania',
      quantity: 750,
    },
  ];

  // Mock statistics
  const stats = {
    totalInspections: 45,
    completedToday: 8,
    pendingInspections: 12,
    averageQuality: 87.5,
    thisWeek: 23,
  };

  const handleInspectionSubmit = () => {
    // Mock inspection submission
    console.log('Inspection submitted:', inspectionForm);
    setInspectionDialog(false);
    setInspectionForm({ quality: '', grade: '', notes: '', recommendations: '' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'in-progress':
        return 'info';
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

  return (
    <Layout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Inspector Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Quality Inspection & Certification System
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
                    <Science />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.totalInspections}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Inspections
                    </Typography>
                  </Box>
                </Box>
                <LinearProgress variant="determinate" value={75} />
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
                    <Typography variant="h6">{stats.completedToday}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Completed Today
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  +20% from yesterday
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                    <Pending />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.pendingInspections}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Pending Inspections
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
                    <TrendingUp />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{stats.averageQuality}%</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Quality Score
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="success.main">
                  Excellent performance
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Inspections Table */}
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">Recent Inspections</Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => navigate('/inspections')}
                  >
                    View All
                  </Button>
                </Box>
                
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Batch ID</TableCell>
                        <TableCell>Farmer</TableCell>
                        <TableCell>Produce</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Grade</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {mockInspections.map((inspection) => (
                        <TableRow key={inspection.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              {inspection.batchId}
                            </Typography>
                          </TableCell>
                          <TableCell>{inspection.farmerName}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <LocalFlorist sx={{ mr: 1, fontSize: 16, color: 'success.main' }} />
                              {inspection.produceType}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={inspection.status}
                              color={getStatusColor(inspection.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            {inspection.grade && (
                              <Chip
                                label={`Grade ${inspection.grade}`}
                                color={getGradeColor(inspection.grade)}
                                size="small"
                              />
                            )}
                          </TableCell>
                          <TableCell>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedBatch(inspection);
                                setInspectionDialog(true);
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
                  <ListItem button onClick={() => navigate('/inspections')}>
                    <ListItemIcon>
                      <Assignment color="primary" />
                    </ListItemIcon>
                    <ListItemText primary="All Inspections" secondary="View complete list" />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/analytics')}>
                    <ListItemIcon>
                      <TrendingUp color="success" />
                    </ListItemIcon>
                    <ListItemText primary="Analytics" secondary="Quality trends" />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/traceability')}>
                    <ListItemIcon>
                      <Visibility color="info" />
                    </ListItemIcon>
                    <ListItemText primary="Traceability" secondary="Track produce" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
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
                      primary="Inspection Completed"
                      secondary="BATCH-002 - Grade A quality"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Quality Alert"
                      secondary="BATCH-001 requires review"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Schedule color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Inspection Scheduled"
                      secondary="BATCH-003 - Tomorrow 10AM"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Inspection Dialog */}
        <Dialog open={inspectionDialog} onClose={() => setInspectionDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Inspect Batch - {selectedBatch?.batchId}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Quality Score (0-100)"
                  type="number"
                  value={inspectionForm.quality}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, quality: e.target.value })}
                  inputProps={{ min: 0, max: 100 }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  select
                  label="Grade"
                  value={inspectionForm.grade}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, grade: e.target.value })}
                >
                  <MenuItem value="A">Grade A - Excellent</MenuItem>
                  <MenuItem value="B">Grade B - Good</MenuItem>
                  <MenuItem value="C">Grade C - Fair</MenuItem>
                  <MenuItem value="D">Grade D - Poor</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Inspection Notes"
                  value={inspectionForm.notes}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, notes: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Recommendations"
                  value={inspectionForm.recommendations}
                  onChange={(e) => setInspectionForm({ ...inspectionForm, recommendations: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setInspectionDialog(false)}>Cancel</Button>
            <Button onClick={handleInspectionSubmit} variant="contained">
              Submit Inspection
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default InspectorDashboard;
