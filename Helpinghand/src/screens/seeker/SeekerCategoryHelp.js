import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import AppIcon from '../../components/AppIcon';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { useAuth } from '../../providers/AuthProvider';
import { helpRequestService } from '../../services/helpRequestService';
import { locationService } from '../../services/locationService';
import { useCategories } from '../../hooks/useCategories';

const SeekerCategoryHelp = ({ navigation, route }) => {
  const { profile, loading: authLoading } = useAuth();
  const { categories } = useCategories();
  const initialCategory = route?.params?.category || 'Disaster Relief';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState('Low');
  const [loading, setLoading] = useState(false);
  const [gpsCoords, setGpsCoords] = useState(null);
  const [fetchingGps, setFetchingGps] = useState(false);

  const handleUseMyLocation = async () => {
    setFetchingGps(true);
    try {
      const granted = await locationService.requestLocationPermission();
      if (!granted) {
        Alert.alert('Permission Denied', 'Location permission is required to use this feature.');
        setFetchingGps(false);
        return;
      }
      const pos = await locationService.getCurrentPosition();
      if (pos) {
        setGpsCoords(pos);
        setLocation(`Lat: ${pos.latitude.toFixed(5)}, Lng: ${pos.longitude.toFixed(5)}`);
      } else {
        Alert.alert('Location Error', 'Could not get your location. Please type it manually.');
      }
    } catch (e) {
      console.warn('GPS error:', e);
      Alert.alert('GPS Error', 'Something went wrong while fetching your location. Please type it manually.');
    } finally {
      setFetchingGps(false);
    }
  };

  const handleSubmit = async () => {
    if (!profile?.id) {
        Alert.alert('Error', 'Please wait until your profile is connected.');
        return;
    }
    if (!description.trim() || !location.trim()) {
      Alert.alert('Missing Info', 'Please describe the problem and enter your location.');
      return;
    }
    setLoading(true);
    try {
      const requestId = `REQ-${Date.now()}`;
      await helpRequestService.createHelpRequest({
        id: requestId,
        seekerId: profile.id,
        userName: profile.name || 'Anonymous Seeker',
        category: selectedCategory,
        title: `${selectedCategory} Request`,
        description: description.trim(),
        location: {
          address: location.trim(),
          latitude: gpsCoords?.latitude ?? null,
          longitude: gpsCoords?.longitude ?? null,
        },
        urgency,
        status: 'PENDING',
        createdAt: Date.now(),
      });
      navigation.navigate('SeekerRequestConfirmation', { requestId });
    } catch (error) {
      console.warn('Request Creation Error:', error);
      Alert.alert('Submission Failed', error?.message || 'Could not create your request right now.');
    } finally {
      setLoading(false);
    }
  };



  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={24} color="#00E5FF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>New Help Request</Text>
        <View style={{ width: 38 }} /> {/* Placeholder to center title */}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Category Section */}
          <View style={styles.sectionHeader}>
            <AppIcon name="⊞" size={20} color="#00E5FF" style={{ marginRight: 10 }} />
            <Text style={styles.sectionTitle}>Select Category</Text>
          </View>

          <View style={styles.gridContainer}>
            {categories.map((cat, index) => {
              const isActive = selectedCategory === cat.name;
              return (
                <TouchableOpacity
                  key={cat.id || cat.name}
                  style={[styles.categoryCard, isActive && styles.categoryCardActive]}
                  activeOpacity={0.7}
                  onPress={() => setSelectedCategory(cat.name)}
                >
                  <View style={[styles.categoryIconCircle, isActive && styles.categoryIconCircleActive]}>
                    <AppIcon name={cat.icon} size={22} color={isActive ? '#000000' : '#FFFFFF'} />
                  </View>

                  <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryCardTitle, isActive && styles.textActive]} numberOfLines={1}>{cat.name}</Text>
                    <Text style={styles.categorySubText}>
                      {isActive ? 'Selected' : 'Tap to select'}
                    </Text>
                  </View>
                  {isActive && <View style={styles.activeIndicator} />}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Problem Description Section */}
          <View style={[styles.sectionHeader, { marginTop: 30 }]}>
            <AppIcon name="📝" size={20} color="#00E5FF" style={{ marginRight: 10 }} />
            <Text style={styles.sectionTitle}>Problem Description</Text>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textArea}
              multiline
              numberOfLines={4}
              placeholder="Please describe what happened and how the community can help you..."
              placeholderTextColor="#00E5FF" // Making placeholder slightly cyan tinted per design
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top" // Android fix
            />
          </View>

          {/* Location Section */}
          <View style={[styles.sectionHeader, { marginTop: 30 }]}>
            <AppIcon name="📍" size={20} color="#00E5FF" style={{ marginRight: 10 }} />
            <Text style={styles.sectionTitle}>Location</Text>
          </View>

          <View style={styles.locationInputContainer}>
            <AppIcon name="🗺️" size={16} color="#00E5FF" style={{ marginRight: 10 }} />
            <TextInput

              style={styles.locationInput}
              placeholder="Type address or select on map"
              placeholderTextColor="#00E5FF"
              value={location}
              onChangeText={setLocation}
            />
          </View>
          
          <TouchableOpacity
            style={[styles.gpsButton, gpsCoords && styles.gpsButtonActive]}
            onPress={handleUseMyLocation}
            disabled={fetchingGps}
          >
            {fetchingGps
              ? <ActivityIndicator color="#00E5FF" size="small" />
              : <AppIcon name="📡" size={16} color="#00E5FF" style={{ marginRight: 8 }} />
            }

            <Text style={styles.gpsButtonText}>
              {gpsCoords ? '✓ Map Centered on GPS' : 'Center Map on My Location'}
            </Text>
          </TouchableOpacity>

          <View style={styles.mapContainer}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={{
                latitude: gpsCoords?.latitude || 37.78825,
                longitude: gpsCoords?.longitude || -122.4324,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }}
              region={gpsCoords ? {
                latitude: gpsCoords.latitude,
                longitude: gpsCoords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              } : undefined}
              onPress={(e) => {
                const newCoords = e.nativeEvent.coordinate;
                setGpsCoords(newCoords);
                if (!location) {
                    setLocation(`Lat: ${newCoords.latitude.toFixed(5)}, Lng: ${newCoords.longitude.toFixed(5)}`);
                }
              }}
            >
              {gpsCoords && (
                <Marker
                  coordinate={gpsCoords}
                  title="Incident Location"
                  description="Help is needed here"
                  pinColor="#00E5FF"
                />
              )}
            </MapView>
          </View>

          {/* Urgency Level Section */}
          <View style={[styles.sectionHeader, { marginTop: 30 }]}>
            <AppIcon name="🔔" size={20} color="#00E5FF" style={{ marginRight: 10 }} />
            <Text style={styles.sectionTitle}>Urgency Level</Text>
          </View>

          
          <View style={styles.urgencyRow}>
            {['Low', 'Medium', 'High'].map((level) => {
              const isActive = urgency === level;
              return (
                <TouchableOpacity
                  key={level}
                  style={[styles.urgencyPill, isActive && styles.urgencyPillActive]}
                  onPress={() => setUrgency(level)}
                >
                  <Text style={[styles.urgencyText, isActive && styles.textActive]}>{level}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          
          <TouchableOpacity 
            style={[styles.emergencyButton, urgency === 'Emergency' && styles.emergencyButtonActive]}
            onPress={() => setUrgency('Emergency')}
          >
            <Text style={[styles.emergencyText, urgency === 'Emergency' && styles.textActive]}>Emergency</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Action Button */}
      <View style={styles.bottomSection}>
        <TouchableOpacity 
           style={styles.submitButton} 
           onPress={handleSubmit}
           disabled={loading}
        >
            {loading ? (
               <ActivityIndicator color="#000000" />
            ) : (
               <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                 <Text style={styles.submitButtonText}>Submit Request</Text>
                 <AppIcon name="→" size={18} color="#000000" style={{ marginLeft: 8 }} />
               </View>
            )}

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
    color: '#00E5FF',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 40,
  },
  sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15,
  },
  sectionIcon: {
      fontSize: 18,
      color: '#00E5FF',
      marginRight: 10,
  },
  sectionTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
  },
  gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
  },
  categoryCard: {
      width: '48.5%',
      backgroundColor: '#111827',
      borderRadius: 16,
      paddingVertical: 14,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      borderWidth: 1.5,
      borderColor: '#1F2937',
      position: 'relative',
  },
  categoryCardActive: {
      borderColor: '#00E5FF',
      backgroundColor: '#051A22',
  },
  categoryIconCircle: {
      width: 40,
      height: 40,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 10,
  },
  categoryIconCircleActive: {
      backgroundColor: '#00E5FF',
  },
  categoryCardIcon: {
      fontSize: 22,
  },
  categoryInfo: {
      flex: 1,
      justifyContent: 'center',
  },
  categoryCardTitle: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: 'bold',
  },
  categorySubText: {
      color: '#8E9EAF',
      fontSize: 9,
      marginTop: 2,
  },
  textActive: {
      color: '#00E5FF',
  },
  activeIndicator: {
      position: 'absolute',
      top: 6,
      right: 6,
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#00E5FF',
  },
  inputContainer: {
      backgroundColor: '#0A0F1A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#1E2532',
      padding: 15,
  },
  textArea: {
      color: '#FFFFFF',
      fontSize: 15,
      minHeight: 100,
      lineHeight: 22,
  },
  locationInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0A0F1A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#1E2532',
      paddingHorizontal: 15,
      paddingVertical: Platform.OS === 'ios' ? 15 : 5,
      marginBottom: 10,
  },
  locationInputIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  locationInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  mapContainer: {
    height: 200,
    marginTop: 15,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  gpsButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0A0F1A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#1E2532',
      paddingVertical: 12,
      paddingHorizontal: 15,
  },
  gpsButtonActive: {
      borderColor: '#00E5FF',
      backgroundColor: '#051A22',
  },
  gpsButtonIcon: {
      fontSize: 16,
      marginRight: 8,
  },
  gpsButtonText: {
      color: '#00E5FF',
      fontSize: 14,
      fontWeight: '600',
  },
  urgencyRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 15,
  },
  urgencyPill: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 14,
      backgroundColor: '#0A0F1A',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#1E2532',
      marginHorizontal: 4,
  },
  urgencyPillActive: {
      borderColor: '#00E5FF',
      backgroundColor: '#05313D',
  },
  urgencyText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
  },
  emergencyButton: {
      alignItems: 'center',
      paddingVertical: 16,
      backgroundColor: '#2A0808', // Dark translucent red
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#FF3B30',
      marginHorizontal: 4,
  },
  emergencyButtonActive: {
      backgroundColor: '#5C0F0F',
  },
  emergencyText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      letterSpacing: 1,
  },
  bottomSection: {
      paddingHorizontal: 20,
      paddingVertical: 20,
      backgroundColor: '#050A13',
      borderTopWidth: 1,
      borderTopColor: '#161B22',
      paddingBottom: Platform.OS === 'ios' ? 35 : 20,
  },
  submitButton: {
      backgroundColor: '#00E5FF',
      paddingVertical: 18,
      borderRadius: 12,
      alignItems: 'center',
  },
  submitButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: 'bold',
      letterSpacing: 1,
  },
});

export default SeekerCategoryHelp;
