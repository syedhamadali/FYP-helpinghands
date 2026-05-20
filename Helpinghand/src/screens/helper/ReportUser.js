import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../../providers/AuthProvider';
import AppIcon from '../../components/AppIcon';

const ReportUser = ({ navigation }) => {
  const { profile } = useAuth();
  const [userName, setUserName] = useState('');
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!userName || !reason || !details) {
      Alert.alert('Missing Fields', 'Please fill in all fields to submit a report.');
      return;
    }

    setLoading(true);
    try {
      await firestore().collection('complaints').add({
        reporterId: profile.id,
        reporterName: profile.name,
        targetUserName: userName,
        reason: reason,
        details: details,
        status: 'pending',
        createdAt: Date.now(),
      });

      Alert.alert(
        'Report Submitted',
        'Thank you for reporting. Our admin team will investigate this concern.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report a User</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.desc}>
          If you encountered inappropriate behavior, safety concerns, or fraudulent activity, please report it below.
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Who are you reporting?</Text>
          <TextInput
            style={styles.input}
            placeholder="User's name"
            placeholderTextColor="#6E7A8E"
            value={userName}
            onChangeText={setUserName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Reason for reporting</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Harassment, Fake identity, etc."
            placeholderTextColor="#6E7A8E"
            value={reason}
            onChangeText={setReason}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Details</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Please provide specific details about the incident..."
            placeholderTextColor="#6E7A8E"
            multiline
            numberOfLines={6}
            value={details}
            onChangeText={setDetails}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#050A13" />
          ) : (
            <Text style={styles.submitButtonText}>Submit Report</Text>
          )}
        </TouchableOpacity>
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
  desc: { color: '#A0AABF', fontSize: 14, lineHeight: 22, marginBottom: 30 },
  inputGroup: { marginBottom: 20 },
  label: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', marginBottom: 10 },
  input: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  textArea: { height: 120 },
  submitButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});

export default ReportUser;
