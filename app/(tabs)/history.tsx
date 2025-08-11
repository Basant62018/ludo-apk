import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Trophy, ArrowUpRight, ArrowDownLeft, TrendingUp, Clock, CircleCheck as CheckCircle, Circle as XCircle } from 'lucide-react-native';
import { apiService, Transaction } from '@/services/api';
import LoadingScreen from '@/components/LoadingScreen';

export default function History() {
  const [filter, setFilter] = useState<'all' | 'games' | 'transactions'>('all');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<{
    totalDeposits: number;
    totalWithdrawals: number;
    totalGameWinnings: number;
    totalGameLosses: number;
    totalRefunds: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    hasNext: false,
    total: 0,
  });

  useEffect(() => {
    loadTransactionHistory();
  }, [filter]);

  const loadTransactionHistory = async (page = 1) => {
    try {
      const typeFilter = filter === 'all' ? 'all' : 
                        filter === 'games' ? 'game' : 
                        'transaction';
      
      const response = await apiService.getTransactionHistory(typeFilter, page, 20);
      
      if (response.success && response.data) {
        if (page === 1) {
          setTransactions(response.data.data);
        } else {
          setTransactions(prev => [...prev, ...response.data.data]);
        }
        
        setSummary(response.data.summary);
        setPagination({
          page: response.data.pagination.page,
          hasNext: response.data.pagination.hasNext,
          total: response.data.pagination.total,
        });
      }
    } catch (error) {
      console.error('Failed to load transaction history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadTransactionHistory(1);
    setIsRefreshing(false);
  }, [filter]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'game_win':
        return <Trophy size={18} color="#10B981" />;
      case 'game_loss':
        return <Trophy size={18} color="#EF4444" />;
      case 'deposit':
        return <ArrowDownLeft size={18} color="#10B981" />;
      case 'withdrawal':
        return <ArrowUpRight size={18} color="#EF4444" />;
      case 'refund':
        return <TrendingUp size={18} color="#2563EB" />;
      default:
        return <TrendingUp size={18} color="#6B7280" />;
    }
  };

  const getIconBackground = (type: string) => {
    switch (type) {
      case 'game_win':
      case 'deposit':
      case 'refund':
        return '#DCFCE7';
      case 'game_loss':
      case 'withdrawal':
        return '#FEF2F2';
      default:
        return '#F3F4F6';
    }
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'game_win':
      case 'deposit':
      case 'refund':
        return '#10B981';
      case 'game_loss':
      case 'withdrawal':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getAmountPrefix = (type: string) => {
    switch (type) {
      case 'game_win':
      case 'deposit':
      case 'refund':
        return '+';
      case 'game_loss':
      case 'withdrawal':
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

  const filteredData = transactions.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'games') return item.type === 'game_win' || item.type === 'game_loss';
    if (filter === 'transactions') return item.type === 'deposit' || item.type === 'withdrawal' || item.type === 'refund';
    return true;
  });

  if (isLoading) {
    return (
      <LoadingScreen 
        message="Loading transaction history..."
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
          <Text style={styles.title}>History</Text>
        </View>

        {/* Summary Stats */}
        {summary && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryAmount}>₹{summary.totalDeposits.toLocaleString()}</Text>
                <Text style={styles.summaryLabel}>Total Deposits</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryAmount, { color: '#10B981' }]}>
                  ₹{summary.totalGameWinnings.toLocaleString()}
                </Text>
                <Text style={styles.summaryLabel}>Game Winnings</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryAmount, { color: '#EF4444' }]}>
                  ₹{summary.totalGameLosses.toLocaleString()}
                </Text>
                <Text style={styles.summaryLabel}>Game Losses</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryAmount}>₹{summary.totalWithdrawals.toLocaleString()}</Text>
                <Text style={styles.summaryLabel}>Withdrawals</Text>
              </View>
            </View>
          </View>
        )}

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.activeFilterTab]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterTabText, filter === 'all' && styles.activeFilterTabText]}>
              All
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.filterTab, filter === 'games' && styles.activeFilterTab]}
            onPress={() => setFilter('games')}
          >
            <Text style={[styles.filterTabText, filter === 'games' && styles.activeFilterTabText]}>
              Games
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.filterTab, filter === 'transactions' && styles.activeFilterTab]}
            onPress={() => setFilter('transactions')}
          >
            <Text style={[styles.filterTabText, filter === 'transactions' && styles.activeFilterTabText]}>
              Transactions
            </Text>
          </TouchableOpacity>
        </View>

        {/* History Items */}
        <View style={styles.section}>
          {filteredData.length > 0 ? (
            filteredData.map((item) => (
              <View key={item._id} style={styles.historyItem}>
                <View style={[styles.historyIcon, { backgroundColor: getIconBackground(item.type) }]}>
                  {getIcon(item.type)}
                </View>
                
                <View style={styles.historyContent}>
                  <Text style={styles.historyTitle}>{item.description}</Text>
                  <View style={styles.historyDetails}>
                    <Text style={styles.historyDate}>{formatTimeAgo(item.createdAt)}</Text>
                    {item.gameRoom && (
                      <>
                        <Text style={styles.historySeparator}>•</Text>
                        <Text style={styles.historyRoomId}>{item.gameRoom.roomId}</Text>
                      </>
                    )}
                    <Text style={styles.historySeparator}>•</Text>
                    <Text style={[
                      styles.historyStatus,
                      { color: item.status === 'completed' ? '#10B981' : '#F59E0B' }
                    ]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
                
                <Text style={[styles.historyAmount, { color: getAmountColor(item.type) }]}>
                  {getAmountPrefix(item.type)}₹{item.amount}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No transactions found</Text>
            </View>
          )}
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  summaryCard: {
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
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  summaryItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  summaryAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    textAlign: 'center',
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeFilterTab: {
    backgroundColor: '#2563EB',
  },
  filterTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeFilterTabText: {
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 16,
  },
  historyItem: {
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
  historyIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  historyDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  historyDate: {
    fontSize: 11,
    color: '#6B7280',
  },
  historySeparator: {
    fontSize: 11,
    color: '#D1D5DB',
    marginHorizontal: 4,
  },
  historyRoomId: {
    fontSize: 11,
    color: '#2563EB',
    fontWeight: '500',
  },
  historyStatus: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  historyAmount: {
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
});