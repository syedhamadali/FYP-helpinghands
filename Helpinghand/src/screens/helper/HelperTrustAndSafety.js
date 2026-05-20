import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import AppIcon from '../../components/AppIcon';

const HelperTrustAndSafety = ({ navigation }) => {
  const safetyTips = [
    { title: 'Identity Verification', desc: 'Always verify the seeker\'s identity before providing assistance.' },
    { title: 'Safe Environment', desc: 'Provide help in well-lit, public spaces whenever possible.' },
    { title: 'Emergency Contact', desc: 'Keep your emergency contact informed about your task locations.' },
    { title: 'Report Issues', desc: 'Report any suspicious behavior or safety concerns immediately.' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trust & Safety</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Your Safety is Our Priority</Text>
          <Text style={styles.heroDesc}>
            We are committed to providing a safe and trusted environment for all our community members.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Safety Tips</Text>
        {safetyTips.map((tip, index) => (
          <View key={index} style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <View style={styles.tipDot} />
              <Text style={styles.tipTitle}>{tip.title}</Text>
            </View>
            <Text style={styles.tipDesc}>{tip.desc}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Legal & Guidelines</Text>
        <View style={styles.menuGroup}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => Alert.alert('Guidelines', 'Our community guidelines are being updated. Check back soon!')}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="📋" size={18} color="#00E5FF" style={{ marginRight: 12 }} />
              <Text style={styles.menuLabel}>Community Guidelines</Text>
            </View>
            <AppIcon name="›" size={24} color="#4A5568" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => Alert.alert('Privacy', 'Your data is encrypted and secure.')}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="🔒" size={18} color="#00E5FF" style={{ marginRight: 12 }} />
              <Text style={styles.menuLabel}>Privacy Policy</Text>
            </View>
            <AppIcon name="›" size={24} color="#4A5568" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => Alert.alert('Report', 'Redirecting to support...')}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="❗" size={18} color="#FF3B30" style={{ marginRight: 12 }} />
              <Text style={styles.menuLabel}>Report a Safety Concern</Text>
            </View>
            <AppIcon name="›" size={24} color="#4A5568" />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Version 2.4.0 • Helping Hands</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050A13' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  backButton: { padding: 5 },
  backIcon: { fontSize: 22, color: '#FFFFFF' },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20 },
  heroCard: {
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.2)',
    marginBottom: 30,
  },
  heroTitle: { color: '#00E5FF', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  heroDesc: { color: '#A0AABF', fontSize: 14, lineHeight: 22 },
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 15, marginTop: 10 },
  tipCard: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  tipDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00E5FF', marginRight: 10 },
  tipTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  tipDesc: { color: '#8E9EAF', fontSize: 13, lineHeight: 18 },
  menuGroup: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIcon: { fontSize: 18, marginRight: 12 },
  menuLabel: { color: '#FFFFFF', fontSize: 15 },
  chevron: { color: '#4A5568', fontSize: 20 },
  divider: { height: 1, backgroundColor: '#1E2532', marginHorizontal: 16 },
  footer: { alignItems: 'center', marginTop: 30, marginBottom: 20 },
  footerText: { color: '#4A5568', fontSize: 12 },
});

export default HelperTrustAndSafety;
