import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {Picker}
from '@react-native-picker/picker';

import VehicleLoadingService from '../../services/VehicleLoadingService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const JobSelectionModule = ({
  navigation,
  route,
}: any) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] =
    useState('');

  const userId =
    route.params.userId;

  const loadJobs = useCallback(async () => {

    try {

      const result = await VehicleLoadingService.getJobs(userId);

     console.log("Jobs Loaded:", JSON.stringify(result));

      setJobs(result);
      console.log("Jobs Loaded:", result);

    } catch {

      Alert.alert(
        'Error',
        'Unable to load jobs'
      );
    }
  }, [userId]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return (
  <View style={[styles.container, AppStyles.root]}>

    <View style={[styles.card, AppStyles.card]}>

      <Text style={AppStyles.fieldLabel}>
        Booking Number
      </Text>

      <View style={[styles.pickerContainer, AppStyles.dropdown]}>
        <Picker
  selectedValue={selectedJob}
  onValueChange={(itemValue) =>
    setSelectedJob(itemValue)
  }
  style={AppStyles.pickerText}
>
          <Picker.Item
  label="Select Job"
  value=""
  color={theme.colors.text}
/>

{jobs.map((item: any, index) => (
  <Picker.Item
    key={String(item?.Id ?? index)}
    label={String(item?.DocNo ?? '')}
    value={String(item?.DocNo ?? '')}
    color={theme.colors.text}
  />
))}
        </Picker>
      </View>

      <TouchableOpacity
        style={[styles.button, AppStyles.primaryButton]}
        onPress={() => {
          if (!selectedJob) {
            Alert.alert(
              "Please select a job"
            );
            return;
          }

          navigation.navigate("Booking", {
            bookingNo: selectedJob,
            userId: route.params.userId,
            fullName: route.params.fullName,
            roleCode: route.params.roleCode,
            menuList: route.params.menuList,
            menuCount: route.params.menuCount,
          });
        }}>
        <Text style={AppStyles.buttonText}>
          CONTINUE
        </Text>
      </TouchableOpacity>

    </View>

  </View>
);
};

export default JobSelectionModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: "center",
    padding: 20,
  },

  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 20,
    elevation: 8,
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text,
    marginBottom: 10,
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 25,
  },

  button: {
    backgroundColor: theme.colors.primary,
    height: 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: theme.colors.onPrimary,
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 1,
  },
  });
}