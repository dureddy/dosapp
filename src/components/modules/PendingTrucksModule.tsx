import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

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

const PendingTrucksModule = ({
  navigation,
  route,
}: any) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [loading, setLoading] = useState(true);
  const [trucks, setTrucks] = useState<TruckItem[]>([]);
  const action = route.params?.action || 'L';

  const loadData = useCallback(async () => {
  try {
    console.log('ACTION = ', action);

    const data = await OperationsService.getTruckList(action);

    console.log(
      'Truck API FULL RESPONSE = ',
      JSON.stringify(data, null, 2)
    );

    console.log(
      'Truck Count = ',
      data?.Data?.length
    );

    setTrucks(data.Data || []);
  } catch (error) {
    console.log(
      'Truck API ERROR = ',
      error
    );
  } finally {
    setLoading(false);
  }
}, [action]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, AppStyles.root]}>
      <FlatList
        data={trucks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
  style={[styles.card, AppStyles.card]}
  onPress={() => openTruck(item)}
>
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

  <View style={[styles.selectButton, AppStyles.primaryButton]}>
    <Text style={AppStyles.buttonText}>
      SELECT TRUCK
    </Text>
  </View>
</TouchableOpacity>
        )}
      />
    </View>
  );
};

export default PendingTrucksModule;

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
  });
}