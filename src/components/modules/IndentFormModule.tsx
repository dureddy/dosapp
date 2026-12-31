
import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';

import {Picker} from '@react-native-picker/picker';
import IndentService from '../../services/IndentService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const IndentFormModule = ({route, navigation}: any) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const {
    token,
    userId,
    accountId,
    locationId,
    roleCode,
    indentData,
  } = route.params || {};

  console.log(
  'SourceList',
  JSON.stringify(indentData?.SourceList, null, 2)
);

console.log(
  'LoadTypeList',
  JSON.stringify(indentData?.LoadTypeList, null, 2)
);

  const [shipperId, setShipperId] = useState(
    indentData?.ShipperId || 0,
  );

  const [sourceId, setSourceId] = useState(
  indentData?.SourceId || 0,
);

  const [destinationId, setDestinationId] = useState(
    indentData?.DestinationId || 0,
  );

  const [vehicleTypeId, setVehicleTypeId] = useState(
    indentData?.VehicleTypeId || 0,
  );

  const [loadtype, setLoadtype] = useState('');
  const [wt, setWt] = useState('');
  const [volume, setVolume] = useState('');
  const [remark, setRemark] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
  if (refreshing || saving) {
    return;
  }

  setRefreshing(true);

  try {
    console.log('INDENT FORM REFRESH STARTED');

    // Reset dropdown selections to initial values
    setShipperId(indentData?.ShipperId || 0);
    setSourceId(indentData?.SourceId || 0);
    setDestinationId(indentData?.DestinationId || 0);
    setVehicleTypeId(indentData?.VehicleTypeId || 0);

    // Clear entered values
    setLoadtype('');
    setWt('');
    setVolume('');
    setProductDescription('');
    setRemark('');

    console.log('INDENT FORM REFRESH COMPLETED');
  } catch (error) {
    console.log('INDENT FORM REFRESH ERROR:', error);
  } finally {
    setRefreshing(false);
  }
};

  const saveIndent = async () => {
    if (!indentData) {
      Alert.alert('Error', 'Indent details not loaded.');
      return;
    }

    if (!destinationId) {
      Alert.alert('Validation', 'Please select Destination');
      return;
    }

    if (!vehicleTypeId) {
      Alert.alert('Validation', 'Please select Vehicle Type');
      return;
    }

    if (!loadtype) {
      Alert.alert('Validation', 'Please select Load Type');
      return;
    }

    try {
      setSaving(true);
      console.log(
 'SAVE REQUEST',
 JSON.stringify(
 {
   ID: indentData.ID,

   UserId: userId,
   AccountId: accountId,
   LocationId: locationId,
   RoleCode: roleCode,

   ShipperId: shipperId,
   SourceId: sourceId,
   DestinationId: destinationId,
   VehicleTypeId: vehicleTypeId,

   Loadtype: loadtype,
 },
 null,
 2,
 ),
);

      const result: any = await IndentService.save({
  ID: indentData.ID,

  UserId: userId,
  AccountId: accountId,
  LocationId: locationId,
  RoleCode: roleCode,

  ShipperId: shipperId,
  SourceId: sourceId,
  DestinationId: destinationId,
  VehicleTypeId: vehicleTypeId,

  AppointmentDateTime: indentData.AppointmentDateTime,
  AppointmentHour: indentData.AppointmentHour,
  AppointmentMinute: indentData.AppointmentMinute,

  WT: Number(wt || 0),
  Volume: Number(volume || 0),

  Loadtype: loadtype,

  Remark: remark || 'NA',
  ProductDescription: productDescription || 'NA',
});

console.log(
  'SaveIndent Response:',
  JSON.stringify(result, null, 2),
);

Alert.alert(
  'Success',
  result?.Message ||
  result?.message ||
  'Indent saved successfully',
  [
    {
      text: 'OK',
      onPress: () => {
        navigation.navigate('IndentList', {
          userId,
          accountId,
          locationId,
          roleCode,
        });
      },
    },
  ],
);
} 
catch (error: any) {
  console.log(
    'Save Indent Error:',
    error,
  );

  console.log(
    'Save Indent Error JSON:',
    JSON.stringify(error, null, 2),
  );

  Alert.alert(
    'Error',
    error?.message ||
    'Unable to save indent',
  );
}
finally {
      setSaving(false);
    }
  };

  if (!indentData) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          Indent details not received.
        </Text>
        <Text style={styles.errorSubText}>
          Please go back and try again.
        </Text>
      </View>
    );
  }

  const filteredDestinationList =
  indentData?.DestinationList?.filter(
    (x: any) => x.ID !== sourceId,
  ) || [];

  return (
    <View style={[styles.screen, AppStyles.root]}>
      <ScrollView
  style={styles.container}
  contentContainerStyle={styles.scrollContent}
  keyboardShouldPersistTaps="handled"
  showsVerticalScrollIndicator={false}
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      enabled={!saving}
      colors={[theme.colors.primary]}
      tintColor={theme.colors.primary}
    />
  }>

        {/* FORM CARD */}
        <View style={[styles.card, AppStyles.card]}>

          <Text style={AppStyles.sectionTitle}>
            Transportation Details
          </Text>

          <Text style={AppStyles.sectionSubtitle}>
            Select the required details for your shipment.
          </Text>

          {/* SHIPPER */}
          <Text style={AppStyles.fieldLabel}>Shipper</Text>

          <View style={[styles.pickerContainer, AppStyles.dropdown]}>
            <Picker
              selectedValue={shipperId}
              onValueChange={value => setShipperId(value)}
              style={styles.picker}
dropdownIconColor={theme.colors.text}
mode="dropdown"
itemStyle={styles.pickerItem}>

              <Picker.Item
                label="Select Shipper"
                value={0}
                color={theme.colors.secondaryText}
              />

              {indentData?.ShipperList?.map((item: any) => (
                <Picker.Item
                  key={item.ID}
                  label={item.AccountName}
                  value={item.ID}
                  color={theme.colors.secondaryText}
                />
              ))}
            </Picker>
          </View>
           <Text style={AppStyles.fieldLabel}>Source *</Text>

<View style={[styles.pickerContainer, AppStyles.dropdown]}>
  <Picker
  selectedValue={sourceId}
  onValueChange={value => setSourceId(value)}
  style={styles.picker}
  dropdownIconColor={theme.colors.text}
  mode="dropdown"
  itemStyle={styles.pickerItem}>

    <Picker.Item
  label="Select Source"
  value={0}
  color={theme.colors.secondaryText}
/>

{indentData?.SourceList?.map((item: any) => (
  <Picker.Item
    key={item.ID}
    label={item.LocationName}
    value={item.ID}
    color={theme.colors.secondaryText}
  />
))}
  </Picker>
</View>

          {/* DESTINATION */}
          <Text style={AppStyles.fieldLabel}>Destination *</Text>

          <View style={[styles.pickerContainer, AppStyles.dropdown]}>
            <Picker
              selectedValue={destinationId}
              onValueChange={value => setDestinationId(value)}
              style={styles.picker}
dropdownIconColor={theme.colors.text}
mode="dropdown"
itemStyle={styles.pickerItem}>

              <Picker.Item
  label="Select Destination"
  value={0}
  color={theme.colors.secondaryText}
/>

              {filteredDestinationList.map((item: any) => (
  <Picker.Item
    key={item.ID}
    label={item.LocationName}
    value={item.ID}
    color={theme.colors.secondaryText}
  />
))}
            </Picker>
          </View>

          {/* VEHICLE TYPE */}
          <Text style={AppStyles.fieldLabel}>Vehicle Type *</Text>

          <View style={[styles.pickerContainer, AppStyles.dropdown]}>
            <Picker
              selectedValue={vehicleTypeId}
              onValueChange={value => setVehicleTypeId(value)}
              style={styles.picker}
              dropdownIconColor={theme.colors.text}
              mode="dropdown"
              itemStyle={styles.pickerItem}>

              <Picker.Item
                label="Select Vehicle Type"
                value={0}
                color={theme.colors.secondaryText}
              />

              {indentData?.VehicleTypeList?.map((item: any) => (
                <Picker.Item
                  key={item.ID}
                  label={item.VehicleType}
                  value={item.ID}
                  color={theme.colors.secondaryText}
                />
              ))}
            </Picker>
          </View>

          {/* LOAD TYPE */}
          <Text style={AppStyles.fieldLabel}>Load Type *</Text>

          <View style={[styles.pickerContainer, AppStyles.dropdown]}>
            <Picker
              selectedValue={loadtype}
              onValueChange={value => setLoadtype(value)}
              style={styles.picker}
              dropdownIconColor={theme.colors.text}
              mode="dropdown"
              itemStyle={styles.pickerItem}>

              <Picker.Item
                label="Select Load Type"
                value=""
                color={theme.colors.secondaryText}
              />

              {indentData?.LoadTypeList?.map((item: string) => (
                <Picker.Item
                  key={item}
                  label={item}
                  value={item}
                  color={theme.colors.secondaryText}
                />
              ))}
            </Picker>
          </View>

          {/* DIVIDER */}
          <View style={styles.divider} />

          <Text style={AppStyles.sectionTitle}>
            Additional Information
          </Text>

          <Text style={AppStyles.sectionSubtitle}>
            Enter shipment weight, volume and other details.
          </Text>

          {/* WEIGHT */}
          <Text style={AppStyles.fieldLabel}>Weight</Text>

          <TextInput
            style={[styles.input, AppStyles.input]}
            placeholder="Enter weight"
            placeholderTextColor={theme.colors.placeholder}
            value={wt}
            onChangeText={setWt}
            keyboardType="numeric"
          />

          {/* VOLUME */}
          <Text style={AppStyles.fieldLabel}>Volume</Text>

          <TextInput
            style={[styles.input, AppStyles.input]}
            placeholder="Enter volume"
            placeholderTextColor={theme.colors.placeholder}
            value={volume}
            onChangeText={setVolume}
            keyboardType="numeric"
          />

          {/* PRODUCT DESCRIPTION */}
          <Text style={AppStyles.fieldLabel}>Product Description</Text>

          <TextInput
            style={[styles.input, AppStyles.input, styles.multilineInput]}
            placeholder="Enter product description"
            placeholderTextColor={theme.colors.placeholder}
            value={productDescription}
            onChangeText={setProductDescription}
            multiline
            textAlignVertical="top"
          />

          {/* REMARK */}
          <Text style={AppStyles.fieldLabel}>Remark</Text>

          <TextInput
            style={[styles.input, AppStyles.input, styles.multilineInput]}
            placeholder="Enter remark"
            placeholderTextColor={theme.colors.placeholder}
            value={remark}
            onChangeText={setRemark}
            multiline
            textAlignVertical="top"
          />

          {/* SAVE BUTTON */}
          <TouchableOpacity
            style={[
              styles.button,
              AppStyles.primaryButton,
              saving && styles.disabledButton,
            ]}
            onPress={saveIndent}
            disabled={saving}
            activeOpacity={0.8}>

            {saving ? (
              <ActivityIndicator color={theme.colors.onPrimary} />
            ) : (
              <Text style={AppStyles.buttonText}>
                SAVE INDENT
              </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Fields marked with * are required.
          </Text>

        </View>
      </ScrollView>
    </View>
  );
};

export default IndentFormModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },

  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 18,
    elevation: 4,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: theme.colors.secondaryText,
    marginBottom: 15,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: 14,
    marginBottom: 7,
  },

  pickerContainer: {
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 9,
  backgroundColor: theme.colors.surface,
  overflow: 'hidden',
},

picker: {
  height: 52,
  width: '100%',
  color: theme.colors.text,
  backgroundColor: theme.colors.surface,
},

pickerItem: {
  color: theme.colors.text,
  backgroundColor: theme.colors.surface,
  fontSize: 15,
},

  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 9,
    backgroundColor: theme.colors.elevatedSurface,
    paddingHorizontal: 13,
    height: 50,
    fontSize: 14,
    color: theme.colors.text,
  },

  multilineInput: {
    height: 85,
    paddingTop: 12,
  },

  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginTop: 25,
    marginBottom: 22,
  },

  button: {
    backgroundColor: theme.colors.primary,
    height: 53,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
    elevation: 3,
    shadowColor: theme.colors.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: theme.colors.onPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  footerText: {
    textAlign: 'center',
    color: theme.colors.placeholder,
    fontSize: 11,
    marginTop: 15,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },

  errorText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.text,
  },

  errorSubText: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 8,
  },

  readOnlyContainer: {
  height: 52,
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 9,
  backgroundColor: theme.colors.background,
  justifyContent: 'center',
  paddingHorizontal: 14,
  marginBottom: 2,
},

readOnlyText: {
  fontSize: 15,
  color: theme.colors.text,
  fontWeight: '600',
},
  });
}
