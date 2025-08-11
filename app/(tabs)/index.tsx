import React, { useState, useEffect, useCallback } from 'react';
// whatsapp
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Wallet,
  Plus,
  ArrowUpRight,
  Trophy,
  Users,
  X,
  Check,
  TrendingUp,
  Calendar,
  MessageCircle,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiService } from '@/services/api';
import LoadingScreen from '@/components/LoadingScreen';
import * as Linking from 'expo-linking';

interface DashboardData {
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
  activeRooms: Array<{
    _id: string;
    roomId: string;
    gameType: string;
    amount: number;
    currentPlayers: number;
    maxPlayers: number;
    status: string;
    isCreator: boolean;
    createdAt: string;
  }>;
  quickStats: {
    netProfitThisMonth: number;
    totalDepositsThisMonth: number;
    gamesPlayedThisMonth: number;
  };
}

export default function Dashboard() {
  const { user, updateUser, refreshUserData } = useAuth();
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showWithdrawResult, setShowWithdrawResult] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [operationResult, setOperationResult] = useState<{
    type: 'success' | 'failure';
    operation: 'add' | 'withdraw';
    amount: string;
    message: string;
  } | null>(null);
  const [withdrawResult, setWithdrawResult] = useState<{
    type: 'success' | 'failure';
    amount: string;
    upiId: string;
    message: string;
  } | null>(null);
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await apiService.getDashboardStats();
      if (response.success && response.data) {
        setDashboardData(response.data);
        // Update user data in context if balance changed
        if (user && response.data.balance !== user.balance) {
          updateUser({ balance: response.data.balance });
        }
      } else {
        if (response.message?.includes('server') || response.message?.includes('starting')) {
          // Server is starting up, show appropriate message
          console.log('Server starting up, will retry...');
        } else {
          console.error('Failed to load dashboard data:', response.message);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        loadDashboardData(),
        refreshUserData()
      ]);
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshUserData]);

  const balance = dashboardData?.balance ?? user?.balance ?? 0;
  const stats = dashboardData?.stats ?? {
    totalGames: user?.totalGames ?? 0,
    totalWins: user?.totalWins ?? 0,
    totalWinnings: user?.totalWinnings ?? 0,
    winRate: user?.winRate ?? 0,
  };
  const quickAmounts = [500, 1000, 2000, 5000];
  const supportNumbers = [
    { name: 'Support Agent 1', number: '9110067356' },
    { name: 'Support Agent 2', number: '6201804946' },
  ];

  const handleAddMoney = async () => {
    const amountNum = parseInt(amount);
    if (!amount || amountNum < 1 || amountNum > 100000) {
      Alert.alert('Error', 'Please enter a valid amount between ₹1 and ₹100,000');
      return;
    }

    setIsProcessing(true);
    setShowAddMoney(false);

    try {
      const response = await apiService.addMoney(amountNum, 'upi');

      if (response.success && response.data) {
        setOperationResult({
          type: 'success',
          operation: 'add',
          amount: amount,
          message: response.message,
        });

        // Update user balance
        updateUser({ balance: response.data.transaction.newBalance });

        // Refresh dashboard data
        await loadDashboardData();
      } else {
        setOperationResult({
          type: 'failure',
          operation: 'add',
          amount: amount,
          message: response.message?.includes('server')
            ? 'Server connection issue. Please try again in a moment.'
            : 'Network error. Please try again.',
        });
      }
    } catch (error) {
      console.error('Add money error:', error);
      setOperationResult({
        type: 'failure',
        operation: 'add',
        amount: amount,
        message: 'Network error. Please check your connection.',
      });
    } finally {
      setIsProcessing(false);
      setShowResultModal(true);
      setAmount('');
    }
  };

  const handleWithdraw = async () => {
    const amountNum = parseInt(amount);
    if (!amount || amountNum < 100 || amountNum > 50000) {
      Alert.alert('Error', 'Please enter a valid amount between ₹100 and ₹50,000');
      return;
    }

    if (!upiId || !upiId.includes('@')) {
      Alert.alert('Error', 'Please enter a valid UPI ID');
      return;
    }

    if (amountNum > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    setIsProcessing(true);
    setShowWithdraw(false);

    try {
      const response = await apiService.withdrawMoney(amountNum, upiId);

      if (response.success && response.data) {
        setWithdrawResult({
          type: 'success',
          amount: amount,
          upiId: upiId,
          message: response.data.message || response.message,
        });

        // Update user balance
        updateUser({ balance: response.data.transaction.newBalance });

        // Refresh dashboard data
        await loadDashboardData();
      } else {
        setWithdrawResult({
          type: 'failure',
          amount: amount,
          upiId: upiId,
          message: response.message?.includes('server')
            ? 'Server connection issue. Please try again in a moment.'
            : response.message || 'Failed to process withdrawal. Please try again.',
        });
      }
    } catch (error) {
      console.error('Withdraw error:', error);
      setWithdrawResult({
        type: 'failure',
        amount: amount,
        upiId: upiId,
        message: 'Network error. Please check your connection.',
      });
    } finally {
      setIsProcessing(false);
      setShowWithdrawResult(true);
      setAmount('');
      setUpiId('');
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const handleWhatsAppRequest = (supportNumber: string) => {
    const message = `Hi! I want to add money to my LUDO LOOTO account.

My Details:
Name: ${user?.name}
Phone: +91 ${user?.phone}

Please help me add money to my wallet.`;

    const whatsappUrl = `https://wa.me/91${supportNumber}?text=${encodeURIComponent(message)}`;

    Linking.canOpenURL(whatsappUrl).then(supported => {
      if (supported) {
        Linking.openURL(whatsappUrl);
        setShowWhatsAppModal(false);
      } else {
        Alert.alert('WhatsApp Not Found', 'Please install WhatsApp to send messages');
      }
    });
  };

  if (isLoadingData) {
    return (
      <LoadingScreen
        message="Loading dashboard..."
        showLogo={false}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#2563EB']}
            tintColor="#2563EB"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.username}>Welcome back, {user?.name || 'Player'}!</Text>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Wallet size={24} color="#2563EB" />
            <Text style={styles.balanceLabel}>Current Balance</Text>
          </View>
          <Text style={styles.balanceAmount}>₹{balance.toLocaleString()}</Text>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.addButton]}
              onPress={() => setShowWhatsAppModal(true)}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Add Money</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.withdrawButton]}
              onPress={() => setShowWithdraw(true)}
            >
              <ArrowUpRight size={20} color="#2563EB" />
              <Text style={[styles.actionButtonText, { color: '#2563EB' }]}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Trophy size={28} color="#10B981" />
            <Text style={styles.statNumber}>{stats.totalWins}</Text>
            <Text style={styles.statLabel}>Wins</Text>
          </View>

          <View style={styles.statCard}>
            <Users size={28} color="#2563EB" />
            <Text style={styles.statNumber}>{stats.totalGames}</Text>
            <Text style={styles.statLabel}>Total Games</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.winRateIcon}>{stats.winRate}%</Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>
        </View>

        {/* Monthly Stats */}
        {dashboardData?.monthlyStats && (
          <View style={styles.monthlyStatsCard}>
            <View style={styles.monthlyStatsHeader}>
              <Calendar size={20} color="#2563EB" />
              <Text style={styles.monthlyStatsTitle}>This Month</Text>
            </View>

            <View style={styles.monthlyStatsGrid}>
              <View style={styles.monthlyStatItem}>
                <Text style={styles.monthlyStatNumber}>₹{dashboardData.monthlyStats.deposits.toLocaleString()}</Text>
                <Text style={styles.monthlyStatLabel}>Deposits</Text>
              </View>
              <View style={styles.monthlyStatItem}>
                <Text style={styles.monthlyStatNumber}>₹{dashboardData.monthlyStats.gameWinnings.toLocaleString()}</Text>
                <Text style={styles.monthlyStatLabel}>Game Winnings</Text>
              </View>
              <View style={styles.monthlyStatItem}>
                <Text style={styles.monthlyStatNumber}>{dashboardData.monthlyStats.gamesPlayed}</Text>
                <Text style={styles.monthlyStatLabel}>Games Played</Text>
              </View>
              <View style={styles.monthlyStatItem}>
                <Text style={[
                  styles.monthlyStatNumber,
                  { color: dashboardData.quickStats.netProfitThisMonth >= 0 ? '#10B981' : '#EF4444' }
                ]}>
                  ₹{Math.abs(dashboardData.quickStats.netProfitThisMonth).toLocaleString()}
                </Text>
                <Text style={styles.monthlyStatLabel}>
                  {dashboardData.quickStats.netProfitThisMonth >= 0 ? 'Net Profit' : 'Net Loss'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>

          {dashboardData?.recentActivity && dashboardData.recentActivity.length > 0 ? (
            dashboardData.recentActivity.slice(0, 5).map((activity) => (
              <View key={activity._id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  {activity.type === 'game_win' ? (
                    <Trophy size={16} color="#10B981" />
                  ) : activity.type === 'deposit' ? (
                    <Plus size={16} color="#2563EB" />
                  ) : activity.type === 'withdrawal' ? (
                    <ArrowUpRight size={16} color="#EF4444" />
                  ) : (
                    <TrendingUp size={16} color="#6B7280" />
                  )}
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{activity.description}</Text>
                  <Text style={styles.activityDescription}>
                    {activity.roomId ? `Room: ${activity.roomId}` : 'Wallet Transaction'} •
                    {activity.type === 'game_win' || activity.type === 'deposit' ? '+' : '-'}₹{activity.amount}
                  </Text>
                </View>
                <Text style={styles.activityTime}>{formatTimeAgo(activity.createdAt)}</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No recent activity</Text>
            </View>
          )}
        </View>

        {/* Active Rooms */}
        {dashboardData?.activeRooms && dashboardData.activeRooms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Rooms</Text>

            {dashboardData.activeRooms.map((room) => (
              <View key={room._id} style={styles.activeRoomItem}>
                <View style={styles.activeRoomInfo}>
                  <Text style={styles.activeRoomId}>Room: {room.roomId}</Text>
                  <Text style={styles.activeRoomDetails}>
                    {room.gameType} • ₹{room.amount} • {room.currentPlayers}/{room.maxPlayers} players
                  </Text>
                </View>
                <View style={[
                  styles.activeRoomStatus,
                  { backgroundColor: room.status === 'waiting' ? '#FEF3C7' : '#DBEAFE' }
                ]}>
                  <Text style={[
                    styles.activeRoomStatusText,
                    { color: room.status === 'waiting' ? '#D97706' : '#2563EB' }
                  ]}>
                    {room.status === 'waiting' ? 'Waiting' : 'Playing'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* WhatsApp Support Modal */}
      <Modal
        visible={showWhatsAppModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowWhatsAppModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money via WhatsApp</Text>
              <TouchableOpacity onPress={() => setShowWhatsAppModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.whatsappDescription}>
              Contact our support team on WhatsApp to add money to your account.
              Choose a support agent below:
            </Text>

            {supportNumbers.map((support, index) => (
              <TouchableOpacity
                key={index}
                style={styles.whatsappOption}
                onPress={() => handleWhatsAppRequest(support.number)}
              >
                <View style={styles.whatsappIcon}>
                  <MessageCircle size={20} color="#25D366" />
                </View>
                <View style={styles.whatsappContent}>
                  <Text style={styles.whatsappName}>{support.name}</Text>
                  <Text style={styles.whatsappNumber}>+91 {support.number}</Text>
                </View>
                <Text style={styles.whatsappAction}>Message</Text>
              </TouchableOpacity>
            ))}

            <Text style={styles.whatsappNote}>
              Your name and phone number will be included in the message for verification.
            </Text>
          </View>
        </View>
      </Modal>

      {/* Add Money Modal */}
      <Modal
        visible={showAddMoney}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddMoney(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money</Text>
              <TouchableOpacity onPress={() => setShowAddMoney(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.amountInput}
              placeholder="Enter amount (₹1 - ₹100,000)"
              value={amount}
              onChangeText={(text) => {
                const numericValue = text.replace(/[^0-9]/g, '');
                setAmount(numericValue);
              }}
              keyboardType="numeric"
              maxLength={6}
            />

            <View style={styles.quickAmountsContainer}>
              <Text style={styles.quickAmountsLabel}>Quick amounts</Text>
              <View style={styles.quickAmounts}>
                {quickAmounts.map((quickAmount) => (
                  <TouchableOpacity
                    key={quickAmount}
                    style={styles.quickAmountButton}
                    onPress={() => setAmount(quickAmount.toString())}
                  >
                    <Text style={styles.quickAmountText}>₹{quickAmount}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!amount || parseInt(amount) < 1) && styles.disabledButton
              ]}
              onPress={handleAddMoney}
              disabled={!amount || parseInt(amount) < 1}
            >
              <Text style={styles.confirmButtonText}>Add Money</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Withdraw Modal */}
      <Modal
        visible={showWithdraw}
        transparent
        animationType="slide"
        onRequestClose={() => setShowWithdraw(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Withdraw Money</Text>
              <TouchableOpacity onPress={() => setShowWithdraw(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.amountInput}
              placeholder="Enter amount (₹100 - ₹50,000)"
              value={amount}
              onChangeText={(text) => {
                const numericValue = text.replace(/[^0-9]/g, '');
                setAmount(numericValue);
              }}
              keyboardType="numeric"
              maxLength={5}
            />

            <TextInput
              style={styles.amountInput}
              placeholder="Enter UPI ID (e.g., user@paytm)"
              value={upiId}
              onChangeText={setUpiId}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <Text style={styles.withdrawNote}>
              Minimum withdrawal amount is ₹100. Maximum is ₹50,000. Processing time is 24-48 hours.
            </Text>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!amount || !upiId || parseInt(amount) < 100) && styles.disabledButton
              ]}
              onPress={handleWithdraw}
              disabled={!amount || !upiId || parseInt(amount) < 100}
            >
              <Text style={styles.confirmButtonText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Processing Modal */}
      <Modal
        visible={isProcessing}
        transparent
        animationType="fade"
      >
        <View style={styles.processingModalOverlay}>
          <View style={styles.processingModalContent}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.processingText}>Processing...</Text>
          </View>
        </View>
      </Modal>

      {/* Result Modal */}
      <Modal
        visible={showResultModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowResultModal(false)}
      >
        <View style={styles.resultModalOverlay}>
          <View style={styles.resultModalContent}>
            <View style={[
              styles.resultIcon,
              { backgroundColor: operationResult?.type === 'success' ? '#DCFCE7' : '#FEF2F2' }
            ]}>
              {operationResult?.type === 'success' ? (
                <Check size={32} color="#10B981" />
              ) : (
                <X size={32} color="#EF4444" />
              )}
            </View>

            <Text style={styles.resultTitle}>
              {operationResult?.type === 'success' ? 'Success!' : 'Failed!'}
            </Text>

            <Text style={styles.resultMessage}>
              {operationResult?.message}
            </Text>

            <TouchableOpacity
              style={[
                styles.resultButton,
                { backgroundColor: operationResult?.type === 'success' ? '#10B981' : '#EF4444' }
              ]}
              onPress={() => setShowResultModal(false)}
            >
              <Text style={styles.resultButtonText}>
                {operationResult?.type === 'success' ? 'Done' : 'Try Again'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Withdrawal Result Modal */}
      <Modal
        visible={showWithdrawResult}
        transparent
        animationType="fade"
        onRequestClose={() => setShowWithdrawResult(false)}
      >
        <View style={styles.resultModalOverlay}>
          <View style={styles.resultModalContent}>
            <View style={[
              styles.resultIcon,
              { backgroundColor: withdrawResult?.type === 'success' ? '#DCFCE7' : '#FEF2F2' }
            ]}>
              {withdrawResult?.type === 'success' ? (
                <Check size={32} color="#10B981" />
              ) : (
                <X size={32} color="#EF4444" />
              )}
            </View>

            <Text style={styles.resultTitle}>
              {withdrawResult?.type === 'success' ? 'Withdrawal Request Submitted!' : 'Withdrawal Failed!'}
            </Text>

            {withdrawResult?.type === 'success' ? (
              <View style={styles.withdrawSuccessContent}>
                <Text style={styles.withdrawSuccessMessage}>
                  Your withdrawal request for ₹{withdrawResult.amount} to {withdrawResult.upiId} has been submitted successfully.
                </Text>
                <View style={styles.withdrawInfoBox}>
                  <Text style={styles.withdrawInfoTitle}>Important Information:</Text>
                  <Text style={styles.withdrawInfoText}>
                    • Amount has been deducted from your wallet{'\n'}
                    • Your request is pending admin approval{'\n'}
                    • You will receive the money within 24-48 hours{'\n'}
                    • You can track the status in your transaction history
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.resultMessage}>
                {withdrawResult?.message}
              </Text>
            )}

            <TouchableOpacity
              style={[
                styles.resultButton,
                { backgroundColor: withdrawResult?.type === 'success' ? '#10B981' : '#EF4444' }
              ]}
              onPress={() => setShowWithdrawResult(false)}
            >
              <Text style={styles.resultButtonText}>
                {withdrawResult?.type === 'success' ? 'Got it!' : 'Try Again'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingTop: 44,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 14,
  },
  header: {
    marginTop: 8,
    marginBottom: 16,
  },
  username: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  balanceLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 8,
    fontWeight: '500',
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  addButton: {
    backgroundColor: '#2563EB',
  },
  withdrawButton: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
    marginBottom: 3,
  },
  statLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  winRateIcon: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F59E0B',
    marginTop: 4,
  },
  monthlyStatsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  monthlyStatsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthlyStatsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginLeft: 8,
  },
  monthlyStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  monthlyStatItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  monthlyStatNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  monthlyStatLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  activityIcon: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 1,
  },
  activityDescription: {
    fontSize: 11,
    color: '#6B7280',
  },
  activityTime: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  activeRoomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  activeRoomInfo: {
    flex: 1,
  },
  activeRoomId: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 1,
  },
  activeRoomDetails: {
    fontSize: 11,
    color: '#6B7280',
  },
  activeRoomStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeRoomStatusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  amountInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickAmountsContainer: {
    marginBottom: 24,
  },
  quickAmountsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 8,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  withdrawNote: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  confirmButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
  },
  processingModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    minWidth: 200,
  },
  processingText: {
    fontSize: 16,
    color: '#111827',
    marginTop: 12,
    fontWeight: '500',
  },
  resultModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  resultModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
  },
  resultIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  resultMessage: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  resultButton: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    minWidth: 120,
    alignItems: 'center',
  },
  resultButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  withdrawSuccessContent: {
    alignItems: 'center',
    marginBottom: 24,
  },
  withdrawSuccessMessage: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  withdrawInfoBox: {
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
  },
  withdrawInfoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 6,
  },
  withdrawInfoText: {
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 16,
  },
  whatsappDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  whatsappOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  whatsappIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  whatsappContent: {
    flex: 1,
  },
  whatsappName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  whatsappNumber: {
    fontSize: 14,
    color: '#6B7280',
  },
  whatsappAction: {
    fontSize: 14,
    fontWeight: '600',
    color: '#25D366',
  },
  whatsappNote: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
  },
});