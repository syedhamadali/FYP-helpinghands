import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useAuth } from '../../providers/AuthProvider';
import { helpRequestService } from '../../services/helpRequestService';
import { locationService } from '../../services/locationService';

const HelperRequestDetail = ({ route, navigation }) => {
  const { requestId } = route?.params || {};
  const { profile } = useAuth();
  const [requestData, setRequestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [helperLocation, setHelperLocation] = useState(null);
  const [region, setRegion] = useState({
    latitude: 24.8607,
    longitude: 67.0011,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    let unsubscribe;
    if (requestId) {
      unsubscribe = helpRequestService.subscribeToHelpRequest(requestId, (data) => {
        if (data) {
          setRequestData(data);
          if (data.location?.latitude && data.location?.longitude) {
            setRegion(prev => ({
              ...prev,
              latitude: data.location.latitude,
              longitude: data.location.longitude,
            }));
          }
        } else {
          setRequestData(null);
          if (!loading) {
            Alert.alert('Not Found', 'This request is no longer available.');
            navigation.goBack();
          }
        }
        setLoading(false);
      });
    }

    const fetchHelperLocation = async () => {
      const granted = await locationService.requestLocationPermission();
      if (granted) {
        const pos = await locationService.getCurrentPosition();
        if (pos) setHelperLocation(pos);
      }
    };

    fetchHelperLocation();
    return () => unsubscribe && unsubscribe();
  }, [requestId, loading, navigation]);

  const handleAccept = async () => {
    if (!profile || !profile.id) {
      Alert.alert('Error', 'Your profile could not be loaded. Please try logging in again.');
      return;
    }

    if (!requestId) {
      Alert.alert('Error', 'Invalid request ID.');
      return;
    }

    Alert.alert(
      "Accept Request",
      "Are you sure you want to accept this request?",
      [
        { text: "No", style: "cancel" },
        { 
          text: "Yes", 
          onPress: async () => {
            const hId = profile?.id || profile?.uid;
            const hName = profile?.name || profile?.displayName || 'Helper';
            
            if (!hId) {
              Alert.alert('Error', 'Could not identify your account. Please log out and log in again.');
              return;
            }

            setIsAccepting(true);
            try {
              console.log('Accepting request:', requestId, 'with helper:', hId);
              await helpRequestService.updateHelpRequest(requestId, {
                status: 'ACCEPTED',
                helperId: hId,
                helperName: hName,
                acceptedAt: Date.now()
              });
              
              Alert.alert(
                'Success', 
                'You have accepted this request!',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
              );
            } catch (error) {
              console.error('Error accepting request:', error);
              Alert.alert('Error', 'Failed to accept request. ' + (error.message || 'Please try again.'));
            } finally {
              setIsAccepting(false);
            }
          } 
        }
      ]
    );
  };

  const handleCancel = async () => {
    Alert.alert(
      "Cancel/Reject",
      "Are you sure you want to cancel/reject this request?",
      [
        { text: "No", style: "cancel" },
        { text: "Yes", onPress: async () => {
             if (requestData?.helperId === profile.id) {
               await helpRequestService.updateHelpRequest(requestId, {
                   status: 'PENDING',
                   helperId: null,
                   helperName: null
               });
             }
             navigation.goBack();
          } 
        }
      ]
    );
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      await helpRequestService.updateHelpRequestStatus(requestId, newStatus);
      if (newStatus === 'COMPLETED') {
        Alert.alert('Congratulations!', 'You have completed this task. Thank you for your help!');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update status. Please try again.');
    }
  };

  if (loading) {
      return (
          <SafeAreaView style={styles.container}>
              <View style={styles.header}>
                  <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
                      <Text style={styles.headerIcon}>←</Text>
                  </TouchableOpacity>
                  <Text style={styles.headerTitle}>LOADING...</Text>
                  <View style={{ width: 40 }} />
              </View>
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <ActivityIndicator size="large" color="#00E5FF" />
              </View>
          </SafeAreaView>
      );
  }

  if (!requestData) {
     return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.headerIcon}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>NOT FOUND</Text>
                <View style={{ width: 40 }} />
            </View>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#fff' }}>Request not found.</Text>
            </View>
        </SafeAreaView>
     );
  }

  const { title, description, category, status, location, userName, urgency } = requestData;

  const isAccepted = ['ACCEPTED', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED'].includes(status);
  const isMine = requestData.helperId === profile.id;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Details</Text>
        <TouchableOpacity style={styles.headerIconButton}>
          <Text style={styles.headerIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* User Card */}
        <View style={styles.userSection}>
          <View style={styles.avatarOutline}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{userName ? userName.substring(0,2).toUpperCase() : 'SK'}</Text>
            </View>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userName || 'Seeker'}</Text>
            <View style={styles.badgeRow}>
              <Text style={styles.verifiedIcon}>✓</Text>
              <Text style={styles.verifiedText}>Verified Seeker</Text>
            </View>
          </View>

          {(isAccepted || status === 'PENDING') && (
              <TouchableOpacity style={styles.chatButton} onPress={() => navigation.navigate('HelperChat', { requestId, seekerName: userName || 'Seeker' })}>
                <Text style={styles.chatIcon}>💬</Text>
              </TouchableOpacity>
          )}
        </View>

        {/* Tags */}
        <View style={styles.tagsContainer}>
          {urgency === 'High' && (
              <View style={styles.tagUrgent}>
                <Text style={styles.tagUrgentText}>! URGENT</Text>
              </View>
          )}
          <View style={styles.tagDelivery}>
            <Text style={styles.tagDeliveryIcon}>🏷️</Text>
            <Text style={styles.tagDeliveryText}>{category?.toUpperCase() || 'GENERAL'}</Text>
          </View>
        </View>

        {/* Request Details Content */}
        <View style={styles.contentSection}>
          <Text style={styles.requestTitle}>{title}</Text>
          <Text style={styles.requestDescription}>
            {description}
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>📝</Text>
            <Text style={styles.statLabel}>Status</Text>
            <Text style={[styles.statValue, { fontSize: 13, marginTop: 4 }]}>{status}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>🕒</Text>
            <Text style={styles.statLabel}>Posted</Text>
            <Text style={[styles.statValue, { fontSize: 13, marginTop: 4 }]}>
                {new Date(requestData.createdAt).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>📍</Text>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>N/A</Text>
          </View>
        </View>

        {/* Location Section */}
        <View style={styles.locationSection}>
          <View style={styles.locationHeaderRow}>
            <Text style={styles.locationTitle}>Location</Text>
            <TouchableOpacity>
              <Text style={styles.getDirectionsText}>{location?.address}</Text>
            </TouchableOpacity>
          </View>
          
          {/* Real Google Map */}
          <View style={styles.mapContainer}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              region={region}
              showsUserLocation={true}
              showsMyLocationButton={true}
            >
              {/* Seeker's Location */}
              {location?.latitude && location?.longitude && (
                <Marker
                  coordinate={{
                    latitude: location.latitude,
                    longitude: location.longitude,
                  }}
                  title="Destination"
                  description={location.address}
                  pinColor="#FF3B30"
                />
              )}

              {/* Helper's Current Location */}
              {helperLocation && (
                <Marker
                  coordinate={helperLocation}
                  title="Your Location"
                  pinColor="#00E5FF"
                />
              )}
            </MapView>
          </View>
        </View>
        
        {/* Spacer for bottom pinned content */}
        <View style={{height: 120}} />
      </ScrollView>

      {/* Bottom Actions Content */}
      <View style={styles.bottomActions}>
         {!isAccepted && status === 'PENDING' && (
             <TouchableOpacity 
               style={[styles.acceptButton, isAccepting && { opacity: 0.7 }]} 
               onPress={handleAccept}
               disabled={isAccepting}
             >
               {isAccepting ? (
                 <ActivityIndicator color="#000" size="small" />
               ) : (
                 <Text style={styles.acceptButtonText}>Accept Request</Text>
               )}
             </TouchableOpacity>
         )}
         
         {isAccepted && !isMine && (
             <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                 <Text style={{ color: '#8E9EAF', fontSize: 16 }}>This request has been accepted by someone else.</Text>
             </View>
         )}

         {isMine && isAccepted && (
              <View style={{ marginBottom: 15 }}>
                  {status === 'ACCEPTED' && (
                      <TouchableOpacity 
                        style={styles.acceptButton} 
                        onPress={() => handleUpdateStatus('ARRIVED')}
                      >
                        <Text style={styles.acceptButtonText}>MARK AS ARRIVED</Text>
                      </TouchableOpacity>
                  )}
                  {status === 'ARRIVED' && (
                      <TouchableOpacity 
                        style={styles.acceptButton} 
                        onPress={() => handleUpdateStatus('IN_PROGRESS')}
                      >
                        <Text style={styles.acceptButtonText}>START TASK</Text>
                      </TouchableOpacity>
                  )}
                  {status === 'IN_PROGRESS' && (
                      <TouchableOpacity 
                        style={styles.acceptButton} 
                        onPress={() => handleUpdateStatus('COMPLETED')}
                      >
                        <Text style={styles.acceptButtonText}>MARK AS COMPLETED</Text>
                      </TouchableOpacity>
                  )}
                  
                  <View style={styles.secondaryActionsRow}>
                    <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('HelperChat', { requestId, seekerName: userName })}>
                      <Text style={styles.secondaryButtonIcon}>💬</Text>
                      <Text style={styles.secondaryButtonText}>Message</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('HelperTracking', { requestId })}>
                      <Text style={styles.secondaryButtonIcon}>📍</Text>
                      <Text style={styles.secondaryButtonText}>Track</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.secondaryButtonBlack} onPress={handleCancel}>
                      <Text style={styles.secondaryButtonIcon}>✕</Text>
                      <Text style={styles.secondaryButtonTextDark}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
              </View>
         )}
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
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#161B22',
    paddingBottom: 20,
  },
  avatarOutline: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#30363D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#A0AABF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedIcon: {
    fontSize: 12,
    color: '#00E5FF',
    marginRight: 4,
  },
  verifiedText: {
    color: '#8E9EAF',
    fontSize: 12,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#30363D',
  },
  chatIcon: {
    fontSize: 18,
    color: '#00E5FF',
  },
  tagsContainer: {
    flexDirection: 'row',
    marginBottom: 25,
  },
  tagUrgent: {
    backgroundColor: '#331520',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FF3B30',
    marginRight: 10,
  },
  tagUrgentText: {
    color: '#FF3B30',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  tagDelivery: {
    flexDirection: 'row',
    backgroundColor: '#0F2932',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#00E5FF',
    alignItems: 'center',
  },
  tagDeliveryIcon: {
    fontSize: 10,
    marginRight: 4,
  },
  tagDeliveryText: {
    color: '#00E5FF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  contentSection: {
    marginBottom: 25,
  },
  requestTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  requestDescription: {
    fontSize: 14,
    color: '#A0AABF',
    lineHeight: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#050A13',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#161B22',
  },
  statIcon: {
    fontSize: 20,
    color: '#00E5FF',
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E9EAF',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  locationSection: {
    marginBottom: 20,
  },
  locationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  getDirectionsText: {
    fontSize: 14,
    color: '#00E5FF',
    fontWeight: '500',
  },
  mapContainer: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#050A13',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: Platform.OS === 'ios' ? 35 : 20,
    borderTopWidth: 1,
    borderTopColor: '#161B22',
    // shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 20,
  },
  acceptButton: {
    backgroundColor: '#00E5FF',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  acceptButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#1E2532', // slightly lighter dark
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  secondaryButtonBlack: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#0A0F1A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#161B22',
  },
  secondaryButtonIcon: {
    fontSize: 14,
    marginRight: 8,
    color: '#A0AABF',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  secondaryButtonTextDark: {
    color: '#8E9EAF',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default HelperRequestDetail;
