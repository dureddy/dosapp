import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VendorService from '../../services/VendorService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const VendorVehicleModule = ({
 route,
 navigation,
}: any) => {
  const {
  userId,
  locationId,
} = route?.params || {};
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

const loadJobs = async (isRefresh = false) => {
  try {
    if (!isRefresh) {
      setLoading(true);
    }


console.log('Route UserId =', userId);
console.log('Route LocationId =', locationId);
console.log('========== VENDOR STORAGE ==========');
console.log('USERID = ', userId);
console.log('LOCATIONID = ', locationId);
console.log('====================================');
    console.log('Loading jobs for:', userId, locationId);

    const data = await VendorService.getVendorJobs(
  userId || '',
  locationId || '',
);

    console.log('========== VENDOR JOBS ==========');
console.log(JSON.stringify(data, null, 2));
console.log('=================================');

    if (Array.isArray(data)) {
      setJobs(data);
      console.log('Jobs displayed:', data.length);
    } else {
      console.log('Unexpected API response:', data);
      setJobs([]);
    }
  } catch (error) {
    console.log('Load Jobs Error:', error);
  } finally {
  if (!isRefresh) {
    setLoading(false);
  }
}
};

const onRefresh = async () => {
  if (refreshing || loading) {
    return;
  }

  setRefreshing(true);

  try {
    console.log('VENDOR JOBS REFRESH STARTED');

    await loadJobs(true);
    console.log('VENDOR JOBS REFRESH COMPLETED');
  } catch (error) {
    console.log('VENDOR JOBS REFRESH ERROR:', error);
  } finally {
    setRefreshing(false);
  }
};

  const openJob = async (item: any) => {
 try {
   const job = await VendorService.getJobDetails(
     item.ID,
     userId,
     locationId,
   );

   navigation.navigate('VendorVehicleEdit', {
     ...route.params,
     selectedJob: job,
   });

 } catch (error) {
   console.log(error);
   Alert.alert(
     'Error',
     'Unable to load job details',
   );
 }
};

  const renderItem = ({item}: any) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openJob(item)}>
      <Text style={styles.booking}>
        {item.DSRBookingNo}
      </Text>

      <Text style={styles.route}>
        {item.SourceName} ➜ {item.DestinationName}
      </Text>

      <Text>
        Vehicle Type: {item.VehicleTypeName}
      </Text>

      <Text>
        Vehicle:
        {' '}
        {item.VehicleNo || 'Not Assigned'}
      </Text>

      <Text>Status: {item.Status}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />
      ) : (
        
<FlatList
  data={jobs}
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[theme.colors.primary]}
      tintColor={theme.colors.primary}
    />
  }
  keyExtractor={(item, index) => String(item.ID ?? index)}
  renderItem={({item}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openJob(item)}
    >
      <Text style={styles.booking}>
        Job ID: {item.ID}
      </Text>

      <Text style={styles.route}>
        {item.SourceName} ➜ {item.DestinationName}
      </Text>

      <Text style={styles.cardText}>
 Vehicle Type: {item.VehicleTypeName || 'N/A'}
</Text>

<Text style={styles.cardText}>
 Vehicle: {item.VehicleNo || 'Not Assigned'}
</Text>

<Text style={styles.cardText}>
 Vendor: {item.VendorName || 'N/A'}
</Text>

<Text style={styles.cardText}>
 Document No: {item.DocNo || 'N/A'}
</Text>
    </TouchableOpacity>
  )}
  ListEmptyComponent={
    <Text style={{textAlign: 'center', marginTop: 30}}>
      No vendor jobs available
    </Text>
  }
/>

      )}
    </View>
  );
};

export default VendorVehicleModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
  card: {
    backgroundColor: theme.colors.surface,
    marginBottom: 12,
    padding: 15,
    borderRadius: 10,
    elevation: 3,
  },
  cardText: {
 color: theme.colors.text,
 fontSize: 14,
 marginTop: 4,
},
  booking: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  route: {
 marginVertical: 6,
 fontWeight: '600',
 color: theme.colors.text,
},

  sectionHeading: {
  fontSize: 16,
  fontWeight: '700',
  color: theme.colors.primary,
  marginTop: 12,
  marginBottom: 14,
  borderBottomWidth: 1,
  borderBottomColor: theme.colors.divider,
  paddingBottom: 8,
},

  modalContainer: {
    flex: 1,
    padding: 20,
  },
  title: {
  fontSize: 21,
  fontWeight: '700',
  color: theme.colors.onPrimary,
},
  input: {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 9,
  marginBottom: 15,
  paddingHorizontal: 13,
  height: 49,
  backgroundColor: theme.colors.surface,
  color: theme.colors.text,
  fontSize: 14,
},

  saveButton: {
  backgroundColor: theme.colors.primary,
  padding: 15,
  borderRadius: 10,
  alignItems: 'center',
  marginTop: 5,
  elevation: 2,
},

saveText: {
  color: theme.colors.onPrimary,
  textAlign: 'center',
  fontWeight: '700',
  fontSize: 16,
},

cancelButton: {
  backgroundColor: theme.colors.background,
  padding: 14,
  borderRadius: 10,
  marginTop: 10,
  borderWidth: 1,
  borderColor: theme.colors.border,
},

cancelText: {
  color: theme.colors.text,
  textAlign: 'center',
  fontWeight: '700',
  fontSize: 15,
},

fullScreenContainer: {
  flex: 1,
  backgroundColor: theme.colors.elevatedSurface,
},
modalScroll: {
  flexGrow: 1,
  padding: 16,
},

modalCard: {
  flex: 1,
  backgroundColor: theme.colors.surface,
  padding: 20,
},

modalHeader: {
  backgroundColor: theme.colors.primary,
  padding: 20,
  borderRadius: 12,
  marginBottom: 20,
},

subtitle: {
  fontSize: 13,
  color: theme.colors.onPrimary,
  marginTop: 6,
},


fieldLabel: {
  fontSize: 14,
  fontWeight: '600',
  color: theme.colors.text,
  marginBottom: 7,
},

remarkInput: {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 9,
  marginBottom: 20,
  padding: 13,
  minHeight: 90,
  backgroundColor: theme.colors.surface,
  color: theme.colors.text,
  fontSize: 14,
},



  });
}