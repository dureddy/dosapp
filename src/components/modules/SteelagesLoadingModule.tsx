import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  Switch,
  NativeModules,
  Modal,
    ActivityIndicator,
  RefreshControl,
} from 'react-native';

import {Camera} from 'react-native-camera-kit';

import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

import {
  JobDispatchLoadingService,
  PackagingItem,
} from '../../services/JobDispatchLoadingService';

type LoadingMode = 'packaging' | 'scanner';

const SteelagesLoadingModule = ({navigation, route}: any) => {
  const theme = useSystemTheme();

  const {BeepModule} = NativeModules;

  const AppStyles = useMemo(
    () => createAppStyles(theme),
    [theme],
  );

  const styles = useMemo(
    () => createStyles(theme),
    [theme],
  );

  // --------------------------------------------------
  // ROUTE PARAMETERS
  // --------------------------------------------------

  const jobNo = String(route.params?.bookingNo || '');

  const jobId = Number(
    route.params?.jobId ?? route.params?.selectedId,
  );

  const userId = String(route.params?.userId || '');

  const locationId = String(route.params?.locationId || '');

  // --------------------------------------------------
  // MAIN SCREEN STATES
  // --------------------------------------------------

  const [mode, setMode] =
    useState<LoadingMode>('packaging');

  const [packagingNo, setPackagingNo] = useState('');

  const [showPackagingDropdown, setShowPackagingDropdown] =
    useState(false);

  const [packagingNumbers, setPackagingNumbers] =
    useState<PackagingItem[]>([]);

  const [loadingPackaging, setLoadingPackaging] =
    useState(false);

  const [refreshing, setRefreshing] = 
    useState(false);  

  const [packagingError, setPackagingError] =
    useState('');

  // --------------------------------------------------
  // ADD PACKAGING POPUP STATES
  // --------------------------------------------------

  const [showAddPopup, setShowAddPopup] =
    useState(false);

  const [searchText, setSearchText] =
    useState('');

  const [searchResults, setSearchResults] =
    useState<PackagingItem[]>([]);

  const [selectedStillage, setSelectedStillage] =
    useState<PackagingItem | null>(null);

  const [searchLoading, setSearchLoading] =
    useState(false);

  const [searchError, setSearchError] =
    useState('');

  // --------------------------------------------------
  // SCANNER STATES
  // --------------------------------------------------

  const [cameraOn, setCameraOn] =
    useState(true);

  const [beepOn, setBeepOn] =
    useState(true);

  const [torchOn, setTorchOn] =
    useState(false);

  const lastScanned = useRef('');

  const [scanSuccess, setScanSuccess] =
    useState(false);

  const successTimer =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  // --------------------------------------------------
  // LOAD EXISTING PACKAGING NUMBERS
  // --------------------------------------------------

  useEffect(() => {
    let active = true;

    const loadPackaging = async () => {
      if (
        !Number.isSafeInteger(jobId) ||
        jobId <= 0 ||
        !userId ||
        !locationId
      ) {
        setPackagingError(
          'Job ID, User ID or Location ID is missing.',
        );
        return;
      }

      setLoadingPackaging(true);
      setPackagingError('');

      try {
        const list =
          await JobDispatchLoadingService.getPackagingList(
            jobId,
            userId,
            locationId,
          );

        if (active) {
          setPackagingNumbers(list);

          console.log(
            'PACKAGING LIST COUNT:',
            list.length,
          );
        }
      } catch (error) {
        console.log(
          'PACKAGING API ERROR:',
          error,
        );

        if (active) {
          setPackagingError(
            'Unable to load packaging numbers.',
          );
        }
      } finally {
        if (active) {
          setLoadingPackaging(false);
        }
      }
    };

    loadPackaging();

    return () => {
      active = false;
    };
  }, [jobId, userId, locationId]);

  // PULL TO REFRESH PACKAGING LIST

const onRefresh = async () => {
  if (refreshing || loadingPackaging) {
    return;
  }

  setRefreshing(true);
  setPackagingError('');

  try {
    if (
      !Number.isSafeInteger(jobId) ||
      jobId <= 0 ||
      !userId ||
      !locationId
    ) {
      setPackagingError(
        'Job ID, User ID or Location ID is missing.',
      );
      return;
    }

    const list =
      await JobDispatchLoadingService.getPackagingList(
        jobId,
        userId,
        locationId,
      );

    setPackagingNumbers(previous => {
  const merged = [...list];

  previous.forEach(item => {
    const alreadyExists = merged.some(
      existing => String(existing.ID) === String(item.ID),
    );

    if (!alreadyExists) {
      merged.push(item);
    }
  });

  return merged;
});

    console.log(
      'PACKAGING REFRESH COMPLETED:',
      list.length,
    );
  } catch (error) {
    console.log('PACKAGING REFRESH ERROR:', error);

    setPackagingError(
      'Unable to refresh packaging numbers.',
    );
  } finally {
    setRefreshing(false);
  }
};

  // --------------------------------------------------
  // SEARCH PACKAGING API
  // --------------------------------------------------

  useEffect(() => {
    if (!showAddPopup || !searchText.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError('');
      return;
    }

    let active = true;

    setSearchLoading(true);
    setSearchError('');
    setSearchResults([]);

    const timer = setTimeout(async () => {
      try {
        if (!userId || !locationId) {
          throw new Error(
            'User ID or Location ID is missing.',
          );
        }

        const results =
          await JobDispatchLoadingService.searchPackaging(
            searchText.trim(),
            userId,
            locationId,
          );

        if (active) {
          setSearchResults(results);
        }
      } catch (error) {
        console.log(
          'SEARCH PACKAGING ERROR:',
          error,
        );

        if (active) {
          setSearchResults([]);
          setSearchError(
            'Unable to search stillages.',
          );
        }
      } finally {
        if (active) {
          setSearchLoading(false);
        }
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    searchText,
    showAddPopup,
    userId,
    locationId,
  ]);

  // --------------------------------------------------
  // OPEN ADD PACKAGING POPUP
  // --------------------------------------------------

  const openAddPopup = () => {
    setSearchText('');
    setSearchResults([]);
    setSelectedStillage(null);
    setSearchError('');

    setShowPackagingDropdown(false);
    setShowAddPopup(true);
  };

  // --------------------------------------------------
  // CLOSE ADD PACKAGING POPUP
  // --------------------------------------------------

  const closeAddPopup = () => {
    setShowAddPopup(false);
    setSelectedStillage(null);
  };

  // --------------------------------------------------
  // ADD SELECTED STILLAGE TO DROPDOWN
  // --------------------------------------------------

  const confirmAddStillage = () => {
    if (!selectedStillage) {
      Alert.alert(
        'Required',
        'Please select a stillage.',
      );
      return;
    }

    const selectedId = String(selectedStillage.ID);

    setPackagingNumbers(previous => {
      const alreadyExists = previous.some(
        item => String(item.ID) === selectedId,
      );

      if (alreadyExists) {
        return previous;
      }

      return [
        ...previous,
        selectedStillage,
      ];
    });

    setPackagingNo(selectedId);

    setShowPackagingDropdown(false);
    setShowAddPopup(false);

    setSelectedStillage(null);
    setSearchText('');

    Alert.alert(
      'Success',
      'Stillage added to Packaging No dropdown.',
    );
  };

  // --------------------------------------------------
  // BARCODE / QR SCANNER
  // --------------------------------------------------

  const handleBarcodeScan = (event: any) => {
  const scannedValue = String(
    event?.nativeEvent?.codeStringValue ?? '',
  ).trim();

  if (!scannedValue) {
    return;
  }

  // Prevent repeated scans of the same barcode
  if (scannedValue === lastScanned.current) {
    return;
  }

  lastScanned.current = scannedValue;

  console.log('Barcode / QR Code Scanned:', scannedValue);

  // Check whether the barcode already exists
  const existingPackaging = packagingNumbers.find(
    item => String(item.ID) === scannedValue,
  );

  if (existingPackaging) {
    // Automatically select existing packaging
    setPackagingNo(String(existingPackaging.ID));
  } else {
    // Create a new dropdown entry from scanned barcode
    const newPackaging: PackagingItem = {
      ID: scannedValue,
      ItemDescription: `Scanned Barcode - ${scannedValue}`,
    };

    // Add scanned barcode to dropdown
    setPackagingNumbers(previous => {
      const alreadyExists = previous.some(
        item => String(item.ID) === scannedValue,
      );

      if (alreadyExists) {
        return previous;
      }

      return [...previous, newPackaging];
    });

    // Automatically select scanned barcode
    setPackagingNo(scannedValue);
  }

  // Close dropdown if open
  setShowPackagingDropdown(false);

  // Play beep when enabled
  if (beepOn) {
    BeepModule?.playBeep();
  }

  // Show scan success message
  setScanSuccess(true);

  if (successTimer.current) {
    clearTimeout(successTimer.current);
  }

  successTimer.current = setTimeout(() => {
    setScanSuccess(false);
  }, 2000);
};

  useEffect(() => {
    return () => {
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
    };
  }, []);

  // --------------------------------------------------
  // CAPTURE IMAGES NAVIGATION
  // --------------------------------------------------

  const openCaptureImages = () => {
    navigation.navigate('Booking', {
      ...route.params,
      bookingNo: jobNo,
    });
  };

  // --------------------------------------------------
  // SELECTED PACKAGING DISPLAY
  // --------------------------------------------------

  const selectedPackaging = packagingNumbers.find(
    item => String(item.ID) === packagingNo,
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <View style={[styles.container, AppStyles.root]}>
      <ScrollView
  contentContainerStyle={styles.content}
  keyboardShouldPersistTaps="handled"
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      enabled={
        mode === 'packaging' &&
        !showAddPopup
      }
      colors={[theme.colors.primary]}
      tintColor={theme.colors.primary}
    />
  }>

        <View style={[styles.card, AppStyles.card]}>

          {/* HEADER */}

          <View style={styles.topRow}>
            <Text style={styles.heading}>
              Job Dispatch Loading
            </Text>

            <TouchableOpacity
              style={styles.captureNavButton}
              onPress={openCaptureImages}
              accessibilityRole="button"
              accessibilityLabel="Capture Images">

              <Text style={styles.captureNavText}>
                📷 Capture Images
              </Text>

            </TouchableOpacity>
          </View>

          {/* JOB NUMBER */}

          <Text style={styles.label}>
            Job No
          </Text>

          <View style={styles.readOnlyField}>
            <Text style={styles.readOnlyText}>
              {jobNo || 'Not available'}
            </Text>
          </View>

          {/* LOADING METHOD */}

          <Text style={styles.label}>
            Select Loading Method
          </Text>

          <View style={styles.modeRow}>

            <TouchableOpacity
              style={[
                styles.modeButton,
                mode === 'packaging' &&
                  styles.selectedMode,
              ]}
              onPress={() => {
                setMode('packaging');
              }}>

              <Text
                style={[
                  styles.modeText,
                  mode === 'packaging' &&
                    styles.selectedModeText,
                ]}>
                Packaging No
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeButton,
                mode === 'scanner' &&
                  styles.selectedMode,
              ]}
              onPress={() => {
                setMode('scanner');
                setShowPackagingDropdown(false);
              }}>

              <Text
                style={[
                  styles.modeText,
                  mode === 'scanner' &&
                    styles.selectedModeText,
                ]}>
                Scanner
              </Text>

            </TouchableOpacity>

          </View>

          {/* PACKAGING MODE */}

          {mode === 'packaging' && (
            <View>

              <Text style={styles.label}>
                Packaging No
              </Text>

              {/* DROPDOWN */}

              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => {
                  setShowPackagingDropdown(
                    previous => !previous,
                  );
                }}>

                <Text
                  style={styles.dropdownText}
                  numberOfLines={2}>

                  {selectedPackaging
                    ? `${selectedPackaging.ID} - ${selectedPackaging.ItemDescription}`
                    : 'Select Packaging No'}

                </Text>

                <Text style={styles.dropdownArrow}>
                  ⌄
                </Text>

              </TouchableOpacity>

              {/* DROPDOWN ITEMS */}

              {showPackagingDropdown && (
                <View style={styles.dropdownList}>

                  {loadingPackaging ? (
                    <Text style={styles.emptyText}>
                      Loading packaging numbers...
                    </Text>
                  ) : packagingError ? (
                    <Text style={styles.emptyText}>
                      {packagingError}
                    </Text>
                  ) : packagingNumbers.length > 0 ? (
                    <ScrollView
                      nestedScrollEnabled
                      style={{maxHeight: 250}}>

                      {packagingNumbers.map(item => (
                        <TouchableOpacity
                          key={String(item.ID)}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setPackagingNo(
                              String(item.ID),
                            );

                            setShowPackagingDropdown(
                              false,
                            );
                          }}>

                          <Text
                            style={styles.dropdownItemText}>
                            {item.ID} - {item.ItemDescription}
                          </Text>

                        </TouchableOpacity>
                      ))}

                    </ScrollView>
                  ) : (
                    <Text style={styles.emptyText}>
                      No packaging numbers available.
                    </Text>
                  )}

                </View>
              )}

              {/* ADD BUTTON */}

              <TouchableOpacity
                style={[
                  styles.button,
                  AppStyles.primaryButton,
                ]}
                onPress={openAddPopup}>

                <Text style={styles.buttonText}>
                  ADD
                </Text>

              </TouchableOpacity>

            </View>
          )}

          {/* SCANNER MODE */}

          {mode === 'scanner' && (
            <View>

              <Text style={styles.label}>
                Scan Barcode / QR Code
              </Text>

              <View style={styles.scannerControls}>

                <View style={styles.switchGroup}>
                  <Text style={styles.switchLabel}>
                    Camera
                  </Text>

                  <Switch
                    value={cameraOn}
                    onValueChange={setCameraOn}
                    trackColor={{
                      false: theme.colors.border,
                      true: theme.colors.primary,
                    }}
                  />
                </View>

                <View style={styles.switchGroup}>
                  <Text style={styles.switchLabel}>
                    Beep
                  </Text>

                  <Switch
                    value={beepOn}
                    onValueChange={setBeepOn}
                    trackColor={{
                      false: theme.colors.border,
                      true: theme.colors.primary,
                    }}
                  />
                </View>

                <View style={styles.switchGroup}>
                  <Text style={styles.switchLabel}>
                    Torch
                  </Text>

                  <Switch
                    value={torchOn}
                    onValueChange={setTorchOn}
                    disabled={!cameraOn}
                    trackColor={{
                      false: theme.colors.border,
                      true: theme.colors.primary,
                    }}
                  />
                </View>

              </View>

              {cameraOn && (
                <View style={styles.scannerContainer}>

                  <Camera
                    style={styles.scannerCamera}
                    scanBarcode={true}
                    onReadCode={handleBarcodeScan}
                    torchMode={
                      torchOn ? 'on' : 'off'
                    }
                    scanThrottleDelay={1500}
                    showFrame={true}
                  />

                </View>
              )}

              {scanSuccess && (
  <View style={styles.successBox}>
    <Text style={styles.successText}>
      ✓ Barcode Added to Packaging No!
    </Text>
  </View>
)}

            </View>
          )}

        </View>

      </ScrollView>

      {/* ADD PACKAGING POPUP */}

      <Modal
        visible={showAddPopup}
        transparent
        animationType="fade"
        onRequestClose={closeAddPopup}>

        <View style={styles.modalOverlay}>

          <View style={styles.modalContainer}>

            {/* POPUP HEADER */}

            <View style={styles.modalHeader}>

              <Text style={styles.modalTitle}>
                Add Packaging
              </Text>

              <TouchableOpacity
                onPress={closeAddPopup}
                accessibilityRole="button"
                accessibilityLabel="Close popup">

                <Text style={styles.closeText}>
                  ✕
                </Text>

              </TouchableOpacity>

            </View>

            {/* SELECT PACK */}

            <Text style={styles.label}>
              Select Pack
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Search Packaging Item"
              placeholderTextColor={
                theme.colors.secondaryText
              }
              value={searchText}
              onChangeText={text => {
                setSearchText(text);
                setSelectedStillage(null);
              }}
              autoCapitalize="characters"
            />

            {/* LOADING */}

            {searchLoading && (
              <ActivityIndicator
                size="small"
                color={theme.colors.primary}
                style={{marginTop: 15}}
              />
            )}

            {/* SEARCH ERROR */}

            {!!searchError && (
              <Text style={styles.emptyText}>
                {searchError}
              </Text>
            )}

            {/* SEARCH RESULTS */}

            {!searchLoading &&
              !searchError &&
              searchText.trim().length > 0 && (

                <ScrollView
                  style={styles.searchResultList}
                  keyboardShouldPersistTaps="always"
                  nestedScrollEnabled>

                  {searchResults.length > 0 ? (
                    searchResults.map(item => {
                      const isSelected =
                        String(selectedStillage?.ID) ===
                        String(item.ID);

                      return (
                        <TouchableOpacity
                          key={String(item.ID)}
                          style={[
                            styles.searchResultItem,
                            isSelected &&
                              styles.selectedSearchItem,
                          ]}
                          onPress={() => {
                            setSelectedStillage(item);
                          }}>

                          <Text
                            style={[
                              styles.dropdownItemText,
                              styles.searchResultText,
                            ]}>
                            {item.ItemDescription}
                          </Text>

                          {isSelected && (
                            <Text
                              style={styles.selectedCheck}>
                              ✓
                            </Text>
                          )}

                        </TouchableOpacity>
                      );
                    })
                  ) : (
                    <Text style={styles.emptyText}>
                      No matching stillages found.
                    </Text>
                  )}

                </ScrollView>
              )}

            {/* POPUP BUTTONS */}

            <View style={styles.modalButtonRow}>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeAddPopup}>

                <Text style={styles.modalButtonText}>
                  Cancel
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  !selectedStillage &&
                    styles.disabledButton,
                ]}
                disabled={!selectedStillage}
                onPress={confirmAddStillage}>

                <Text style={styles.modalButtonText}>
                  + Add Packaging
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </View>

      </Modal>

    </View>
  );
};

export default SteelagesLoadingModule;

// ==================================================
// STYLES
// ==================================================

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    content: {
      padding: 16,
      paddingBottom: 30,
    },

    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      padding: 16,
    },

    heading: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.text,
      flexShrink: 1,
      marginRight: 8,
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
      marginTop: 15,
    },

    readOnlyField: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      padding: 12,
      backgroundColor: theme.colors.background,
    },

    readOnlyText: {
      color: theme.colors.text,
      fontSize: 14,
      fontWeight: '600',
    },

    modeRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 5,
    },

    modeButton: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      backgroundColor: theme.colors.background,
    },

    selectedMode: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },

    modeText: {
      color: theme.colors.text,
      fontWeight: '600',
      fontSize: 13,
    },

    selectedModeText: {
      color: theme.colors.onPrimary,
    },

    input: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 11,
      color: theme.colors.text,
      backgroundColor: theme.colors.background,
      fontSize: 14,
    },

    button: {
      backgroundColor: theme.colors.primary,
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 18,
    },

    buttonText: {
      color: theme.colors.onPrimary,
      fontWeight: 'bold',
      fontSize: 13,
    },

    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },

    captureNavButton: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.background,
    },

    captureNavText: {
      color: theme.colors.primary,
      fontSize: 12,
      fontWeight: '600',
    },

    dropdown: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: theme.colors.background,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    dropdownText: {
      color: theme.colors.text,
      fontSize: 14,
      flex: 1,
    },

    dropdownArrow: {
      color: theme.colors.text,
      fontSize: 20,
      marginLeft: 10,
    },

    dropdownList: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      marginTop: 5,
      backgroundColor: theme.colors.surface,
    },

    dropdownItem: {
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },

    dropdownItemText: {
      color: theme.colors.text,
      fontSize: 14,
    },

    emptyText: {
      color: theme.colors.secondaryText,
      padding: 12,
    },

    // SCANNER

    scannerControls: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 15,
    },

    switchGroup: {
      alignItems: 'center',
      flex: 1,
    },

    switchLabel: {
      color: theme.colors.text,
      fontSize: 14,
      marginBottom: 5,
    },

    scannerContainer: {
      height: 350,
      borderRadius: 12,
      overflow: 'hidden',
      marginTop: 15,
      backgroundColor: '#000000',
    },

    scannerCamera: {
      flex: 1,
    },

    successBox: {
      backgroundColor: '#15803D',
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 12,
    },

    successText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },

    // POPUP

    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.65)',
      justifyContent: 'center',
      padding: 20,
    },

    modalContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      padding: 20,
      maxHeight: '80%',
    },

    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },

    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
    },

    closeText: {
      color: theme.colors.text,
      fontSize: 20,
      fontWeight: 'bold',
    },

    searchResultList: {
      maxHeight: 250,
      marginTop: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
    },

    searchResultItem: {
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    searchResultText: {
      flex: 1,
    },

    selectedSearchItem: {
      backgroundColor: theme.colors.background,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.primary,
    },

    selectedCheck: {
      color: theme.colors.primary,
      fontSize: 18,
      fontWeight: 'bold',
      marginLeft: 10,
    },

    modalButtonRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginTop: 20,
      gap: 10,
    },

    cancelButton: {
      backgroundColor: '#6C757D',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
    },

    confirmButton: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
    },

    disabledButton: {
      opacity: 0.5,
    },

    modalButtonText: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 13,
    },
  });
}