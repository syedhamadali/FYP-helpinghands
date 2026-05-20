import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Dimensions, Alert } from 'react-native';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { userService } from '../../services/userService';
import { useAuth } from '../../providers/AuthProvider';
import { getEffectiveRole } from '../../utils/adminAuth';
import { adminService } from '../../services/adminService';
import { useCategories } from '../../hooks/useCategories';
import AppIcon from '../../components/AppIcon';

GoogleSignin.configure({
  webClientId: '730843177186-61ck0di3njc1ti2pa98vnohsgj7qf3d7.apps.googleusercontent.com',
});

const { width } = Dimensions.get('window');

const LoginScreen = ({ navigation, route }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { refreshProfile } = useAuth();
  const { categories } = useCategories();

  const defaultNotificationPreferences = categories.reduce((acc, cat) => {
    acc[cat.name] = true; // default to true
    return acc;
  }, {});

  // Get the selected role from route params if available
  const role = route?.params?.role || 'seeker';

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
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
    try {
      const auth = require('@react-native-firebase/auth').default;
      const userCredential = await auth().signInWithEmailAndPassword(email.trim(), password);
      const firebaseUser = userCredential.user;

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

      // Sync role to Firestore profile
      if (firebaseUser) {
        const currentProfile = await userService.getUser(firebaseUser.uid);
        
        if (currentProfile && currentProfile.role && currentProfile.role !== 'admin' && currentProfile.role !== role) {
          Alert.alert('Access Denied', `This email is already in use in ${currentProfile.role}. Please use another email.`);
          await auth().signOut();
          setIsLoading(false);
          return;
        }

        if (!currentProfile || currentProfile.role === 'user' || !currentProfile.role || effectiveRole === 'admin') {
          await userService.updateUser(firebaseUser.uid, {
            role: effectiveRole,
            updatedAt: Date.now()
          });
        }
      }

      // CRITICAL: Always refresh profile after email login so AppContent
      // navigates to the correct panel (matches Google login behavior)
      await refreshProfile();
      adminService.logSecurityEvent(
        'LOGIN_SUCCESS',
        `User signed in via email: ${email.trim()} (role: ${role})`,
        'success',
      ).catch(() => {});

      // No manual navigation needed here - AppContent handles it based on auth state
    } catch (error) {
      console.warn('Login error:', error);
      let errorMessage = 'An error occurred during login. Please try again.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please try again later.';
      }
      adminService.logSecurityEvent(
        'LOGIN_FAILED',
        `Failed login for ${email.trim()}: ${errorMessage}`,
        'warning',
      ).catch(() => {});
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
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
          Alert.alert('Access Denied', `This email is already in use in ${existingProfile.role}. Please use another email.`);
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
        adminService.logSecurityEvent(
          'GOOGLE_LOGIN_SUCCESS',
          `User signed in via Google: ${firebaseUser.email} (role: ${effectiveRole})`,
          'success',
        ).catch(() => {});
      }

      // No manual navigation needed - AppContent handles it
    } catch (error) {
      console.warn('Google Signin error:', error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled the login flow
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // operation (e.g. sign in) is in progress already
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Google Play Services not available or outdated.');
      } else {
        Alert.alert('Login Failed', error.message || 'An error occurred during Google Sign-In.');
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
        <View style={styles.content}>
          {/* Back Button */}
          {navigation.canGoBack() && (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <AppIcon name="←" size={24} color="#00E5FF" />
            </TouchableOpacity>
          )}

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>HELPING HANDS</Text>
            <Text style={styles.subtitle}>LOGIN TO YOUR ACCOUNT</Text>
            <View style={styles.roleBadge}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <AppIcon 
                  name={role === 'helper' ? '🤝' : '🔍'} 
                  size={16} 
                  color="#00E5FF" 
                  style={{marginRight: 6}} 
                />
                <Text style={styles.roleBadgeText}>{role === 'helper' ? 'Helper' : 'Seeker'}</Text>
              </View>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <View style={styles.inputContainer}>
                <AppIcon name="📧" size={22} color="#00E5FF" style={{marginRight: 15}} />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor="#8E9EAF"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <View style={styles.inputContainer}>
                <AppIcon name="🔒" size={22} color="#00E5FF" style={{marginRight: 15}} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="#8E9EAF"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <AppIcon name={showPassword ? '🙈' : '👁️'} size={20} color="#8E9EAF" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.forgotPassword}
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity 
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginButtonText}>{isLoading ? 'LOGGING IN...' : 'LOGIN'}</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>OR LOG IN WITH</Text>
              <View style={styles.line} />
            </View>

            {/* Google Login Button */}
            <TouchableOpacity 
              style={styles.googleButton}
              onPress={handleGoogleLogin}
              disabled={isLoading}
            >
              <AppIcon name="G" size={22} color="#FFFFFF" style={{marginRight: 10}} />
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.registerText}>
              Don't have an account?{' '}
              <Text 
                style={styles.registerLink}
                onPress={() => navigation.navigate('SignUp', { role })}
              >
                Register New Account
              </Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 0,
    padding: 10,
    zIndex: 10,
  },
  backIcon: {
    fontSize: 24,
    color: '#00E5FF',
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#00E5FF',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E9EAF',
    letterSpacing: 2,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 15,
  },
  roleBadge: {
    backgroundColor: '#0A1E2A',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#004C52',
  },
  roleBadgeText: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    width: '100%',
  },
  inputWrapper: {
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0F1A',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#1E2532',
    paddingHorizontal: 20,
    height: 65,
  },
  inputIcon: {
    fontSize: 22,
    marginRight: 15,
    color: '#00E5FF',
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
  },
  eyeIcon: {
    fontSize: 20,
    color: '#8E9EAF',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: '#00E5FF',
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    width: '100%',
    height: 65,
    borderRadius: 18,
    backgroundColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#005F6B',
    opacity: 0.7,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: 2,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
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
  googleButton: {
    flexDirection: 'row',
    width: '100%',
    height: 60,
    borderRadius: 15,
    backgroundColor: '#0A0F1A',
    borderWidth: 1,
    borderColor: '#1E2532',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIcon: {
    fontSize: 22,
    color: '#FFFFFF',
    marginRight: 10,
    fontWeight: 'bold',
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: '#8E9EAF',
  },
  registerLink: {
    color: '#00E5FF',
    fontWeight: 'bold',
  },
});

export default LoginScreen;
