import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, TextInput, KeyboardAvoidingView, Platform,
  Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import { userService } from '../../services/userService';
import { useNavigation } from '@react-navigation/native';

import { useCategories } from '../../hooks/useCategories';

const HelperProfileEdit = () => {
  const navigation = useNavigation();
  const { profile, refreshProfile, loading: authLoading } = useAuth();

  const [fullName,          setFullName]          = useState('');
  const [phoneNumber,       setPhoneNumber]        = useState('');
  const [emailAddress,      setEmailAddress]       = useState('');
  const [address,           setAddress]            = useState('');
  const [city,              setCity]               = useState('');
  const [bio,               setBio]                = useState('');
  const [dateOfBirth,       setDateOfBirth]        = useState('');
  const [experience,        setExperience]         = useState('');
  const [emergencyContact,  setEmergencyContact]   = useState('');
  const [gender,            setGender]             = useState('');
  const [loading,           setLoading]            = useState(false);

  const [expertise, setExpertise] = useState([]);
  const { categories } = useCategories();

  // Sync fields whenever the profile loads/changes
  useEffect(() => {
    if (profile) {
      setFullName(profile.name          || '');
      setPhoneNumber(profile.phone      || '');
      setEmailAddress(profile.email     || '');
      setAddress(profile.address        || '');
      setCity(profile.city              || '');
      setBio(profile.bio                || '');
      setDateOfBirth(profile.dateOfBirth|| '');
      setExperience(profile.experience  ? String(profile.experience) : '');
      setEmergencyContact(profile.emergencyContact || '');
      setGender(profile.gender || '');
      setExpertise(profile.expertise ? (Array.isArray(profile.expertise) ? profile.expertise : Object.keys(profile.expertise).filter(k => profile.expertise[k])) : []);
    }
  }, [profile]);

  const toggleExpertise = (key) => {
    setExpertise(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const handleSave = async () => {
    if (!profile?.id) {
      Alert.alert('Error', 'Profile not found. Please log in again.');
      return;
    }
    if (!fullName.trim()) {
      Alert.alert('Validation', 'Full name cannot be empty.');
      return;
    }
    if (loading) return;
    setLoading(true);
    try {
      await userService.updateUser(profile.id, {
        name:             fullName.trim(),
        phone:            phoneNumber.trim(),
        email:            emailAddress.trim(),
        address:          address.trim(),
        city:             city.trim(),
        bio:              bio.trim(),
        dateOfBirth:      dateOfBirth.trim(),
        experience:       experience.trim(),
        emergencyContact: emergencyContact.trim(),
        gender:           gender,
        expertise,
      });
      await refreshProfile();
      Alert.alert('✅ Success', 'Profile updated successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Helper update error:', error);
      Alert.alert('Update Failed', error?.message || 'Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00E5FF" />
        <Text style={{ color: '#00E5FF', fontSize: 16, marginTop: 10 }}>Loading Profile…</Text>
      </View>
    );
  }

  const initials = fullName
    ? fullName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : (profile?.name ? profile.name.substring(0, 2).toUpperCase() : 'HP');

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Avatar */}
          <View style={styles.photoSection}>
            <View style={styles.avatarRing}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            </View>
            <Text style={styles.avatarName}>{fullName || profile?.name || 'Your Name'}</Text>
            <Text style={styles.avatarRole}>Helper · Volunteer</Text>
          </View>

          {/* ── PERSONAL INFORMATION ── */}
          <SectionHeader label="PERSONAL INFORMATION" />

          <InputField label="Full Name" icon="👤" value={fullName} onChangeText={setFullName} placeholder="Enter your full name" />
          <InputField label="Phone Number" icon="📞" value={phoneNumber} onChangeText={setPhoneNumber} placeholder="+1 (555) 000-0000" keyboardType="phone-pad" />
          <InputField label="Email Address" icon="✉️" value={emailAddress} onChangeText={setEmailAddress} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <InputField label="Date of Birth" icon="🎂" value={dateOfBirth} onChangeText={setDateOfBirth} placeholder="DD / MM / YYYY" />

          {/* ── Gender Selector ── */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.labelIcon}>⚧️</Text>
              <Text style={styles.inputLabel}>Gender</Text>
            </View>
            <View style={styles.genderRow}>
              {[
                { value: 'male',   icon: '👨', label: 'Male'   },
                { value: 'female', icon: '👩', label: 'Female' },
                { value: 'other',  icon: '🧑', label: 'Other'  },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.genderPill, gender === opt.value && styles.genderPillActive]}
                  onPress={() => setGender(opt.value)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.genderPillIcon}>{opt.icon}</Text>
                  <Text style={[styles.genderPillText, gender === opt.value && styles.genderPillTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <InputField label="City" icon="🌆" value={city} onChangeText={setCity} placeholder="Your city" />
          <InputField label="Residential Address" icon="📍" value={address} onChangeText={setAddress} placeholder="Street, area…" />

          {/* ── ABOUT ME ── */}
          <SectionHeader label="ABOUT ME" />

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.labelIcon}>📝</Text>
              <Text style={styles.inputLabel}>Bio / About</Text>
            </View>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell seekers a bit about yourself…"
              placeholderTextColor="#4A5568"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <InputField label="Years of Experience" icon="🏅" value={experience} onChangeText={setExperience} placeholder="e.g.  3" keyboardType="numeric" />
          <InputField label="Emergency Contact" icon="🆘" value={emergencyContact} onChangeText={setEmergencyContact} placeholder="+1 (555) 999-8888" keyboardType="phone-pad" />

          {/* ── AREAS OF EXPERTISE ── */}
          <SectionHeader label="AREAS OF EXPERTISE" />
          <Text style={styles.expertiseHint}>Tap to select the areas you can help with</Text>

          <View style={styles.expertiseGrid}>
            {categories.map((cat) => {
              const isSelected = expertise.includes(cat.name);
              return (
                <TouchableOpacity
                  key={cat.id || cat.name}
                  style={[styles.expertiseCard, isSelected && styles.expertiseCardActive]}
                  onPress={() => toggleExpertise(cat.name)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.expertiseIcon, isSelected && styles.expertiseIconActive]}>{cat.icon}</Text>
                  <Text style={[styles.expertiseText, isSelected && styles.expertiseTextActive]}>{cat.name}</Text>
                  {isSelected && <View style={styles.checkBadge}><Text style={styles.checkBadgeText}>✓</Text></View>}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── ACTIONS ── */}
          <TouchableOpacity
            style={[styles.saveButton, loading && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#000" />
              : <Text style={styles.saveButtonText}>💾  Save Changes</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()} disabled={loading}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* ─── Small reusable components ─── */
const SectionHeader = ({ label }) => (
  <View style={styles.sectionHeaderRow}>
    <Text style={styles.sectionHeader}>{label}</Text>
  </View>
);

const InputField = ({ label, icon, value, onChangeText, placeholder, keyboardType, autoCapitalize }) => (
  <View style={styles.inputGroup}>
    <View style={styles.labelRow}>
      <Text style={styles.labelIcon}>{icon}</Text>
      <Text style={styles.inputLabel}>{label}</Text>
    </View>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#4A5568"
      keyboardType={keyboardType || 'default'}
      autoCapitalize={autoCapitalize || 'words'}
    />
  </View>
);

/* ─── Styles ─── */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050A13' },

  /* Header */
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: '#161B22',
  },
  headerIconButton: { padding: 8 },
  headerIcon: { fontSize: 22, color: '#00E5FF' },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },

  /* Scroll */
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 50 },

  /* Avatar */
  photoSection: { alignItems: 'center', marginBottom: 32 },
  avatarRing: {
    padding: 4, borderRadius: 60,
    backgroundColor: 'rgba(0,229,255,0.15)',
    marginBottom: 14,
    shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 18, elevation: 12,
  },
  avatarCircle: {
    width: 108, height: 108, borderRadius: 54,
    backgroundColor: '#1C2B3A',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#00E5FF',
  },
  avatarInitials: { fontSize: 38, fontWeight: 'bold', color: '#00E5FF' },
  avatarName: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  avatarRole: { color: '#00E5FF', fontSize: 13, fontWeight: '600' },

  /* Section headers */
  sectionHeaderRow: {
    borderBottomWidth: 1, borderBottomColor: '#1E2532',
    paddingBottom: 8, marginBottom: 18, marginTop: 10,
  },
  sectionHeader: { color: '#00E5FF', fontSize: 11, fontWeight: 'bold', letterSpacing: 1.2 },

  /* Input fields */
  inputGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  labelIcon: { fontSize: 14, marginRight: 7 },
  inputLabel: { color: '#8E9EAF', fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: '#0D1520', borderWidth: 1, borderColor: '#1E2532',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 13,
    color: '#FFFFFF', fontSize: 15,
  },
  textArea: { minHeight: 100, paddingTop: 12 },

  /* Expertise grid */
  expertiseHint: { color: '#4A5568', fontSize: 12, marginBottom: 14, marginTop: -8 },
  expertiseGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', marginBottom: 28,
  },
  expertiseCard: {
    width: '48%', backgroundColor: '#0D1520',
    borderWidth: 1, borderColor: '#1E2532',
    borderRadius: 14, padding: 18,
    alignItems: 'center', marginBottom: 14,
    position: 'relative',
  },
  expertiseCardActive: {
    backgroundColor: 'rgba(0,229,255,0.08)',
    borderColor: '#00E5FF',
  },
  expertiseIcon: { fontSize: 28, marginBottom: 8, opacity: 0.45 },
  expertiseIconActive: { opacity: 1 },
  expertiseText: { color: '#A0AABF', fontSize: 13, fontWeight: '600' },
  expertiseTextActive: { color: '#FFFFFF' },
  checkBadge: {
    position: 'absolute', top: 8, right: 8,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#00E5FF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBadgeText: { fontSize: 11, color: '#000', fontWeight: 'bold' },

  /* Gender selector */
  genderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
    backgroundColor: '#0D1520',
    marginRight: 8,
  },
  genderPillActive: {
    backgroundColor: 'rgba(0,229,255,0.12)',
    borderColor: '#00E5FF',
  },
  genderPillIcon: { fontSize: 18, marginRight: 6 },
  genderPillText: { color: '#8E9EAF', fontSize: 13, fontWeight: '600' },
  genderPillTextActive: { color: '#00E5FF' },

  /* Buttons */
  saveButton: {
    backgroundColor: '#00E5FF', paddingVertical: 16,
    borderRadius: 14, alignItems: 'center', marginBottom: 12,
    shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  saveButtonText: { color: '#000000', fontSize: 16, fontWeight: 'bold' },
  cancelButton: {
    backgroundColor: 'transparent', borderWidth: 1, borderColor: '#1E2532',
    paddingVertical: 15, borderRadius: 14, alignItems: 'center',
  },
  cancelButtonText: { color: '#8E9EAF', fontSize: 15, fontWeight: '600' },
});

export default HelperProfileEdit;
