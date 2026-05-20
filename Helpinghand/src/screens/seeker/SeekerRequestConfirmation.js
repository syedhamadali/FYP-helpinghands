import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { helpRequestService } from '../../services/helpRequestService';
import { useCategories } from '../../hooks/useCategories';

const SeekerRequestConfirmation = ({ route, navigation }) => {
  const { categories } = useCategories();
  const { requestId } = route.params || {};
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        if (requestId) {
          const data = await helpRequestService.getHelpRequestById(requestId);
          setRequest(data);
        }
      } catch (error) {
        console.error('Error fetching confirmation data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequest();
  }, [requestId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color="#FF6B00" size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Success Icon */}
          <View style={styles.successIconContainer}>
              <View style={styles.successIconCircle}>
                  <Text style={styles.successIconText}>✓</Text>
              </View>
          </View>

          {/* Title and Subtitle */}
          <Text style={styles.title}>Request Submitted{'\n'}Successfully</Text>
          <Text style={styles.subtitle}>
            Your request for community support has been received and is being processed by our volunteers.
          </Text>

          {/* Summary Card */}
          <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                  <Text style={styles.summaryTitle}>Request Summary</Text>
                  <View style={styles.idBadge}>
                      <Text style={styles.idBadgeText}>ID: #{requestId?.substring(0, 8) || 'HH-NEW'}</Text>
                  </View>
              </View>
              <View style={styles.divider} />

              {/* Category */}
              <View style={styles.infoRow}>
                  <View style={[styles.iconContainer, { backgroundColor: '#1A1410' }]}>
                      <Text style={styles.icon}>
                        {categories.find(c => c.name === request?.category)?.icon || '📦'}
                      </Text>
                  </View>
                  <View style={styles.infoTextContainer}>
                      <Text style={styles.infoLabel}>CATEGORY</Text>
                      <Text style={styles.infoValue}>{request?.title || request?.category || 'General Help'}</Text>
                  </View>
              </View>

              {/* Urgency */}
              <View style={styles.infoRow}>
                  <View style={[styles.iconContainer, { backgroundColor: '#1A1410' }]}>
                      <Text style={[styles.icon, { color: '#FF6B00' }]}>!</Text>
                  </View>
                  <View style={styles.infoTextContainer}>
                      <Text style={styles.infoLabel}>URGENCY</Text>
                      <Text style={[styles.infoValue, { color: request?.urgency === 'High' ? '#FF3B30' : '#FF6B00' }]}>
                        {request?.urgency || 'Normal'} Priority
                      </Text>
                  </View>
              </View>

              {/* Location */}
              <View style={styles.infoRow}>
                  <View style={[styles.iconContainer, { backgroundColor: '#1A1410' }]}>
                      <Text style={styles.icon}>📍</Text>
                  </View>
                  <View style={styles.infoTextContainer}>
                      <Text style={styles.infoLabel}>LOCATION</Text>
                      <Text style={styles.infoValue}>{request?.location?.address || 'Location provided'}</Text>
                  </View>
              </View>

              {/* Real Map View */}
              {(() => {
                const hasCoords = request?.location?.latitude && request?.location?.longitude;
                const mapRegion = hasCoords
                  ? { latitude: request.location.latitude, longitude: request.location.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }
                  : { latitude: 24.8607, longitude: 67.0011, latitudeDelta: 0.05, longitudeDelta: 0.05 };
                return (
                  <View style={styles.mapWrapper}>
                    <MapView
                      provider={PROVIDER_GOOGLE}
                      style={styles.map}
                      region={mapRegion}
                      scrollEnabled={false}
                      zoomEnabled={false}
                    >
                      {hasCoords && (
                        <Marker
                          coordinate={{ latitude: request.location.latitude, longitude: request.location.longitude }}
                          pinColor="#FF6B00"
                        />
                      )}
                    </MapView>
                  </View>
                );
              })()}

              <View style={styles.divider} />
              <Text style={styles.responseTimeText}>Expected volunteer response time: Under 2 hours</Text>
          </View>

          {/* Buttons */}
          <TouchableOpacity style={styles.trackButton} onPress={() => navigation.navigate('SeekerRequestTracking', { requestId })}>
              <Text style={styles.trackButtonIcon}>📈</Text>
              <Text style={styles.trackButtonText}>Track Request</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.homeButton} onPress={() => navigation.navigate('SeekerDashboard')}>
              <Text style={styles.homeButtonIcon}>🏠</Text>
              <Text style={styles.homeButtonText}>Return to Home</Text>
          </TouchableOpacity>

      </ScrollView>

      {/* Footer Disclaimer */}
      <View style={styles.footerContainer}>
          <Text style={styles.emergencyText}>
              Need immediate assistance? <Text style={styles.emergencyLink}>Contact our emergency line</Text>
          </Text>
          <View style={styles.footerStats}>
              <View style={styles.statItem}>
                  <Text style={styles.statIcon}>🛡️</Text>
                  <Text style={styles.statText}>Secure Platform</Text>
              </View>
              <View style={styles.statItem}>
                  <Text style={styles.statIcon}>👥</Text>
                  <Text style={styles.statText}>10k+ Volunteers</Text>
              </View>
          </View>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
  },
  scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 40,
      alignItems: 'center',
  },
  successIconContainer: {
      shadowColor: '#FF6B00',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 30,
      elevation: 10,
      marginBottom: 30,
  },
  successIconCircle: {
      width: 90,
      height: 90,
      borderRadius: 45,
      backgroundColor: '#FF6B00',
      justifyContent: 'center',
      alignItems: 'center',
  },
  successIconText: {
      color: '#FFFFFF',
      fontSize: 45,
      fontWeight: 'bold',
  },
  title: {
      color: '#FFFFFF',
      fontSize: 26,
      fontWeight: 'bold',
      textAlign: 'center',
      lineHeight: 34,
      marginBottom: 15,
  },
  subtitle: {
      color: '#8E9EAF',
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 22,
      paddingHorizontal: 20,
      marginBottom: 40,
  },
  summaryCard: {
      width: '100%',
      backgroundColor: '#0A0F1A',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#1E2532',
      padding: 20,
      marginBottom: 30,
  },
  summaryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
  },
  summaryTitle: {
      color: '#FF6B00',
      fontSize: 16,
      fontWeight: 'bold',
  },
  idBadge: {
      backgroundColor: '#3D1B05',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
  },
  idBadgeText: {
      color: '#FF6B00',
      fontSize: 12,
      fontWeight: 'bold',
  },
  divider: {
      height: 1,
      backgroundColor: '#1E2532',
      marginBottom: 20,
  },
  infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 20,
  },
  iconContainer: {
      width: 36,
      height: 36,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
  },
  icon: {
      fontSize: 18,
  },
  infoTextContainer: {
      flex: 1,
  },
  infoLabel: {
      color: '#6E7A8E',
      fontSize: 11,
      fontWeight: 'bold',
      letterSpacing: 1.5,
      marginBottom: 4,
  },
  infoValue: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: 'bold',
  },
  mapWrapper: {
      height: 120,
      borderRadius: 12,
      marginBottom: 20,
      overflow: 'hidden',
  },
  map: {
      ...StyleSheet.absoluteFillObject,
  },
  responseTimeText: {
      color: '#8E9EAF',
      fontSize: 13,
      textAlign: 'center',
  },
  trackButton: {
      flexDirection: 'row',
      width: '100%',
      backgroundColor: '#FF6B00',
      paddingVertical: 18,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
  },
  trackButtonIcon: {
      fontSize: 18,
      marginRight: 10,
      color: '#FFFFFF',
  },
  trackButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
  },
  homeButton: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  homeButtonIcon: {
      fontSize: 16,
      marginRight: 8,
      color: '#3A4B66',
  },
  homeButtonText: {
      color: '#3A4B66',
      fontSize: 15,
      fontWeight: 'bold',
  },
  footerContainer: {
      paddingBottom: Platform.OS === 'ios' ? 30 : 20,
      paddingTop: 10,
  },
  emergencyText: {
      color: '#8E9EAF',
      fontSize: 13,
      textAlign: 'center',
      marginBottom: 20,
  },
  emergencyLink: {
      color: '#FF6B00',
      fontWeight: 'bold',
  },
  footerStats: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 30, // Or use padding/margin if gap unsupported
  },
  statItem: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  statIcon: {
      fontSize: 14,
      marginRight: 6,
      color: '#3A4B66',
  },
  statText: {
      color: '#3A4B66',
      fontSize: 13,
  },
});

export default SeekerRequestConfirmation;
