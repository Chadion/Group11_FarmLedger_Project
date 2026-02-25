import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem('farmledger_token'),
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Action types
const AUTH_START = 'AUTH_START';
const AUTH_SUCCESS = 'AUTH_SUCCESS';
const AUTH_FAILURE = 'AUTH_FAILURE';
const LOGOUT = 'LOGOUT';
const CLEAR_ERROR = 'CLEAR_ERROR';
const UPDATE_USER = 'UPDATE_USER';

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case AUTH_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case AUTH_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    case UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set token in localStorage and axios defaults
  const setAuthToken = (token) => {
    if (token) {
      localStorage.setItem('farmledger_token', token);
      authAPI.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('farmledger_token');
      delete authAPI.defaults.headers.common['Authorization'];
    }
  };

  // Login
  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_START });
      
      const response = await authAPI.post('/auth/login', credentials);
      const { token, user } = response.data;
      
      setAuthToken(token);
      dispatch({ type: AUTH_SUCCESS, payload: { token, user } });
      
      toast.success(`Welcome back, ${user.profile.firstName}!`);
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed';
      dispatch({ type: AUTH_FAILURE, payload: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Blockchain login
  const blockchainLogin = async (address, signature, message) => {
    try {
      dispatch({ type: AUTH_START });
      
      const response = await authAPI.post('/auth/blockchain-login', {
        address,
        signature,
        message,
      });
      const { token, user } = response.data;
      
      setAuthToken(token);
      dispatch({ type: AUTH_SUCCESS, payload: { token, user } });
      
      toast.success(`Welcome, ${user.profile.firstName}!`);
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Blockchain login failed';
      dispatch({ type: AUTH_FAILURE, payload: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Register
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_START });
      
      const response = await authAPI.post('/auth/register', userData);
      const { token, user } = response.data;
      
      setAuthToken(token);
      dispatch({ type: AUTH_SUCCESS, payload: { token, user } });
      
      toast.success('Registration successful!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Registration failed';
      dispatch({ type: AUTH_FAILURE, payload: errorMessage });
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await authAPI.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAuthToken(null);
      dispatch({ type: LOGOUT });
      toast.success('Logged out successfully');
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.put('/auth/profile', profileData);
      const { user } = response.data;
      
      dispatch({ type: UPDATE_USER, payload: user });
      toast.success('Profile updated successfully!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Profile update failed';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: CLEAR_ERROR });
  };

  // Check authentication on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('farmledger_token');
      
      if (token) {
        setAuthToken(token);
        
        try {
          const response = await authAPI.get('/auth/profile');
          const { user } = response.data;
          
          dispatch({ type: AUTH_SUCCESS, payload: { token, user } });
        } catch (error) {
          console.error('Auth check failed:', error);
          setAuthToken(null);
          dispatch({ type: AUTH_FAILURE, payload: 'Session expired' });
        }
      } else {
        dispatch({ type: AUTH_FAILURE, payload: 'No token found' });
      }
    };

    initAuth();
  }, []);

  const value = {
    ...state,
    login,
    blockchainLogin,
    register,
    logout,
    updateProfile,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
