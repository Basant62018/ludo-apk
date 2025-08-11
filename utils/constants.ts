// App Constants
export const APP_CONFIG = {
  name: 'LUDO LOOTO',
  tagline: 'Play • Win • Earn',
  version: '1.0.0',
  supportEmail: 'support@ludolooto.com',
  supportPhone: '+91 1800-123-4567',
};

// API Configuration
export const API_CONFIG = {
  baseUrl: 'https://ludo-looto-server.vercel.app/api',
  timeout: 30000, // 30 seconds for Vercel
  retryAttempts: 4,
  retryDelay: 1500, // 1.5 seconds base delay
};

// Game Configuration
export const GAME_CONFIG = {
  minAmount: 10,
  maxAmount: 10000,
  minPlayers: 2,
  maxPlayers: 4,
  availableGames: ['Ludo', 'Snakes & Ladders', 'Carrom'],
  platformFeePercent: 10,
};

// Wallet Configuration
export const WALLET_CONFIG = {
  minDeposit: 1,
  maxDeposit: 100000,
  minWithdrawal: 100,
  maxWithdrawal: 50000,
  quickAmounts: [500, 1000, 2000, 5000],
};

// Validation Patterns
export const VALIDATION_PATTERNS = {
  phone: /^[6-9]\d{9}$/,
  otp: /^\d{6}$/,
  upi: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/,
  roomId: /^LK[0-9]{6}$/,
};

// Error Messages
export const ERROR_MESSAGES = {
  network: 'Network error. Please check your connection.',
  server: 'Server connection issue. Please try again in a moment.',
  validation: 'Please check your input and try again.',
  unauthorized: 'Session expired. Please login again.',
  insufficientBalance: 'Insufficient balance for this operation.',
  roomFull: 'This room is full.',
  roomNotFound: 'Room not found.',
  invalidOtp: 'Invalid or expired OTP.',
  invalidCredentials: 'Invalid phone number or password.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  login: 'Login successful',
  signup: 'Account created successfully',
  otpSent: 'OTP sent successfully',
  profileUpdated: 'Profile updated successfully',
  passwordChanged: 'Password changed successfully',
  moneyAdded: 'Money added successfully',
  withdrawalSubmitted: 'Withdrawal request submitted',
  roomCreated: 'Room created successfully',
  roomJoined: 'Joined room successfully',
  winnerDeclared: 'Winner declared successfully',
};

// Cache Keys
export const CACHE_KEYS = {
  authToken: 'auth_token',
  userData: 'user_data',
  serverStatus: 'server_status',
  lastServerCheck: 'last_server_check',
};

// Time Constants
export const TIME_CONSTANTS = {
  otpExpiry: 5 * 60 * 1000, // 5 minutes
  cacheExpiry: 5 * 60 * 1000, // 5 minutes
  serverCheckInterval: 30 * 1000, // 30 seconds
  retryDelay: 3 * 1000, // 3 seconds
};