import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, ActivityIndicator,
} from 'react-native';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../providers/AuthProvider';


import { useCategories } from '../../hooks/useCategories';

const HelperProfile = ({ navigation }) => {
  const { profile, signOut, loading: authLoading } = useAuth();
  const { categories } = useCategories();

  if (authLoading || !profile) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00E5FF" />
        <Text style={{ color: '#00E5FF', fontSize: 16, marginTop: 10 }}>Loading Profile…</Text>
      </View>
    );
  }

  const initials = profile.name
    ? profile.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : 'HP';
  
  // Active expertise keys (handle both array and legacy object formats)
  const activeExpertise = Array.isArray(profile.expertise)
    ? profile.expertise
    : Object.entries(profile.expertise || {})
        .filter(([, v]) => v)
        .map(([k]) => k);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.navigate('HelperSettings')}
        >
          <AppIcon name="⚙️" size={24} color="#FFFFFF" />
        </TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── Avatar + Name ── */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.nameText}>{profile.name || 'Your Name'}</Text>
          <Text style={styles.roleText}>Helping Hands Volunteer</Text>
          {profile.city ? (
            <View style={styles.locationRow}>
              <AppIcon name="📍" size={14} color="#8E9EAF" style={{ marginRight: 4 }} />
              <Text style={styles.locationText}>{profile.city}</Text>
            </View>

          ) : null}
          {profile.bio ? (
            <Text style={styles.bioText}>{profile.bio}</Text>
          ) : null}
        </View>

        {/* ── Action Buttons ── */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => navigation.navigate('HelperProfileEdit')}
            activeOpacity={0.85}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <AppIcon name="✏️" size={16} color="#000000" style={{ marginRight: 8 }} />
              <Text style={[styles.buttonText, styles.primaryButtonText]}>Edit Profile</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={async () => {
              await signOut();
            }}
            activeOpacity={0.85}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <AppIcon name="🚪" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={[styles.buttonText, styles.secondaryButtonText]}>Logout</Text>
            </View>
          </TouchableOpacity>

        </View>

        {/* ── Stats ── */}
        <View style={styles.statsContainer}>
          <StatCard value={profile.tasksCompleted ?? '—'} label="TASKS" />
          <StatCard value={profile.experience ? `${profile.experience}y` : '—'} label="EXPERIENCE" />
          <StatCard value={profile.rating ? profile.rating.toFixed(1) : '—'} label="RATING" />
        </View>

        {/* ── Contact Information ── */}
        <SectionTitle title="Contact Information" />

        <InfoCard icon="✉️" label="Email" value={profile.email || 'Not set'} />
        <InfoCard icon="📞" label="Phone" value={profile.phone || 'Not set'} />
        {profile.gender ? <InfoCard icon={profile.gender === 'male' ? '👤' : profile.gender === 'female' ? '👤' : '👤'} label="Gender" value={profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)} /> : null}
        {profile.address ? <InfoCard icon="🏡" label="Address" value={profile.address} /> : null}
        {profile.dateOfBirth ? <InfoCard icon="🎂" label="Date of Birth" value={profile.dateOfBirth} /> : null}
        {profile.emergencyContact ? <InfoCard icon="🆘" label="Emergency Contact" value={profile.emergencyContact} /> : null}


        {/* ── Areas of Expertise ── */}
        {activeExpertise.length > 0 && (
          <>
            <SectionTitle title="Areas of Expertise" />
            <View style={styles.badgeRow}>
              {activeExpertise.map(key => {
                // Find matching category by name or ID (fallback for legacy keys)
                const cat = categories.find(c => c.name === key || c.name.toLowerCase() === key.toLowerCase() || c.id === key);
                if (!cat) return null;
                return (
                  <View key={key} style={styles.expertiseBadge}>
                    <AppIcon name={cat.icon} size={14} color="#00E5FF" style={{ marginRight: 5 }} />
                    <Text style={styles.expertiseBadgeText}>{cat.name}</Text>
                  </View>

                );
              })}
            </View>
          </>
        )}

        {/* ── No info prompt ── */}
        {!profile.phone && !profile.address && !profile.bio && activeExpertise.length === 0 && (
          <TouchableOpacity
            style={styles.completeProfileBanner}
            onPress={() => navigation.navigate('HelperProfileEdit')}
          >
            <AppIcon name="🚀" size={28} color="#00E5FF" style={{ marginRight: 14 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.completeProfileTitle}>Complete your profile</Text>
              <Text style={styles.completeProfileSub}>Add your details so seekers know who they're getting help from.</Text>
            </View>
            <AppIcon name="›" size={24} color="#00E5FF" />
          </TouchableOpacity>

        )}

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <NavItem icon="🏠" label="HOME"    onPress={() => navigation.navigate('HelperDashboard')} />
        <NavItem icon="📋" label="TASKS"   onPress={() => navigation.navigate('HelperTasks')} />
        <NavItem icon="🗺️" label="MAP"     onPress={() => navigation.navigate('HelperTracking')} />
        <NavItem icon="💬" label="CHAT"    onPress={() => navigation.navigate('HelperChat')} />
        <NavItem icon="👤" label="PROFILE" active onPress={() => {}} />
      </View>
    </SafeAreaView>
  );
};

/* ── Small helpers ── */
const StatCard = ({ value, label }) => (
  <View style={styles.statCard}>
    <Text style={styles.statNumber}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const SectionTitle = ({ title }) => (
  <Text style={styles.sectionTitle}>{title}</Text>
);

const InfoCard = ({ icon, label, value }) => (
  <View style={styles.infoCard}>
    <AppIcon name={icon} size={20} color="#00E5FF" style={{ marginRight: 14 }} />
    <View style={styles.infoContent}>

      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const NavItem = ({ icon, label, active, onPress }) => (
  <TouchableOpacity style={styles.navItem} onPress={onPress}>
    <AppIcon name={icon} size={20} color={active ? '#00E5FF' : '#8E9EAF'} active={active} style={{ marginBottom: 4 }} />
    <Text style={[styles.navLabel, active && styles.activeNavText]}>{label}</Text>
  </TouchableOpacity>
);


/* ── Styles ── */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050A13' },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15,
  },
  iconButton: { padding: 5 },
  headerIcon: { fontSize: 22, color: '#FFFFFF' },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 30 },

  /* Avatar */
  profileHeader: { alignItems: 'center', marginTop: 10, marginBottom: 22 },
  avatarRing: {
    padding: 4, borderRadius: 60,
    backgroundColor: 'rgba(0,229,255,0.15)',
    marginBottom: 14,
    shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 18, elevation: 10,
  },
  avatarPlaceholder: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#1C2B3A',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#00E5FF',
  },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#00E5FF' },
  nameText: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 5 },
  roleText: { fontSize: 15, color: '#00E5FF', fontWeight: '600', marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locationIcon: { fontSize: 14, marginRight: 4 },
  locationText: { color: '#8E9EAF', fontSize: 13 },
  bioText: {
    color: '#A0AABF', fontSize: 14, textAlign: 'center',
    lineHeight: 21, paddingHorizontal: 10, marginTop: 4,
  },

  /* Action buttons */
  actionButtonsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 22 },
  actionButton: { flex: 1, paddingVertical: 14, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  primaryButton: { backgroundColor: '#00E5FF', marginRight: 8 },
  secondaryButton: { backgroundColor: '#1E2532', marginLeft: 8 },
  buttonText: { fontSize: 15, fontWeight: 'bold' },
  primaryButtonText: { color: '#000000' },
  secondaryButtonText: { color: '#FFFFFF' },

  /* Stats */
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28 },
  statCard: {
    flex: 1, backgroundColor: '#101520', borderRadius: 12,
    paddingVertical: 15, alignItems: 'center',
    marginHorizontal: 4, borderWidth: 1, borderColor: '#1E2532',
  },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#00E5FF', marginBottom: 5 },
  statLabel: { fontSize: 10, color: '#A0AABF', fontWeight: '600', letterSpacing: 1 },

  /* Section titles */
  sectionTitle: {
    fontSize: 17, fontWeight: 'bold', color: '#FFFFFF',
    marginBottom: 14, marginTop: 6,
  },

  /* Info cards */
  infoCard: {
    backgroundColor: '#101520', borderRadius: 12,
    flexDirection: 'row', alignItems: 'center',
    padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: '#1E2532',
  },
  infoIcon: { fontSize: 20, marginRight: 14 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: '#A0AABF', marginBottom: 3 },
  infoValue: { fontSize: 15, color: '#FFFFFF', fontWeight: '500' },

  /* Expertise badges */
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20, marginTop: -4 },
  expertiseBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,229,255,0.08)',
    borderWidth: 1, borderColor: '#00E5FF',
    borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12,
    marginRight: 8, marginBottom: 8,
  },
  expertiseBadgeIcon: { fontSize: 14, marginRight: 5 },
  expertiseBadgeText: { color: '#00E5FF', fontSize: 12, fontWeight: '600' },

  /* Complete profile banner */
  completeProfileBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,229,255,0.07)',
    borderWidth: 1, borderColor: '#00E5FF',
    borderRadius: 14, padding: 16, marginTop: 8,
  },
  completeProfileIcon: { fontSize: 28, marginRight: 14 },
  completeProfileTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', marginBottom: 3 },
  completeProfileSub: { color: '#8E9EAF', fontSize: 12, lineHeight: 17 },
  completeProfileArrow: { fontSize: 24, color: '#00E5FF', marginLeft: 8 },

  /* Bottom nav */
  bottomNav: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    backgroundColor: '#050A13', paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: '#1E2532', paddingBottom: 25,
  },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 20, color: '#8E9EAF', marginBottom: 4 },
  navLabel: { fontSize: 10, fontWeight: '600', color: '#8E9EAF' },
  activeNavText: { color: '#00E5FF' },
});

export default HelperProfile;
