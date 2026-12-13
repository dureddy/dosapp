
import React, {useEffect, useMemo, useState} from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {useTranslation} from 'react-i18next';

import DriverService from '../../services/DriverService';

import Geolocation from '@react-native-community/geolocation';

import DriverLocationService from '../../services/DriverLocationService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const DriverModule = () => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [trip, setTrip] = useState<any>(null);

  const {t, i18n} = useTranslation();

  const languages = [
    {code: 'en', name: 'English'},
    {code: 'te', name: 'తెలుగు'},
    {code: 'hi', name: 'हिन्दी'},
    {code: 'ta', name: 'தமிழ்'},
    {code: 'kn', name: 'ಕನ್ನಡ'},
  ];

  // Change and save selected language
  const selectLanguage = async (code: string) => {
    try {
      await i18n.changeLanguage(code);
      await AsyncStorage.setItem('appLanguage', code);
    } catch (error) {
      console.log('Language Change Error:', error);
    }
  };

  useEffect(() => {
    let watchId: number | null = null;
    let isMounted = true;

    const loadTrip = async () => {
      try {
        const mobileNo = await AsyncStorage.getItem('mobileNumber');

        console.log('Driver Mobile No:', mobileNo);

        if (!mobileNo) {
          console.log('ERROR: Driver mobile number not found');
          return;
        }

        const data = await DriverService.getTrip(mobileNo);

        console.log('Trip Data:', JSON.stringify(data));

        if (!data || data.length === 0) {
          console.log('No trip assigned to this driver');
          return;
        }

        const jobId = String(data[0].JobTransportationID);

        console.log('JobTransportationID:', jobId);

        if (!jobId || jobId === 'undefined' || jobId === 'null') {
          console.log('ERROR: JobTransportationID not found');
          return;
        }

        await AsyncStorage.setItem('jobTransportationId', jobId);

        console.log('JobTransportationID Saved:', jobId);

        const savedJobId = await AsyncStorage.getItem(
          'jobTransportationId',
        );

        console.log('Verified Saved Job ID:', savedJobId);

        if (isMounted) {
          setTrip(data[0]);
        }

        // GPS test
        console.log('Calling GPS Test Now...');

        Geolocation.getCurrentPosition(
          position => {
            console.log('GPS TEST SUCCESS');
            console.log('Latitude:', position.coords.latitude);
            console.log('Longitude:', position.coords.longitude);
          },
          error => {
            console.log('GPS TEST ERROR CODE:', error.code);
            console.log('GPS TEST ERROR MESSAGE:', error.message);
          },
          {
            enableHighAccuracy: false,
            timeout: 60000,
            maximumAge: 10000,
          },
        );

        // Start GPS tracking
        watchId = await startTracking(mobileNo, jobId);

      } catch (error) {
        console.log('LOAD TRIP ERROR:', error);
      }
    };

    loadTrip();

    return () => {
      isMounted = false;

      if (watchId !== null) {
        Geolocation.clearWatch(watchId);
        console.log('GPS Tracking Stopped');
      }
    };
  }, []);

  const checkLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      console.log('GPS Permission Result:', permission);

      return permission === PermissionsAndroid.RESULTS.GRANTED;
    }

    return true;
  };

  const startTracking = async (
    mobileNo: string,
    jobId: string,
  ): Promise<number | null> => {
    const hasPermission = await checkLocationPermission();

    if (!hasPermission) {
      console.log('GPS Permission Denied');
      return null;
    }

    console.log('Starting GPS Tracking...');
    console.log('Tracking Job ID:', jobId);

    const id = Geolocation.watchPosition(
      async position => {
        console.log('GPS POSITION RECEIVED');

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        console.log('Latitude:', latitude);
        console.log('Longitude:', longitude);

        try {
          const response =
            await DriverLocationService.updateLocation({
              JobTransportationID: Number(jobId),
              DriverContactNo: mobileNo,
              Latitude: latitude,
              Longitude: longitude,
            });

          console.log('Location Updated:', response);
        } catch (error) {
          console.log('Location API Error:', error);
        }
      },

      error => {
        console.log('GPS ERROR CODE:', error.code);
        console.log('GPS ERROR MESSAGE:', error.message);
      },

      {
        enableHighAccuracy: false,
        timeout: 60000,
        maximumAge: 10000,
        distanceFilter: 10,
      },
    );

    return id;
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        {t('successfullyLoggedIn')}
      </Text>

      {/* Language Selection */}
      <View style={styles.languageContainer}>
        <Text style={styles.languageHeading}>
          {t('language')}
        </Text>

        <View style={styles.languageOptions}>
          {languages.map(item => (
            <TouchableOpacity
              key={item.code}
              style={[
                styles.languageButton,
                i18n.language === item.code &&
                  styles.selectedLanguage,
              ]}
              onPress={() => selectLanguage(item.code)}
            >
              <Text
                style={[
                  styles.languageText,
                  i18n.language === item.code &&
                    styles.selectedLanguageText,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {trip ? (
        <>
          <Text style={styles.tripText}>
            {t('driver')}: {trip.DriverName}
          </Text>

          <Text style={styles.tripText}>
            {t('vehicle')}: {trip.VehicleNo}
          </Text>

          <Text style={styles.tripText}>
            {t('tripFrom')} {trip.SourceName} {t('to')}{' '}
            {trip.DestinationName}
          </Text>

          <Text style={styles.trackingText}>
            {t('trackingActive')}
          </Text>
        </>
      ) : (
        <Text style={styles.tripText}>
          {t('noTrip')}
        </Text>
      )}

    </View>
  );
};

export default DriverModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  languageContainer: {
    width: '100%',
    marginBottom: 25,
  },

  languageHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },

  languageOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },

  languageButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    margin: 5,
  },

  selectedLanguage: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },

  languageText: {
    fontSize: 15,
    color: theme.colors.text,
  },

  selectedLanguageText: {
    color: theme.colors.onPrimary,
    fontWeight: 'bold',
  },

  tripText: {
    fontSize: 18,
    marginBottom: 15,
    color: theme.colors.success,
    textAlign: 'center',
  },

  trackingText: {
    color: theme.colors.primary,
    fontSize: 16,
  },
  });
}
