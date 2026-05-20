import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HelperDashboard from './HelperDashboard';
import HelperAvailableRequests from './HelperAvailableRequests';
import HelperProfile from './HelperProfile';
import HelperProfileEdit from './HelperProfileEdit';
import HelperChat from './HelperChat';
import HelperNotifications from './HelperNotifications';
import HelperRateSeeker from './HelperRateSeeker';
import HelperSettings from './HelperSettings';
import HelperRequestDetail from './HelperRequestDetail';
import HelperTasks from './HelperTasks';
import HelperTracking from './HelperTracking';
import HelperChangePassword from './HelperChangePassword';
import HelperTrustAndSafety from './HelperTrustAndSafety';
import HelperNGOList from './HelperNGOList';
import HelperReviews from './HelperReviews';
import HelperVerification from './HelperVerification';
import ReportUser from './ReportUser';
import CommunityGuidelines from './CommunityGuidelines';

const Stack = createNativeStackNavigator();

export default function HelperNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="HelperDashboard">
      <Stack.Screen name="HelperDashboard" component={HelperDashboard} />
      <Stack.Screen name="HelperAvailableRequests" component={HelperAvailableRequests} />
      <Stack.Screen name="HelperProfile" component={HelperProfile} />
      <Stack.Screen name="HelperProfileEdit" component={HelperProfileEdit} />
      <Stack.Screen name="HelperChat" component={HelperChat} />
      <Stack.Screen name="HelperNotifications" component={HelperNotifications} />
      <Stack.Screen name="HelperRateSeeker" component={HelperRateSeeker} />
      <Stack.Screen name="HelperSettings" component={HelperSettings} />
      <Stack.Screen name="HelperRequestDetail" component={HelperRequestDetail} />
      <Stack.Screen name="HelperTasks" component={HelperTasks} />
      <Stack.Screen name="HelperTracking" component={HelperTracking} />
      <Stack.Screen name="HelperChangePassword" component={HelperChangePassword} />
      <Stack.Screen name="HelperTrustAndSafety" component={HelperTrustAndSafety} />
      <Stack.Screen name="HelperNGOList" component={HelperNGOList} />
      <Stack.Screen name="HelperReviews" component={HelperReviews} />
      <Stack.Screen name="HelperVerification" component={HelperVerification} />
      <Stack.Screen name="ReportUser" component={ReportUser} />
      <Stack.Screen name="CommunityGuidelines" component={CommunityGuidelines} />
    </Stack.Navigator>
  );
}
