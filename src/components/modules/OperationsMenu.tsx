import React, {useMemo} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {createAppStyles} from '../../styles/AppStyles';
import {useSystemTheme} from '../../styles/Theme';

const OperationsMenu = ({navigation, route}: any) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const operations = [
    {action: 'L', label: 'Loading', icon: '🚚', color: theme.colors.primary},
    {action: 'U', label: 'Unloading', icon: '📦', color: theme.colors.success},
    {action: 'P', label: 'POD', icon: '🧾', color: theme.colors.warning},
  ];

  console.log(
    'OperationsMenu Params = ',
    route.params,
  );

  return (
  
  <View
    style={[
      AppStyles.root,
      AppStyles.operationContent,
    ]}>
    <View style={AppStyles.card}>
      <Text style={AppStyles.title}>CART Operations</Text>
      <Text style={[AppStyles.mutedText, AppStyles.operationSubtitle]}>
        Select an operation to view its queue
      </Text>
      {operations.map(operation => (
        <TouchableOpacity
          key={operation.action}
          accessibilityRole="button"
          style={[
            AppStyles.primaryButton,
            AppStyles.operationButton,
            {
              backgroundColor: operation.color,
            },
          ]}
          onPress={() => {
  console.log('OperationsMenu Route Params = ', route.params);

  console.log('userId = ', route.params?.userId);
  console.log('fullName = ', route.params?.fullName);
  console.log('roleCode = ', route.params?.roleCode);
  console.log('menuList = ', route.params?.menuList);
  console.log('menuCount = ', route.params?.menuCount);
  console.log('action = ', operation.action);

  navigation.navigate('PendingTruckList', {
    ...route.params,
    action: operation.action,
  });
}}>
          <Text style={AppStyles.operationIcon}>{operation.icon}</Text>
          <Text style={[AppStyles.buttonText, AppStyles.operationLabel]}>
            {operation.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
  );
};

export default OperationsMenu;
