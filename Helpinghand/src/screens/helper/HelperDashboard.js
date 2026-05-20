import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Switch, ActivityIndicator } from 'react-native';
import AppIcon from '../../components/AppIcon';

import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useAuth } from '../../providers/AuthProvider';
import { userService } from '../../services/userService';
import { helpRequestService } from '../../services/helpRequestService';
import { locationService } from '../../services/locationService';
import { useCategories } from '../../hooks/useCategories';

const HelperDashboard = ({ navigation }) => {
  const { profile, loading: authLoading } = useAuth();
  const { categories } = useCategories();
  const [isStatusActive, setIsStatusActive] = useState(profile?.isAvailable ?? true);
  const [nearbyCount, setNearbyCount] = useState({ Total: 0 });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [region, setRegion] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  // Sync local status if profile updates from backend
  useEffect(() => {
    if (profile) {
      setIsStatusActive(profile.isAvailable);
    }
  }, [profile]);

  // Update backend when active status changes locally
  useEffect(() => {
    if (profile?.id && isStatusActive !== profile?.isAvailable) {
        userService.updateUser(profile.id, { isAvailable: isStatusActive }).catch(e => {
            console.warn('Failed to update status:', e);
        });
    }
  }, [isStatusActive, profile?.id, profile?.isAvailable]);

  // Subscribe to pending help requests (MUST be before any conditional return)
  useEffect(() => {
      const unsubscribe = helpRequestService.subscribeToHelpRequests('PENDING', (data) => {
          setPendingRequests(data);
          let counts = { Total: data.length };
          data.forEach(req => {
              if (counts[req.category] === undefined) counts[req.category] = 0;
              counts[req.category]++;
          });
          setNearbyCount(counts);
      });

      const initLocation = async () => {
        const granted = await locationService.requestLocationPermission();
        if (granted) {
          const pos = await locationService.getCurrentPosition();
          if (pos) {
            setUserLocation(pos);
            setRegion({ ...pos, latitudeDelta: 0.1, longitudeDelta: 0.1 });
          }
        }
      };
      
      initLocation();
      return () => unsubscribe();
  }, []);

  if (authLoading || !profile) {
    return (
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color="#00E5FF" />
            <Text style={{ color: '#00E5FF', fontSize: 16, marginTop: 10 }}>Connecting...</Text>
        </View>
    );
  }

  const userName = profile?.name || 'Helper';
  const roleTitle = profile?.totalReviews > 20 ? 'Elite Helper' : 'Community Helper';
  const avatarInitials = profile?.name ? profile.name.substring(0,2).toUpperCase() : 'HP';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <AppIcon name="🤝" size={20} color="#00E5FF" />
          </View>
          <Text style={styles.headerTitle}>Helping Hands</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('HelperNotifications')}>
          <AppIcon name="🔔" size={20} color="#FFFFFF" />


        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileSection}>
          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{avatarInitials}</Text>
              </View>
              {isStatusActive && <View style={styles.onlineBadge} />}
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.profileName}>{userName}</Text>
              <Text style={styles.profileRole}>
                <AppIcon name="✅" size={12} color="#00E5FF" style={{ marginRight: 4 }} /> {roleTitle} • {profile?.tasksCompleted || 0} Tasks
              </Text>

            </View>
          </View>
          <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('HelperProfileEdit')}>
            <Text style={styles.editButtonText}>EDIT</Text>
          </TouchableOpacity>
        </View>

        {/* Active Status */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusTitle}>ACTIVE STATUS</Text>
            <Text style={styles.statusSubtitle}>Visible to people in need</Text>
          </View>
          <Switch
            value={isStatusActive}
            onValueChange={setIsStatusActive}
            trackColor={{ false: '#2C3440', true: '#00E5FF' }}
            thumbColor={'#FFFFFF'}
          />
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionDot} />
          <Text style={styles.sectionTitle}>TASK CATEGORIES</Text>
        </View>

        <View style={styles.categoriesGrid}>
          {categories.map((cat, index) => {
            const colors = [
              { border: '#FF5252', bg: 'rgba(255, 82, 82, 0.1)', icon: '#FF5252' },
              { border: '#448AFF', bg: 'rgba(68, 138, 255, 0.1)', icon: '#448AFF' },
              { border: '#FFAB40', bg: 'rgba(255, 171, 64, 0.1)', icon: '#FFAB40' },
              { border: '#69F0AE', bg: 'rgba(105, 240, 174, 0.1)', icon: '#69F0AE' },
              { border: '#E040FB', bg: 'rgba(224, 64, 251, 0.1)', icon: '#E040FB' },
            ];
            const theme = colors[index % colors.length];
            const count = nearbyCount[cat.name] || 0;
            
            return (
              <TouchableOpacity 
                key={cat.id || cat.name} 
                style={[styles.categoryCard, { borderColor: theme.bg }]} 
                onPress={() => navigation.navigate('HelperAvailableRequests', { category: cat.name })}
                activeOpacity={0.7}
              >
                <View style={[styles.categoryIconContainer, { backgroundColor: theme.bg }]}>
                  <AppIcon name={cat.icon} size={22} color={theme.icon} />

                </View>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName} numberOfLines={1}>{cat.name}</Text>
                  <View style={styles.countRow}>
                    <View style={[styles.countDot, { backgroundColor: theme.border }]} />
                    <Text style={styles.categoryCount}>{count} nearby</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Local Opportunities */}
        <View style={[styles.sectionHeader, { justifyContent: 'space-between' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.sectionDot} />
            <Text style={styles.sectionTitle}>LOCAL OPPORTUNITIES</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('HelperTracking')}>
            <Text style={styles.viewMapText}>VIEW MAP</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mapCard}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={region}
            showsUserLocation={true}
            onMapReady={() => setMapReady(true)}
          >
            {pendingRequests.map((req) => (
              req.location?.latitude != null && req.location?.longitude != null && (
                <Marker
                  key={req.id}
                  coordinate={{
                    latitude: req.location.latitude,
                    longitude: req.location.longitude,
                  }}
                  title={req.title || req.category}
                  description={req.description}
                  onPress={() => navigation.navigate('HelperRequestDetail', { requestId: req.id })}
                />
              )
            ))}
          </MapView>
          {!mapReady && (
            <View style={styles.mapLoadingOverlay}>
              <ActivityIndicator color="#00E5FF" size="small" />
            </View>
          )}
          <View style={styles.nearbyBadge}>
            <AppIcon name="📍" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.nearbyBadgeText}>{nearbyCount.Total} active requests nearby</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperDashboard')}>
          <AppIcon name="🏠" size={22} color="#00E5FF" active={true} />
          <Text style={[styles.navLabel, styles.activeNavText]}>HOME</Text>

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
          <AppIcon name="👤" size={22} color="#8E9EAF" />
          <Text style={styles.navLabel}>PROFILE</Text>

        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F1A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  logoContainer: { width: 36, height: 36, backgroundColor: '#1E2C3A', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  logoIcon: { fontSize: 18 },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  notificationButton: { width: 40, height: 40, backgroundColor: '#1A212E', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  notificationIcon: { fontSize: 18, color: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 30 },
  profileSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 20 },
  profileInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarContainer: { position: 'relative', marginRight: 15 },
  avatarPlaceholder: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#00E5FF', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#00E5FF' },
  avatarText: { color: '#0A0F1A', fontSize: 20, fontWeight: 'bold' },
  onlineBadge: { position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#00E676', borderWidth: 2, borderColor: '#0A0F1A' },
  profileTextContainer: { justifyContent: 'center' },
  profileName: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  profileRole: { color: '#00E5FF', fontSize: 13, fontWeight: '600' },
  editButton: { backgroundColor: '#1A212E', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  editButtonText: { color: '#A0AABF', fontSize: 12, fontWeight: 'bold' },
  statusCard: { backgroundColor: '#161B22', borderRadius: 16, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  statusTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  statusSubtitle: { color: '#8E9EAF', fontSize: 13 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  sectionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00E5FF', marginRight: 10 },
  sectionTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold', letterSpacing: 1 },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 15 },
  categoryCard: { width: '48%', backgroundColor: '#111827', borderRadius: 20, padding: 16, marginBottom: 15, borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
  categoryIconContainer: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  categoryIcon: { fontSize: 22 },
  categoryInfo: { flex: 1 },
  categoryName: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', marginBottom: 2 },
  countRow: { flexDirection: 'row', alignItems: 'center' },
  countDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  categoryCount: { color: '#9CA3AF', fontSize: 11, fontWeight: '500' },
  repairCard: { backgroundColor: '#161B22', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30 },
  repairLeft: { flexDirection: 'row', alignItems: 'center' },
  repairTextContainer: { marginLeft: 15 },
  chevronIcon: { color: '#8E9EAF', fontSize: 24 },
  viewMapText: { color: '#00E5FF', fontSize: 12, fontWeight: 'bold' },
  mapCard: { height: 200, borderRadius: 16, overflow: 'hidden', backgroundColor: '#161B22', marginBottom: 20, position: 'relative' },
  map: { ...StyleSheet.absoluteFillObject },
  mapLoadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#161B22', justifyContent: 'center', alignItems: 'center' },
  nearbyBadge: { position: 'absolute', bottom: 15, left: 15, backgroundColor: 'rgba(42, 52, 65, 0.9)', flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20 },
  nearbyBadgeIcon: { fontSize: 14, marginRight: 6 },
  nearbyBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '500' },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#0A0F1A', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#161B22', paddingBottom: 25 },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 20, color: '#8E9EAF', marginBottom: 4 },
  navLabel: { fontSize: 10, fontWeight: '600', color: '#8E9EAF' },
  activeNavText: { color: '#00E5FF' },
});

export default HelperDashboard;
