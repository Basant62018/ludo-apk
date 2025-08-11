import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react-native';
import { apiService } from '@/services/api';

interface ServerStatusProps {
  onRetry?: () => void;
  showRetryButton?: boolean;
}

export default function ServerStatus({ onRetry, showRetryButton = true }: ServerStatusProps) {
  const [isOnline, setIsOnline] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    checkServerStatus();
  }, []);

  const checkServerStatus = async () => {
    setIsChecking(true);
    try {
      const status = await apiService.healthCheck();
      setIsOnline(status);
    } catch (error) {
      setIsOnline(false);
    } finally {
      setIsChecking(false);
    }
  };

  const handleRetry = async () => {
    await checkServerStatus();
    if (onRetry) {
      onRetry();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusContainer}>
        {isOnline ? (
          <Wifi size={20} color="#10B981" />
        ) : (
          <WifiOff size={20} color="#EF4444" />
        )}
        <Text style={[
          styles.statusText,
          { color: isOnline ? '#10B981' : '#EF4444' }
        ]}>
          {isOnline ? 'Server Online' : 'Server Starting Up'}
        </Text>
      </View>
      
      {!isOnline && showRetryButton && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={handleRetry}
          disabled={isChecking}
        >
          <RefreshCw size={16} color="#2563EB" />
          <Text style={styles.retryText}>
            {isChecking ? 'Checking...' : 'Retry'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  retryText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
});