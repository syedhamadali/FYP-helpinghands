import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Image, PermissionsAndroid } from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import { userService } from '../../services/userService';
import { storageService } from '../../services/storageService';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import firestore from '@react-native-firebase/firestore';
import { useCategories } from '../../hooks/useCategories';

const SeekerEditProfile = ({ navigation }) => {
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const [fullName, setFullName] = useState(profile?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone || '');
  const [emailAddress, setEmailAddress] = useState(profile?.email || '');
  const [homeAddress, setHomeAddress] = useState(profile?.address || '');
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(profile?.photoURL || null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [bio, setBio] = useState(profile?.bio || '');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.dateOfBirth || '');
  const [gender, setGender] = useState(profile?.gender || '');
  const [city, setCity] = useState(profile?.city || '');
  const [emergencyContact, setEmergencyContact] = useState(profile?.emergencyContact || '');
  
  const [selectedCategories, setSelectedCategories] = useState(profile?.preferredCategories || []);

  useEffect(() => {
    if (profile) {
      setFullName(profile.name || '');
      setPhoneNumber(profile.phone || '');
      setEmailAddress(profile.email || '');
      setHomeAddress(profile.address || '');
      setBio(profile.bio || '');
      setDateOfBirth(profile.dateOfBirth || '');
      setGender(profile.gender || '');
      setCity(profile.city || '');
      setEmergencyContact(profile.emergencyContact || '');
      setSelectedCategories(profile.preferredCategories || []);
      setProfileImage(profile.photoURL || null);
    }
  }, [profile]);
  const { categories } = useCategories();  const toggleCategory = (category) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const requestPermissions = async (type) => {
    if (Platform.OS === 'android') {
      try {
        let granted;
        if (type === 'camera') {
          granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
              title: 'Camera Permission',
              message: 'HelpingHand needs access to your camera to take a profile photo.',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );
        } else {
          const permission = Platform.Version >= 33 
            ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES 
            : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
          
          granted = await PermissionsAndroid.request(permission);
        }
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Permission request error:', err);
        return false;
      }
    }
    return true;
  };

  const handlePickImage = () => {
    Alert.alert('Profile Photo', 'Choose an option', [
      {
        text: 'Camera',
        onPress: async () => {
          const hasPermission = await requestPermissions('camera');
          if (!hasPermission) {
            Alert.alert('Permission Denied', 'Camera permission is required to take a photo.');
            return;
          }
          launchCamera({ mediaType: 'photo', quality: 0.7, maxWidth: 500, maxHeight: 500, saveToPhotos: true, includeBase64: true }, (response) => {
            if (response.assets?.[0]) {
              uploadImage(response.assets[0]);
            }
          });
        },
      },
      {
        text: 'Gallery',
        onPress: async () => {
          const hasPermission = await requestPermissions('gallery');
          if (!hasPermission) {
            Alert.alert('Permission Denied', 'Storage permission is required to access your gallery.');
            return;
          }
          launchImageLibrary({ mediaType: 'photo', quality: 0.7, maxWidth: 500, maxHeight: 500, includeBase64: true }, (response) => {
            if (response.assets?.[0]) {
              uploadImage(response.assets[0]);
            }
          });
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const uploadImage = async (imageAsset) => {
    if (!user?.uid || !imageAsset?.uri) return;
    
    setUploadingImage(true);
    try {
      const uid = user.uid;
      const fileName = `avatars/${uid}_${Date.now()}.jpg`;
      const downloadURL = await storageService.uploadFile(fileName, imageAsset.uri, imageAsset.base64);
      
      setProfileImage(downloadURL);
      await userService.updateUser(uid, { photoURL: downloadURL });
      await refreshProfile();
      Alert.alert('Success', 'Profile photo updated!');
    } catch (error) {
      console.error('UPLOAD ERROR:', error);
      let errorMsg = 'Could not upload your photo.';
      if (error.message && error.message.includes('bucket')) {
        errorMsg = 'Storage bucket not found. Please create a bucket named "assets" in Supabase.';
      }
      Alert.alert('Upload Failed', `${errorMsg}\n\nError: ${error.message || 'Unknown error'}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!user?.uid) {
        Alert.alert('Error', 'Profile not found. Please log in again.');
        return;
    }
    if (!fullName.trim() || loading) return;
    
    setLoading(true);
    try {
        await userService.updateUser(user.uid, {
            name: fullName,
            phone: phoneNumber,
            email: emailAddress,
            address: homeAddress.trim(),
            bio: bio.trim(),
            dateOfBirth: dateOfBirth.trim(),
            gender: gender,
            city: city.trim(),
            emergencyContact: emergencyContact.trim(),
            preferredCategories: selectedCategories,
            photoURL: profileImage,
        });
        await refreshProfile();
        Alert.alert('Success', 'Profile updated successfully!');
        navigation.goBack();
    } catch (error) {
        console.error('Update profile error:', error);
        Alert.alert('Update Failed', `Error: ${error?.message || 'Connection error'}`);
    } finally {
        setLoading(false);
    }
  };

  if (authLoading || (!profile && loading)) {
     return (
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color="#00E5FF" />
            <Text style={{ color: '#00E5FF', fontSize: 16, marginTop: 10 }}>Syncing Profile...</Text>
        </View>
     );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.avatarSection}>
            <View style={styles.avatarOutline}>
              <View style={styles.avatarCircle}>
                {uploadingImage ? (
                  <ActivityIndicator size="large" color="#00E5FF" />
                ) : profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>
                    {fullName ? fullName.substring(0, 2).toUpperCase() : '🧑🏻'}
                  </Text>
                )}
              </View>
              <TouchableOpacity style={styles.editAvatarButton} onPress={handlePickImage} disabled={uploadingImage}>
                <Text style={styles.editAvatarIcon}>📷</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.changePhotoText}>Change Profile Photo</Text>
            <Text style={styles.changePhotoSubtitle}>Update your public appearance</Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>FULL NAME</Text>
                <TextInput
                    style={styles.textInput}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PHONE NUMBER</Text>
                <TextInput
                    style={styles.textInput}
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    keyboardType="phone-pad"
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                <TextInput
                    style={styles.textInput}
                    value={emailAddress}
                    onChangeText={setEmailAddress}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>HOME ADDRESS</Text>
                <TextInput
                    style={styles.textInput}
                    value={homeAddress}
                    onChangeText={setHomeAddress}
                    placeholder="123 Main St"
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>CITY</Text>
                <TextInput
                    style={styles.textInput}
                    value={city}
                    onChangeText={setCity}
                    placeholder="Your city"
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>BIO / ABOUT ME</Text>
                <TextInput
                    style={[styles.textInput, { minHeight: 60 }]}
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Tell us a bit about yourself"
                    placeholderTextColor="#6E7A8E"
                    multiline
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>DATE OF BIRTH</Text>
                <TextInput
                    style={styles.textInput}
                    value={dateOfBirth}
                    onChangeText={setDateOfBirth}
                    placeholder="DD / MM / YYYY"
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
            
            {/* Gender Selector */}
            <View style={[styles.inputGroup, { marginTop: 20, marginBottom: 20 }]}>
                <Text style={styles.inputLabel}>GENDER</Text>
                <View style={styles.genderRow}>
                  {[
                    { value: 'male',   icon: '👨', label: 'Male'   },
                    { value: 'female', icon: '👩', label: 'Female' },
                    { value: 'other',  icon: '🧑', label: 'Other'  },
                  ].map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.genderPill, gender === opt.value && styles.genderPillActive]}
                      onPress={() => setGender(opt.value)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.genderPillIcon}>{opt.icon}</Text>
                      <Text style={[styles.genderPillText, gender === opt.value && styles.genderPillTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
            </View>
            <View style={styles.divider} />

            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>EMERGENCY CONTACT</Text>
                <TextInput
                    style={styles.textInput}
                    value={emergencyContact}
                    onChangeText={setEmergencyContact}
                    placeholder="Name & Phone"
                    placeholderTextColor="#6E7A8E"
                />
            </View>
            <View style={styles.divider} />
          </View>

          <View style={styles.categoriesSection}>
            <Text style={styles.inputLabel}>PREFERRED HELP CATEGORIES</Text>
            <View style={styles.categoriesGrid}>
              {categories.map((cat, index) => {
                const isSelected = selectedCategories.includes(cat.name);
                return (
                  <TouchableOpacity
                    key={cat.id || index}
                    style={[styles.categoryPill, isSelected && styles.categoryPillSelected]}
                    onPress={() => toggleCategory(cat.name)}
                  >
                    <Text style={[styles.categoryPillText, isSelected && styles.categoryPillTextSelected]}>
                      {cat.icon} {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.saveButton, loading && { opacity: 0.7 }]} 
            onPress={handleSave}
            disabled={loading}
          >
              <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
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
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarOutline: {
    padding: 3,
    borderRadius: 65,
    borderWidth: 2,
    borderColor: '#00E5FF',
    marginBottom: 15,
    position: 'relative',
  },
  avatarCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarText: {
    fontSize: 36,
    color: '#00E5FF',
    fontWeight: 'bold',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#050A13',
  },
  editAvatarIcon: {
    fontSize: 16,
    color: '#000000',
  },
  changePhotoText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  changePhotoSubtitle: {
    color: '#8E9EAF',
    fontSize: 14,
  },
  formSection: {
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 10,
    marginTop: 15,
  },
  inputLabel: {
    color: '#00E5FF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 10,
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E2532',
  },
  categoriesSection: {
    marginBottom: 30,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  categoryPill: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
    backgroundColor: 'transparent',
    marginRight: 10,
    marginBottom: 12,
  },
  categoryPillSelected: {
    borderColor: '#00E5FF',
    backgroundColor: '#05313D',
  },
  categoryPillText: {
    color: '#8E9EAF',
    fontSize: 14,
  },
  categoryPillTextSelected: {
    color: '#00E5FF',
    fontWeight: 'bold',
  },
  
  /* Gender selector */
  genderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
    backgroundColor: '#0D1520',
    marginRight: 8,
  },
  genderPillActive: {
    backgroundColor: 'rgba(0,229,255,0.12)',
    borderColor: '#00E5FF',
  },
  genderPillIcon: { fontSize: 18, marginRight: 6 },
  genderPillText: { color: '#8E9EAF', fontSize: 13, fontWeight: '600' },
  genderPillTextActive: { color: '#00E5FF' },
  
  bottomActions: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingVertical: 20,
      borderTopWidth: 1,
      borderTopColor: '#161B22',
      backgroundColor: '#050A13',
      paddingBottom: Platform.OS === 'ios' ? 35 : 20,
  },
  cancelButton: {
      flex: 1,
      paddingVertical: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#1E2532',
      borderRadius: 12,
      marginRight: 10,
  },
  cancelButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
  },
  saveButton: {
      flex: 2,
      paddingVertical: 16,
      alignItems: 'center',
      backgroundColor: '#00E5FF',
      borderRadius: 12,
  },
  saveButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: 'bold',
  },
});

export default SeekerEditProfile;
