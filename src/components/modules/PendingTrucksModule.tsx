import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import OperationsService from '../../services/OperationsService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

interface TruckItem {
  id: number;
  docno: string;
  CustomerName: string;
  VendorName: string;
  Source: string;
  Destination: string;
  VehicleType: string;
}

const PendingTrucksModule = ({navigation, route}: any) => {
  const theme = useSystemTheme();

  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [trucks, setTrucks] = useState<TruckItem[]>([]);

  const action = route.params?.action || 'L';

  // --------------------------------------------------
  // LOAD TRUCK LIST
  // --------------------------------------------------

  const loadData = useCallback(async () => {
    try {
      console.log('ACTION = ', action);

      const data = await OperationsService.getTruckList(action);

      console.log(
        'Truck API FULL RESPONSE = ',
        JSON.stringify(data, null, 2),
      );

      console.log('Truck Count = ', data?.Data?.length);

      if (data?.Success === true && Array.isArray(data.Data)) {
        setTrucks(data.Data);

        const oneJob = data.Data.find((x: any) => x.id === 82662);

        console.log(
          'ONE JOB ITEM =',
          JSON.stringify(oneJob),
        );
      } else {
        console.log(
          'Truck API FAILED:',
          data?.Message,
          data?.Error,
        );

        setTrucks([]);
      }
    } catch (error) {
      console.log('Truck API ERROR = ', error);
    } finally {
      setLoading(false);
    }
  }, [action]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --------------------------------------------------
  // PULL TO REFRESH
  // --------------------------------------------------

  const onRefresh = useCallback(async () => {
    console.log('PULL TO REFRESH STARTED');

    setRefreshing(true);

    try {
      await loadData();
    } finally {
      setRefreshing(false);

      console.log('PULL TO REFRESH COMPLETED');
    }
  }, [loadData]);

  // --------------------------------------------------
  // OPEN BOOKING / POD
  // --------------------------------------------------

  const openTruck = (item: TruckItem) => {
    console.log('action = ', action);
    console.log('route.params = ', route.params);
    console.log('SELECT TRUCK CLICKED');

    console.log('Selected Item = ', item);

    console.log('Passing To Booking = ', {
      userId: route.params?.userId,
      fullName: route.params?.fullName,
      roleCode: route.params?.roleCode,
      bookingNo: item.docno,
      selectedId: item.id,
      action: action,
    });

    // POD NAVIGATION
    if (action === 'P') {
      navigation.navigate('POD', {
        userId: route.params?.userId,
        fullName: route.params?.fullName,
        roleCode: route.params?.roleCode,

        bookingNo: item.docno,
        vendorName: item.VendorName,
        selectedId: item.id,

        action: 'P',
      });

      return;
    }

    // LOADING / UNLOADING NAVIGATION
    navigation.navigate('Booking', {
      userId: route.params?.userId,
      fullName: route.params?.fullName,
      roleCode: route.params?.roleCode,

      bookingNo: item.docno,
      vendorName: item.VendorName,
      customerName: item.CustomerName,
      source: item.Source,
      destination: item.Destination,
      vehicleType: item.VehicleType,

      selectedId: item.id,
      action: action,

      menuList: route.params?.menuList || [],
      menuCount: route.params?.menuCount || 0,
    });
  };

  // --------------------------------------------------
  // OPEN STEELAGES LOADING
  // --------------------------------------------------

  const openSteelagesLoading = (item: TruckItem) => {
    console.log('STEELAGES LOADING CLICKED');
    console.log('Selected Truck:', item);

    navigation.navigate('SteelagesLoading', {
      userId: route.params?.userId,
      fullName: route.params?.fullName,
      roleCode: route.params?.roleCode,

      bookingNo: item.docno,
      selectedId: item.id,
      vendorName: item.VendorName,
      customerName: item.CustomerName,
      source: item.Source,
      destination: item.Destination,
      vehicleType: item.VehicleType,

      action: action,

      jobId: item.id,
      locationId: route.params?.locationId,
    });
  };

  // --------------------------------------------------
  // INITIAL LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />
      </View>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <View style={[styles.container, AppStyles.root]}>
      <FlatList
        data={trucks}
        keyExtractor={item => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        renderItem={({item}) => (
          <View style={[styles.card, AppStyles.card]}>

            <Text style={styles.docNo}>
              DOC NO : {item.docno}
            </Text>

            <Text style={styles.detail}>
              CustomerName : {item.CustomerName}
            </Text>

            <Text style={styles.detail}>
              VendorName : {item.VendorName}
            </Text>

            <Text style={styles.route}>
              📍 {item.Source} → {item.Destination}
            </Text>

            <Text style={styles.detail}>
              🚚 VehicleType : {item.VehicleType}
            </Text>

            <View style={styles.buttonRow}>

              {action === 'P' ? (

                // POD: SINGLE BUTTON
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    AppStyles.primaryButton,
                  ]}
                  onPress={() => openTruck(item)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actionButtonText}>
                    POD
                  </Text>
                </TouchableOpacity>

              ) : (

                // LOADING / UNLOADING: TWO BUTTONS
                <>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      AppStyles.primaryButton,
                    ]}
                    onPress={() => openSteelagesLoading(item)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.actionButtonText}>
                      STEELAGES LOADING
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      AppStyles.primaryButton,
                    ]}
                    onPress={() => openTruck(item)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.actionButtonText}>
                      CAPTURE IMAGES
                    </Text>
                  </TouchableOpacity>
                </>

              )}

            </View>
          </View>
        )}
      />
    </View>
  );
};

export default PendingTrucksModule;

// ==================================================
// STYLES
// ==================================================

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      padding: 15,
    },

    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 20,
      padding: 18,
      marginBottom: 15,
      elevation: 6,

      borderLeftWidth: 6,
      borderLeftColor: theme.colors.primary,
    },

    docNo: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 10,
    },

    detail: {
      fontSize: 14,
      color: theme.colors.secondaryText,
      marginTop: 4,
    },

    route: {
      color: theme.colors.primary,
      fontWeight: '600',
      marginTop: 10,
    },

    selectButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
      padding: 12,
      marginTop: 15,
      alignItems: 'center',
    },

    selectButtonText: {
      color: theme.colors.onPrimary,
      fontWeight: 'bold',
      fontSize: 14,
    },

    loader: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },

    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 15,
      gap: 8,
    },

    actionButton: {
      flex: 1,
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 4,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 45,
    },

    actionButtonText: {
      color: theme.colors.onPrimary,
      fontSize: 11,
      fontWeight: 'bold',
      textAlign: 'center',
    },
  });
}