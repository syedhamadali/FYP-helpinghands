import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator, Alert } from 'react-native';
import AppIcon from '../../components/AppIcon';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { locationService } from '../../services/locationService';
import { helpRequestService } from '../../services/helpRequestService';

// Default region — Karachi (fallback if GPS unavailable)
const DEFAULT_REGION = {
    latitude: 24.8607,
    longitude: 67.0011,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

const SeekerRequestTracking = ({ route, navigation }) => {
  const { requestId } = route?.params || {};
  const [request, setRequest] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initData = async () => {
      try {
        let requestCoords = null;
        // 1. Fetch request data
        if (requestId) {
          const data = await helpRequestService.getHelpRequestById(requestId);
          setRequest(data);
          if (data?.location?.latitude && data?.location?.longitude) {
            requestCoords = {
              latitude: data.location.latitude,
              longitude: data.location.longitude,
            };
            setRegion({
              ...requestCoords,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            });
          }
        }

        // 2. Get current location
        const granted = await locationService.requestLocationPermission();
        if (granted) {
          const pos = await locationService.getCurrentPosition();
          if (pos) {
            setUserLocation(pos);
            // 3. Fallback: If no request coords, center on user
            if (!requestCoords) {
              setRegion({
                ...pos,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              });
            }
          }
        }
      } catch (error) {
        console.error('Error initializing tracking:', error);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [requestId]);

  const handleCancelRequest = () => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this request?',
      [
        { text: 'No, Keep It', style: 'cancel' },
        { 
          text: 'Yes, Cancel', 
          style: 'destructive',
          onPress: async () => {
            try {
              if (requestId) {
                await helpRequestService.updateHelpRequestStatus(requestId, 'CANCELLED');
                Alert.alert('Request Cancelled', 'Your request has been cancelled.');
                navigation.navigate('SeekerDashboard');
              }
            } catch (error) {
              console.error('Error cancelling request:', error);
              Alert.alert('Error', 'Could not cancel the request. Please try again.');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
            <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
              <AppIcon name="←" size={24} color="#8E9EAF" />
            </TouchableOpacity>

            <View>
                <Text style={styles.headerSubtitle}>REQUEST TRACKING</Text>
                <Text style={styles.headerTitle}>Live Map</Text>
            </View>
        </View>
        <TouchableOpacity style={styles.headerIconButtonRight}>
          <AppIcon name="ⓘ" size={24} color="#FFFFFF" />
        </TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Real Google Map */}
          <View style={styles.mapWrapper}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              region={region}
              showsUserLocation={true}
              showsMyLocationButton={true}
              onMapReady={() => setMapReady(true)}
            >
              {/* Destination (where the seeker is/needs help) */}
              {request?.location?.latitude && request?.location?.longitude ? (
                <Marker
                  coordinate={{
                    latitude: request.location.latitude,
                    longitude: request.location.longitude,
                  }}
                  title="Your Request Location"
                  description={request.location.address}
                  pinColor="#FF3B30"
                />
              ) : (
                userLocation && (
                  <Marker
                    coordinate={userLocation}
                    title="You"
                    description="Waiting for request location..."
                    pinColor="#00E5FF"
                  />
                )
              )}

              {/* Helper marker — in a real app, this would be the helper's live coordinates from Firestore */}
              {request?.location?.latitude != null && (
                <Marker
                  coordinate={{
                    latitude: request.location.latitude,
                    longitude: request.location.longitude,
                  }}
                  title="Helper"
                  description="Your helper is approaching"
                  pinColor="#FF6B35"
                />
              )}
            </MapView>

            {/* ETA badge overlay */}
            <View style={styles.estimatedArrivalBadge}>
                <Text style={styles.estimatedLabel}>ESTIMATED ARRIVAL</Text>
                <Text style={styles.estimatedTime}>8 mins away</Text>
            </View>

            {/* Loading overlay */}
            {!mapReady && (
              <View style={styles.mapLoadingOverlay}>
                <ActivityIndicator size="large" color="#00E5FF" />
                <Text style={styles.mapLoadingText}>Loading map...</Text>
              </View>
            )}
          </View>

          {/* Live Status Title */}
          <View style={styles.statusSectionHeader}>
              <Text style={styles.liveStatusTitle}>LIVE STATUS</Text>
          </View>

          {/* Timeline */}
          <View style={styles.timelineContainer}>
              
              {/* Request Received */}
              <View style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                      <View style={[styles.timelineIconContainer, styles.timelineIconActive]}>
                          <AppIcon name="✓" size={14} color="#000000" />
                      </View>
                      <View style={styles.timelineLineActive} />
                  </View>

                  <View style={styles.timelineContent}>
                      <Text style={[styles.timelineStatusTitle, styles.textActive]}>Request Received</Text>
                      <Text style={styles.timelineTime}>10:05 AM •</Text>
                      <Text style={styles.timelineDescription}>Successfully broadcasted to local helpers</Text>
                  </View>
              </View>

              {/* Helper Assigned */}
              <View style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                      <View style={[styles.timelineIconContainer, styles.timelineIconActive]}>
                          <AppIcon name="👤" size={14} color="#000000" />
                      </View>
                      <View style={styles.timelineLineActive} />
                  </View>

                  <View style={styles.timelineContent}>
                      <Text style={[styles.timelineStatusTitle, styles.textActive]}>Helper Assigned</Text>
                      <Text style={styles.timelineTime}>10:12 AM • Helper is coming to help</Text>
                  </View>
              </View>

              {/* In Transit */}
              <View style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                      <View style={[styles.timelineIconContainer, styles.timelineIconCurrent]}>
                          <AppIcon name="🚗" size={12} color="#00E5FF" />
                      </View>
                      <View style={styles.timelineLineInactive} />
                  </View>

                  <View style={styles.timelineContent}>
                      <Text style={styles.timelineStatusTitle}>In Transit</Text>
                      <Text style={styles.timelineTime}>10:20 AM •</Text>
                      <Text style={styles.timelineDescription}>Helper is on the way</Text>
                  </View>
              </View>

              {/* Arrived */}
              <View style={[styles.timelineItem, { marginBottom: 40 }]}>
                  <View style={styles.timelineLeft}>
                      <View style={[styles.timelineIconContainer, styles.timelineIconInactive]}>
                          <AppIcon name="📍" size={12} color="#8E9EAF" />
                      </View>
                  </View>

                  <View style={styles.timelineContent}>
                      <Text style={styles.timelineStatusTitleInactive}>Arrived</Text>
                      <Text style={styles.timelineDescription}>Estimated in 8 mins</Text>
                  </View>
              </View>
          </View>
          
          <View style={{ height: 180 }} />
      </ScrollView>

      {/* Floating Bottom Section */}
      <View style={styles.bottomSection}>
          
          {/* Helper Card */}
          <View style={styles.peakingCard}>
              <View style={styles.helperAvatarCircle}>
                  <AppIcon name="👤" size={24} color="#00E5FF" />
              </View>

              <Text style={styles.helperLabel}>Your Helper</Text>
              <Text style={styles.helperName}>Sarah J.</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsWrapper}>
              <TouchableOpacity style={styles.messageButton} onPress={() => navigation.navigate('SeekerChat', { requestId })}>
                  <AppIcon name="💬" size={18} color="#000000" style={{ marginRight: 10 }} />
                  <Text style={styles.messageButtonText}>Message Helper</Text>
              </TouchableOpacity>

              
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancelRequest}>
                  <AppIcon name="⊗" size={18} color="#FF3B30" style={{ marginRight: 8 }} />
                  <Text style={styles.cancelButtonText}>Cancel Request</Text>
              </TouchableOpacity>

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 20,
    backgroundColor: '#050A13',
    zIndex: 10,
  },
  headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  headerIconButton: {
    padding: 8,
    backgroundColor: '#1E2532',
    borderRadius: 8,
    marginRight: 15,
  },
  headerIcon: {
    fontSize: 22,
    color: '#8E9EAF',
  },
  headerSubtitle: {
      color: '#00E5FF',
      fontSize: 12,
      fontWeight: 'bold',
      letterSpacing: 1,
      marginBottom: 2,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerIconButtonRight: {
      padding: 8,
  },
  headerIconInfo: {
      fontSize: 22,
      color: '#FFFFFF',
  },
  scrollContent: {
      paddingBottom: 20,
  },
  mapWrapper: {
      height: 280,
      marginHorizontal: 15,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
  },
  map: {
      ...StyleSheet.absoluteFillObject,
  },
  mapLoadingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: '#0A151A',
      justifyContent: 'center',
      alignItems: 'center',
  },
  mapLoadingText: {
      color: '#8E9EAF',
      marginTop: 12,
      fontSize: 13,
  },
  estimatedArrivalBadge: {
      position: 'absolute',
      top: 15,
      left: 15,
      backgroundColor: 'rgba(16, 21, 32, 0.92)',
      paddingVertical: 10,
      paddingHorizontal: 15,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#1E2532',
  },
  estimatedLabel: {
      color: '#8E9EAF',
      fontSize: 10,
      fontWeight: 'bold',
      letterSpacing: 1,
      marginBottom: 4,
  },
  estimatedTime: {
      color: '#00E5FF',
      fontSize: 16,
      fontWeight: 'bold',
  },
  statusSectionHeader: {
      paddingHorizontal: 25,
      marginTop: 30,
      marginBottom: 20,
  },
  liveStatusTitle: {
      color: '#8E9EAF',
      fontSize: 14,
      fontWeight: 'bold',
      letterSpacing: 2,
  },
  timelineContainer: {
      paddingHorizontal: 25,
  },
  timelineItem: {
      flexDirection: 'row',
      minHeight: 80,
  },
  timelineLeft: {
      alignItems: 'center',
      width: 30,
      marginRight: 20,
  },
  timelineIconContainer: {
      width: 24,
      height: 24,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2,
  },
  timelineIconActive: {
      backgroundColor: '#00E5FF',
  },
  timelineIconCurrent: {
      backgroundColor: '#0A0F1A',
      borderWidth: 2,
      borderColor: '#00E5FF',
  },
  timelineIconInactive: {
      backgroundColor: '#1E2532',
  },
  timelineIconText: {
      fontSize: 12,
      color: '#000000',
      fontWeight: 'bold',
  },
  timelineIconTextCurrent: {
      fontSize: 12,
      color: '#00E5FF',
  },
  timelineIconTextInactive: {
      fontSize: 10,
      color: '#8E9EAF',
  },
  timelineLineActive: {
      flex: 1,
      width: 2,
      backgroundColor: '#00E5FF',
      marginTop: -10, // Adjust depending on padding to connect dots
      marginBottom: -10,
      zIndex: 1,
  },
  timelineLineInactive: {
      flex: 1,
      width: 2,
      backgroundColor: '#1E2532',
      marginTop: -10,
      marginBottom: -10,
      zIndex: 1,
  },
  timelineContent: {
      flex: 1,
      paddingBottom: 35,
      paddingTop: 2,
  },
  timelineStatusTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 4,
  },
  textActive: {
      color: '#00E5FF',
  },
  timelineStatusTitleInactive: {
      color: '#6E7A8E',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 4,
  },
  timelineTime: {
      color: '#8E9EAF',
      fontSize: 13,
      marginBottom: 4,
  },
  timelineDescription: {
      color: '#8E9EAF',
      fontSize: 13,
      lineHeight: 18,
  },
  bottomSection: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 15,
  },
  peakingCard: {
      backgroundColor: '#0A151A',
      borderRadius: 16,
      padding: 15,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: -20, // Negative margin to tuck behind the buttons container
      zIndex: 1,
      paddingBottom: 35, // Extra padding to show above bottom section
  },
  helperAvatarCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#E2E8F0',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
  },
  helperAvatarText: {
      fontSize: 22,
  },
  helperLabel: {
      color: '#8E9EAF',
      fontSize: 12,
      marginRight: 10,
  },
  helperName: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: 'bold',
  },
  actionButtonsWrapper: {
      backgroundColor: '#050A13',
      paddingTop: 20,
      paddingBottom: Platform.OS === 'ios' ? 35 : 20,
      zIndex: 2, // Overlaps the peaking card
  },
  messageButton: {
      flexDirection: 'row',
      backgroundColor: '#00E5FF',
      paddingVertical: 18,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
  },
  messageButtonIcon: {
      fontSize: 18,
      marginRight: 10,
      color: '#000000',
  },
  messageButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: 'bold',
  },
  cancelButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
  },
  cancelButtonIcon: {
      fontSize: 16,
      color: '#FF3B30',
      marginRight: 8,
  },
  cancelButtonText: {
      color: '#FF3B30',
      fontSize: 15,
      fontWeight: 'bold',
  },
});

export default SeekerRequestTracking;
