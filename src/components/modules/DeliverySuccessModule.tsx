import React, {useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const DeliverySuccessModule = ({route, navigation}: any) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const item = route.params?.item;

  return (
    <ScrollView
      style={[styles.container, AppStyles.root]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.successCard, AppStyles.card]}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>✓</Text>
        </View>

        <Text style={styles.successTitle}>
          Delivery Completed
        </Text>

        <Text style={styles.successMessage}>
          Proof of Delivery has been successfully submitted and recorded.
        </Text>
      </View>

      <View style={[styles.detailsCard, AppStyles.card]}>
        <Text style={AppStyles.cardTitle}>
          Delivery Details
        </Text>

        <View style={styles.row}>
          <Text style={AppStyles.fieldLabel}>Document No</Text>
          <Text style={styles.value}>
            {item?.DocNo || '-'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={AppStyles.fieldLabel}>Truck No</Text>
          <Text style={styles.value}>
            {item?.TruckNo || '-'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={AppStyles.fieldLabel}>Vendor</Text>
          <Text style={styles.value}>
            {item?.VendorName || '-'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={AppStyles.fieldLabel}>Date</Text>
          <Text style={styles.value}>
            {new Date().toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={AppStyles.fieldLabel}>Status</Text>
          <Text style={styles.completed}>
            Completed
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.button, AppStyles.primaryButton]}
        onPress={() => navigation.pop(2)}
      >
        <Text style={AppStyles.buttonText}>
          BACK TO PENDING TRUCKS
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default DeliverySuccessModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  content: {
    padding: 20,
  },

  successCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    elevation: 5,
    marginTop: 20,
  },

  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.successSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    color: theme.colors.success,
    fontSize: 45,
    fontWeight: 'bold',
  },

  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.success,
    marginTop: 15,
  },

  successMessage: {
    fontSize: 14,
    color: theme.colors.secondaryText,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },

  detailsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    elevation: 5,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  label: {
    fontSize: 15,
    color: theme.colors.secondaryText,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
    maxWidth: '60%',
    textAlign: 'right',
  },

  completed: {
    color: theme.colors.success,
    fontWeight: '700',
  },

  button: {
    backgroundColor: theme.colors.success,
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 30,
    elevation: 5,
  },

  buttonText: {
    color: theme.colors.onPrimary,
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  });
}