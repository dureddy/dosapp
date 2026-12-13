
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';

import IndentService from '../../services/IndentService';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

interface IndentItem {
  ID: number;
  DocNo: string;
  CustomerName: string;
  SourceName: string;
  DestinationName: string;
  VehicleType: string;
  Status: string;
}

const IndentListModule: React.FC<any> = ({route, navigation}) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const {
    token,
    userId,
    accountId,
    locationId,
    roleCode,
  } = route.params;

  console.log('========== CUSTOMER SCREEN ==========');
console.log('USERID = ', userId);
console.log('ACCOUNTID = ', accountId);
console.log('LOCATIONID = ', locationId);
console.log('ROLECODE = ', roleCode);
console.log('=====================================');

  const [indentList, setIndentList] = useState<IndentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createLoading, setCreateLoading] = useState(false);

  const loadIndentList = useCallback(async () => {
    try {
      console.log('Calling GetList API');

     const data = await IndentService.getList(userId);

console.log('GetList Response = ');
console.log(JSON.stringify(data, null, 2));

if (Array.isArray(data)) {
  setIndentList(data);
} else {
  setIndentList([]);
  Alert.alert('Error', 'Unable to load indent list');
}
    } catch (error) {
      console.log('API Error:', error);
      Alert.alert('Error', 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreateIndent = async () => {
    try {
      setCreateLoading(true);

      console.log('Account ID:', accountId);
      console.log('Location ID:', locationId);
      console.log('Role Code:', roleCode);

      const result = await IndentService.create(
  userId,
  accountId,
  locationId,
  roleCode,
);

      console.log(
        'CreateIndent Response:',
        JSON.stringify(result),
      );

      navigation.navigate('IndentForm', {
        token,
        userId,
        accountId,
        locationId,
        roleCode,
        indentData: result,
      });
    } catch (error) {
      console.log('Create Indent Error:', error);
      Alert.alert('Error', 'Unable to connect to server');
    } finally {
      setCreateLoading(false);
    }
  };

  useEffect(() => {
    loadIndentList();
  }, [loadIndentList]);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading indents...</Text>
      </View>
    );
  }

  const renderIndent = ({item}: {item: IndentItem}) => (
    <View style={[styles.indentCard, AppStyles.card]}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.indentLabel}>INDENT NUMBER</Text>
          <Text style={styles.indentNumber}>
            {item.DocNo || '-'}
          </Text>
        </View>

        <View
  style={[
    styles.statusBadge,
    item.Status === 'Rejected'
      ? styles.rejectedBadge
      : item.Status === 'Accepted'
      ? styles.acceptedBadge
      : styles.awaitingBadge,
  ]}>
  <Text
    style={[
      styles.statusText,
      item.Status === 'Rejected'
        ? styles.rejectedText
        : item.Status === 'Accepted'
        ? styles.acceptedText
        : styles.awaitingText,
    ]}>
    {item.Status || 'Awaiting Acceptance'}
  </Text>
</View>
      </View>

      <View style={styles.divider} />

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Source</Text>
        <Text style={styles.detailValue}>
          {item.SourceName || '-'}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Destination</Text>
        <Text style={styles.detailValue}>
          {item.DestinationName || '-'}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Vehicle Type</Text>
        <Text style={styles.detailValue}>
          {item.VehicleType || '-'}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, AppStyles.root]}>
      {/* CREATE INDENT BUTTON */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.createButton,
            AppStyles.primaryButton,
            createLoading && styles.disabledButton,
          ]}
          onPress={handleCreateIndent}
          disabled={createLoading}
          activeOpacity={0.8}>
          {createLoading ? (
            <ActivityIndicator color={theme.colors.onPrimary} />
          ) : (
            <>
              <Text style={styles.plusIcon}>+</Text>
              <Text style={AppStyles.buttonText}>
                Create New Indent
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* LIST TITLE */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Your Indents</Text>
        <Text style={styles.countText}>
          {indentList.length} Records
        </Text>
      </View>

      {/* INDENT LIST */}
      <FlatList
        data={indentList}
        keyExtractor={item => item.ID.toString()}
        renderItem={renderIndent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No Indents Found
            </Text>
            <Text style={styles.emptySubtitle}>
              Tap Create New Indent to add your first indent.
            </Text>
          </View>
        }
        refreshing={loading}
        onRefresh={loadIndentList}
      />
    </View>
  );
};

export default IndentListModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  buttonContainer: {
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 8,
  },

  createButton: {
    backgroundColor: theme.colors.primary,
    height: 53,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: theme.colors.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  plusIcon: {
    color: theme.colors.onPrimary,
    fontSize: 25,
    fontWeight: 'bold',
    marginRight: 9,
  },

  createButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 15,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.6,
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 14,
    marginBottom: 4,
  },

  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },

  countText: {
    fontSize: 12,
    color: theme.colors.secondaryText,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 25,
    flexGrow: 1,
  },

  indentCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  indentLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.placeholder,
    letterSpacing: 0.8,
  },

  indentNumber: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 4,
  },

  statusBadge: {
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  acceptedBadge: {
  backgroundColor: theme.colors.successSurface,
},

rejectedBadge: {
  backgroundColor: theme.colors.errorSurface,
},

awaitingBadge: {
  backgroundColor: theme.colors.primarySoft,
},

  statusText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },

  acceptedText: {
  color: theme.colors.success,
},

rejectedText: {
  color: theme.colors.danger,
},

awaitingText: {
  color: theme.colors.primary,
},


  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: 13,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 11,
  },

  detailLabel: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    flex: 1,
  },

  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1.5,
    textAlign: 'right',
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },

  loadingText: {
    color: theme.colors.text,
    fontSize: 14,
    marginTop: 12,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },

  emptySubtitle: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 8,
    textAlign: 'center',
  },
  });
}