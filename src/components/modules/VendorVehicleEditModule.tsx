import React, {useMemo, useState,} from 'react';
import {
 View,
 Text,
 TextInput,
 TouchableOpacity,
 Alert,
 ScrollView,
 StyleSheet,
 RefreshControl,
 ActivityIndicator,
} from 'react-native';

import VendorService from '../../services/VendorService';
import {useSystemTheme} from '../../styles/Theme';

const VendorVehicleEditModule = ({
 route,
 navigation,
}: any) => {
 const theme = useSystemTheme();
 const styles = createStyles(theme);

 const selectedJob =
   route.params?.selectedJob;

 const [vehicleNo, setVehicleNo] =
   useState(selectedJob?.VehicleNo || '');

 const [driverName, setDriverName] =
   useState(selectedJob?.DriverName || '');

 const [driverContactNo, setDriverContactNo] =
   useState(selectedJob?.DriverContactNo || '');

 const [driverLicenceNo, setDriverLicenceNo] =
   useState(selectedJob?.DriverLicenceNo || '');

 const [cntrNo, setCntrNo] =
   useState(selectedJob?.Cntr || '');

 const [remark, setRemark] =
   useState(selectedJob?.Remark || '');

   const [refreshing, setRefreshing] = useState(false);


   const onRefresh = async () => {
  if (refreshing) {
    return;
  }

  setRefreshing(true);

  try {
    console.log('REFRESHING VEHICLE DETAILS');

    const latestJob = await VendorService.getJobDetails(
      selectedJob.ID,
      route.params?.userId,
      route.params?.locationId,
    );

    if (!latestJob) {
      throw new Error('No vehicle details returned');
    }

    setVehicleNo(latestJob.VehicleNo || '');
    setCntrNo(latestJob.Cntr || '');
    setDriverName(latestJob.DriverName || '');
    setDriverContactNo(latestJob.DriverContactNo || '');
    setDriverLicenceNo(latestJob.DriverLicenceNo || '');
    setRemark(latestJob.Remark || '');

    console.log('VEHICLE DETAILS REFRESHED');

  } catch (error) {
    console.log('VEHICLE REFRESH ERROR:', error);

    Alert.alert(
      'Refresh Failed',
      'Unable to load latest vehicle details.',
    );
  } finally {
    setRefreshing(false);
  }
};

 const saveVehicle = async () => {
   try {

     const response =
       await VendorService.updateVehicle({
         Id: selectedJob.ID,
         VehicleNo: vehicleNo,
         DriverName: driverName,
         DriverContactNo: driverContactNo,
         DriverLicenceNo: driverLicenceNo,
         CntrNo: cntrNo,
         Remark: remark,

         UserId: route.params?.userId,
         LocationId: route.params?.locationId,
       });

     Alert.alert(
       response.success
         ? 'Success'
         : 'Error',
       response.message,
     );

     if (response.success) {
       navigation.goBack();
     }
   } catch (error) {
     Alert.alert(
       'Error',
       'Failed to update vehicle',
     );
   }
 };

 return (
   <ScrollView
  style={{
    flex: 1,
    padding: 15,
  }}
  keyboardShouldPersistTaps="handled"
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[theme.colors.primary]}
      tintColor={theme.colors.primary}
    />
  }>

     <Text
       style={{
         fontSize: 20,
         fontWeight: '700',
         marginBottom: 20,
         color: theme.colors.text,
       }}>
       Vehicle Assignment
     </Text>

     <Text
       style={{
         color: theme.colors.text,
         marginBottom: 5,
       }}>
       Vehicle Number
     </Text>

     <TextInput
       value={vehicleNo}
       onChangeText={setVehicleNo}
       style={styles.input}
     />

     <Text
       style={{
         color: theme.colors.text,
         marginBottom: 5,
       }}>
       Container Number
     </Text>

     <TextInput
       value={cntrNo}
       onChangeText={setCntrNo}
       style={styles.input}
     />

     <Text
       style={{
         color: theme.colors.text,
         marginBottom: 5,
       }}>
       Driver Name
     </Text>

     <TextInput
       value={driverName}
       onChangeText={setDriverName}
       style={styles.input}
     />

     <Text
       style={{
         color: theme.colors.text,
         marginBottom: 5,
       }}>
       Driver Contact Number
     </Text>

     <TextInput
       value={driverContactNo}
       onChangeText={setDriverContactNo}
       style={styles.input}
     />

     <Text
       style={{
         color: theme.colors.text,
         marginBottom: 5,
       }}>
       Driver Licence Number
     </Text>

     <TextInput
       value={driverLicenceNo}
       onChangeText={setDriverLicenceNo}
       style={styles.input}
     />

     <Text
       style={{
         color: theme.colors.text,
         marginBottom: 5,
       }}>
       Remarks
     </Text>

     <TextInput
       multiline
       value={remark}
       onChangeText={setRemark}
       style={styles.remark}
     />

     <TouchableOpacity
       style={styles.saveButton}
       onPress={saveVehicle}>
       <Text style={{color: '#fff'}}>
         Update Vehicle
       </Text>
     </TouchableOpacity>

   </ScrollView>
 );
};

function createStyles(theme: any) {
  return StyleSheet.create({
    input: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      padding: 12,
      marginBottom: 15,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
    },

    remark: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      padding: 12,
      minHeight: 100,
      marginBottom: 20,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      textAlignVertical: 'top',
    },

    saveButton: {
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      padding: 15,
      borderRadius: 8,
    },
  });
}

export default VendorVehicleEditModule;