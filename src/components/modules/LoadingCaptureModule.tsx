
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
  Image,
  Animated,
  Easing,
  Alert
} from 'react-native';
import {Camera} from 'react-native-camera-kit';
import RNFS from 'react-native-fs';  
import { SafeAreaView }
from 'react-native-safe-area-context';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const LoadingCaptureModule: React.FC<any> = ({navigation, route}) => {
    const theme = useSystemTheme();
    const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [flashOn, setFlashOn] = useState(false);
  const [menuCount] = useState(
  route.params?.menuCount || 0,
);
  console.log(
  'DOSLoading Params:',
  route.params,
);
console.log(
  'DOSLoading menuList:',
  route.params?.menuList,
);

console.log(
  'DOSLoading menuCount:',
  route.params?.menuList?.length,
);
    const cameraRef = useRef<any>(null);
  const [photos, setPhotos] = useState<string[]>(
    route.params?.capturedPhotos || [],
  );

  const [currentPhoto, setCurrentPhoto] =
    useState<string | null>(null);

  const buttonOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const buttonTranslate = useRef(
    new Animated.Value(50),
  ).current;

  const buttonScale = useRef(
    new Animated.Value(0.8),
  ).current;

  const floatAnim = useRef(
    new Animated.Value(0),
  ).current;

  const blobOne = useRef(
    new Animated.Value(0),
  ).current;

  const blobTwo = useRef(
    new Animated.Value(0),
  ).current;

  useEffect(() => {
    console.log('DOSLoading Screen Loaded');
    Animated.parallel([
      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),

      Animated.timing(buttonTranslate, {
        toValue: 0,
        duration: 1200,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),

      Animated.spring(buttonScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 10,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(blobOne, {
          toValue: 30,
          duration: 5000,
          useNativeDriver: true,
        }),
        Animated.timing(blobOne, {
          toValue: -20,
          duration: 5000,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(blobTwo, {
          toValue: -30,
          duration: 6000,
          useNativeDriver: true,
        }),
        Animated.timing(blobTwo, {
          toValue: 20,
          duration: 6000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [
    blobOne,
    blobTwo,
    buttonOpacity,
    buttonScale,
    buttonTranslate,
    floatAnim,
  ]);

  const generateFileName = (): string => {

  const jobId =
    route.params?.selectedId ?? 0;

  const latitude =
    route.params?.latitude ?? '0';

  const longitude =
    route.params?.longitude ?? '0';
console.log('event =', route.params?.event);
console.log('action =', route.params?.action);
  const loadUnload = route.params?.action || 'L';
console.log(
  'DOSLoading selectedId =',
  route.params?.selectedId,
);
  const subId = photos.length + 1;

const captureBy =
  route.params?.userId ?? '0';

const now = new Date();

const captureOn =
  now.getFullYear().toString() +
  String(now.getMonth() + 1).padStart(2, '0') +
  String(now.getDate()).padStart(2, '0') +
  String(now.getHours()).padStart(2, '0') +
  String(now.getMinutes()).padStart(2, '0') +
  String(now.getSeconds()).padStart(2, '0');

  console.log(
  'Generated File Name:',
  `${jobId}_${loadUnload}_${subId}_${latitude}_${longitude}_${captureBy}_${captureOn}_Image.jpg`,
);

const fileName =
    `${jobId}_${loadUnload}_${subId}_${latitude}_${longitude}_${captureBy}_${captureOn}_Image.jpg`;

  console.log('Generated File Name:', fileName);

  return fileName;
};

  const captureImage = async (): Promise<void> => {
  try {
    console.log('cameraRef = ', cameraRef.current);
    const image = await cameraRef.current.capture();

    console.log('Captured:', image);

    if (image?.uri) {
      const fileName = generateFileName();

      const sourcePath = image.uri.replace(
        'file://',
        '',
      );

      const destinationPath =
        `${RNFS.PicturesDirectoryPath}/${fileName}`;

      await RNFS.moveFile(
        sourcePath,
        destinationPath,
      );

      setCurrentPhoto(
        `file://${destinationPath}`,
      );
    }
  } catch (error) {
    console.log('Capture Error:', error);
  }
};

  const deletePhoto = () => {
  Alert.alert(
    'Delete Photo',
    'Do you want to delete this photo?',
    [
      {
        text: 'No',
        style: 'cancel',
      },
      {
        text: 'Yes',
        style: 'destructive',
        onPress: () => {
          navigation.replace('Booking', {
  capturedPhotos: photos,
  imageCount: photos.length,
  bookingNo: route.params?.bookingNo,
  event: route.params?.event,
  vendorName: route.params?.vendorName,
customerName: route.params?.customerName,
source: route.params?.source,
destination: route.params?.destination,
vehicleType: route.params?.vehicleType,
  action: route.params?.action,
  selectedId: route.params?.selectedId,
  latitude: route.params?.latitude,
longitude: route.params?.longitude,
  roleCode: route.params?.roleCode,
  userId: route.params?.userId,
  fullName: route.params?.fullName,
  menuCount: menuCount,
  menuList: route.params?.menuList,
});
        },
      },
    ],
  );
};

  const nextPhoto = () => {
    if (!currentPhoto) {
      return;
    }

    const updatedPhotos = [
      ...photos,
      currentPhoto,
    ];
console.log(
  'updatedPhotos.length =',
  updatedPhotos.length,
);
    setPhotos(updatedPhotos);
    setCurrentPhoto(null);
  };

  const closeCapture = () => {
    let updatedPhotos = [...photos];

    if (currentPhoto) {
      updatedPhotos.push(currentPhoto);
    }
console.log('closeCapture menuCount =', menuCount);
console.log('closeCapture route.params =', route.params);
    navigation.replace('Booking', {
  capturedPhotos: updatedPhotos,
  imageCount: updatedPhotos.length,
  bookingNo: route.params?.bookingNo,
  event: route.params?.event,
  vendorName: route.params?.vendorName,
customerName: route.params?.customerName,
source: route.params?.source,
destination: route.params?.destination,
vehicleType: route.params?.vehicleType,
  action: route.params?.action,
  selectedId: route.params?.selectedId,
  latitude: route.params?.latitude,
  longitude: route.params?.longitude,
  roleCode: route.params?.roleCode,
  userId: route.params?.userId,
  fullName: route.params?.fullName,
  menuCount: menuCount,
  menuList: route.params?.menuList,
});
  };

  if (currentPhoto) {
    return (
      <View style={styles.container}>
        <Image
          source={{uri: currentPhoto}}
          style={styles.previewImage}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.deleteBtn,
            ]}
            onPress={deletePhoto}>
            <Text style={AppStyles.buttonText}>
              Delete
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.nextBtn,
            ]}
            onPress={nextPhoto}>
            <Text style={AppStyles.buttonText}>
              Next
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.closeBtn,
            ]}
            onPress={closeCapture}>
            <Text style={AppStyles.buttonText}>
              Close
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
  <SafeAreaView
    style={styles.container}>
    <Camera
  ref={cameraRef}
  style={StyleSheet.absoluteFill}
  flashMode={flashOn ? 'on' : 'off'}
/>

    {/* Top Buttons */}
    <View style={styles.topBar}>
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => {
          Alert.alert(
            'Close Camera',
            'Are you sure you want to close the camera?',
            [
              {
                text: 'No',
                style: 'cancel',
              },
              {
  text: 'Yes',
  onPress: () => {
    console.log(
      'Returning to Booking with roleCode:',
      route.params?.roleCode,
    );

   navigation.replace('Booking', {
  capturedPhotos: photos,
  imageCount: photos.length,
  bookingNo: route.params?.bookingNo,
  event: route.params?.event,
  vendorName: route.params?.vendorName,
customerName: route.params?.customerName,
source: route.params?.source,
destination: route.params?.destination,
vehicleType: route.params?.vehicleType,
  action: route.params?.action,
  selectedId: route.params?.selectedId,
  latitude: route.params?.latitude,
longitude: route.params?.longitude,
  roleCode: route.params?.roleCode,
  userId: route.params?.userId,
  fullName: route.params?.fullName,
  menuCount: menuCount,
  menuList: route.params?.menuList,
});
  },
},
            ],
          );
        }}>
        <Text style={styles.iconText}>✕</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => setFlashOn(!flashOn)}>
        <Text style={styles.iconText}>
          {flashOn ? '⚡ ON' : '⚡ OFF'}
        </Text>
      </TouchableOpacity>
    </View>

    {/* Capture Button */}
    <TouchableOpacity
      style={styles.captureCircle}
      onPress={captureImage}>
      <View style={styles.captureInner} />
    </TouchableOpacity>
  </SafeAreaView>
);
};

export default LoadingCaptureModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  blob: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: theme.colors.primary,
    opacity: 0.15,
  },

  captureButton: {
    backgroundColor:
      theme.colors.whiteSurface,
    borderWidth: 1,
    borderColor:
      theme.colors.whiteSurface,
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 18,
  },

  buttonText: {
    color: theme.colors.onPrimary,
    fontSize: 17,
    fontWeight: '700',
  },

  previewImage: {
    flex: 1,
    width: '100%',
    resizeMode: 'contain',
    backgroundColor: theme.colors.shadow,
  },

  buttonRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 20,
    backgroundColor: theme.colors.whiteSurface,
  },

  actionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },

  deleteBtn: {
    backgroundColor: theme.colors.danger,
  },

  nextBtn: {
    backgroundColor: theme.colors.success,
  },

  closeBtn: {
    backgroundColor: theme.colors.primary,
  },

  captureCircle: {
  position: 'absolute',
  bottom: 40,
  alignSelf: 'center',
  width: 90,
  height: 90,
  borderRadius: 45,
  borderWidth: 4,
  borderColor: theme.colors.whiteSurface,
  justifyContent: 'center',
  alignItems: 'center',
},

captureInner: {
  width: 70,
  height: 70,
  borderRadius: 35,
  backgroundColor: theme.colors.whiteSurface,
},

topBar: {
  position: 'absolute',
  top: 50,
  left: 20,
  right: 20,
  flexDirection: 'row',
  justifyContent: 'space-between',
  zIndex: 100,
},

iconButton: {
  backgroundColor: 'rgba(0, 0, 0, 0.85)',
  paddingHorizontal: 16,
  paddingVertical: 12,
  borderRadius: 10,
  minWidth: 48,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.4)',
},

iconText: {
  color: '#FFFFFF',
  fontSize: 17,
  fontWeight: 'bold',
},
  });
}