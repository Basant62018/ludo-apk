import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, User, Phone, CreditCard as Edit3, Save, Lock, Eye, EyeOff, X, Check } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiService } from '@/services/api';

export default function AccountSettings() {
  const { user, updateUser, refreshUserData } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);
  
  // Password change states
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordResult, setPasswordResult] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setEditedName(user.name);
    }
  }, [user]);

  const handleSave = async () => {
    if (!editedName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    if (editedName.trim().length < 2) {
      Alert.alert('Error', 'Name must be at least 2 characters long');
      return;
    }

    if (editedName.trim().length > 50) {
      Alert.alert('Error', 'Name must be less than 50 characters');
      return;
    }

    if (editedName.trim() === user?.name) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    
    try {
      const response = await apiService.updateProfile(editedName.trim());
      
      if (response.success && response.data) {
        updateUser(response.data.user);
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully');
      } else {
        Alert.alert('Error', response.message || 'Failed to update profile');
        setEditedName(user?.name || '');
      }
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Network error. Please check your connection.');
      setEditedName(user?.name || '');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedName(user?.name || '');
    setIsEditing(false);
  };

  const validatePassword = () => {
    if (!passwordData.currentPassword) {
      return { isValid: false, message: 'Current password is required' };
    }
    if (!passwordData.newPassword) {
      return { isValid: false, message: 'New password is required' };
    }
    if (passwordData.newPassword.length < 6) {
      return { isValid: false, message: 'New password must be at least 6 characters' };
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return { isValid: false, message: 'New password and confirm password do not match' };
    }
    if (passwordData.currentPassword === passwordData.newPassword) {
      return { isValid: false, message: 'New password must be different from current password' };
    }
    return { isValid: true, message: '' };
  };

  const handleChangePassword = async () => {
    const validation = validatePassword();
    
    if (!validation.isValid) {
      setPasswordResult({
        type: 'error',
        message: validation.message,
      });
      setShowResultModal(true);
      return;
    }

    setIsChangingPassword(true);
    
    try {
      const response = await apiService.changePassword(
        passwordData.currentPassword, 
        passwordData.newPassword
      );
      
      if (response.success) {
        setPasswordResult({
          type: 'success',
          message: response.message || 'Your password has been changed successfully!',
        });
        
        // Reset password form
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setShowChangePassword(false);
      } else {
        setPasswordResult({
          type: 'error',
          message: response.message?.includes('server') 
            ? 'Server connection issue. Please try again in a moment.'
            : response.message || 'Failed to change password. Please try again.',
        });
      }
    } catch (error) {
      console.error('Change password error:', error);
      setPasswordResult({
        type: 'error',
        message: 'Network error. Please check your connection.',
      });
    } finally {
      setIsChangingPassword(false);
      setShowResultModal(true);
    }
  };

  const resetPasswordForm = () => {
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setShowPasswords({
      current: false,
      new: false,
      confirm: false,
    });
    setShowChangePassword(false);
  };

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Account Settings</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={isEditing ? handleSave : () => setIsEditing(true)}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size={20} color="#2563EB" />
          ) : isEditing ? (
            <Save size={20} color="#2563EB" />
          ) : (
            <Edit3 size={20} color="#2563EB" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <User size={20} color="#6B7280" />
              <Text style={styles.labelText}>Full Name</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={editedName}
                onChangeText={setEditedName}
                placeholder="Enter your name"
                maxLength={50}
                autoComplete="name"
                textContentType="name"
              />
            ) : (
              <Text style={styles.inputValue}>{user.name}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Phone size={20} color="#6B7280" />
              <Text style={styles.labelText}>Phone Number</Text>
            </View>
            <Text style={styles.inputValue}>+91 {user.phone}</Text>
            <Text style={styles.inputNote}>Phone number cannot be changed</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.labelText}>Member Since</Text>
            <Text style={styles.inputValue}>
              {new Date(user.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => setShowChangePassword(true)}
          >
            <View style={styles.actionIcon}>
              <Lock size={20} color="#2563EB" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionText}>Change Password</Text>
              <Text style={styles.actionSubtext}>Update your account password</Text>
            </View>
          </TouchableOpacity>
        </View>

        {isEditing && (
          <View style={styles.editActions}>
            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={handleCancel}
              disabled={isSaving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.saveButton, isSaving && styles.disabledButton]} 
              onPress={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Change Password Modal */}
      <Modal
        visible={showChangePassword}
        transparent
        animationType="slide"
        onRequestClose={resetPasswordForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <TouchableOpacity onPress={resetPasswordForm}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Current Password */}
            <View style={styles.passwordInputContainer}>
              <View style={styles.passwordInputIcon}>
                <Lock size={20} color="#6B7280" />
              </View>
              <TextInput
                style={styles.passwordInput}
                placeholder="Current Password"
                value={passwordData.currentPassword}
                onChangeText={(text) => setPasswordData({...passwordData, currentPassword: text})}
                secureTextEntry={!showPasswords.current}
                placeholderTextColor="#9CA3AF"
                autoComplete="current-password"
                textContentType="password"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => togglePasswordVisibility('current')}
              >
                {showPasswords.current ? (
                  <EyeOff size={20} color="#6B7280" />
                ) : (
                  <Eye size={20} color="#6B7280" />
                )}
              </TouchableOpacity>
            </View>

            {/* New Password */}
            <View style={styles.passwordInputContainer}>
              <View style={styles.passwordInputIcon}>
                <Lock size={20} color="#6B7280" />
              </View>
              <TextInput
                style={styles.passwordInput}
                placeholder="New Password"
                value={passwordData.newPassword}
                onChangeText={(text) => setPasswordData({...passwordData, newPassword: text})}
                secureTextEntry={!showPasswords.new}
                placeholderTextColor="#9CA3AF"
                autoComplete="new-password"
                textContentType="newPassword"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => togglePasswordVisibility('new')}
              >
                {showPasswords.new ? (
                  <EyeOff size={20} color="#6B7280" />
                ) : (
                  <Eye size={20} color="#6B7280" />
                )}
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={styles.passwordInputContainer}>
              <View style={styles.passwordInputIcon}>
                <Lock size={20} color="#6B7280" />
              </View>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm New Password"
                value={passwordData.confirmPassword}
                onChangeText={(text) => setPasswordData({...passwordData, confirmPassword: text})}
                secureTextEntry={!showPasswords.confirm}
                placeholderTextColor="#9CA3AF"
                autoComplete="new-password"
                textContentType="newPassword"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => togglePasswordVisibility('confirm')}
              >
                {showPasswords.confirm ? (
                  <EyeOff size={20} color="#6B7280" />
                ) : (
                  <Eye size={20} color="#6B7280" />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.passwordNote}>
              Password must be at least 6 characters long
            </Text>

            <TouchableOpacity
              style={[
                styles.changePasswordButton,
                (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword || isChangingPassword) && styles.disabledButton
              ]}
              onPress={handleChangePassword}
              disabled={!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword || isChangingPassword}
            >
              {isChangingPassword ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.changePasswordButtonText}>Change Password</Text>
              )}
            </TouchableOpacity>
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
              { backgroundColor: passwordResult?.type === 'success' ? '#DCFCE7' : '#FEF2F2' }
            ]}>
              {passwordResult?.type === 'success' ? (
                <Check size={32} color="#10B981" />
              ) : (
                <X size={32} color="#EF4444" />
              )}
            </View>
            
            <Text style={styles.resultTitle}>
              {passwordResult?.type === 'success' ? 'Success!' : 'Error!'}
            </Text>
            
            <Text style={styles.resultMessage}>
              {passwordResult?.message}
            </Text>
            
            <TouchableOpacity
              style={[
                styles.resultButton,
                { backgroundColor: passwordResult?.type === 'success' ? '#10B981' : '#EF4444' }
              ]}
              onPress={() => setShowResultModal(false)}
            >
              <Text style={styles.resultButtonText}>
                {passwordResult?.type === 'success' ? 'Done' : 'Try Again'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 44,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  editButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 14,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 6,
  },
  labelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputValue: {
    fontSize: 14,
    color: '#111827',
    paddingVertical: 6,
  },
  inputNote: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 3,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  actionContent: {
    flex: 1,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  actionSubtext: {
    fontSize: 12,
    color: '#6B7280',
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    marginBottom: 24,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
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
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 16,
  },
  passwordInputIcon: {
    marginRight: 12,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  eyeIcon: {
    padding: 4,
  },
  passwordNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 16,
  },
  changePasswordButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  changePasswordButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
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
    maxWidth: 320,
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
});