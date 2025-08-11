import React, { useState, useEffect, useCallback } from 'react';
// whatsapp 
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  Check,
  Trophy,
  TrendingUp,
  MessageCircle,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiService, Transaction } from '@/services/api';
import LoadingScreen from '@/components/LoadingScreen';
import * as Linking from 'expo-linking';

export default function Wallet() {
  const { user, updateUser } = useAuth();
  const [balance, setBalance] = useState(user?.balance || 0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const quickAmounts = [500, 1000, 2000, 5000];
  const supportNumbers = [
    { name: 'Support Agent 1', number: '9110067356' },
    { name: 'Support Agent 2', number: '6201804946' },
  ];

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      const [balanceResponse, transactionsResponse] = await Promise.all([
        apiService.getBalance(),
        apiService.getTransactions(1, 10, 'all')
      ]);

      if (balanceResponse.success && balanceResponse.data) {
        setBalance(balanceResponse.data.balance);
        updateUser({ balance: balanceResponse.data.balance });
      }

      if (transactionsResponse.success && transactionsResponse.data) {
        setTransactions(transactionsResponse.data.data);
      }
    } catch (error) {
      console.error('Failed to load wallet data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadWalletData();
    setIsRefreshing(false);
  }, []);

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

        // Update balance and reload data
        setBalance(response.data.transaction.newBalance);
        updateUser({ balance: response.data.transaction.newBalance });
        await loadWalletData();
      } else {
        setOperationResult({
          type: 'failure',
          operation: 'add',
          amount: amount,
          message: response.message?.includes('server')
            ? 'Server connection issue. Please try again in a moment.'
            : response.message || 'Failed to add money. Please try again.',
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

        // Update balance and reload data
        setBalance(response.data.transaction.newBalance);
        updateUser({ balance: response.data.transaction.newBalance });
        await loadWalletData();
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

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownLeft size={18} color="#10B981" />;
      case 'withdrawal':
        return <ArrowUpRight size={18} color="#EF4444" />;
      case 'game_win':
        return <Trophy size={18} color="#10B981" />;
      case 'game_loss':
        return <Trophy size={18} color="#EF4444" />;
      case 'refund':
        return <TrendingUp size={18} color="#2563EB" />;
      default:
        return <TrendingUp size={18} color="#6B7280" />;
    }
  };

  const getTransactionIconBackground = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'game_win':
      case 'refund':
        return '#DCFCE7';
      case 'withdrawal':
      case 'game_loss':
        return '#FEF2F2';
      default:
        return '#F3F4F6';
    }
  };

  const getTransactionAmountColor = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'game_win':
      case 'refund':
        return '#10B981';
      case 'withdrawal':
      case 'game_loss':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getTransactionPrefix = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'game_win':
      case 'refund':
        return '+';
      case 'withdrawal':
      case 'game_loss':
        return '-';
      default:
        return '';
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

  if (isLoading) {
    return (
      <LoadingScreen
        message="Loading wallet..."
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
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>₹{balance.toLocaleString()}</Text>

          <View style={styles.actionButtons}>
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

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>

          {transactions.length > 0 ? (
            transactions.map((transaction) => (
              <View key={transaction._id} style={styles.transactionItem}>
                <View style={[
                  styles.transactionIcon,
                  { backgroundColor: getTransactionIconBackground(transaction.type) }
                ]}>
                  {getTransactionIcon(transaction.type)}
                </View>

                <View style={styles.transactionContent}>
                  <Text style={styles.transactionTitle}>{transaction.description}</Text>
                  <View style={styles.transactionDetails}>
                    <Text style={styles.transactionTime}>{formatTimeAgo(transaction.createdAt)}</Text>
                    {transaction.gameRoom && (
                      <>
                        <Text style={styles.transactionSeparator}>•</Text>
                        <Text style={styles.transactionRoomId}>{transaction.gameRoom.roomId}</Text>
                      </>
                    )}
                    <Text style={styles.transactionSeparator}>•</Text>
                    <Text style={[
                      styles.transactionStatus,
                      { color: transaction.status === 'completed' ? '#10B981' : '#F59E0B' }
                    ]}>
                      {transaction.status}
                    </Text>
                  </View>
                </View>

                <Text style={[
                  styles.transactionAmount,
                  { color: getTransactionAmountColor(transaction.type) }
                ]}>
                  {getTransactionPrefix(transaction.type)}₹{transaction.amount}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No transactions yet</Text>
            </View>
          )}
        </View>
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
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  addButton: {
    backgroundColor: '#2563EB',
  },
  withdrawButton: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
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
  transactionItem: {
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
  transactionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  transactionContent: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  transactionDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  transactionTime: {
    fontSize: 11,
    color: '#6B7280',
  },
  transactionSeparator: {
    fontSize: 11,
    color: '#D1D5DB',
    marginHorizontal: 4,
  },
  transactionRoomId: {
    fontSize: 11,
    color: '#2563EB',
    fontWeight: '500',
  },
  transactionStatus: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  transactionAmount: {
    fontSize: 13,
    fontWeight: '700',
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
});