import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Switch, Platform, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import { userService } from '../../services/userService';
import AppIcon from '../../components/AppIcon';

const HelperSettings = ({ navigation }) => {
  const { profile, signOut, loading: authLoading, refreshProfile } = useAuth();
  
  // Notification states (synced from profile or default)
  const [newRequests, setNewRequests] = useState(profile?.notificationPreferences?.newRequests ?? true);
  const [chatMessages, setChatMessages] = useState(profile?.notificationPreferences?.chatMessages ?? true);
  const [requestUpdates, setRequestUpdates] = useState(profile?.notificationPreferences?.requestUpdates ?? false);
  const [ngoAlerts, setNgoAlerts] = useState(profile?.notificationPreferences?.ngoAlerts ?? true);
  const [locationAccess, setLocationAccess] = useState(profile?.locationAccess ?? true);
  const [profileVisibility, setProfileVisibility] = useState(profile?.visibility === 'everyone');

  // Handle toggle changes and sync to Firestore
  const updatePreference = async (key, value) => {
    try {
      // Update local state immediately for responsiveness
      if (key === 'newRequests') setNewRequests(value);
      if (key === 'chatMessages') setChatMessages(value);
      if (key === 'requestUpdates') setRequestUpdates(value);
      if (key === 'ngoAlerts') setNgoAlerts(value);

      const currentPrefs = {
        newRequests: key === 'newRequests' ? value : newRequests,
        chatMessages: key === 'chatMessages' ? value : chatMessages,
        requestUpdates: key === 'requestUpdates' ? value : requestUpdates,
        ngoAlerts: key === 'ngoAlerts' ? value : ngoAlerts,
      };
      
      await userService.updateUser(profile.id, {
        notificationPreferences: currentPrefs
      });
      await refreshProfile();
    } catch (error) {
      console.warn('Error updating preference:', error);
      Alert.alert('Error', 'Failed to update preferences. Please check your connection.');
    }
  };

  const handleRadiusChange = async (delta) => {
    try {
      const currentRadius = profile.matchingRadius || 5.0;
      const newRadius = Math.max(1, Math.min(20, parseFloat((currentRadius + delta).toFixed(1))));
      
      await userService.updateUser(profile.id, {
        matchingRadius: newRadius
      });
      await refreshProfile();
    } catch (error) {
      console.warn('Error updating radius:', error);
    }
  };

  const handleLocationToggle = async (value) => {
    setLocationAccess(value);
    try {
      await userService.updateUser(profile.id, {
        locationAccess: value
      });
      await refreshProfile();
    } catch (error) {
      console.warn('Error updating location access:', error);
    }
  };

  const handleVisibilityToggle = async (value) => {
    setProfileVisibility(value);
    try {
      await userService.updateUser(profile.id, {
        visibility: value ? 'everyone' : 'private'
      });
      await refreshProfile();
    } catch (error) {
      console.warn('Error updating visibility:', error);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout', 
        style: 'destructive',
        onPress: async () => {
          await signOut();
        }
      }
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action is permanent and cannot be undone. All your data will be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteUserAccount();
            } catch (error) {
              Alert.alert('Error', 'Could not delete account. Please try logging in again first.');
            }
          }
        }
      ]
    );
  };

  const handleFeaturePrompt = (feature) => {
    Alert.alert(feature, 'This feature will be available in the next update.', [{ text: 'OK' }]);
  };

  if (authLoading || !profile) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00E5FF" />
      </View>
    );
  }

  const initials = profile.name
    ? profile.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : 'H';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.navigate('HelperNotifications')}>
          <AppIcon name="🔔" size={24} color="#00E5FF" active={true} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Summary */}
        <View style={styles.profileSection}>
          <View style={styles.avatarOutline}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.verifiedBadge}>
              <AppIcon name="✓" size={12} color="#000000" />
            </View>
          </View>
          
          <Text style={styles.userName}>{profile.name}</Text>
          <Text style={styles.userRole}>VERIFIED HELPER</Text>
          
          <TouchableOpacity 
            style={styles.editProfileButton}
            onPress={() => navigation.navigate('HelperProfileEdit')}
          >
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Account Settings Group */}
        <Text style={styles.sectionHeader}>ACCOUNT SETTINGS</Text>
        <View style={styles.settingsGroup}>
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('HelperChangePassword')}
          >
            <View style={styles.settingLeft}>
              <AppIcon name="🔒" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabel}>Change Password</Text>
            </View>
            <AppIcon name="›" size={24} color="#6e7a8e" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('HelperProfileEdit')}
          >
             <View style={styles.settingLeft}>
              <AppIcon name="📇" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabel}>Contact Information</Text>
            </View>
            <AppIcon name="›" size={24} color="#6e7a8e" />
          </TouchableOpacity>
        </View>

        {/* Location & Visibility Group */}
        <Text style={styles.sectionHeader}>LOCATION & VISIBILITY</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <AppIcon name="📍" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <View>
                <Text style={styles.settingLabel}>Location Access</Text>
                <Text style={styles.settingSubLabel}>Allow seekers to see your distance</Text>
              </View>
            </View>
            <Switch
              trackColor={{ false: '#30363D', true: '#00E5FF' }}
              thumbColor={locationAccess ? '#FFFFFF' : '#A0AABF'}
              ios_backgroundColor="#30363D"
              onValueChange={handleLocationToggle}
              value={locationAccess}
            />
          </View>
          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <AppIcon name="👁️" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <View>
                <Text style={styles.settingLabel}>Profile Visibility</Text>
                <Text style={styles.settingSubLabel}>Appear in nearby helper searches</Text>
              </View>
            </View>
            <Switch
              trackColor={{ false: '#30363D', true: '#00E5FF' }}
              thumbColor={profileVisibility ? '#FFFFFF' : '#A0AABF'}
              ios_backgroundColor="#30363D"
              onValueChange={handleVisibilityToggle}
              value={profileVisibility}
            />
          </View>
          
          <View style={styles.radiusControlContainer}>
            <View style={styles.sliderHeaderRow}>
              <View>
                <Text style={styles.sliderLabel}>Matching Radius</Text>
                <Text style={styles.sliderSubLabel}>Receive alerts within this distance</Text>
              </View>
              <Text style={styles.sliderValueText}>{profile.matchingRadius?.toFixed(1) || '5.0'} km</Text>
            </View>
            <View style={styles.radiusButtonsRow}>
              <TouchableOpacity 
                style={styles.radiusButton} 
                onPress={() => handleRadiusChange(-0.5)}
              >
                <Text style={styles.radiusButtonText}>−</Text>
              </TouchableOpacity>
              
              <View style={styles.radiusTrack}>
                <View style={[styles.radiusFill, { width: `${((profile.matchingRadius || 5) / 20) * 100}%` }]} />
              </View>

              <TouchableOpacity 
                style={styles.radiusButton} 
                onPress={() => handleRadiusChange(0.5)}
              >
                <Text style={styles.radiusButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.divider} />
          
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('HelperProfileEdit')}
          >
             <View style={styles.settingLeft}>
              <AppIcon name="📍" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <View>
                  <Text style={styles.settingLabel}>Default Location</Text>
                  <Text style={styles.settingSubLabel}>{profile.city || 'Not set'}</Text>
              </View>
            </View>
            <AppIcon name="✏️" size={16} color="#A0AABF" />
          </TouchableOpacity>
        </View>

        {/* Notifications Group */}
        <Text style={styles.sectionHeader}>NOTIFICATIONS</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>New Help Requests</Text>
            <Switch
              trackColor={{ false: '#30363D', true: '#00E5FF' }}
              thumbColor={newRequests ? '#FFFFFF' : '#A0AABF'}
              ios_backgroundColor="#30363D"
              onValueChange={(val) => updatePreference('newRequests', val)}
              value={newRequests}
            />
          </View>
          <View style={styles.divider} />
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Chat Messages</Text>
             <Switch
              trackColor={{ false: '#30363D', true: '#00E5FF' }}
              thumbColor={chatMessages ? '#FFFFFF' : '#A0AABF'}
              ios_backgroundColor="#30363D"
              onValueChange={(val) => updatePreference('chatMessages', val)}
              value={chatMessages}
            />
          </View>
          <View style={styles.divider} />
          
           <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Request Updates</Text>
             <Switch
              trackColor={{ false: '#30363D', true: '#00E5FF' }}
              thumbColor={requestUpdates ? '#FFFFFF' : '#A0AABF'}
              ios_backgroundColor="#30363D"
              onValueChange={(val) => updatePreference('requestUpdates', val)}
              value={requestUpdates}
            />
          </View>
          <View style={styles.divider} />
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>NGO & Admin Alerts</Text>
             <Switch
              trackColor={{ false: '#30363D', true: '#00E5FF' }}
              thumbColor={ngoAlerts ? '#FFFFFF' : '#A0AABF'}
              ios_backgroundColor="#30363D"
              onValueChange={(val) => updatePreference('ngoAlerts', val)}
              value={ngoAlerts}
            />
          </View>
        </View>

        {/* Trust & Safety Group */}
        <Text style={styles.sectionHeader}>TRUST & SAFETY</Text>
        <View style={styles.settingsGroup}>
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('HelperReviews')}
          >
            <View style={styles.settingLeft}>
              <AppIcon name="⭐" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <View>
                 <Text style={styles.settingLabel}>My Ratings & Reviews</Text>
                 <Text style={styles.settingSubLabel}>{profile.rating?.toFixed(1) || '0.0'} average from {profile.totalReviews || 0} reviews</Text>
              </View>
            </View>
            <AppIcon name="›" size={24} color="#6e7a8e" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('HelperVerification')}
          >
             <View style={styles.settingLeft}>
              <AppIcon name="🛡️" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabel}>Helper Verification</Text>
            </View>
            <View style={profile.isVerified ? styles.activeBadge : styles.pendingBadge}>
               <Text style={profile.isVerified ? styles.activeBadgeText : styles.pendingBadgeText}>
                 {profile.isVerified ? 'VERIFIED' : 'PENDING'}
               </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          
           <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('ReportUser')}
           >
             <View style={styles.settingLeft}>
              <AppIcon name="❗" size={20} color="#FF3B30" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabelRed}>Report a User</Text>
            </View>
            <AppIcon name="›" size={24} color="#6e7a8e" />
          </TouchableOpacity>
          <View style={styles.divider} />
          
           <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('CommunityGuidelines')}
           >
             <View style={styles.settingLeft}>
              <AppIcon name="📋" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabel}>Community Guidelines</Text>
            </View>
             <AppIcon name="›" size={24} color="#6e7a8e" />
          </TouchableOpacity>
        </View>

         {/* Other Group */}
        <Text style={styles.sectionHeader}>OTHER</Text>
        <View style={styles.settingsGroup}>
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('HelperNGOList')}
          >
            <View style={styles.settingLeft}>
              <AppIcon name="🏢" size={20} color="#00E5FF" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabel}>Verified NGOs List</Text>
            </View>
             <AppIcon name="›" size={24} color="#6e7a8e" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={handleLogout}
          >
             <View style={styles.settingLeft}>
              <AppIcon name="🚪" size={20} color="#A0AABF" style={{ marginRight: 15 }} />
              <Text style={styles.settingLabel}>Logout</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer actions */}
        <View style={styles.footerSection}>
          <TouchableOpacity onPress={handleDeleteAccount}>
             <Text style={styles.deleteAccountText}>Delete Account</Text>
          </TouchableOpacity>
          <Text style={styles.versionText}>HELPING HANDS V2.4.0</Text>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperDashboard')}>
          <AppIcon name="🏠" size={22} color="#8E9EAF" />
          <Text style={styles.navLabel}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTasks')}>
          <AppIcon name="📋" size={22} color="#8E9EAF" />
          <Text style={styles.navLabel}>TASKS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTracking')}>
          <AppIcon name="🗺️" size={22} color="#8E9EAF" />
          <Text style={styles.navLabel}>MAP</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperChat')}>
          <AppIcon name="💬" size={22} color="#8E9EAF" />
          <Text style={styles.navLabel}>CHAT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperProfile')}>
          <AppIcon name="👤" size={22} color="#00E5FF" active={true} />
          <Text style={[styles.navLabel, styles.activeNavText]}>PROFILE</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Slightly darker bg for settings
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  headerIconButton: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  headerIconActive: {
    fontSize: 22,
    color: '#00E5FF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 35,
  },
  avatarOutline: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    position: 'relative',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#A0AABF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#050A13',
  },
  verifiedIcon: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  userRole: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 15,
  },
  editProfileButton: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.3)',
  },
  editProfileText: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: '500',
  },
  sectionHeader: {
    color: '#A0AABF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 5,
  },
  settingsGroup: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#1E2532',
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 20,
    marginRight: 15,
    color: '#00E5FF',
  },
  settingIconCyan: {
    fontSize: 20,
    marginRight: 15,
    color: '#00E5FF',
  },
  settingIconRed: {
    fontSize: 20,
    marginRight: 15,
    color: '#FF3B30',
  },
  settingIconTextLight: {
    fontSize: 20,
    marginRight: 15,
    color: '#A0AABF',
  },
  settingLabel: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  settingLabelRed: {
    color: '#FF3B30',
    fontSize: 15,
  },
  settingSubLabel: {
    color: '#8E9EAF',
    fontSize: 12,
    marginTop: 4,
  },
  chevronIcon: {
    color: '#6e7a8e',
    fontSize: 24,
  },
  editIcon: {
    color: '#A0AABF',
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E2532',
    marginLeft: 50, // aligns with text
  },
  sliderContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sliderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  sliderLabel: {
    color: '#A0AABF',
    fontSize: 14,
  },
  sliderValueText: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  sliderTrackBg: {
    height: 4,
    backgroundColor: '#30363D',
    borderRadius: 2,
    position: 'relative',
    marginBottom: 10,
  },
  sliderTrackFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#00E5FF',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    top: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00E5FF',
    // shadow
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 5,
  },
  sliderLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderMinMax: {
    color: '#6e7a8e',
    fontSize: 10,
  },
  activeBadge: {
    backgroundColor: '#0F2932',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#00E5FF',
  },
  activeBadgeText: {
    color: '#00E5FF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  pendingBadge: {
    backgroundColor: '#2A1A0A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFAB00',
  },
  pendingBadgeText: {
    color: '#FFAB00',
    fontSize: 10,
    fontWeight: 'bold',
  },
  radiusControlContainer: {
    padding: 16,
  },
  radiusButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  radiusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#30363D',
  },
  radiusButtonText: {
    color: '#00E5FF',
    fontSize: 24,
    fontWeight: '300',
  },
  radiusTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#30363D',
    borderRadius: 2,
    marginHorizontal: 15,
    overflow: 'hidden',
  },
  radiusFill: {
    height: '100%',
    backgroundColor: '#00E5FF',
  },
  sliderSubLabel: {
    color: '#6e7a8e',
    fontSize: 11,
    marginTop: 2,
  },
  footerSection: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  deleteAccountText: {
    color: '#FF3B30',
    fontSize: 14,
    marginBottom: 15,
    textDecorationLine: 'underline',
  },
  versionText: {
    color: '#6e7a8e',
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '500',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 25 : 12,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 20,
    color: '#A0AABF',
    marginBottom: 4,
  },
  navText: {
    fontSize: 10,
    color: '#A0AABF',
  },
  navLabel: {
    fontSize: 10,
    color: '#A0AABF',
    fontWeight: '600',
  },
  navIconActive: {
    fontSize: 20,
    color: '#00E5FF',
    marginBottom: 4,
  },
  navTextActive: {
    fontSize: 10,
    color: '#00E5FF',
  },
});

export default HelperSettings;
