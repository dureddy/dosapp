import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
    Alert,
  ScrollView,
  RefreshControl,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {RadioButton} from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import {launchImageLibrary} from 'react-native-image-picker';
import VehicleLoadingService from '../../services/VehicleLoadingService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';
import RNFS from 'react-native-fs';
const BookingModule: React.FC<any> = ({route, navigation}) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [menuList] = useState(
  route.params?.menuList || [],
);

const [menuCount] = useState(
  route.params?.menuCount ||
  route.params?.menuList?.length ||
  0,
);
  const [latitude, setLatitude] =
  useState<string>('');

const [longitude, setLongitude] =
  useState<string>('');

  const [event, setEvent] = useState<string>('');
  const [imageCount, setImageCount] = useState<number>(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [bookingNo, setBookingNo] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);

  const requestLocationPermission = useCallback(async () => {
  if (Platform.OS === 'android') {
    const granted =
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
console.log(
  'LOCATION PERMISSION = ',
  granted
);
    return (
      granted ===
      PermissionsAndroid.RESULTS.GRANTED
    );
  }
  return true;
}, []);

const getCurrentLocation = useCallback(async () => {
  console.log('Location Requested');
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    console.log(
      'LOCATION PERMISSION = ',
      granted
    );

    if (
      granted !== PermissionsAndroid.RESULTS.GRANTED
    ) {
      return;
    }

    console.log('Before Location Call');

    Geolocation.getCurrentPosition(
  position => {
    console.log(
      'LOCATION SUCCESS = ',
      position.coords.latitude,
      position.coords.longitude
    );

    setLatitude(
      position.coords.latitude.toString()
    );

    setLongitude(
      position.coords.longitude.toString()
    );
  },
  error => {
    console.log(
      'LOCATION ERROR = ',
      error.code,
      error.message
    );
  },
  {
  enableHighAccuracy: false,
  timeout: 15000,
  maximumAge: 30000,
}
);
  } catch (err) {
    console.log('Location Exception:', err);
  }
}, []);
console.log('Route Params:', route.params);
console.log(
  'Booking selectedId =',
  route.params?.selectedId,
);
console.log('UserId:', route.params?.userId);
// PULL TO REFRESH

const onRefresh = useCallback(async () => {
  if (refreshing) {
    return;
  }

  setRefreshing(true);

  try {
    console.log('BOOKING REFRESH STARTED');

    await getCurrentLocation();

    console.log('BOOKING REFRESH COMPLETED');
  } catch (error) {
    console.log('BOOKING REFRESH ERROR:', error);
  } finally {
    setRefreshing(false);
  }
}, [refreshing, getCurrentLocation]);

const uploadAllImages = async () => {
  const totalFiles = photos.length;

  for (let i = 0; i < photos.length; i++) {
    const loadUnload =
  route.params?.action || 'L';

const captureOn = new Date()
  .toISOString()
  .replace(/[-:.TZ]/g, '');

const fileName =
`${route.params?.selectedId}` +              // JobId
`_${loadUnload}` +                      // L/U/P
`_${i + 1}` +                           // SubID
`_${latitude}` +                        // Lat
`_${longitude}` +                       // Long
`_${route.params?.userId}` +            // CaptureBy
`_${captureOn}` +                       // CaptureOn
`_Image.jpg`;

console.log('Generated File Name = ', fileName);

const success = await VehicleLoadingService.uploadImage(
  photos[i],
  fileName,
  route.params?.userId,
  totalFiles,
  i + 1,
  event,
  route.params?.selectedId,
  latitude,
  longitude,
);
console.log('Total Files:', totalFiles);
console.log('Current File Number:', i+1);
    if (!success) {
      Alert.alert(
        'Upload Failed',
        `Failed to upload image ${
          i + 1
        }`,
      );
      return;
    }
  }

  Alert.alert(
  'Success',
  'All images uploaded successfully',
);

setPhotos([]);
setImageCount(0);
};

  const [bookingError, setBookingError] =
    useState<string>('');
  const [eventError, setEventError] =
    useState<string>('');

  const validateBooking = (): boolean => {
  let valid = true;

  if (!event) {
    setEventError(
      'Please select at least one event',
    );
    valid = false;
  } else {
    setEventError('');
  }

  return valid;
};

  const generateFileName = (
  type: 'PHOTO' | 'PIC',
): string => {
  const now = new Date();

  const date =
    `${now.getFullYear()}` +
    `${String(now.getMonth() + 1).padStart(2, '0')}` +
    `${String(now.getDate()).padStart(2, '0')}`;

  return `${date}_${bookingNo}_${event}_${latitude}_${longitude}_${route.params?.userId}_${type}_${Date.now()}.jpg`;
};

  const openGallery = async () => {
  if (!validateBooking()) {
    return;
  }

  try {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 0,
    });

    if (
      result.assets &&
      result.assets.length > 0
    ) {
      const renamedPhotos: string[] = [];

for (const asset of result.assets) {
  if (asset.uri) {
    const fileName = generateFileName('PIC');

    const destinationPath =
      `${RNFS.PicturesDirectoryPath}/${fileName}`;

    await RNFS.copyFile(
      asset.uri.replace('file://', ''),
      destinationPath,
    );

    renamedPhotos.push(
      `file://${destinationPath}`,
    );
  }
}

const updatedPhotos = [
  ...photos,
  ...renamedPhotos,
];

      setPhotos(updatedPhotos);
      setImageCount(updatedPhotos.length);
    }
  } catch (error) {
    console.log('Gallery Error:', error);
  }
};

  const openCamera = () => {
    
  if (!validateBooking()) {
    return;
  }
  
console.log(
'Booking -> ImageCapture menuList:',
route.params?.menuList,
);

console.log('menuList =', route.params?.menuList);
console.log('menuCount =', route.params?.menuList?.length);
console.log('action =', route.params?.action);
console.log(
  'Booking latitude =',
  route.params?.latitude,
);

console.log(
  'Booking longitude =',
  route.params?.longitude,
);
console.log(
  'selectedId before camera =',
  route.params?.selectedId,
);
console.log(
  'Booking selectedId =',
  route.params?.selectedId,
);

console.log(
  'Booking action =',
  route.params?.action,
);
  navigation.navigate('DOSLoading', {
 bookingNo,
 event,
 vendorName: route.params?.vendorName,
 customerName: route.params?.customerName,
 source: route.params?.source,
 destination: route.params?.destination,
 vehicleType: route.params?.vehicleType,
 action: route.params?.action,
 imageCount,
 capturedPhotos: photos,
 latitude,
 longitude,
 roleCode: route.params?.roleCode,
 userId: route.params?.userId,
 fullName: route.params?.fullName,
 selectedId: route.params?.selectedId,
 menuCount,
 menuList,
});
};


  useEffect(() => {
  getCurrentLocation();

  console.log(
    'Booking Params:',
    route.params,
  );
  console.log('menuList =', route.params?.menuList);
console.log('menuCount =', route.params?.menuList?.length);

  if (route.params?.bookingNo) {
    setBookingNo(route.params.bookingNo);
  }

  if (route.params?.event) {
    setEvent(route.params.event);
  }

  if (route.params?.imageCount !== undefined) {
    setImageCount(route.params.imageCount);
  }

  if (route.params?.capturedPhotos) {
    setPhotos(route.params.capturedPhotos);
  }
}, [getCurrentLocation, route.params]);

  return (
  <ScrollView
    style={[styles.container, AppStyles.root]}
    contentContainerStyle={styles.scrollContent}
    keyboardShouldPersistTaps="handled"
    refreshControl={
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={[theme.colors.primary]}
        tintColor={theme.colors.primary}
      />
    }
  >
    <View style={[styles.card, AppStyles.card]}>

      {/* TOP NAVIGATION ROW */}
      <View style={styles.topRow}>

        <Text style={styles.topHeading}>
          Booking Details
        </Text>

        <TouchableOpacity
          style={styles.steelagesNavButton}
          onPress={() => {
            navigation.navigate('SteelagesLoading', {
  ...route.params,
  jobId: route.params?.selectedId,
  bookingNo: bookingNo || route.params?.bookingNo,
              event,
              capturedPhotos: photos,
              imageCount,
              latitude,
              longitude,
            });
          }}>
          <Text style={styles.steelagesNavText}>
            Steelages Loading →
          </Text>
        </TouchableOpacity>

      </View>

      <View style={styles.detailCard}>
  <Text style={styles.detailText}>
    Doc No : {route.params?.bookingNo}
  </Text>

  <Text style={styles.detailText}>
    Customer : {route.params?.customerName}
  </Text>

  <Text style={styles.detailText}>
    Vendor : {route.params?.vendorName}
  </Text>

  <Text style={styles.detailText}>
    Source : {route.params?.source}
  </Text>

  <Text style={styles.detailText}>
    Destination : {route.params?.destination}
  </Text>

  <Text style={styles.detailText}>
    Vehicle Type : {route.params?.vehicleType}
  </Text>
</View>

        {bookingError ? (
          <Text style={styles.errorText}>
            {bookingError}
          </Text>
        ) : null}

        <Text style={AppStyles.sectionTitle}>
          Select Event
        </Text>

        <RadioButton.Group
          onValueChange={(value: string) => setEvent(value)}
          value={event}>
          {[
            'Empty-Container',
            'Door',
            'Loading',
            'All',
          ].map(item => (
            <View
              key={item}
              style={styles.radioRow}>
              <RadioButton
                value={item}
                color={theme.colors.primary}
                uncheckedColor={theme.colors.secondaryText}
              />
              <Text style={styles.radioText}>
                {item}
              </Text>
            </View>
          ))}
        </RadioButton.Group>

        {eventError ? (
          <Text style={styles.errorText}>
            {eventError}
          </Text>
        ) : null}

        <View style={styles.buttonRow}>
          <ActionButton
          theme={theme}
          appStyles={AppStyles}
          styles={styles}
  icon="camera-outline"
            label="Camera"
            onPress={openCamera}
          />

          <ActionButton
          theme={theme}
          appStyles={AppStyles}
          styles={styles}
  icon="image"
  label="Browse"
  onPress={openGallery}
/>

          <ActionButton
          theme={theme}
          appStyles={AppStyles}
          styles={styles}
  icon="trash"
  label="Clear"
           onPress={() => {
  setBookingNo(route.params?.bookingNo || '');
  setEvent('');
  setImageCount(0);

  setPhotos([]); 

  setBookingError('');
  setEventError('');
}}
          />
        </View>

        <View style={styles.counterWrapper}>
          <View style={styles.counterCircle}>
            <Text style={styles.counterText}>
              {imageCount}
            </Text>
          </View>

          <Text style={styles.counterLabel}>
            Images captured
          </Text>
        </View>

        {imageCount > 0 && (
  <TouchableOpacity
  style={[styles.uploadBtn, AppStyles.primaryButton]}
  onPress={uploadAllImages}>
  <Ionicons
    name="cloud-upload-outline"
    size={18}
    color={theme.colors.onPrimary}
  />

  <Text style={styles.uploadText}>
    Upload to Server
  </Text>
</TouchableOpacity>
)}

<View style={styles.location}>
  <Text style={styles.locationText}>
    Latitude: {latitude || 'Fetching...'}
  </Text>

  <Text style={styles.locationText}>
    Longitude: {longitude || 'Fetching...'}
  </Text>
</View>

        <TouchableOpacity
  style={styles.closeBtn}
  onPress={() => {
  if (menuCount >= 2) {
  navigation.navigate('OperationsHub', {
    roleCode: route.params?.roleCode,
    userId: route.params?.userId,
    fullName: route.params?.fullName,
    menuCount: route.params?.menuCount,
    menuList: route.params?.menuList,
  });
} else {
  navigation.goBack();
}
}}
>

          <FontAwesome5
            name="times"
            size={22}
            color={theme.colors.text}
          />
        </TouchableOpacity>
            </View>
    </ScrollView>
  );
};

interface ActionButtonProps {
  icon: string;
  label: string;
  onPress: () => void;
  theme: AppTheme;
  appStyles: ReturnType<typeof createAppStyles>;
  styles: ReturnType<typeof createStyles>;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  label,
  onPress,
  theme,
  appStyles,
  styles,
}) => (
  <TouchableOpacity
    style={[styles.actionBtn, appStyles.primaryButton]}
    onPress={onPress}>
    <Ionicons
      name={icon}
      size={18}
      color={theme.colors.onPrimary}
    />
    <Text style={styles.actionText}>
      {label}
    </Text>
  </TouchableOpacity>
);

export default BookingModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  container: {
  flex: 1,
  backgroundColor: theme.colors.primary,
},

scrollContent: {
  flexGrow: 1,
  justifyContent: 'center',
  alignItems: 'center',
  paddingVertical: 20,
},
  card: {
    width: '92%',
    backgroundColor: theme.colors.background,
    borderRadius: 20,
    padding: 20,
  },
  input: {
 borderBottomWidth: 1,
 borderColor: theme.colors.border,
 paddingVertical: 8,
 marginBottom: 20,
 color: theme.colors.text,
},
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioText: {
  fontSize: 14,
  color: theme.colors.text,
},
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 25,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 25,
  },
  actionText: {
    color: theme.colors.onPrimary,
    marginLeft: 6,
    fontSize: 13,
  },
  counterWrapper: {
    alignItems: 'center',
    marginVertical: 15,
  },
  counterCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
  fontSize: 30,
  fontWeight: 'bold',
  color: theme.colors.text,
},
  counterLabel: {
  marginTop: 8,
  fontSize: 13,
  color: theme.colors.text,
},
  location: {
    marginTop: 20,
  },
  locationText: {
    fontSize: 12,
    color: theme.colors.text,
  },
  closeBtn: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    padding: 10,
    backgroundColor: theme.colors.surface,
    borderRadius: 10,
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8,
  },

  uploadBtn: {
  marginTop: 20,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.colors.primary,
  paddingVertical: 12,
  borderRadius: 25,
},

uploadText: {
  color: theme.colors.onPrimary,
  marginLeft: 8,
  fontSize: 14,
  fontWeight: '600',
},

detailCard: {
  backgroundColor: theme.colors.surface,
  borderRadius: 12,
  padding: 15,
  marginBottom: 15,
  borderWidth: 1,
  borderColor: theme.colors.border,
},

detailHeading: {
  fontSize: 18,
  fontWeight: 'bold',
  color: theme.colors.text,
  marginBottom: 10,
},

detailText: {
  fontSize: 14,
  color: theme.colors.text,
  marginBottom: 5,
},

topRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 15,
},

topHeading: {
  color: theme.colors.text,
  fontSize: 16,
  fontWeight: 'bold',
  flexShrink: 1,
},

steelagesNavButton: {
  paddingHorizontal: 10,
  paddingVertical: 8,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: theme.colors.primary,
  backgroundColor: theme.colors.background,
},

steelagesNavText: {
  color: theme.colors.primary,
  fontSize: 12,
  fontWeight: '600',
},
  });
}