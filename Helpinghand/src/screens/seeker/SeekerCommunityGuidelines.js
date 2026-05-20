import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity,
} from 'react-native';

const SECTIONS = [
  {
    icon: '🤝',
    title: '1. Respect and Kindness',
    body: 'Treat every member of the Helping Hands community with dignity and respect. Harassment, bullying, offensive language, or hate speech of any kind is strictly prohibited and will result in immediate account suspension.',
  },
  {
    icon: '🔒',
    title: '2. Privacy & Personal Data',
    body: 'Never share another user\'s personal information (address, phone number, financial details) outside the platform. All communication must stay within the Helping Hands app to keep everyone safe.',
  },
  {
    icon: '✅',
    title: '3. Honest Requests',
    body: 'Only post genuine help requests. Fabricated, misleading, or duplicated requests waste volunteer time and damage community trust. Requests found to be false will be removed and the account may be banned.',
  },
  {
    icon: '🛡️',
    title: '4. Safety First',
    body: 'Never meet a helper alone in an isolated location for the first time. Use public or well-lit spaces when possible. Share your plans with someone you trust. Your physical safety is the top priority.',
  },
  {
    icon: '⭐',
    title: '5. Fair Reviews',
    body: 'Reviews must honestly reflect your experience. Do not leave fake, retaliatory, or incentivised reviews. Ratings help the community identify trustworthy helpers — keeping them accurate protects everyone.',
  },
  {
    icon: '📵',
    title: '6. No Spam or Advertising',
    body: 'Helping Hands is not a marketplace. Do not use the platform to promote products, solicit donations outside an approved request, or send unsolicited messages to other members.',
  },
  {
    icon: '🚨',
    title: '7. Reporting Violations',
    body: 'If you witness behaviour that violates these guidelines, use the "Report a User" feature immediately. Do not try to resolve serious conflicts yourself. Our Trust & Safety team investigates every report.',
  },
  {
    icon: '⚖️',
    title: '8. Consequences',
    body: 'Violations may result in a warning, temporary suspension, or permanent ban depending on severity. Serious violations, including criminal behaviour, will be referred to the appropriate authorities.',
  },
];

const SeekerCommunityGuidelines = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    {/* Header */}
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Community Guidelines</Text>
      <View style={{ width: 36 }} />
    </View>

    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroIcon}>📖</Text>
        <Text style={styles.heroTitle}>Our Community Standards</Text>
        <Text style={styles.heroSubtitle}>
          Helping Hands is built on trust, compassion, and mutual respect.
          These guidelines help us keep it a safe space for everyone.
        </Text>
      </View>

      {/* Sections */}
      {SECTIONS.map((s, i) => (
        <View key={i} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>{s.icon}</Text>
            <Text style={styles.sectionTitle}>{s.title}</Text>
          </View>
          <Text style={styles.sectionBody}>{s.body}</Text>
        </View>
      ))}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By using Helping Hands, you agree to follow these guidelines.
          Last updated: January 2025.
        </Text>
      </View>
    </ScrollView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#050A13' },
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#161B22' },
  backBtn:       { padding: 6 },
  backIcon:      { fontSize: 24, color: '#FFFFFF' },
  headerTitle:   { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },

  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },

  hero:          { alignItems: 'center', backgroundColor: 'rgba(0,229,255,0.06)', borderRadius: 20, padding: 24, marginBottom: 28, borderWidth: 1, borderColor: 'rgba(0,229,255,0.15)', gap: 10 },
  heroIcon:      { fontSize: 48 },
  heroTitle:     { color: '#FFFFFF', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  heroSubtitle:  { color: '#8E9EAF', fontSize: 14, lineHeight: 22, textAlign: 'center' },

  section:       { backgroundColor: '#0A121D', borderRadius: 16, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: '#161B22' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  sectionIcon:   { fontSize: 22 },
  sectionTitle:  { color: '#FFFFFF', fontSize: 15, fontWeight: '700', flex: 1 },
  sectionBody:   { color: '#8E9EAF', fontSize: 14, lineHeight: 22 },

  footer:        { marginTop: 12, padding: 16, backgroundColor: '#0A121D', borderRadius: 14, borderWidth: 1, borderColor: '#161B22' },
  footerText:    { color: '#5D6B7E', fontSize: 13, textAlign: 'center', lineHeight: 20 },
});

export default SeekerCommunityGuidelines;
