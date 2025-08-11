import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, MessageCircle, Mail, Phone, CircleHelp as HelpCircle, ChevronRight, ExternalLink } from 'lucide-react-native';

export default function HelpSupport() {
  const contactMethods = [
    {
      icon: MessageCircle,
      title: 'Live Chat',
      subtitle: 'Chat with our support team',
      action: () => console.log('Open live chat'),
    },
    {
      icon: Mail,
      title: 'Email Support',
      subtitle: 'support@ludolooto.com',
      action: () => Linking.openURL('mailto:support@ludolooto.com'),
    },
    {
      icon: Phone,
      title: 'Phone Support',
      subtitle: '+91 62018 04946',
      action: () => Linking.openURL('tel:+916201804946'),
    },
  ];

  const faqItems = [
    {
      question: 'How do I add money to my wallet?',
      answer: 'Go to the Wallet tab and tap "Add Money". You can add money using UPI, cards, or net banking.',
    },
    {
      question: 'How long does withdrawal take?',
      answer: 'Withdrawals are processed within 24-48 hours on business days.',
    },
    {
      question: 'What is the minimum withdrawal amount?',
      answer: 'The minimum withdrawal amount is ₹100.',
    },
    {
      question: 'How do I create a game room?',
      answer: 'Go to the Game tab and tap the "+" button to create a new room with your desired amount.',
    },
    {
      question: 'Is my money safe?',
      answer: 'Yes, we use bank-grade security and all transactions are encrypted and secure.',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Help & Support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Contact Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>

          {contactMethods.map((method, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactItem}
              onPress={method.action}
            >
              <View style={styles.contactIcon}>
                <method.icon size={20} color="#2563EB" />
              </View>
              <View style={styles.contactContent}>
                <Text style={styles.contactTitle}>{method.title}</Text>
                <Text style={styles.contactSubtitle}>{method.subtitle}</Text>
              </View>
              <ExternalLink size={16} color="#D1D5DB" />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

          {faqItems.map((item, index) => (
            <View key={index} style={styles.faqItem}>
              <View style={styles.faqHeader}>
                <HelpCircle size={16} color="#2563EB" />
                <Text style={styles.faqQuestion}>{item.question}</Text>
              </View>
              <Text style={styles.faqAnswer}>{item.answer}</Text>
            </View>
          ))}
        </View>

        {/* Additional Resources */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Resources</Text>

          <TouchableOpacity style={styles.resourceItem}>
            <Text style={styles.resourceTitle}>Game Rules & Guidelines</Text>
            <ChevronRight size={16} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.resourceItem}>
            <Text style={styles.resourceTitle}>Fair Play Policy</Text>
            <ChevronRight size={16} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.resourceItem}>
            <Text style={styles.resourceTitle}>Responsible Gaming</Text>
            <ChevronRight size={16} color="#D1D5DB" />
          </TouchableOpacity>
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
    marginBottom: 14,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  contactIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  contactContent: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 1,
  },
  contactSubtitle: {
    fontSize: 11,
    color: '#6B7280',
  },
  faqItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 6,
  },
  faqQuestion: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  faqAnswer: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
    marginLeft: 20,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resourceTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
  },
});