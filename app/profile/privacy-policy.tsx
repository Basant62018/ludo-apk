import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Shield, Eye, Lock, Database } from 'lucide-react-native';

export default function PrivacyPolicy() {
  const privacyItems = [
    {
      icon: Database,
      title: 'Data Collection',
      description: 'We collect only the information necessary to provide our services, including your name, phone number, and game activity.',
    },
    {
      icon: Shield,
      title: 'Data Protection',
      description: 'Your personal information is encrypted and stored securely using industry-standard security measures.',
    },
    {
      icon: Eye,
      title: 'Data Usage',
      description: 'We use your data to provide game services, process transactions, and improve your gaming experience.',
    },
    {
      icon: Lock,
      title: 'Data Sharing',
      description: 'We never sell your personal information to third parties. Data is only shared when required by law.',
    },
  ];

  const securityFeatures = [
    'End-to-end encryption for all transactions',
    'Secure payment processing with bank-grade security',
    'Regular security audits and updates',
    'Two-factor authentication support',
    'Fraud detection and prevention systems',
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Privacy & Security</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Privacy Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Privacy Matters</Text>
          <Text style={styles.description}>
            We are committed to protecting your privacy and ensuring the security of your personal information. 
            Here's how we handle your data:
          </Text>
          
          {privacyItems.map((item, index) => (
            <View key={index} style={styles.privacyItem}>
              <View style={styles.privacyIcon}>
                <item.icon size={20} color="#2563EB" />
              </View>
              <View style={styles.privacyContent}>
                <Text style={styles.privacyTitle}>{item.title}</Text>
                <Text style={styles.privacyDescription}>{item.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Security Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security Features</Text>
          
          {securityFeatures.map((feature, index) => (
            <View key={index} style={styles.securityItem}>
              <View style={styles.bulletPoint} />
              <Text style={styles.securityText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Your Rights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Rights</Text>
          
          <View style={styles.rightsContainer}>
            <Text style={styles.rightsText}>
              • Access your personal data{'\n'}
              • Correct inaccurate information{'\n'}
              • Delete your account and data{'\n'}
              • Export your data{'\n'}
              • Opt-out of marketing communications
            </Text>
          </View>
          
          <TouchableOpacity style={styles.contactButton}>
            <Text style={styles.contactButtonText}>Contact Privacy Team</Text>
          </TouchableOpacity>
        </View>

        {/* Policy Updates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Policy Updates</Text>
          <Text style={styles.description}>
            This privacy policy was last updated on January 1, 2024. We may update this policy from time to time. 
            We will notify you of any significant changes via email or app notification.
          </Text>
        </View>
      </ScrollView>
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
  placeholder: {
    width: 36,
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
    marginBottom: 10,
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 14,
  },
  privacyItem: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  privacyIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  privacyContent: {
    flex: 1,
  },
  privacyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 3,
  },
  privacyDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bulletPoint: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#2563EB',
    marginTop: 5,
    marginRight: 10,
  },
  securityText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
    flex: 1,
  },
  rightsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  rightsText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  contactButton: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  contactButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});