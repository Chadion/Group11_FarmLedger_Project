import React, { useState } from 'react';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  Chip,
  Button,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Agriculture,
  Search,
  Assessment,
  People,
  AccountCircle,
  Logout,
  Settings,
  Notifications,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useBlockchain } from '../contexts/BlockchainContext';
import toast from 'react-hot-toast';

const drawerWidth = 240;

const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { account, connectWallet, isConnected, chainId, isBlockchainReady, switchToGanache } = useBlockchain();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleConnectWallet = async () => {
    try {
      console.log('Attempting to connect wallet...');
      const result = await connectWallet();
      if (result.success) {
        console.log('Wallet connected successfully:', result.address);
        toast.success('Wallet connected successfully!');
      } else {
        console.error('Wallet connection failed:', result.error);
        toast.error(`Wallet connection failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Wallet connection error:', error);
      toast.error('Failed to connect wallet');
    }
  };

  const handleSwitchToGanache = async () => {
    try {
      const result = await switchToGanache();
      if (result.success) {
        toast.success('Switched to Ganache network!');
      } else {
        toast.error(`Failed to switch network: ${result.error}`);
      }
    } catch (error) {
      console.error('Network switch error:', error);
      toast.error('Failed to switch network');
    }
  };

  const handleLogout = () => {
    logout();
    handleProfileMenuClose();
  };

  const getMenuItems = () => {
    const baseItems = [
      { text: 'Dashboard', icon: <Dashboard />, path: '/' },
    ];

    const roleItems = {
      farmer: [
        { text: 'My Farm', icon: <Agriculture />, path: '/farmer' },
        { text: 'Create Batch', icon: <Agriculture />, path: '/create-batch' },
      ],
      inspector: [
        { text: 'Inspections', icon: <Search />, path: '/inspections' },
      ],
      buyer: [
        { text: 'Marketplace', icon: <Search />, path: '/marketplace' },
        { text: 'My Orders', icon: <Dashboard />, path: '/buyer' },
      ],
      regulator: [
        { text: 'Analytics', icon: <Assessment />, path: '/analytics' },
        { text: 'Farmers', icon: <People />, path: '/farmers' },
      ],
    };

    const commonItems = [
      { text: 'Transactions', icon: <Dashboard />, path: '/transactions' },
      { text: 'Profile', icon: <AccountCircle />, path: '/profile' },
    ];

    if (user?.role && roleItems[user.role]) {
      return [...baseItems, ...roleItems[user.role], ...commonItems];
    }

    return [...baseItems, ...commonItems];
  };

  const menuItems = getMenuItems();

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          🌾 FarmLedger
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            FarmLedger - Agricultural Quality Assessment System
          </Typography>
          
          {/* Wallet Connection Status */}
          <Box sx={{ mr: 2 }}>
            {isConnected ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {chainId === 1337 ? (
                  <Chip 
                    label="Ganache" 
                    size="small" 
                    color="success" 
                    variant="outlined"
                  />
                ) : (
                  <Button 
                    size="small" 
                    variant="outlined" 
                    color="warning"
                    onClick={handleSwitchToGanache}
                  >
                    Switch to Ganache
                  </Button>
                )}
                <Typography variant="body2" sx={{ color: 'lightgreen' }}>
                  ✅ Connected
                </Typography>
                <Typography variant="body2" sx={{ color: 'white' }}>
                  {account?.slice(0, 6)}...{account?.slice(-4)}
                </Typography>
                {isBlockchainReady && (
                  <Typography variant="caption" sx={{ color: 'lightblue' }}>
                    📦 Blockchain Ready
                  </Typography>
                )}
              </Box>
            ) : (
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'orange', 
                  cursor: 'pointer',
                  '&:hover': { color: 'yellow' }
                }}
                onClick={handleConnectWallet}
              >
                🔌 Connect Wallet
              </Typography>
            )}
          </Box>

          {/* Notifications */}
          <IconButton color="inherit" sx={{ mr: 1 }}>
            <Badge badgeContent={0} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          {/* Profile Menu */}
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
          >
            <Avatar sx={{ width: 32, height: 32 }}>
              {user?.profile?.firstName?.[0] || <AccountCircle />}
            </Avatar>
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
          >
            <MenuItem onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}>
              <ListItemIcon>
                <AccountCircle fontSize="small" />
              </ListItemIcon>
              Profile
            </MenuItem>
            <MenuItem onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              Settings
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
