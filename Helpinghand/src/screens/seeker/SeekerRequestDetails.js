import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator, Alert } from 'react-native';
import AppIcon from '../../components/AppIcon';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { helpRequestService } from '../../services/helpRequestService';
import { useAuth } from '../../providers/AuthProvider';
import { useCategories } from '../../hooks/useCategories';

const SeekerRequestDetails = ({ route, navigation }) => {
  const { requestId } = route.params || {};
  const [requestData, setRequestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState({
    latitude: 24.8607,
    longitude: 67.0011,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const { categories } = useCategories();

  useEffect(() => {
    if (!requestId) {
        setLoading(false);
        return;
    }
    const unsubscribe = helpRequestService.subscribeToHelpRequest(requestId, (data) => {
        setRequestData(data);
        if (data?.location?.latitude && data?.location?.longitude) {
          setRegion({
            latitude: data.location.latitude,
            longitude: data.location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        }
        setLoading(false);
    });
    return () => unsubscribe();
  }, [requestId]);

  const handleCancelRequest = async () => {
    Alert.alert(
      "Cancel Request",
      "Are you sure you want to cancel this request?",
      [
        { text: "No", style: "cancel" },
        { text: "Yes", onPress: async () => {
             await helpRequestService.updateHelpRequestStatus(requestId, 'CANCELLED');
             navigation.goBack();
          } 
        }
      ]
    );
  };

  if (loading) {
      return (
          <SafeAreaView style={styles.container}>
              <View style={styles.header}>
                  <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
                      <AppIcon name="←" size={24} color="#00E5FF" />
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
                    <AppIcon name="←" size={24} color="#00E5FF" />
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

  const { title, description, category, status, location, helperId, helperName } = requestData;
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>REQUEST DETAILS</Text>
        <TouchableOpacity style={styles.headerIconButtonMore}>
          <AppIcon name="⋮" size={24} color="#FFFFFF" />
        </TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Status Card */}
          <View style={styles.statusCard}>
              <View>
                  <Text style={styles.statusLabel}>CURRENT STATUS</Text>
                  <Text style={styles.statusValue}>{status}</Text>
              </View>
              <View style={styles.refreshIconContainer}>
                  <AppIcon name="🔄" size={16} color="#00E5FF" />
              </View>

          </View>

          {/* Category Info */}
          <View style={styles.categoryInfoContainer}>
              <View style={styles.categoryIconSquare}>
                  <AppIcon name={categories.find(c => c.name === category)?.icon || '🧰'} size={24} color="#00E5FF" />
              </View>

              <View style={styles.categoryTextContainer}>
                  <Text style={styles.categoryTitle}>{category || 'General'}</Text>
                  <Text style={styles.categorySubtitle}>{title}</Text>
              </View>
          </View>

          {/* Description */}
          <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>DESCRIPTION</Text>
              <Text style={styles.descriptionText}>
                {description}
              </Text>
          </View>

          {/* Location */}
          <View style={styles.sectionContainer}>
              <View style={styles.locationHeaderRow}>
                  <Text style={styles.sectionLabel}>LOCATION</Text>
                  <Text style={styles.distanceText}>{location?.address || 'Location provided'}</Text>
              </View>
              {/* Real Map — shows pin if GPS coords are stored */}
              <View style={styles.mapWrapper}>
                <MapView
                  provider={PROVIDER_GOOGLE}
                  style={styles.map}
                  region={region}
                  scrollEnabled={true}
                  zoomEnabled={true}
                  showsUserLocation={true}
                >
                  {location?.latitude && location?.longitude && (
                    <Marker
                      coordinate={{ latitude: location.latitude, longitude: location.longitude }}
                      title="Request Location"
                      description={location.address}
                      pinColor="#FF3B30"
                    />
                  )}
                </MapView>
              </View>
          </View>

          {/* Assigned Helper */}
          {helperId ? (
              <View style={styles.sectionContainer}>
                  <Text style={styles.sectionLabel}>ASSIGNED HELPER</Text>
                  <View style={styles.helperCard}>
                      <View style={styles.helperAvatarContainer}>
                          <View style={styles.helperAvatarCircle}>
                              <AppIcon name="👤" size={30} color="#00E5FF" />
                          </View>

                      </View>
                      <View style={styles.helperInfoCenter}>
                          <Text style={styles.helperName}>{helperName || 'Helper'}</Text>
                          <View style={styles.helperRatingRow}>
                              <AppIcon name="⭐" size={12} color="#FFC107" style={{ marginRight: 6 }} />
                              <Text style={styles.helperRatingText}>Helper assigned</Text>
                          </View>

                      </View>
                      <View style={styles.verifiedIconContainer}>
                          <AppIcon name="✓" size={24} color="#00E5FF" />
                      </View>

                  </View>
              </View>
          ) : (
              <View style={styles.sectionContainer}>
                  <Text style={styles.sectionLabel}>ASSIGNED HELPER</Text>
                  <Text style={{color: '#8E9EAF', fontStyle: 'italic'}}>Waiting for a helper to accept...</Text>
              </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
              {(helperId || status === 'PENDING') && (
                  <TouchableOpacity style={styles.chatButton} onPress={() => navigation.navigate('SeekerChat', { requestId })}>
                      <AppIcon name="💬" size={18} color="#000000" style={{ marginRight: 10 }} />
                      <Text style={styles.chatButtonText}>Chat {helperId ? 'with Helper' : 'Room'}</Text>
                  </TouchableOpacity>

              )}
              
              {(status === 'PENDING' || status === 'ACCEPTED') && (
                  <TouchableOpacity style={styles.cancelButton} onPress={handleCancelRequest}>
                      <Text style={styles.cancelButtonText}>Cancel Request</Text>
                  </TouchableOpacity>
              )}

              {status === 'COMPLETED' && helperId && !requestData.isReviewed && (
                  <TouchableOpacity 
                    style={styles.reviewButton} 
                    onPress={() => navigation.navigate('SeekerRateHelper', { 
                        targetUserId: helperId, 
                        requestId, 
                        helperName: helperName || 'Helper' 
                    })}
                  >
                      <AppIcon name="⭐" size={18} color="#000000" style={{ marginRight: 10 }} />
                      <Text style={styles.reviewButtonText}>Rate & Review Helper</Text>
                  </TouchableOpacity>

              )}
              
              {status === 'COMPLETED' && requestData.isReviewed && (
                  <View style={styles.reviewedContainer}>
                      <Text style={styles.reviewedText}>✓ You have reviewed this service. Thank you!</Text>
                  </View>
              )}
          </View>

      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerDashboard')}>
          <AppIcon name="🏠" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="📋" size={24} color="#00E5FF" active={true} />
          <Text style={[styles.navText, styles.activeNavText]}>DETAILS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <AppIcon name="🔍" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>EXPLORE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('SeekerProfile')}>
          <AppIcon name="👤" size={24} color="#8E9EAF" />
          <Text style={styles.navText}>PROFILE</Text>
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
  headerIconButtonMore: {
      padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 100,
  },
  statusCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#0A151A', // Dark bluish container
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#05313D',
      padding: 20,
      marginBottom: 25,
      shadowColor: '#00E5FF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 5,
  },
  statusLabel: {
      color: '#8E9EAF',
      fontSize: 11,
      fontWeight: 'bold',
      letterSpacing: 1,
      marginBottom: 6,
  },
  statusValue: {
      color: '#00E5FF',
      fontSize: 18,
      fontWeight: 'bold',
  },
  refreshIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#05313D',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#00E5FF',
  },
  refreshIcon: {
      fontSize: 16,
      color: '#00E5FF',
  },
  categoryInfoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 30,
  },
  categoryIconSquare: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: '#05313D',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
  },
  categoryIcon: {
      fontSize: 24,
      color: '#00E5FF',
  },
  categoryTextContainer: {
      flex: 1,
  },
  categoryTitle: {
      color: '#FFFFFF',
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 4,
  },
  categorySubtitle: {
      color: '#8E9EAF',
      fontSize: 14,
  },
  sectionContainer: {
      marginBottom: 30,
  },
  sectionLabel: {
      color: '#8E9EAF',
      fontSize: 12,
      fontWeight: 'bold',
      letterSpacing: 1.5,
      marginBottom: 15,
  },
  descriptionText: {
      color: '#B0B8C4',
      fontSize: 15,
      lineHeight: 24,
  },
  locationHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
  },
  distanceText: {
      color: '#00E5FF',
      fontSize: 13,
      fontWeight: 'bold',
  },
  mapWrapper: {
      height: 180,
      borderRadius: 16,
      overflow: 'hidden',
  },
  map: {
      ...StyleSheet.absoluteFillObject,
  },
  helperCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#101520',
      borderWidth: 1,
      borderColor: '#1E2532',
      borderRadius: 16,
      padding: 15,
  },
  helperAvatarContainer: {
      marginRight: 15,
  },
  helperAvatarCircle: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: '#FAD8CA',
      justifyContent: 'center',
      alignItems: 'center',
  },
  helperAvatarIcon: {
      fontSize: 30,
  },
  helperInfoCenter: {
      flex: 1,
  },
  helperName: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 6,
  },
  helperRatingRow: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  helperStar: {
      fontSize: 12,
      color: '#FFC107',
      marginRight: 6,
  },
  helperRatingText: {
      color: '#8E9EAF',
      fontSize: 13,
  },
  verifiedIconContainer: {
      width: 28,
      height: 28,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
  },
  verifiedIcon: {
      fontSize: 24,
      color: '#00E5FF',
  },
  actionButtonsContainer: {
      marginTop: 10,
  },
  chatButton: {
      flexDirection: 'row',
      width: '100%',
      backgroundColor: '#00E5FF',
      paddingVertical: 18,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 15,
  },
  chatButtonIcon: {
      fontSize: 18,
      marginRight: 10,
      color: '#000000',
  },
  chatButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: 'bold',
  },
  cancelButton: {
      width: '100%',
      paddingVertical: 18,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#1E2532',
      backgroundColor: '#0A0F1A',
  },
  cancelButtonText: {
      color: '#8E9EAF',
      fontSize: 16,
      fontWeight: 'bold',
  },
  reviewButton: {
      flexDirection: 'row',
      width: '100%',
      backgroundColor: '#FFC107',
      paddingVertical: 18,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10,
  },
  reviewButtonIcon: {
      fontSize: 18,
      marginRight: 10,
      color: '#000000',
  },
  reviewButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: 'bold',
  },
  reviewedContainer: {
      backgroundColor: 'rgba(0, 229, 255, 0.1)',
      paddingVertical: 15,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 10,
      borderWidth: 1,
      borderColor: 'rgba(0, 229, 255, 0.3)',
  },
  reviewedText: {
      color: '#00E5FF',
      fontSize: 14,
      fontWeight: '500',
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
    letterSpacing: 1,
  },
  activeNavText: {
    color: '#00E5FF',
  },
});

export default SeekerRequestDetails;
