import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { User, Phone, Settings, CircleHelp as HelpCircle, Shield, LogOut, ChevronRight } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/auth/login');
            } catch (error) {
              console.error('Logout error:', error);
              // Even if logout API fails, clear local data and redirect
              router.replace('/auth/login');
            }
          }
        },
      ]
    );
  };

  const menuItems = [
    { icon: Settings, title: 'Account Settings', subtitle: 'Manage your account', route: '/profile/account-settings' },
    { icon: Shield, title: 'Privacy & Security', subtitle: 'Your privacy matters', route: '/profile/privacy-policy' },
    { icon: HelpCircle, title: 'Help & Support', subtitle: 'Get help when you need it', route: '/profile/help-support' },
    { icon: LogOut, title: 'Logout', subtitle: 'Sign out of your account', isDestructive: true, action: handleLogout },
  ];

  if (!user) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <User size={32} color="#6B7280" />
          </View>
          
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.name}</Text>
            <View style={styles.phoneContainer}>
              <Phone size={16} color="#6B7280" />
              <Text style={styles.phoneNumber}>+91 {user.phone}</Text>
            </View>
            <Text style={styles.joinedDate}>
              Member since {new Date(user.createdAt).toLocaleDateString('en-IN', {
                month: 'short',
                year: 'numeric'
              })}
            </Text>
          </View>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Your Stats</Text>
          
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{user.totalGames}</Text>
              <Text style={styles.statLabel}>Games Played</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>₹{(user.totalWinnings ?? 0).toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Winnings</Text>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.lastMenuItem,
              ]}
              onPress={() => {
                if (item.route) {
                  router.push(item.route as any);
                } else if (item.action) {
                  item.action();
                }
              }}
            >
              <View style={[
                styles.menuIcon,
                item.isDestructive && { backgroundColor: '#FEF2F2' }
              ]}>
                <item.icon 
                  size={20} 
                  color={item.isDestructive ? '#EF4444' : '#6B7280'} 
                />
              </View>
              
              <View style={styles.menuContent}>
                <Text style={[
                  styles.menuTitle,
                  item.isDestructive && { color: '#EF4444' }
                ]}>
                  {item.title}
                </Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </View>
              
              <ChevronRight size={20} color="#D1D5DB" />
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>LUDO LOOTO</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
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
    marginTop: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileInfo: {
    alignItems: 'center',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 5,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 2,
  },
  phoneNumber: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  joinedDate: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 12,
  },
  menuSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 1,
  },
  menuSubtitle: {
    fontSize: 11,
    color: '#6B7280',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  appName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 2,
  },
  version: {
    fontSize: 10,
    color: '#9CA3AF',
  },
});