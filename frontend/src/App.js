import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './contexts/AuthContext';
import { BlockchainProvider } from './contexts/BlockchainContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FarmerDashboard from './pages/FarmerDashboard';
import InspectorDashboard from './pages/InspectorDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import RegulatorDashboard from './pages/RegulatorDashboard';
import CreateBatch from './pages/CreateBatch';
import BatchDetails from './pages/BatchDetails';
import MarketPlace from './pages/MarketPlace';
import Inspections from './pages/Inspections';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Traceability from './pages/Traceability';

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#2e7d32', // Green for agriculture
    },
    secondary: {
      main: '#ff9800', // Orange for harvest
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
  },
});

// Create react-query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BlockchainProvider>
            <Router>
              <div className="App">
                <Routes>
                  {/* Public routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  
                  {/* Protected routes */}
                  <Route path="/" element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/farmer" element={
                    <ProtectedRoute requiredRole="farmer">
                      <Layout>
                        <FarmerDashboard />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/inspector" element={
                    <ProtectedRoute requiredRole="inspector">
                      <Layout>
                        <InspectorDashboard />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/buyer" element={
                    <ProtectedRoute requiredRole="buyer">
                      <Layout>
                        <BuyerDashboard />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/regulator" element={
                    <ProtectedRoute requiredRole="regulator">
                      <Layout>
                        <RegulatorDashboard />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/create-batch" element={
                    <ProtectedRoute requiredRole="farmer">
                      <Layout>
                        <CreateBatch />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/batch/:batchId" element={
                    <ProtectedRoute>
                      <Layout>
                        <BatchDetails />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/marketplace" element={
                    <ProtectedRoute requiredRole={['buyer', 'regulator']}>
                      <Layout>
                        <MarketPlace />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/inspections" element={
                    <ProtectedRoute requiredRole="inspector">
                      <Layout>
                        <Inspections />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/transactions" element={
                    <ProtectedRoute>
                      <Layout>
                        <Transactions />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/analytics" element={
                    <ProtectedRoute requiredRole={['regulator', 'inspector']}>
                      <Layout>
                        <Analytics />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Layout>
                        <Profile />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/traceability/:batchId" element={
                    <ProtectedRoute>
                      <Layout>
                        <Traceability />
                      </Layout>
                    </ProtectedRoute>
                  } />
                  
                  {/* Catch all route */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                
                {/* Global toast notifications */}
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: '#363636',
                      color: '#fff',
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: '#2e7d32',
                        secondary: '#fff',
                      },
                    },
                    error: {
                      duration: 5000,
                      iconTheme: {
                        primary: '#d32f2f',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
              </div>
            </Router>
          </BlockchainProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
