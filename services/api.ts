// API Service for LUDO LOOTO App with Render backend support
const API_BASE_URL = 'https://ludo-looto-server.vercel.app/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

export interface User {
  _id: string;
  name: string;
  phone: string;
  balance: number;
  totalGames: number;
  totalWins: number;
  totalWinnings: number;
  winRate: number;
  isVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface GameRoom {
  _id: string;
  roomId: string;
  gameType: string;
  amount: number;
  maxPlayers: number;
  currentPlayers: number;
  players: Array<{
    userId: {
      _id: string;
      name: string;
    };
    name: string;
    joinedAt: string;
  }>;
  status: 'waiting' | 'playing' | 'completed' | 'cancelled';
  createdBy: {
    _id: string;
    name: string;
  };
  createdAt: string;
  completedAt?: string;
  winner?: {
    _id: string;
    name: string;
  };
  isJoined: boolean;
  isCreator: boolean;
  startedAt?: string;
  totalPrizePool?: number;
  winnerAmount?: number;
  platformFee?: number;
}

export interface Transaction {
  _id: string;
  type: 'deposit' | 'withdrawal' | 'game_win' | 'game_loss' | 'refund';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  balanceBefore: number;
  balanceAfter: number;
  transactionId: string;
  gameRoom?: {
    roomId: string;
    gameType: string;
    status: string;
  };
  upiId?: string;
  paymentId?: string;
  orderId?: string;
  processingFee?: number;
  metadata?: {
    roomCode?: string;
    paymentMethod?: string;
    failureReason?: string;
    adminNotes?: string;
  };
  createdAt: string;
  completedAt?: string;
}

class ApiService {
  private token: string | null = null;
  private isServerWaking = false;
  private serverWakeAttempts = 0;
  private maxWakeAttempts = 3;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async wakeUpServer(): Promise<boolean> {
    if (this.isServerWaking || this.serverWakeAttempts >= this.maxWakeAttempts) {
      return false;
    }
    
    this.isServerWaking = true;
    this.serverWakeAttempts++;
    console.log(`Checking Vercel server... (attempt ${this.serverWakeAttempts}/${this.maxWakeAttempts})`);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout for Vercel
      
      const response = await fetch(`${API_BASE_URL}/../health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      this.isServerWaking = false;
      
      if (response.ok) {
        console.log('✅ Vercel server is ready');
        this.serverWakeAttempts = 0; // Reset on success
        return true;
      }
      
      return false;
    } catch (error) {
      console.log('⏳ Vercel server checking...');
      this.isServerWaking = false;
      return false;
    }
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    const maxRetries = 4;
    const baseDelay = 3000; // 3 seconds base delay
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000); // 45 second timeout

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        // If server returns error, try to parse the response
        try {
          const errorData = await response.json();
          
          // Handle token expiration
          if (response.status === 401 && errorData.message?.toLowerCase().includes('token')) {
            this.clearToken();
          }
          
          return errorData;
        } catch {
          return {
            success: false,
            message: `Server error: ${response.status} ${response.statusText}`,
          };
        }
      }

      const data = await response.json();
      
      // Reset server wake attempts on successful request
      this.serverWakeAttempts = 0;
      
      return data;
    } catch (error: any) {
      console.error(`API Request failed (attempt ${retryCount + 1}/${maxRetries + 1}):`, {
        endpoint,
        error: error.message,
        name: error.name
      });
      
      // Check if it's a network/timeout error that might be due to server sleeping
      const isNetworkError = error.name === 'AbortError' || 
                            error.message?.includes('fetch') || 
                            error.message?.includes('network') ||
                            error.message?.includes('timeout');
      
      if (isNetworkError && retryCount < maxRetries) {
        const delay = baseDelay * Math.pow(1.5, retryCount); // Exponential backoff
        console.log(`⏳ Retrying request in ${delay}ms... (${retryCount + 1}/${maxRetries})`);
        
        // Try to wake up server on first few retries
        if (retryCount < 2) {
          await this.wakeUpServer();
        }
        
        // Wait before retrying with exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // Retry the request
        return this.makeRequest(endpoint, options, retryCount + 1);
      }
      
      // Return appropriate error message based on retry count
      if (retryCount >= maxRetries) {
        return {
          success: false,
          message: 'Server is starting up. This may take up to 2 minutes on the free tier. Please try again.',
        };
      }
      
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.',
      };
    }
  }

  // Authentication APIs
  async signup(name: string, phone: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, phone }),
    });
  }

  async verifyOtp(phone: string, otp: string, password: string, name: string): Promise<ApiResponse<AuthResponse>> {
    return this.makeRequest('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp, password, name }),
    });
  }

  async login(phone: string, password: string): Promise<ApiResponse<AuthResponse>> {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
  }

  async resendOtp(phone: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  async logout(): Promise<ApiResponse> {
    return this.makeRequest('/auth/logout', {
      method: 'POST',
    });
  }

  // User Management APIs
  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    return this.makeRequest('/user/profile');
  }

  async updateProfile(name: string): Promise<ApiResponse<{ user: User }>> {
    return this.makeRequest('/user/profile', {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse> {
    return this.makeRequest('/user/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Wallet APIs
  async getBalance(): Promise<ApiResponse<{ balance: number; lastUpdated: string }>> {
    return this.makeRequest('/wallet/balance');
  }

  async addMoney(amount: number, paymentMethod: string = 'fake'): Promise<ApiResponse<{
    transaction: {
      _id: string;
      amount: number;
      newBalance: number;
      transactionId: string;
      status: string;
    }
  }>> {
    return this.makeRequest('/wallet/add-money', {
      method: 'POST',
      body: JSON.stringify({ amount, paymentMethod }),
    });
  }

  async withdrawMoney(amount: number, upiId: string): Promise<ApiResponse<{
    withdrawalRequest: {
      _id: string;
      amount: number;
      upiId: string;
      status: string;
      requestedAt: string;
    };
    transaction: {
      _id: string;
      amount: number;
      newBalance: number;
      transactionId: string;
      status: string;
      upiId: string;
    }
    message: string;
  }>> {
    return this.makeRequest('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount, upiId }),
    });
  }

  async getWithdrawalRequests(status = 'all', page = 1, limit = 20): Promise<ApiResponse<{
    data: Array<{
      _id: string;
      amount: number;
      upiId: string;
      status: 'pending' | 'approved' | 'rejected' | 'cancelled';
      requestedAt: string;
      processedAt?: string;
      rejectionReason?: string;
      adminNotes?: string;
      userInfo: {
        name: string;
        phone: string;
      };
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    return this.makeRequest(`/wallet/withdrawal-requests?status=${status}&page=${page}&limit=${limit}`);
  }

  async cancelWithdrawal(withdrawalId: string): Promise<ApiResponse<{
    withdrawalRequest: {
      _id: string;
      status: string;
      processedAt: string;
    };
  }>> {
    return this.makeRequest(`/wallet/withdrawal-requests/${withdrawalId}/cancel`, {
      method: 'POST',
    });
  }

  async getTransactions(page = 1, limit = 20, type = 'all'): Promise<ApiResponse<{
    data: Transaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    return this.makeRequest(`/wallet/transactions?page=${page}&limit=${limit}&type=${type}`);
  }

  // Game Room APIs
  async getRooms(status = 'all', page = 1, limit = 20): Promise<ApiResponse<{
    data: GameRoom[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    return this.makeRequest(`/rooms?status=${status}&page=${page}&limit=${limit}`);
  }

  async createRoom(gameType: string, amount: number, maxPlayers: number, roomCode: string): Promise<ApiResponse<{
    room: GameRoom;
  }>> {
    return this.makeRequest('/rooms/create', {
      method: 'POST',
      body: JSON.stringify({ roomId: roomCode, gameType, amount, maxPlayers }),
    });
  }

  async joinRoom(roomId: string): Promise<ApiResponse<{
    room: GameRoom;
  }>> {
    return this.makeRequest(`/rooms/${roomId}/join`, {
      method: 'POST',
    });
  }

  async declareWinner(roomId: string, winnerId: string): Promise<ApiResponse<{
    room: GameRoom;
    winnings: {
      amount: number;
      totalPrizePool: number;
      platformFee: number;
    };
  }>> {
    return this.makeRequest(`/rooms/${roomId}/declare-winner`, {
      method: 'PUT',
      body: JSON.stringify({ winnerId }),
    });
  }

  async getMyRooms(status = 'all'): Promise<ApiResponse<{
    rooms: GameRoom[];
  }>> {
    return this.makeRequest(`/rooms/my-rooms?status=${status}`);
  }

  async leaveRoom(roomId: string): Promise<ApiResponse> {
    return this.makeRequest(`/rooms/${roomId}/leave`, {
      method: 'POST',
    });
  }

  // Dashboard APIs
  async getDashboardStats(): Promise<ApiResponse<{
    balance: number;
    stats: {
      totalGames: number;
      totalWins: number;
      totalWinnings: number;
      winRate: number;
    };
    monthlyStats: {
      deposits: number;
      withdrawals: number;
      gameWinnings: number;
      gameLosses: number;
      gamesPlayed: number;
    };
    recentActivity: Array<{
      _id: string;
      type: string;
      amount: number;
      description: string;
      roomId?: string;
      status: string;
      createdAt: string;
    }>;
    activeRooms: GameRoom[];
    quickStats: {
      netProfitThisMonth: number;
      totalDepositsThisMonth: number;
      gamesPlayedThisMonth: number;
    };
  }>> {
    return this.makeRequest('/dashboard/stats');
  }

  async getQuickActions(): Promise<ApiResponse<{
    quickActions: Array<{
      id: string;
      title: string;
      description: string;
      icon: string;
      enabled: boolean;
      minAmount?: number;
      maxAmount?: number;
    }>;
    suggestedAmounts: number[];
    userBalance: number;
  }>> {
    return this.makeRequest('/dashboard/quick-actions');
  }

  // Transaction History APIs
  async getTransactionHistory(type = 'all', page = 1, limit = 20, startDate?: string, endDate?: string): Promise<ApiResponse<{
    data: Transaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
    summary: {
      totalDeposits: number;
      totalWithdrawals: number;
      totalGameWinnings: number;
      totalGameLosses: number;
      totalRefunds: number;
    };
  }>> {
    let url = `/transactions/history?type=${type}&page=${page}&limit=${limit}`;
    if (startDate) url += `&startDate=${startDate}`;
    if (endDate) url += `&endDate=${endDate}`;
    
    return this.makeRequest(url);
  }

  async getTransactionById(transactionId: string): Promise<ApiResponse<{
    transaction: Transaction;
  }>> {
    return this.makeRequest(`/transactions/${transactionId}`);
  }

  async getTransactionStats(period = '30d'): Promise<ApiResponse<{
    period: string;
    startDate: string;
    endDate: string;
    summary: Record<string, {
      totalAmount: number;
      totalCount: number;
      averageAmount: number;
    }>;
    chartData: Record<string, Array<{
      date: string;
      amount: number;
      count: number;
    }>>;
  }>> {
    return this.makeRequest(`/transactions/stats?period=${period}`);
  }

  // Health check to wake up server
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // Preload server (call this on app startup)
  async preloadServer(): Promise<void> {
    console.log('🚀 Connecting to Vercel server...');
    try {
      await this.healthCheck();
    } catch (error) {
      console.log('Vercel server connection failed, will retry on first request');
    }
  }
}

export const apiService = new ApiService();