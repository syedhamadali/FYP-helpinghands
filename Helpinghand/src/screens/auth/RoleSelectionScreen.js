import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ActivityIndicator, Image } from 'react-native';
import { userService } from '../../services/userService';
import { useAuth } from '../../providers/AuthProvider';
import AppIcon from '../../components/AppIcon';

const RoleSelectionScreen = () => {
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSelectRole = async (role) => {
    setLoading(true);
    try {
      await userService.updateUser(user.uid, { 
        role: role,
        updatedAt: Date.now() 
      });
      // Refresh the profile in AuthProvider to trigger navigation update
      if (refreshProfile) {
        await refreshProfile();
      }
    } catch (error) {
      console.error('Error updating role:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00E5FF" />
        <Text style={styles.loadingText}>Setting up your profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../../assets/images/hand.image.png')}
          style={styles.topLogo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Finish your Setup</Text>
        <Text style={styles.subtitle}>Please choose how you want to use Helping Hands</Text>
        
        <View style={styles.rolesContainer}>
          <TouchableOpacity 
            style={styles.roleCard}
            onPress={() => handleSelectRole('seeker')}
          >
            <AppIcon name="🔍" size={40} color="#00E5FF" style={{marginRight: 20}} />
            <View>
              <Text style={styles.roleTitle}>Seeker</Text>
              <Text style={styles.roleDescription}>I need help or support</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.roleCard}
            onPress={() => handleSelectRole('helper')}
          >
            <AppIcon name="🤝" size={40} color="#00E5FF" style={{marginRight: 20}} />
            <View>
              <Text style={styles.roleTitle}>Helper</Text>
              <Text style={styles.roleDescription}>I want to help others</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  content: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#050A13',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8E9EAF',
    marginTop: 20,
  },
  topLogo: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E9EAF',
    marginBottom: 40,
  },
  rolesContainer: {
    width: '100%',
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0F1A',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  roleIcon: {
    fontSize: 40,
    marginRight: 20,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  roleDescription: {
    fontSize: 14,
    color: '#8E9EAF',
  },
});

export default RoleSelectionScreen;
