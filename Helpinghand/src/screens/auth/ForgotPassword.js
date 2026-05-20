import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { authService } from '../../services/authService';
import AppIcon from '../../components/AppIcon';

const ForgotPassword = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      Alert.alert('Missing Email', 'Please enter your email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (trimmedEmail.toLowerCase() === 'adminhelpinghand@gmail.com') {
      Alert.alert(
        'Invalid Email', 
        'This email is invalid for Seeker or Helper accounts. Admin access has been moved to the Web Dashboard.'
      );
      return;
    }

    setIsLoading(true);
    try {
      // Check if user is an admin in Firestore before sending reset
      const { userService } = require('../../services/userService');
      const profile = await userService.getUserByEmail(trimmedEmail.toLowerCase());
      if (profile && profile.role === 'admin') {
        Alert.alert(
          'Invalid Email', 
          'This email is invalid for Seeker or Helper accounts. Admin access has been moved to the Web Dashboard.'
        );
        setIsLoading(false);
        return;
      }
      
      await authService.resetPassword(trimmedEmail);
      Alert.alert('Email Sent', 'A password reset link has been sent to your email.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.warn('Password reset error:', error);
      let errorMessage = 'An error occurred. Please try again.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address.';
      }
      Alert.alert('Reset Failed', errorMessage);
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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <AppIcon name="←" size={26} color="#00E5FF" />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>Enter your email address to receive a password reset link.</Text>

          <View style={styles.inputSection}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <View style={styles.inputContainer}>
              <AppIcon name="📧" size={22} color="#00E5FF" style={{marginRight: 15}} />
              <TextInput
                style={styles.input}
                placeholder="example@helpinghands.com"
                placeholderTextColor="#3E4E5F"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            onPress={handleResetPassword}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>{isLoading ? 'Sending...' : 'Send Reset Link'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
            style={styles.footer}
            onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.footerText}>← Back to Login</Text>
        </TouchableOpacity>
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
    paddingHorizontal: 30,
    paddingTop: 20,
    paddingBottom: 40,
  },
  backButton: {
    padding: 10,
    marginTop: 10,
  },
  backIcon: {
    fontSize: 26,
    color: '#00E5FF',
  },
  content: {
    flex: 1,
    paddingTop: 40,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#00E5FF',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E9EAF',
    lineHeight: 24,
    marginBottom: 50,
  },
  inputSection: {
    marginBottom: 40,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A121D',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#004C52',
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
  button: {
    width: '100%',
    height: 65,
    borderRadius: 18,
    backgroundColor: '#00FBFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
  },
  footer: {
      alignItems: 'center',
      marginTop: 'auto',
  },
  footerText: {
      fontSize: 16,
      color: '#8E9EAF',
      fontWeight: '600',
  }
});

export default ForgotPassword;
