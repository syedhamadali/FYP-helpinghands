import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SeekerDashboard from './SeekerDashboard';
import SeekerRequests from './SeekerRequests';
import SeekerProfile from './SeekerProfile';
import SeekerChat from './SeekerChat';
import SeekerEditProfile from './SeekerEditProfile';
import SeekerNotifications from './SeekerNotifications';
import SeekerRateHelper from './SeekerRateHelper';
import SeekerSettings from './SeekerSettings';
import SeekerRequestConfirmation from './SeekerRequestConfirmation';
import SeekerRequestDetails from './SeekerRequestDetails';
import SeekerRequestTracking from './SeekerRequestTracking';
import SeekerCategoryHelp from './SeekerCategoryHelp';
import SeekerMyRatings from './SeekerMyRatings';
import SeekerHelperVerification from './SeekerHelperVerification';
import SeekerReportUser from './SeekerReportUser';
import SeekerCommunityGuidelines from './SeekerCommunityGuidelines';

const Stack = createNativeStackNavigator();

export default function SeekerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="SeekerDashboard">
      <Stack.Screen name="SeekerDashboard" component={SeekerDashboard} />
      <Stack.Screen name="SeekerRequests" component={SeekerRequests} />
      <Stack.Screen name="SeekerProfile" component={SeekerProfile} />
      <Stack.Screen name="SeekerChat" component={SeekerChat} />
      <Stack.Screen name="SeekerEditProfile" component={SeekerEditProfile} />
      <Stack.Screen name="SeekerNotifications" component={SeekerNotifications} />
      <Stack.Screen name="SeekerRateHelper" component={SeekerRateHelper} />
      <Stack.Screen name="SeekerSettings" component={SeekerSettings} />
      <Stack.Screen name="SeekerRequestConfirmation" component={SeekerRequestConfirmation} />
      <Stack.Screen name="SeekerRequestDetails" component={SeekerRequestDetails} />
      <Stack.Screen name="SeekerRequestTracking" component={SeekerRequestTracking} />
      <Stack.Screen name="SeekerCategoryHelp" component={SeekerCategoryHelp} />
      <Stack.Screen name="SeekerMyRatings" component={SeekerMyRatings} />
      <Stack.Screen name="SeekerHelperVerification" component={SeekerHelperVerification} />
      <Stack.Screen name="SeekerReportUser" component={SeekerReportUser} />
      <Stack.Screen name="SeekerCommunityGuidelines" component={SeekerCommunityGuidelines} />
    </Stack.Navigator>
  );
}
