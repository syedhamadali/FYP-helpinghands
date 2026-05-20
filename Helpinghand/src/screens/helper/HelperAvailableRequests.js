import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { helpRequestService } from '../../services/helpRequestService';
import { locationService } from '../../services/locationService';
import { useCategories } from '../../hooks/useCategories';

const HelperAvailableRequests = ({ route, navigation }) => {
  const { categories } = useCategories();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(route?.params?.category || 'All');
  const [userLocation, setUserLocation] = useState(null);
  const [region, setRegion] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const unsubscribe = helpRequestService.subscribeToHelpRequests('PENDING', (data) => {
      setRequests(data);
      setLoading(false);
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

  const filteredRequests = filter === 'All' 
    ? requests 
    : requests.filter(r => r.category === filter);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>🤝</Text>
          <Text style={styles.headerTitle}>Helping Hands</Text>
        </View>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('HelperNotifications')}>
          <Text style={styles.topIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Categories Section */}
        <Text style={styles.sectionTitle}>CATEGORIES</Text>
        
        <View style={styles.categoriesGrid}>
          {[{ name: 'All', icon: '🌍' }, ...categories].map((cat) => {
            const isActive = filter === cat.name;
            return (
              <TouchableOpacity 
                key={cat.id || cat.name} 
                style={[styles.categoryCard, isActive && styles.categoryCardActive]} 
                onPress={() => setFilter(cat.name)}
              >
                <View style={[styles.categoryIconBox, isActive && styles.categoryIconBoxActive]}>
                  <Text style={styles.categoryIcon}>{cat.icon}</Text>
                </View>
                <Text style={[styles.categoryName, isActive && styles.categoryNameActive]} numberOfLines={1}>{cat.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Requests Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitleHighlight}>AVAILABLE REQUESTS</Text>
          <Text style={styles.sectionSubtitle}>Showing {filteredRequests.length} nearby</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#00E5FF" size="large" style={{ marginVertical: 30 }} />
        ) : filteredRequests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No pending {filter !== 'All' ? filter : ''} requests found nearby.</Text>
          </View>
        ) : (
          filteredRequests.map(req => (
            <View key={req.id} style={[styles.requestCard, req.urgency === 'High' && styles.requestCardHighlight]}>
              {req.urgency === 'High' && (
                <View style={styles.urgentBadge}>
                  <Text style={styles.urgentBadgeText}>URGENT</Text>
                </View>
              )}
              
              <View style={styles.requestHeader}>
                <View style={styles.requestIconContainer}>
                  <Text style={styles.requestIcon}>
                    {categories.find(c => c.name === req.category)?.icon || '📝'}
                  </Text>
                </View>
                <View style={styles.requestTitleBox}>
                  <Text style={styles.requestTitle}>{req.title || req.category}</Text>
                </View>
              </View>
              
              <Text style={styles.requestDescription} numberOfLines={2}>
                {req.description}
              </Text>
              
              <View style={styles.requestMeta}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaIconCyan}>🕒</Text>
                  <Text style={styles.metaTextCyan}>New</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaIcon}>📍</Text>
                  <Text style={styles.metaText}>{req.location?.address?.substring(0, 20)}...</Text>
                </View>
              </View>

              <TouchableOpacity 
                style={styles.primaryButton} 
                onPress={() => navigation.navigate('HelperRequestDetail', { requestId: req.id })}
              >
                <Text style={styles.primaryButtonText}>View Details</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {/* Real Map View Banner */}
        <View style={styles.mapBannerContainer}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              region={region}
              showsUserLocation={true}
              onMapReady={() => setMapReady(true)}
            >
              {filteredRequests.map(req => (
                req.location?.latitude != null && req.location?.longitude != null && (
                  <Marker
                    key={req.id}
                    coordinate={{ latitude: req.location.latitude, longitude: req.location.longitude }}
                    title={req.title || req.category}
                    pinColor={req.urgency === 'High' ? '#FF3B30' : '#00E5FF'}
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
            <View style={styles.mapBannerOverlay}>
              <TouchableOpacity style={styles.mapButton} onPress={() => navigation.navigate('HelperTracking')}>
                <Text style={styles.mapButtonIcon}>🗺️</Text>
                <Text style={styles.mapButtonText}>Full Map View</Text>
              </TouchableOpacity>
            </View>
        </View>

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperDashboard')}>
          <Text style={styles.navIcon}>🧭</Text>
          <Text style={styles.navLabel}>EXPLORE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTasks')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>MY TASKS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperTracking')}>
          <Text style={styles.navIcon}>🔄</Text>
          <Text style={styles.navLabel}>ACTIVITY</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HelperSettings')}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navLabel}>PROFILE</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    fontSize: 22,
    marginRight: 10,
    color: '#00E5FF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  iconButton: {
    padding: 5,
  },
  topIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  sectionTitle: {
    color: '#A0AABF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 15,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 30,
  },
  categoryCard: {
    width: '30%',
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1E2532',
    alignItems: 'center',
  },
  categoryCardActive: {
    borderColor: '#00E5FF',
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
  },
  categoryIconBoxActive: {
    borderColor: '#00E5FF',
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
  },
  categoryNameActive: {
    color: '#00E5FF',
  },
  categoryIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
  },
  categoryIcon: {
    fontSize: 16,
    color: '#00E5FF',
  },
  categoryName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitleHighlight: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  sectionSubtitle: {
    color: '#A0AABF',
    fontSize: 13,
  },
  requestCard: {
    backgroundColor: '#101520',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
    position: 'relative',
    overflow: 'hidden',
  },
  requestCardHighlight: {
    borderColor: '#00E5FF',
    backgroundColor: 'rgba(0, 229, 255, 0.03)',
  },
  urgentBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#00E5FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottomLeftRadius: 10,
  },
  urgentBadgeText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  newBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#1E2532',
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderBottomLeftRadius: 10,
  },
  newBadgeText: {
    color: '#A0AABF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
  },
  requestIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#161B22',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  requestIcon: {
    fontSize: 22,
  },
  requestTitleBox: {
    flex: 1,
  },
  requestTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  requestDescription: {
    color: '#8E9EAF',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  requestMeta: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaIcon: {
    fontSize: 14,
    marginRight: 6,
    color: '#8E9EAF',
  },
  metaText: {
    color: '#8E9EAF',
    fontSize: 13,
  },
  metaIconCyan: {
    fontSize: 14,
    marginRight: 6,
    color: '#00E5FF',
  },
  metaTextCyan: {
    color: '#00E5FF',
    fontSize: 13,
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: '#00E5FF',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00E5FF',
  },
  outlineButtonText: {
    color: '#00E5FF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mapBannerContainer: {
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1E2532',
    marginTop: 5,
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapBannerOverlay: {
    position: 'absolute',
    bottom: 15,
    left: 15,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#8E9EAF',
    textAlign: 'center',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00E5FF',
  },
  mapButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  mapButtonText: {
    color: '#00E5FF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#050A13',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
    paddingBottom: 25, 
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
  navLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#A0AABF',
  },
  activeNavText: {
    color: '#00E5FF',
  },
});

export default HelperAvailableRequests;
