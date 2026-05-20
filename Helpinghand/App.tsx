import React, { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View, Text, LogBox, Alert, TouchableOpacity } from 'react-native';

// Suppress all LogBox warning banners in production UI
LogBox.ignoreAllLogs();
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthProvider, useAuth } from './src/providers/AuthProvider';
import { RequestProvider } from './src/providers/RequestProvider';
import { ChatProvider } from './src/providers/ChatProvider';
import { NotificationProvider } from './src/providers/NotificationProvider';
import AppAlert, { showAppAlert } from './src/components/AppAlert';

// Monkey-patch Alert.alert to use our custom professional alert
Alert.alert = (title, message, buttons, options) => {
  showAppAlert(title, message, buttons, options);
};

import AuthNavigator from './src/screens/auth/AuthNavigator';
import SeekerNavigator from './src/screens/seeker/SeekerNavigator';
import HelperNavigator from './src/screens/helper/HelperNavigator';
import SplashScreen from './src/screens/auth/SplashScreen';
import RoleSelectionScreen from './src/screens/auth/RoleSelectionScreen';

const MainStack = createNativeStackNavigator();

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AuthProvider>
        <RequestProvider>
          <ChatProvider>
            <NotificationProvider>
              <NavigationContainer>
                <AppContent />
              </NavigationContainer>
              <AppAlert />
            </NotificationProvider>
          </ChatProvider>
        </RequestProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSplashFinished, setIsSplashFinished] = useState(false);
  const [isStorageLoaded, setIsStorageLoaded] = useState(false);

  // Onboarding is now handled inside AuthNavigator
  useEffect(() => {
    setIsStorageLoaded(true);
  }, []);

  const handleSplashFinish = React.useCallback(() => {
    setIsSplashFinished(true);
  }, []);

  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      {!isSplashFinished ? (
        // Phase 1: Always show Splash first
        <MainStack.Screen name="Splash">
          {props => <SplashScreen {...props} onFinish={handleSplashFinish} />}
        </MainStack.Screen>
      ) : (authLoading || !isStorageLoaded) ? (
        // Phase 2: Show a loading indicator if Splash finished but data isn't ready
        <MainStack.Screen name="LoadingState">
          {() => (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#050A13' }]}>
               <Text style={{ color: '#00E5FF', fontSize: 18, fontWeight: 'bold', marginBottom: 20 }}>HELPING HANDS</Text>
               <Text style={{ color: '#8E9EAF' }}>Initializing services...</Text>
            </View>
          )}
        </MainStack.Screen>
      ) : !user ? (
        // Phase 3a: Unauthenticated Flow (Includes Onboarding, Welcome, Login)
        <MainStack.Screen name="Auth" component={AuthNavigator} />
      ) : profile?.role === 'seeker' ? (
        // Phase 3b: Authenticated Seeker
        <MainStack.Screen name="SeekerNavigator" component={SeekerNavigator} />
      ) : profile?.role === 'helper' ? (
        // Phase 3b: Authenticated Helper
        <MainStack.Screen name="HelperNavigator" component={HelperNavigator} />
      ) : profile?.role === 'admin' ? (
        // Phase 3b: Authenticated Admin but deprecated on mobile
        <MainStack.Screen name="AdminDenied">
          {() => (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#050A13', padding: 20 }]}>
               <Text style={{ color: '#FF3D00', fontSize: 48, marginBottom: 10 }}>🚫</Text>
               <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>Access Denied</Text>
               <Text style={{ color: '#8E9EAF', textAlign: 'center', marginBottom: 30 }}>
                 The Admin Panel has been moved to the Web Dashboard. Please access the admin features from your desktop/laptop.
               </Text>
               <TouchableOpacity 
                 style={{ backgroundColor: '#00E5FF', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 }}
                 onPress={async () => {
                   const auth = require('@react-native-firebase/auth').default;
                   await auth().signOut();
                 }}
               >
                 <Text style={{ color: '#000', fontWeight: 'bold' }}>Sign Out</Text>
               </TouchableOpacity>
            </View>
          )}
        </MainStack.Screen>
      ) : (!profile) ? (
        // Phase 3d: Profile Fetching Fallback
        <MainStack.Screen name="LoadingProfile">
          {() => (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#050A13' }]}>
               <Text style={{ color: '#00E5FF', fontSize: 18, fontWeight: 'bold' }}>HELPING HANDS</Text>
               <Text style={{ color: '#8E9EAF', marginTop: 10 }}>Finalizing profile...</Text>
            </View>
          )}
        </MainStack.Screen>
      ) : (profile.role === 'user' || !profile.role) ? (
        // Phase 3c: Authenticated but Role not set
        <MainStack.Screen name="RoleSelection" component={RoleSelectionScreen} />
      ) : (
        // Fallback for unexpected states
        <MainStack.Screen name="GenericLoading">
          {() => (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#050A13' }]}>
               <Text style={{ color: '#8E9EAF' }}>Please wait...</Text>
            </View>
          )}
        </MainStack.Screen>
      )}
    </MainStack.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
