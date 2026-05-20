import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Dimensions, Alert } from 'react-native';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { userService } from '../../services/userService';
import { useAuth } from '../../providers/AuthProvider';
import { getEffectiveRole } from '../../utils/adminAuth';
import { useCategories } from '../../hooks/useCategories';
import AppIcon from '../../components/AppIcon';

GoogleSignin.configure({
  webClientId: '730843177186-61ck0di3njc1ti2pa98vnohsgj7qf3d7.apps.googleusercontent.com',
});

const { width } = Dimensions.get('window');

const SignUpScreen = ({ navigation, route }) => {
  const role = route?.params?.role || 'seeker';
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { refreshProfile } = useAuth();
  const { categories } = useCategories();

  const defaultNotificationPreferences = categories.reduce((acc, cat) => {
    acc[cat.name] = true; // default to true
    return acc;
  }, {});

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }

    if (email.trim().toLowerCase() === 'adminhelpinghand@gmail.com') {
      Alert.alert(
        'Invalid Email', 
        'This email is invalid for Seeker or Helper accounts. Admin access has been moved to the Web Dashboard.'
      );
      return;
    }

    setIsLoading(true);

    const existingUser = await userService.getUserByEmail(email.trim());
    if (existingUser && existingUser.role !== 'admin') {
      if (existingUser.role !== role) {
        Alert.alert('Email Already in Use', `This email is already in use in ${existingUser.role}. Please use another email.`);
        setIsLoading(false);
        return;
      }
    }

    try {
      const auth = require('@react-native-firebase/auth').default;
      const credential = await auth().createUserWithEmailAndPassword(email.trim(), password);
      const firebaseUser = credential.user;
      
      // Update display name
      await firebaseUser.updateProfile({ displayName: fullName.trim() });

      // Determine effective role — admin email overrides the selected role
      const effectiveRole = getEffectiveRole(email, role);

      if (effectiveRole === 'admin') {
        Alert.alert(
          'Invalid Email', 
          'This email is invalid for Seeker or Helper accounts. Admin access has been moved to the Web Dashboard.'
        );
        await auth().signOut();
        setIsLoading(false);
        return;
      }

      // Save profile to Firestore with effective role
      await userService.createUser({
        id: firebaseUser.uid,
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        role: effectiveRole,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        notificationPreferences: defaultNotificationPreferences,
        visibility: 'everyone',
      });
      
      // 3. Refresh global profile state
      await refreshProfile();

      // No manual navigation needed - AppContent handles it
    } catch (error) {
      console.warn('SignUp error:', error);
      let errorMessage = 'An error occurred. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'An account with this email already exists.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak.';
      }
      Alert.alert('Sign Up Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      // Force account picker by signing out first
      await GoogleSignin.signOut().catch(() => {});
      const { data } = await GoogleSignin.signIn();
      
      const auth = require('@react-native-firebase/auth').default;
      const googleCredential = auth.GoogleAuthProvider.credential(data.idToken);
      const userCredential = await auth().signInWithCredential(googleCredential);
      const firebaseUser = userCredential.user;

      // Determine effective role — admin email overrides the selected role
      const effectiveRole = getEffectiveRole(firebaseUser?.email, role);

      if (effectiveRole === 'admin') {
        Alert.alert(
          'Invalid Email', 
          'This email is invalid for Seeker or Helper accounts. Admin access has been moved to the Web Dashboard.'
        );
        await auth().signOut();
        setIsLoading(false);
        return;
      }

      // Sync profile with Firestore
      if (firebaseUser) {
        const existingProfile = await userService.getUser(firebaseUser.uid);
        
        if (existingProfile && existingProfile.role && existingProfile.role !== 'admin' && existingProfile.role !== role) {
          Alert.alert('Email Already in Use', `This email is already in use in ${existingProfile.role}. Please use another email.`);
          await auth().signOut();
          setIsLoading(false);
          return;
        }
        
        const profileData = {
          id: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || data.user.name,
          profileImage: firebaseUser.photoURL || data.user.photo,
          role: effectiveRole, // Admin email overrides, otherwise keeps selected role
          updatedAt: Date.now(),
        };

        if (!existingProfile) {
          // New user from Google
          await userService.createUser({
            ...profileData,
            createdAt: Date.now(),
            notificationPreferences: defaultNotificationPreferences,
            visibility: 'everyone',
          });
        } else {
          // Update existing profile with latest Google info
          const updateData = {
            name: profileData.name,
            profileImage: profileData.profileImage,
          };
          
          // Also set the role if it's currently missing, set to generic 'user', or if admin email
          if (existingProfile.role === 'user' || !existingProfile.role || effectiveRole === 'admin') {
            updateData.role = effectiveRole;
          }
          
          await userService.updateUser(firebaseUser.uid, updateData);
        }
        
        // CRITICAL: Refresh the profile state in AuthProvider so AppContent navigates correctly
        await refreshProfile();
      }

      // No manual navigation needed - AppContent handles it
    } catch (error) {
      console.warn('Google SignUp error:', error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // operation in progress
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Google Play Services not available or outdated.');
      } else {
        Alert.alert('Sign Up Failed', 'An error occurred during Google Sign-In.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Back Button */}
          {navigation.canGoBack() && (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <AppIcon name="←" size={24} color="#00E5FF" />
            </TouchableOpacity>
          )}

          {/* Header */}
          <View style={styles.header}>
              <View style={styles.logoRow}>
                  <AppIcon name="🤝" size={24} color="#00E5FF" style={{marginRight: 10}} />
                  <Text style={styles.logoText}>Helping Hands</Text>
              </View>
            <Text style={styles.title}>Create <Text style={styles.titleAccent}>Account</Text></Text>
            <Text style={styles.subtitle}>Join the movement of kindness</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Full Name */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputContainer}>
                <AppIcon name="👤" size={18} color="#8E9EAF" style={{marginRight: 12}} />
                <TextInput
                  style={styles.input}
                  placeholder="John Doe"
                  placeholderTextColor="#3E4E5F"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <AppIcon name="📧" size={18} color="#8E9EAF" style={{marginRight: 12}} />
                <TextInput
                  style={styles.input}
                  placeholder="name@example.com"
                  placeholderTextColor="#3E4E5F"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputContainer}>
                <AppIcon name="🔒" size={18} color="#8E9EAF" style={{marginRight: 12}} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#3E4E5F"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <AppIcon name="👁️" size={18} color="#8E9EAF" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.inputContainer}>
                <AppIcon name="🛡️" size={18} color="#8E9EAF" style={{marginRight: 12}} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#3E4E5F"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPassword}
                />
              </View>
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity 
              style={[styles.signUpButton, isLoading && { opacity: 0.7 }]}
              onPress={handleSignUp}
              disabled={isLoading}
            >
                <Text style={styles.signUpButtonText}>{isLoading ? 'Creating Account...' : 'Sign Up'}</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
                <View style={styles.line} />
                <Text style={styles.dividerText}>OR SIGN UP WITH</Text>
                <View style={styles.line} />
            </View>

            {/* Social Logins */}
            <View style={styles.socialRow}>
                <TouchableOpacity 
                  style={[styles.socialButton, isLoading && { opacity: 0.7 }]}
                  onPress={handleGoogleSignUp}
                  disabled={isLoading}
                >
                    <AppIcon name="G" size={18} color="#FFFFFF" style={{marginRight: 10}} />
                    <Text style={styles.socialText}>Google</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton}>
                    <AppIcon name="" size={18} color="#FFFFFF" style={{marginRight: 10}} />
                    <Text style={styles.socialText}>Apple</Text>
                </TouchableOpacity>
            </View>

          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text 
                style={styles.loginLink}
                onPress={() => navigation.navigate('Login')}
              >
                Log In
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13', // Deep dark blue background
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 50,
  },
  backButton: {
    padding: 10,
    marginBottom: 20,
  },
  backIcon: {
    fontSize: 24,
    color: '#00E5FF',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoEmoji: {
    fontSize: 24,
    marginRight: 10,
  },
  logoText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  titleAccent: {
    color: '#00E5FF',
  },
  subtitle: {
    fontSize: 14,
    color: '#8E9EAF',
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  inputSection: {
    marginBottom: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    marginLeft: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0F1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E2532',
    paddingHorizontal: 15,
    height: 60,
  },
  inputIcon: {
    fontSize: 18,
    marginRight: 12,
    color: '#8E9EAF',
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  eyeIcon: {
    fontSize: 18,
    color: '#8E9EAF',
  },
  signUpButton: {
    width: '100%',
    height: 60,
    borderRadius: 15,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  signUpButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 0.5,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#1E2532',
  },
  dividerText: {
    marginHorizontal: 15,
    color: '#8E9EAF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  socialButton: {
    flex: 0.48,
    flexDirection: 'row',
    height: 60,
    borderRadius: 12,
    backgroundColor: '#0A0F1A',
    borderWidth: 1,
    borderColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialIcon: {
    fontSize: 18,
    marginRight: 10,
    color: '#FFFFFF',
  },
  socialText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#8E9EAF',
  },
  loginLink: {
    color: '#00E5FF',
    fontWeight: 'bold',
  },
});

export default SignUpScreen;
