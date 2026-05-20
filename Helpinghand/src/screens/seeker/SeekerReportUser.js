import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  TextInput, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { db, collections } from '../../firebase/firebaseConfig';
import { useAuth } from '../../providers/AuthProvider';

const REASONS = [
  { key: 'inappropriate', label: '🚫  Inappropriate behavior' },
  { key: 'fraud',         label: '💸  Fraud or scam attempt' },
  { key: 'harassment',    label: '😠  Harassment or threats' },
  { key: 'fake_profile',  label: '🎭  Fake profile / impersonation' },
  { key: 'no_show',       label: '🕐  No-show without notice' },
  { key: 'other',         label: '📝  Other' },
];

const SeekerReportUser = ({ navigation, route }) => {
  const { profile } = useAuth();
  const [selectedReason, setSelectedReason] = useState(null);
  const [description, setDescription]       = useState('');
  const [reportedEmail, setReportedEmail]   = useState(route?.params?.email || '');
  const [submitting, setSubmitting]         = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason) {
      Alert.alert('Select a reason', 'Please choose a reason for your report.');
      return;
    }
    if (!reportedEmail.trim()) {
      Alert.alert('Missing info', 'Please enter the email or name of the user you are reporting.');
      return;
    }
    setSubmitting(true);
    try {
      await db.collection(collections.complaints).add({
        type:         'user_report',
        reporterId:   profile?.id || null,
        reporterEmail: profile?.email || null,
        reportedUser: reportedEmail.trim(),
        reason:       selectedReason,
        description:  description.trim(),
        status:       'Open',
        createdAt:    Date.now(),
      });
      Alert.alert(
        'Report Submitted',
        'Thank you. Our safety team will review your report within 24 hours.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      console.error('Report error:', err);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Report a User</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Banner */}
          <View style={styles.banner}>
            <Text style={styles.bannerIcon}>🛡️</Text>
            <Text style={styles.bannerText}>
              Your report is confidential and will be reviewed by our Trust & Safety team.
            </Text>
          </View>

          {/* Reported user */}
          <Text style={styles.fieldLabel}>USER TO REPORT</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter name or email of the user"
            placeholderTextColor="#5D6B7E"
            value={reportedEmail}
            onChangeText={setReportedEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {/* Reason */}
          <Text style={styles.fieldLabel}>REASON FOR REPORT</Text>
          <View style={styles.reasonsCard}>
            {REASONS.map((r, i) => (
              <TouchableOpacity
                key={r.key}
                style={[
                  styles.reasonRow,
                  i < REASONS.length - 1 && styles.reasonDivider,
                  selectedReason === r.key && styles.reasonRowSelected,
                ]}
                onPress={() => setSelectedReason(r.key)}
                activeOpacity={0.7}
              >
                <Text style={[styles.reasonText, selectedReason === r.key && styles.reasonTextSelected]}>
                  {r.label}
                </Text>
                <View style={[styles.radio, selectedReason === r.key && styles.radioSelected]}>
                  {selectedReason === r.key && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Description */}
          <Text style={styles.fieldLabel}>ADDITIONAL DETAILS <Text style={styles.optional}>(optional)</Text></Text>
          <TextInput
            style={styles.textarea}
            placeholder="Describe what happened in as much detail as you can…"
            placeholderTextColor="#5D6B7E"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="#000" />
              : <Text style={styles.submitBtnText}>SUBMIT REPORT</Text>}
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            False reports may result in account action. Please only report genuine safety concerns.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#050A13' },
  header:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#161B22' },
  backBtn:         { padding: 6 },
  backIcon:        { fontSize: 24, color: '#FFFFFF' },
  headerTitle:     { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },

  scrollContent:   { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },

  banner:          { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,229,255,0.08)', borderRadius: 14, padding: 14, marginBottom: 24, gap: 12, borderWidth: 1, borderColor: 'rgba(0,229,255,0.2)' },
  bannerIcon:      { fontSize: 26 },
  bannerText:      { flex: 1, color: '#8E9EAF', fontSize: 13, lineHeight: 20 },

  fieldLabel:      { color: '#00E5FF', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8, marginTop: 20 },
  optional:        { color: '#5D6B7E', fontWeight: '400' },

  input:           { backgroundColor: '#0A121D', color: '#FFFFFF', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 13, borderWidth: 1, borderColor: '#161B22', fontSize: 15 },

  reasonsCard:     { backgroundColor: '#0A121D', borderRadius: 16, borderWidth: 1, borderColor: '#161B22', overflow: 'hidden' },
  reasonRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  reasonRowSelected: { backgroundColor: 'rgba(0,229,255,0.06)' },
  reasonDivider:   { borderBottomWidth: 1, borderBottomColor: '#161B22' },
  reasonText:      { color: '#FFFFFF', fontSize: 15 },
  reasonTextSelected: { color: '#00E5FF', fontWeight: '700' },
  radio:           { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#2E3440', justifyContent: 'center', alignItems: 'center' },
  radioSelected:   { borderColor: '#00E5FF' },
  radioDot:        { width: 10, height: 10, borderRadius: 5, backgroundColor: '#00E5FF' },

  textarea:        { backgroundColor: '#0A121D', color: '#FFFFFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#161B22', fontSize: 14, minHeight: 120, lineHeight: 22 },

  submitBtn:       { backgroundColor: '#00E5FF', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 28, marginBottom: 16 },
  submitBtnText:   { color: '#000000', fontSize: 16, fontWeight: '800', letterSpacing: 1 },

  disclaimer:      { color: '#5D6B7E', fontSize: 12, textAlign: 'center', lineHeight: 18 },
});

export default SeekerReportUser;
