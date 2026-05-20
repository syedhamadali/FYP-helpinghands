import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { locationService } from '../../services/locationService';
import { helpRequestService } from '../../services/helpRequestService';
import AppIcon from '../../components/AppIcon';

const DEFAULT_REGION = {
    latitude: 24.8607,
    longitude: 67.0011,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

const HelperTracking = ({ route, navigation }) => {
  const { requestId } = route?.params || {};
  const [request, setRequest] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requestId) return;
    
    setLoading(true);
    const unsubscribe = helpRequestService.subscribeToHelpRequest(requestId, (data) => {
      console.log('Tracking data received:', data?.status);
      if (data) {
        setRequest(data);
        if (data.location?.latitude && data.location?.longitude) {
          setRegion(prev => ({
            ...prev,
            latitude: data.location.latitude,
            longitude: data.location.longitude,
          }));
        }
      }
      setLoading(false);
    });

    const fetchLocation = async () => {
      const granted = await locationService.requestLocationPermission();
      if (granted) {
        const pos = await locationService.getCurrentPosition();
        if (pos) setUserLocation(pos);
      }
    };

    fetchLocation();
    return () => unsubscribe();
  }, [requestId]);

  if (loading) {
      return (
          <SafeAreaView style={styles.container}>
              <View style={styles.header}>
                <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation?.goBack()}>
                    <AppIcon name="←" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Loading Tracking...</Text>
                <View style={{ width: 40 }} />
              </View>
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <ActivityIndicator size="large" color="#00E5FF" />
                  <Text style={{ color: '#8E9EAF', marginTop: 15 }}>Fetching request status...</Text>
              </View>
          </SafeAreaView>
      );
  }

  const currentStatus = request?.status?.toUpperCase() || 'UNKNOWN';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation?.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help Request Tracking</Text>
        <TouchableOpacity style={styles.headerIconButton}>
          <AppIcon name="⋮" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Real Google Map Section */}
        <View style={styles.mapWrapper}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={region}
            showsUserLocation={true}
            showsMyLocationButton={true}
            onMapReady={() => setMapReady(true)}
          >
            {/* Helper's current location */}
            {userLocation && (
              <Marker
                coordinate={userLocation}
                title="You (Helper)"
                description="Your current location"
                pinColor="#00E5FF"
              />
            )}
            {/* Seeker / destination marker */}
            {request?.location?.latitude && request?.location?.longitude && (
              <Marker
                coordinate={{
                  latitude: request.location.latitude,
                  longitude: request.location.longitude,
                }}
                title="Seeker Location"
                description={request.location.address || 'Destination'}
                pinColor="#FF3B30"
              />
            )}
          </MapView>

          {/* Loading overlay */}
          {!mapReady && (
            <View style={styles.mapLoadingOverlay}>
              <ActivityIndicator size="large" color="#00E5FF" />
              <Text style={styles.mapLoadingText}>Loading map...</Text>
            </View>
          )}
        </View>

        {/* Current Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeaderRow}>
            <Text style={styles.statusCategory}>CURRENT STATUS</Text>
            <View style={styles.liveIndicator} />
          </View>
          <Text style={styles.statusMainText}>
            {currentStatus === 'ACCEPTED' ? 'Heading to Location' : 
             currentStatus === 'ARRIVED' ? 'Arrived at Location' :
             currentStatus === 'IN_PROGRESS' ? 'Task in Progress' : 
             currentStatus === 'COMPLETED' ? 'Task Completed' : `Status: ${request?.status || 'Unknown'}`}
          </Text>
          <Text style={styles.statusSubText}>Estimated arrival: 8 mins • 2.4 miles away</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          {currentStatus === 'ACCEPTED' && (
            <TouchableOpacity 
              style={styles.primaryActionButton}
              onPress={async () => {
                try {
                  await helpRequestService.updateHelpRequestStatus(requestId, 'ARRIVED');
                  Alert.alert('Status Updated', 'You have arrived at the location!');
                } catch (e) {
                  Alert.alert('Error', 'Failed to update status. Please try again.');
                }
              }}
            >
               <AppIcon name="📍" size={18} color="#000000" style={{ marginRight: 8 }} />
               <Text style={styles.primaryActionText}>Mark as Arrived</Text>
            </TouchableOpacity>
          )}
          {currentStatus === 'ARRIVED' && (
            <TouchableOpacity 
              style={styles.primaryActionButton}
              onPress={async () => {
                try {
                  await helpRequestService.updateHelpRequestStatus(requestId, 'IN_PROGRESS');
                  Alert.alert('Status Updated', 'Task started!');
                } catch (e) {
                  Alert.alert('Error', 'Failed to update status. Please try again.');
                }
              }}
            >
               <AppIcon name="🔧" size={18} color="#000000" style={{ marginRight: 8 }} />
               <Text style={styles.primaryActionText}>Start Task</Text>
            </TouchableOpacity>
          )}
          {currentStatus === 'IN_PROGRESS' && (
            <TouchableOpacity 
              style={styles.primaryActionButton}
              onPress={async () => {
                try {
                  await helpRequestService.updateHelpRequestStatus(requestId, 'COMPLETED');
                  Alert.alert('Success', 'Task marked as completed!');
                  navigation.goBack();
                } catch (e) {
                  Alert.alert('Error', 'Failed to update status.');
                }
              }}
            >
               <AppIcon name="✓" size={18} color="#000000" style={{ marginRight: 8 }} />
               <Text style={styles.primaryActionText}>Mark as Completed</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={styles.secondaryIconButton}
            onPress={() => navigation.navigate('HelperChat', { requestId, seekerName: request?.userName })}
          >
             <AppIcon name="💬" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryIconButton}>
             <AppIcon name="📞" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Timeline Section */}
        <View style={styles.timelineContainer}>
          
          {/* Step 1: Accepted */}
          <View style={styles.timelineStep}>
            <View style={styles.iconColumn}>
              <View style={styles.iconCircleCompleted}>
                <AppIcon name="✓" size={14} color="#00E5FF" />
              </View>
              <View style={styles.connectingLineCompleted} />
            </View>
            <View style={styles.contentColumn}>
              <Text style={styles.stepTitleCompleted}>Request Accepted</Text>
              <Text style={styles.stepTimeText}>Today, 10:30 AM</Text>
            </View>
          </View>

          {/* Step 2: Heading (Current) */}
          <View style={styles.timelineStep}>
            <View style={styles.iconColumn}>
              <View style={['ACCEPTED', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.iconCircleCompleted : styles.iconCircleActive}>
                <AppIcon name="➤" size={18} color={['ACCEPTED', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? "#00E5FF" : "#000000"} />
              </View>
              <View style={['ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.connectingLineCompleted : styles.connectingLinePending} />
            </View>
            <View style={styles.contentColumn}>
              <Text style={['ACCEPTED', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.stepTitleCompleted : styles.stepTitleActive}>Heading to Location</Text>
              <Text style={styles.stepTimeText}>In progress • Real-time tracking</Text>
            </View>
          </View>

          {/* Step 3: Arrived */}
          <View style={styles.timelineStep}>
            <View style={styles.iconColumn}>
              <View style={['ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.iconCircleCompleted : styles.iconCirclePending}>
                <AppIcon name="📍" size={14} color={['ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? "#00E5FF" : "#6e7a8e"} />
              </View>
              <View style={['IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.connectingLineCompleted : styles.connectingLinePending} />
            </View>
            <View style={styles.contentColumn}>
              <Text style={['ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.stepTitleCompleted : styles.stepTitlePending}>Arrived</Text>
              <Text style={styles.stepTimeText}>{request?.status === 'ARRIVED' ? 'You have arrived' : 'Waiting for arrival'}</Text>
            </View>
          </View>

          {/* Step 4: Work in Progress */}
          <View style={styles.timelineStep}>
            <View style={styles.iconColumn}>
              <View style={['IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.iconCircleActive : styles.iconCirclePending}>
                <AppIcon name="🔧" size={16} color={['IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? "#000000" : "#6e7a8e"} />
              </View>
              <View style={request?.status === 'COMPLETED' ? styles.connectingLineCompleted : styles.connectingLinePending} />
            </View>
            <View style={styles.contentColumn}>
              <Text style={['IN_PROGRESS', 'COMPLETED'].includes(request?.status) ? styles.stepTitleActive : styles.stepTitlePending}>Work in Progress</Text>
              <Text style={styles.stepTimeText}>{request?.status === 'IN_PROGRESS' ? 'Task is being performed' : 'Task not started'}</Text>
            </View>
          </View>

           {/* Step 5: Completed */}
           <View style={[styles.timelineStep, { marginBottom: 0 }]}>
            <View style={styles.iconColumn}>
              <View style={request?.status === 'COMPLETED' ? styles.iconCircleCompleted : styles.iconCirclePending}>
                <AppIcon name="★" size={14} color={request?.status === 'COMPLETED' ? "#00E5FF" : "#6e7a8e"} />
              </View>
            </View>
            <View style={styles.contentColumn}>
              <Text style={request?.status === 'COMPLETED' ? styles.stepTitleCompleted : styles.stepTitlePending}>Completed</Text>
              <Text style={styles.stepTimeText}>{request?.status === 'COMPLETED' ? 'Task finished' : ''}</Text>
            </View>
          </View>

        </View>

        {/* User Reference Card */}
        <TouchableOpacity style={styles.userRefCard}>
          <View style={styles.userRefLeft}>
            <View style={styles.userAvatar}>
               <Text style={styles.avatarInitial}>{request?.userName ? request.userName.substring(0,2).toUpperCase() : 'SK'}</Text>
            </View>
            <View>
              <Text style={styles.userNameRef}>{request?.userName || 'Seeker'}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AppIcon name="★" size={12} color="#00E5FF" style={{ marginRight: 4 }} />
                <Text style={styles.userRating}>{request?.userRating || '4.9'} Seeker Rating</Text>
              </View>
            </View>
          </View>
          <AppIcon name="›" size={24} color="#6e7a8e" />
        </TouchableOpacity>

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="❤️" size={20} color="#A0AABF" />
          <Text style={styles.navText}>Medical</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="🔧" size={20} color="#00E5FF" />
          <Text style={[styles.navText, styles.activeNavText]}>Repair</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="🏠" size={20} color="#A0AABF" />
          <Text style={styles.navText}>Shelter</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="🍽️" size={20} color="#A0AABF" />
          <Text style={styles.navText}>Food</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="🚗" size={20} color="#A0AABF" />
          <Text style={styles.navText}>Transport</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F1A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 25,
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
    paddingHorizontal: 15,
    paddingBottom: 30,
  },
  mapWrapper: {
    height: 240,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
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
  statusCard: {
    backgroundColor: '#161B22',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
    marginBottom: 20,
  },
  statusHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusCategory: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00E5FF',
  },
  statusMainText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statusSubText: {
    color: '#A0AABF',
    fontSize: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    marginBottom: 35,
  },
  primaryActionButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#00E5FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    marginRight: 10,
  },
  primaryActionIcon: {
    color: '#000000',
    fontSize: 16,
    marginRight: 8,
    fontWeight: 'bold',
  },
  primaryActionText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryIconButton: {
    width: 52,
    height: 52,
    backgroundColor: '#1E2532',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  secondaryIcon: {
    color: '#FFFFFF',
    fontSize: 20,
  },
  timelineContainer: {
    marginBottom: 40,
    paddingLeft: 10,
  },
  timelineStep: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  iconColumn: {
    alignItems: 'center',
    marginRight: 20,
  },
  iconCircleCompleted: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0F2932',
    borderWidth: 2,
    borderColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  iconCircleActive: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    marginTop: -4,
  },
  iconCirclePending: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#161B22',
    borderWidth: 1,
    borderColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  iconInner: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  iconInnerActive: {
    color: '#000000',
    fontSize: 18,
    transform: [{ rotate: '-45deg' }],
  },
  iconInnerPending: {
    color: '#6e7a8e',
    fontSize: 14,
  },
  connectingLineCompleted: {
    width: 2,
    height: 40,
    backgroundColor: '#00E5FF',
    marginTop: -5,
    marginBottom: -5,
  },
  connectingLinePending: {
    width: 2,
    height: 40,
    backgroundColor: '#30363D',
    marginTop: -5,
    marginBottom: -5,
  },
  contentColumn: {
    flex: 1,
    paddingBottom: 30,
  },
  stepTitleCompleted: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stepTitleActive: {
    color: '#00E5FF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stepTitlePending: {
    color: '#6e7a8e',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  stepTimeText: {
    color: '#8E9EAF',
    fontSize: 12,
  },
  userRefCard: {
    backgroundColor: '#101520',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  userRefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarInitial: {
    color: '#A0AABF',
    fontWeight: 'bold',
  },
  userNameRef: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userRating: {
    color: '#00E5FF',
    fontSize: 12,
  },
  chevronRight: {
    color: '#6e7a8e',
    fontSize: 24,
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
  activeNavText: {
    color: '#00E5FF',
  },
});

export default HelperTracking;
