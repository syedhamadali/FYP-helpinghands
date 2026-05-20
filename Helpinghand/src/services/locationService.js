import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

// Configure the community geolocation module
Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: 'whenInUse',
});

export const locationService = {
    /**
     * Requests ACCESS_FINE_LOCATION permission on Android.
     * Returns true if permission granted, false otherwise.
     */
    requestLocationPermission: async () => {
        if (Platform.OS === 'ios') {
            try {
                if (!Geolocation) return false;
                const status = await Geolocation.requestAuthorization('whenInUse');
                return status === 'granted';
            } catch (err) {
                console.warn('iOS location permission error:', err);
                return false;
            }
        }
        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                {
                    title: 'HelpingHand Location Permission',
                    message:
                        'HelpingHand needs access to your location ' +
                        'to show your position on the map and connect you with nearby helpers.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Deny',
                    buttonPositive: 'Allow',
                }
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
            console.warn('Location permission error:', err);
            return false;
        }
    },

    /**
     * Gets the device's current GPS position using react-native-geolocation-service.
     * Returns a { latitude, longitude } object, or null on failure.
     */
    getCurrentPosition: () => {
        return new Promise((resolve) => {
            if (!Geolocation) {
                console.warn('Geolocation module not available');
                resolve(null);
                return;
            }

            try {
                Geolocation.getCurrentPosition(
                    (position) => {
                        if (position?.coords) {
                            resolve({
                                latitude: position.coords.latitude,
                                longitude: position.coords.longitude,
                            });
                        } else {
                            resolve(null);
                        }
                    },
                    (error) => {
                        console.warn('Geolocation error:', error?.code, error?.message);
                        resolve(null);
                    },
                    {
                        enableHighAccuracy: false,
                        timeout: 20000,
                        maximumAge: 30000,
                        forceRequestLocation: true,
                        showLocationDialog: true,
                    }
                );
            } catch (nativeError) {
                console.warn('Geolocation native crash caught:', nativeError);
                resolve(null);
            }
        });
    },
};
