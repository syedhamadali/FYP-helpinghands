import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from './WelcomeScreen';
import LoginScreen from './LoginScreen';
import SignUpScreen from './SignUpScreen';
import ForgotPassword from './ForgotPassword';
import UserVerification from './UserVerification';
import OnboardingScreen from './OnboardingScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  const [loading, setLoading] = React.useState(true);
  const [showOnboarding, setShowOnboarding] = React.useState(false);

  React.useEffect(() => {
    const checkOnboarding = async () => {
      try {
        // For production, check if onboarded. 
        // For testing, you can uncomment the reset line
        // await AsyncStorage.removeItem('@hasOnboarded'); 
        const value = await AsyncStorage.getItem('@hasOnboarded');
        setShowOnboarding(value === null);
      } catch (e) {
        console.warn('Error checking onboarding:', e);
      } finally {
        setLoading(false);
      }
    };
    checkOnboarding();
  }, []);

  if (loading) {
    return null; // Or a simple loading view
  }

  return (
    <Stack.Navigator 
      screenOptions={{ headerShown: false }} 
      initialRouteName={showOnboarding ? "Onboarding" : "Welcome"}
    >
      {showOnboarding && (
        <Stack.Screen name="Onboarding">
          {(props) => <OnboardingScreen {...props} onFinish={() => setShowOnboarding(false)} />}
        </Stack.Screen>
      )}
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
      <Stack.Screen name="UserVerification" component={UserVerification} />
    </Stack.Navigator>
  );
}
