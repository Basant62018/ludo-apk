import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService, User } from '../services/api';
import { Alert } from 'react-native';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isServerReady: boolean;
  login: (phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (name: string, phone: string) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (phone: string, otp: string, password: string, name: string) => Promise<{ success: boolean; message: string }>;
  resendOtp: (phone: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isServerReady, setIsServerReady] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // First, try to wake up the server
      console.log('🔄 Initializing app and checking server status...');
      
      // Load stored auth data while server wakes up
      const [storedToken, storedUser] = await Promise.all([
        AsyncStorage.getItem('auth_token'),
        AsyncStorage.getItem('user_data')
      ]);
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        apiService.setToken(storedToken);
      }
      
      // Try to wake up server
      try {
        await apiService.preloadServer();
        setIsServerReady(true);
        
        // If we have stored auth, refresh user data
        if (storedToken && storedUser) {
          await refreshUserDataSilently();
        }
      } catch (error) {
        console.log('Server not ready yet, will retry on first API call');
        setIsServerReady(false);
      }
      
    } catch (error) {
      console.error('Error initializing app:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUserDataSilently = async () => {
    try {
      const response = await apiService.getProfile();
      if (response.success && response.data) {
        const updatedUser = response.data.user;
        setUser(updatedUser);
        await AsyncStorage.setItem('user_data', JSON.stringify(updatedUser));
        setIsServerReady(true);
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
      setIsServerReady(false);
    }
  };

  const storeAuth = async (token: string, user: User) => {
    try {
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));
    } catch (error) {
      console.error('Error storing auth:', error);
    }
  };

  const clearAuth = async () => {
    try {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user_data');
    } catch (error) {
      console.error('Error clearing auth:', error);
    }
  };

  const showServerMessage = (isFirstAttempt: boolean = true) => {
    const message = isFirstAttempt 
      ? 'Connecting to server. Please wait...'
      : 'Server connection issue. Please try again in a moment.';
    
    return message;
  };

  const login = async (phone: string, password: string) => {
    try {
      console.log('🔐 Attempting login...');
      
      const response = await apiService.login(phone, password);
      
      if (response.success && response.data) {
        const { user, token } = response.data;
        setUser(user);
        setToken(token);
        apiService.setToken(token);
        await storeAuth(token, user);
        setIsServerReady(true);
        
        return { success: true, message: response.message };
      } else {
        return { 
          success: false, 
          message: response.message || 'Login failed. Please check your credentials.'
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: showServerMessage(!isServerReady)
      };
    }
  };

  const signup = async (name: string, phone: string) => {
    try {
      console.log('📝 Attempting signup...');
      const response = await apiService.signup(name, phone);
      
      if (response.success) {
        setIsServerReady(true);
      }
      
      return { 
        success: response.success, 
        message: response.message || (response.success ? 'OTP sent successfully' : 'Signup failed')
      };
    } catch (error) {
      console.error('Signup error:', error);
      return { 
        success: false, 
        message: showServerMessage(!isServerReady)
      };
    }
  };

  const verifyOtp = async (phone: string, otp: string, password: string, name: string) => {
    try {
      console.log('✅ Verifying OTP with data:', { phone, otp: otp.length, password: password.length, name });
      const response = await apiService.verifyOtp(phone, otp, password, name);
      
      if (response.success && response.data) {
        const { user, token } = response.data;
        setUser(user);
        setToken(token);
        apiService.setToken(token);
        await storeAuth(token, user);
        setIsServerReady(true);
        
        return { success: true, message: response.message };
      } else {
        return { 
          success: false, 
          message: response.message || 'Verification failed. Please check your OTP.'
        };
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      return { 
        success: false, 
        message: showServerMessage(!isServerReady)
      };
    }
  };

  const resendOtp = async (phone: string) => {
    try {
      console.log('🔄 Resending OTP...');
      const response = await apiService.resendOtp(phone);
      
      if (response.success) {
        setIsServerReady(true);
      }
      
      return { 
        success: response.success, 
        message: response.message || (response.success ? 'OTP sent successfully' : 'Failed to send OTP')
      };
    } catch (error) {
      console.error('Resend OTP error:', error);
      return { 
        success: false, 
        message: showServerMessage(!isServerReady)
      };
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setUser(null);
      setToken(null);
      apiService.clearToken();
      await clearAuth();
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      AsyncStorage.setItem('user_data', JSON.stringify(updatedUser));
    }
  };

  const refreshUserData = async () => {
    try {
      const response = await apiService.getProfile();
      if (response.success && response.data) {
        const updatedUser = response.data.user;
        setUser(updatedUser);
        await AsyncStorage.setItem('user_data', JSON.stringify(updatedUser));
        setIsServerReady(true);
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
      setIsServerReady(false);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isServerReady,
        login,
        signup,
        verifyOtp,
        resendOtp,
        logout,
        updateUser,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}