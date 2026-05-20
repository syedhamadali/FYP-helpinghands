import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, Image } from 'react-native';
import AppIcon from '../../components/AppIcon';
import { useAuth } from '../../providers/AuthProvider';

import { useCategories } from '../../hooks/useCategories';

const SeekerProfile = ({ navigation }) => {
  const { profile, signOut } = useAuth();
  const { categories } = useCategories();
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.navigate('SeekerSettings')}>
          <AppIcon name="⚙️" size={24} color="#FFFFFF" />
        </TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* User Info Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarGlow}>
            <View style={styles.avatarOutline}>
              <View style={styles.avatarCircle}>
                {profile?.photoURL ? (
                  <Image source={{ uri: profile.photoURL }} style={styles.avatarImage} />
                ) : (
                  <AppIcon name="👤" size={50} color="#00E5FF" />

                )}
              </View>
            </View>
          </View>
          
          <Text style={styles.userName}>{profile?.name || 'Your Name'}</Text>
          <Text style={styles.userSubtitle}>{profile?.role?.toUpperCase() || 'SEEKER'} since {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }) : 'Recently Joined'}</Text>
          
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('SeekerEditProfile')}>
               <AppIcon name="✏️" size={16} color="#000000" style={{ marginRight: 8 }} />
               <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>

             <TouchableOpacity 
              style={styles.logoutButton} 
              onPress={async () => {
                await signOut();
                navigation.navigate('Auth', { screen: 'Login' });
              }}
            >
               <AppIcon name="🚪" size={20} color="#FFFFFF" />
            </TouchableOpacity>

          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>CONTACT INFORMATION</Text>

          {profile?.bio && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <AppIcon name="📝" size={20} color="#00E5FF" />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>BIO / ABOUT</Text>
                <Text style={styles.infoValue}>{profile.bio}</Text>
              </View>
            </View>
          )}
          
          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <AppIcon name="✉️" size={20} color="#00E5FF" />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>EMAIL</Text>
              <Text style={styles.infoValue}>{profile?.email || 'N/A'}</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <AppIcon name="📞" size={20} color="#00E5FF" />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>PHONE</Text>
              <Text style={styles.infoValue}>{profile?.phone || 'Not set'}</Text>
            </View>
          </View>

          {profile?.gender && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <AppIcon name={profile.gender === 'male' ? '👤' : profile.gender === 'female' ? '👤' : '👤'} size={20} color="#00E5FF" />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>GENDER</Text>
                <Text style={styles.infoValue}>{profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}</Text>
              </View>
            </View>
          )}

          {profile?.dateOfBirth && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <AppIcon name="🎂" size={20} color="#00E5FF" />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>DATE OF BIRTH</Text>
                <Text style={styles.infoValue}>{profile.dateOfBirth}</Text>
              </View>
            </View>
          )}

          {profile?.city && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <AppIcon name="🌆" size={20} color="#00E5FF" />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>CITY</Text>
                <Text style={styles.infoValue}>{profile.city}</Text>
              </View>
            </View>
          )}

          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <AppIcon name="🏠" size={20} color="#00E5FF" />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>HOME ADDRESS</Text>
              <Text style={styles.infoValue}>{profile?.address || 'Not set'}</Text>
            </View>
          </View>

          {profile?.emergencyContact && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <AppIcon name="🆘" size={20} color="#00E5FF" />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>EMERGENCY CONTACT</Text>
                <Text style={styles.infoValue}>{profile.emergencyContact}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Preferred Categories */}
        {profile?.preferredCategories && profile.preferredCategories.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>PREFERRED CATEGORIES</Text>
            <View style={styles.categoriesRow}>
              {profile.preferredCategories.map((cat, index) => {
                const categoryData = categories.find(c => c.name === cat);
                return (
                  <View key={index} style={styles.categoryTag}>
                    <AppIcon name={categoryData?.icon || '📦'} size={14} color="#00E5FF" style={{ marginRight: 6 }} />
                    <Text style={styles.categoryTagText}>{cat}</Text>

                  </View>
                );
              })}
            </View>
          </View>
        )}

      </ScrollView>

      {/* Bottom Navigation */}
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
    paddingTop: 30,
    paddingBottom: 100,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarGlow: {
    padding: 10, // Create space for glow
    borderRadius: 60,
    backgroundColor: 'rgba(0, 229, 255, 0.1)', // Subtle cyan glow
    marginBottom: 15,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 8,
  },
  avatarOutline: {
    padding: 3,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: '#00E5FF',
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#3E424B',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarText: {
    fontSize: 40,
    color: '#00E5FF',
    fontWeight: 'bold',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  userSubtitle: {
    color: '#8E9EAF',
    fontSize: 14,
    marginBottom: 25,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'stretch', // Make children stretch to same height
    width: '100%',
    justifyContent: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00E5FF',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 12,
    flex: 1,
    marginRight: 10,
  },
  editButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  editButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    width: 50,
    backgroundColor: '#161B22',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  logoutButtonIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  sectionContainer: {
    marginBottom: 35,
  },
  sectionHeader: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 15,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#05313D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  infoIcon: {
    fontSize: 20,
    color: '#00E5FF',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: '#6E7A8E',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  infoValue: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  chevronIcon: {
    fontSize: 24,
    color: '#6E7A8E',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  historyIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#161B22',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  historyIcon: {
    fontSize: 20,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  historyDesc: {
    color: '#8E9EAF',
    fontSize: 13,
  },
  historyDate: {
    color: '#6E7A8E',
    fontSize: 10,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#161B22',
    marginVertical: 4,
  },
  viewHistoryButton: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewHistoryText: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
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
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#05313D',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00E5FF',
    marginRight: 10,
    marginBottom: 10,
  },
  categoryTagIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  categoryTagText: {
    color: '#00E5FF',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default SeekerProfile;
