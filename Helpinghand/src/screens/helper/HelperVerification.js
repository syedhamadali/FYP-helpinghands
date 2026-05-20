import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import AppIcon from '../../components/AppIcon';

const HelperVerification = ({ navigation }) => {
  const { profile } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Helper Verification</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.statusContainer}>
          <View style={profile.isVerified ? styles.statusIconVerified : styles.statusIconPending}>
            <AppIcon name={profile.isVerified ? "✓" : "!"} size={40} color="#000000" />
          </View>
          <Text style={styles.statusTitle}>
            {profile.isVerified ? 'You are Verified!' : 'Verification Pending'}
          </Text>
          <Text style={styles.statusDesc}>
            {profile.isVerified 
              ? 'Your identity and credentials have been successfully verified by our team. You have full access to all helper features.'
              : 'Our team is currently reviewing your application and documents. This process usually takes 24-48 hours.'}
          </Text>
        </View>

        <View style={styles.infoGroup}>
          <Text style={styles.sectionTitle}>Why get verified?</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoPointRow}>
              <AppIcon name="✨" size={18} color="#00E5FF" style={{ marginRight: 10 }} />
              <Text style={styles.infoPoint}>Priority in help request matching</Text>
            </View>
            <View style={styles.infoPointRow}>
              <AppIcon name="🛡️" size={18} color="#00E5FF" style={{ marginRight: 10 }} />
              <Text style={styles.infoPoint}>Increased trust from seekers</Text>
            </View>
            <View style={styles.infoPointRow}>
              <AppIcon name="🔓" size={18} color="#00E5FF" style={{ marginRight: 10 }} />
              <Text style={styles.infoPoint}>Access to premium NGO tasks</Text>
            </View>
            <View style={styles.infoPointRow}>
              <AppIcon name="💎" size={18} color="#00E5FF" style={{ marginRight: 10 }} />
              <Text style={styles.infoPoint}>Verification badge on your profile</Text>
            </View>
          </View>
        </View>

        {!profile.isVerified && (
          <TouchableOpacity style={styles.supportButton}>
            <Text style={styles.supportButtonText}>Contact Support for Help</Text>
          </TouchableOpacity>
        )}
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
  statusContainer: {
    alignItems: 'center',
    backgroundColor: '#161B22',
    borderRadius: 20,
    padding: 30,
    borderWidth: 1,
    borderColor: '#1E2532',
    marginBottom: 30,
  },
  statusIconVerified: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusIconPending: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFAB00',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusIconText: { fontSize: 40, fontWeight: 'bold', color: '#000000' },
  statusTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
  statusDesc: { color: '#A0AABF', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  infoGroup: { marginBottom: 30 },
  sectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  infoCard: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  infoPointRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  infoPoint: { color: '#A0AABF', fontSize: 15 },
  supportButton: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00E5FF',
  },
  supportButtonText: { color: '#00E5FF', fontSize: 16, fontWeight: 'bold' },
});

export default HelperVerification;
