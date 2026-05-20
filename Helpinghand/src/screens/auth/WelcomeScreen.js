import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppIcon from '../../components/AppIcon';

const { width } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../assets/images/hand.image.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>HELPING HANDS</Text>
          <Text style={styles.tagline}>Empowering kindness everywhere</Text>
        </View>

        <View style={styles.selectionSection}>
          <Text style={styles.selectionTitle}>Choose your path</Text>
          
          {/* Seeker Button */}
          <TouchableOpacity 
            style={styles.roleCard}
            onPress={async () => {
              await AsyncStorage.setItem('@selectedRole', 'seeker');
              navigation.navigate('Login', { role: 'seeker' });
            }}
          >
            <View style={[styles.iconBox, { backgroundColor: '#00E5FF20' }]}>
              <AppIcon name="🔍" size={28} color="#00E5FF" />
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.roleTitle}>I am a Seeker</Text>
              <Text style={styles.roleSub}>I need support or a helping hand</Text>
            </View>
            <AppIcon name="→" size={24} color="#00E5FF" style={{marginLeft: 10}} />
          </TouchableOpacity>

          {/* Helper Button */}
          <TouchableOpacity 
            style={styles.roleCard}
            onPress={async () => {
              await AsyncStorage.setItem('@selectedRole', 'helper');
              navigation.navigate('Login', { role: 'helper' });
            }}
          >
            <View style={[styles.iconBox, { backgroundColor: '#7000FF20' }]}>
              <Image
                source={require('../../assets/images/hand.image.png')}
                style={styles.cardIcon}
                resizeMode="contain"
              />
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.roleTitle}>I am a Helper</Text>
              <Text style={styles.roleSub}>I want to offer my skills and time</Text>
            </View>
            <AppIcon name="→" size={24} color="#00E5FF" style={{marginLeft: 10}} />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerText}>
              Already have an account? <Text style={styles.footerLink}>Log In</Text>
            </Text>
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
    padding: 25,
    justifyContent: 'space-between',
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 60,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0A1E2A',
    borderWidth: 2,
    borderColor: '#00E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  logoImage: {
    width: 64,
    height: 64,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 14,
    color: '#8E9EAF',
    marginTop: 8,
    letterSpacing: 1,
  },
  selectionSection: {
    width: '100%',
  },
  selectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 25,
    textAlign: 'center',
    opacity: 0.8,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0F1A',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E2532',
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
  },
  iconText: {
    fontSize: 28,
  },
  cardIcon: {
    width: 36,
    height: 36,
  },
  textColumn: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  roleSub: {
    fontSize: 12,
    color: '#8E9EAF',
  },
  arrow: {
    fontSize: 24,
    color: '#00E5FF',
    marginLeft: 10,
  },
  footer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  footerText: {
    fontSize: 15,
    color: '#8E9EAF',
  },
  footerLink: {
    color: '#00E5FF',
    fontWeight: 'bold',
  },
});

export default WelcomeScreen;
