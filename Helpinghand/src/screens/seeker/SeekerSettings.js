import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Switch, Platform, Alert, Modal, TextInput, ActivityIndicator } from 'react-native';
import auth from '@react-native-firebase/auth';
import AppIcon from '../../components/AppIcon';


import { useAuth } from '../../providers/AuthProvider';
import { userService } from '../../services/userService';
import { useCategories } from '../../hooks/useCategories';

const SeekerSettings = ({ navigation }) => {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { categories } = useCategories();
  const [notifications, setNotifications] = useState(profile?.notificationPreferences || {});

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [visibilityModalVisible, setVisibilityModalVisible] = useState(false);

  // Keep local state in sync if profile updates from another device
  useEffect(() => {
    if (profile?.notificationPreferences) {
      setNotifications(prev => ({ ...prev, ...profile.notificationPreferences }));
    }
  }, [profile?.notificationPreferences]);

  const toggleSwitch = async (key) => {
    // Determine the new value
    const newValue = !notifications[key];
    const newPreferences = { ...notifications, [key]: newValue };
    
    // Optimistic UI update
    setNotifications(newPreferences);

    if (user?.uid) {
      try {
        await userService.updateUser(user.uid, {
          notificationPreferences: newPreferences
        });
        // Important: Update the global AuthProvider profile so it persists if we close and reopen the screen!
        if (refreshProfile) {
            await refreshProfile();
        }
      } catch (error) {
        console.error('Failed to update notification settings:', error);
        // Revert on failure
        setNotifications(prev => ({ ...prev, [key]: !newValue }));
        Alert.alert('Error', 'Failed to save notification preferences. Please try again.');
      }
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword) {
      setPasswordError('Please enter both current and new password.');
      return;
    }
    setUpdatingPassword(true);
    setPasswordError('');
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) throw new Error("No user logged in.");
      
      const cred = auth.EmailAuthProvider.credential(currentUser.email, currentPassword);
      await currentUser.reauthenticateWithCredential(cred);
      
      await currentUser.updatePassword(newPassword);
      
      Alert.alert('Success', 'Your password has been updated.');
      setPasswordModalVisible(false);
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  const updateVisibility = async (visibilityLevel) => {
    if (user?.uid) {
      try {
        await userService.updateUser(user.uid, { visibility: visibilityLevel });
        if (refreshProfile) {
            await refreshProfile();
        }
        Alert.alert('Success', `Profile visibility set to: ${visibilityLevel === 'everyone' ? 'Everyone' : 'Helpers Only'}`);
      } catch (error) {
        Alert.alert('Error', 'Failed to update visibility settings.');
      }
    }
  };

  const handleVisibilityPress = () => {
    setVisibilityModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>ACCOUNT</Text>
            
            <View style={styles.cardContainer}>
                <TouchableOpacity 
                    style={[styles.menuItem, { borderBottomWidth: 1, borderBottomColor: '#161B22' }]}
                    onPress={() => navigation.navigate('SeekerEditProfile')}
                >
                    <View style={styles.menuIconContainer}>
                        <AppIcon name="👤" size={22} color="#00E5FF" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>Profile Information</Text>
                        <Text style={styles.menuSubtitle}>{profile?.name || 'Your Name'}</Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={() => setPasswordModalVisible(true)}>
                    <View style={styles.menuIconContainer}>
                        <AppIcon name="🔒" size={22} color="#00E5FF" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>Password & Security</Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>
            </View>
        </View>

        <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>NOTIFICATIONS</Text>
            
            <View style={styles.cardContainer}>
              {categories.map((cat, index) => (
                  <View key={cat.id || index} style={[styles.toggleItem, { borderBottomWidth: 1, borderBottomColor: '#161B22' }]}>
                      <View style={styles.toggleLeft}>
                          <AppIcon name={cat.icon} size={22} color="#00E5FF" style={{ marginRight: 15 }} />
                          <Text style={styles.toggleLabel}>{cat.name}</Text>

                      </View>
                      <Switch
                          trackColor={{ false: "#2E3440", true: "#00E5FF" }}
                          thumbColor={notifications[cat.name] ? "#FFFFFF" : "#FFFFFF"}
                          ios_backgroundColor="#2E3440"
                          onValueChange={() => toggleSwitch(cat.name)}
                          value={!!notifications[cat.name]}
                      />
                  </View>
              ))}

            </View>
        </View>

        <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>PRIVACY</Text>
            
            <View style={styles.cardContainer}>
                <TouchableOpacity style={styles.menuItem} onPress={handleVisibilityPress}>
                    <View style={styles.menuIconContainer}>
                        <AppIcon name="👁️‍🗨️" size={22} color="#00E5FF" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>Visibility Settings</Text>
                        <Text style={styles.menuSubtitle}>
                            Currently: {profile?.visibility === 'helpers_only' ? 'Helpers Only' : 'Everyone'}
                        </Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>
            </View>
        </View>

        {/* ── Trust & Safety ───────────────────────────────── */}
        <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>TRUST & SAFETY</Text>

            <View style={styles.cardContainer}>
                {/* My Ratings & Reviews */}
                <TouchableOpacity
                    style={[styles.menuItem, { borderBottomWidth: 1, borderBottomColor: '#161B22' }]}
                    onPress={() => navigation.navigate('SeekerMyRatings')}
                >
                    <View style={styles.menuIconContainer}>
                        <AppIcon name="⭐" size={22} color="#00E5FF" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>My Ratings & Reviews</Text>
                        <Text style={styles.menuSubtitle}>See all reviews you've given</Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>

                {/* Helper Verification */}
                <TouchableOpacity
                    style={[styles.menuItem, { borderBottomWidth: 1, borderBottomColor: '#161B22' }]}
                    onPress={() => navigation.navigate('SeekerHelperVerification')}
                >
                    <View style={styles.menuIconContainer}>
                        <AppIcon name="✅" size={22} color="#00E5FF" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>Helper Verification</Text>
                        <Text style={styles.menuSubtitle}>Check helper badges & status</Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>

                {/* Report User */}
                <TouchableOpacity
                    style={[styles.menuItem, { borderBottomWidth: 1, borderBottomColor: '#161B22' }]}
                    onPress={() => navigation.navigate('SeekerReportUser')}
                >
                    <View style={[styles.menuIconContainer, { backgroundColor: '#2A0808' }]}>
                        <AppIcon name="🚨" size={22} color="#FF3B30" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>Report a User</Text>
                        <Text style={styles.menuSubtitle}>Flag unsafe or abusive behaviour</Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>

                {/* Community Guidelines */}
                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('SeekerCommunityGuidelines')}
                >
                    <View style={styles.menuIconContainer}>
                        <AppIcon name="📖" size={22} color="#00E5FF" />
                    </View>

                    <View style={styles.menuContent}>
                        <Text style={styles.menuTitle}>Community Guidelines</Text>
                        <Text style={styles.menuSubtitle}>Our community standards & rules</Text>
                    </View>
                    <AppIcon name="›" size={20} color="#6E7A8E" />

                </TouchableOpacity>
            </View>
        </View>

        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={async () => {
            await signOut();
            navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
          }}
        >
            <AppIcon name="🚪" size={20} color="#FF3B30" style={{ marginRight: 10 }} />
            <Text style={styles.logoutButtonText}>Logout</Text>

        </TouchableOpacity>

      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerDashboard')}>
          <AppIcon name="🏠" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>HOME</Text>

        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerRequests')}>
          <AppIcon name="📋" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>REQUESTS</Text>

        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerChat')}>
          <AppIcon name="💬" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>CHAT</Text>

        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerProfile')}>
          <AppIcon name="👤" size={24} color="#00E5FF" active={true} />
          <Text style={[styles.navText, styles.activeNavText]}>PROFILE</Text>

        </TouchableOpacity>
      </View>

      <Modal visible={passwordModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Update Password</Text>
                {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
                <TextInput
                    style={styles.modalInput}
                    placeholder="Current Password"
                    placeholderTextColor="#6E7A8E"
                    secureTextEntry
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                />
                <TextInput
                    style={styles.modalInput}
                    placeholder="New Password"
                    placeholderTextColor="#6E7A8E"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                />
                <View style={styles.modalButtons}>
                    <TouchableOpacity 
                        style={styles.modalCancelButton} 
                        onPress={() => {
                            setPasswordModalVisible(false);
                            setPasswordError('');
                            setCurrentPassword('');
                            setNewPassword('');
                        }}
                    >
                        <Text style={styles.modalCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.modalSaveButton} 
                        onPress={handleUpdatePassword}
                        disabled={updatingPassword}
                    >
                        {updatingPassword ? (
                            <ActivityIndicator color="#000000" />
                        ) : (
                            <Text style={styles.modalSaveText}>Update</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>

      <Modal visible={visibilityModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Profile Visibility</Text>
                <Text style={styles.modalSubtitle}>Choose who can see your profile when you request help:</Text>
                
                <TouchableOpacity 
                    style={[styles.visibilityOption, profile?.visibility !== 'helpers_only' && styles.visibilityOptionSelected]} 
                    onPress={() => { updateVisibility('everyone'); setVisibilityModalVisible(false); }}
                >
                    <View style={styles.visibilityIconContainer}>
                        <AppIcon name="🌍" size={20} color="#00E5FF" />
                    </View>

                    <View style={styles.visibilityTextContainer}>
                        <Text style={[styles.visibilityOptionTitle, profile?.visibility !== 'helpers_only' && styles.visibilityOptionTitleSelected]}>Everyone</Text>
                        <Text style={styles.visibilityOptionDesc}>Publicly visible to all users</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.visibilityOption, profile?.visibility === 'helpers_only' && styles.visibilityOptionSelected]} 
                    onPress={() => { updateVisibility('helpers_only'); setVisibilityModalVisible(false); }}
                >
                    <View style={styles.visibilityIconContainer}>
                        <AppIcon name="🛡️" size={20} color="#00E5FF" />
                    </View>

                    <View style={styles.visibilityTextContainer}>
                        <Text style={[styles.visibilityOptionTitle, profile?.visibility === 'helpers_only' && styles.visibilityOptionTitleSelected]}>Helpers Only</Text>
                        <Text style={styles.visibilityOptionDesc}>Only visible to verified helpers</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.modalCancelButtonLarge} 
                    onPress={() => setVisibilityModalVisible(false)}
                >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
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
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  sectionContainer: {
      marginBottom: 30,
  },
  sectionHeader: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 10,
  },
  cardContainer: {
    backgroundColor: '#101520',
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#05313D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuIcon: {
    fontSize: 20,
    color: '#00E5FF',
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  menuSubtitle: {
    color: '#8E9EAF',
    fontSize: 13,
    marginTop: 2,
  },
  chevronIcon: {
    fontSize: 24,
    color: '#6E7A8E',
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
  },
  toggleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  toggleIcon: {
      fontSize: 20,
      marginRight: 15,
      color: '#00E5FF',
  },
  toggleLabel: {
      color: '#FFFFFF',
      fontSize: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FF3B30',
    borderRadius: 12,
    paddingVertical: 15,
    marginBottom: 20,
    backgroundColor: '#2A0808', // very dark translucent red
  },
  logoutButtonIcon: {
    fontSize: 20,
    color: '#FF3B30',
    marginRight: 10,
  },
  logoutButtonText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: Platform.OS === 'ios' ? 25 : 15,
    paddingBottom: Platform.OS === 'ios' ? 35 : 15,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 22,
    color: '#8E9EAF',
    marginBottom: 4,
  },
  activeNavIcon: {
    color: '#00E5FF',
  },
  navText: {
    fontSize: 10,
    color: '#8E9EAF',
    fontWeight: '600',
  },
  activeNavText: {
    color: '#00E5FF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#050A13',
    color: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  errorText: {
    color: '#FF3B30',
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 14,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalCancelButton: {
    flex: 1,
    padding: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#1E2532',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  modalSaveButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#00E5FF',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalSaveText: {
    color: '#000000',
    fontWeight: 'bold',
  },
  modalSubtitle: {
    color: '#8E9EAF',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E2532',
    marginBottom: 10,
    backgroundColor: '#050A13',
  },
  visibilityOptionSelected: {
    borderColor: '#00E5FF',
    backgroundColor: '#05313D',
  },
  visibilityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  visibilityOptionIcon: {
    fontSize: 18,
  },
  visibilityTextContainer: {
    flex: 1,
  },
  visibilityOptionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  visibilityOptionTitleSelected: {
    color: '#00E5FF',
  },
  visibilityOptionDesc: {
    color: '#8E9EAF',
    fontSize: 12,
    marginTop: 2,
  },
  modalCancelButtonLarge: {
    padding: 15,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#1E2532',
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#1E2532',
  },
});

export default SeekerSettings;
