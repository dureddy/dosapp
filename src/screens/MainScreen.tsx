import React, {useRef, useState} from 'react';
import CommonLayout from '../components/CommonLayout';
import BookingModule from '../components/modules/BookingModule';
import DeliverySuccessModule from '../components/modules/DeliverySuccessModule';
import IndentFormModule from '../components/modules/IndentFormModule';
import IndentListModule from '../components/modules/IndentListModule';
import LoadingCaptureModule from '../components/modules/LoadingCaptureModule';
import OperationsMenu from '../components/modules/OperationsMenu';
import PendingTrucksModule from '../components/modules/PendingTrucksModule';
import PODModule from '../components/modules/PODModule';
import VendorVehicleModule from '../components/modules/VendorVehicleModule';
import VendorVehicleEditModule from '../components/modules/VendorVehicleEditModule';
import DriverModule from '../components/modules/DriverModule';
import SteelagesLoadingModule from '../components/modules/SteelagesLoadingModule';
import {useLanguage} from '../localization/LanguageContext';

type ModuleName =
  | 'Menu'
  | 'IndentList'
  | 'IndentForm'
  | 'PendingTruckList'
  | 'Booking'
  | 'POD'
  | 'DeliverySuccess'
  | 'DOSLoading'
  | 'VendorVehicle'
  | 'VendorVehicleEdit'
  | 'Driver'
    | 'SteelagesLoading';
interface ModuleRoute {
  name: ModuleName;
  params: Record<string, any>;
}

const moduleTitles: Record<ModuleName, string> = {
  Menu: 'APL Operations',
  IndentList: 'Indent Management',
  IndentForm: 'Create Indent',
  PendingTruckList: 'Operations Queue',
  Booking: 'Booking Details',
  POD: 'Proof of Delivery',
  DeliverySuccess: 'Delivery Complete',
  DOSLoading: 'Capture Images',
  VendorVehicle: 'Vehicle Update',
  VendorVehicleEdit: 'Vehicle Assignment',
  Driver: 'Driver Dashboard',
  SteelagesLoading: 'Steelages Loading',
};

const moduleSubtitles: Partial<Record<ModuleName, string>> = {
  Menu: 'Choose a module to get started',
  IndentList: 'View and manage transportation indents',
  IndentForm: 'Enter transportation details',
  PendingTruckList: 'Select a truck to continue',
  Booking: 'Review booking and add photos',
  POD: 'Verify and complete the delivery',
  DeliverySuccess: 'The delivery has been recorded',
  VendorVehicle: 'Update vehicle information',
  VendorVehicleEdit: 'Update vehicle and driver details',
  SteelagesLoading: 'Job Dispatch Loading',
};

const MainScreen = ({
  sessionParams,
  onLogout,
}: any) => {
  const {translations, languageCode} = useLanguage();
  const translatedTitles: Partial<Record<ModuleName, string>> = {
  Menu: translations.navigation.operations,
  DOSLoading: translations.navigation.loading,
  POD: translations.navigation.pod,
};

  const roleCode = sessionParams?.roleCode || 'A';

const isCustomer = roleCode === 'C';
const isVendor = roleCode === 'V';
const isDriver = roleCode === 'W';
const [activeRoute, setActiveRoute] =
 useState<ModuleRoute>({
  name:
    isVendor
      ? 'VendorVehicle'
      : isDriver
      ? 'Driver'
      : sessionParams?.startModule || 'Menu',
  params: sessionParams,
 });
  const history = useRef<ModuleRoute[]>([]);

  const navigate = (name: string, params: Record<string, any> = {}) => {
    const targetName = (name === 'OperationsHub' ? 'Menu' : name) as ModuleName;
    if (targetName === activeRoute.name) {
      setActiveRoute({name: targetName, params});
      return;
    }

    history.current.push(activeRoute);
    setActiveRoute({name: targetName, params});
  };

  const replace = (name: string, params: Record<string, any> = {}) => {
    const targetName = (name === 'OperationsHub' ? 'Menu' : name) as ModuleName;
    setActiveRoute({name: targetName, params});
  };

  const pop = (count = 1) => {
    const targetIndex = Math.max(history.current.length - count, 0);
    const target = history.current[targetIndex];
    setActiveRoute(target || {name: 'Menu', params: sessionParams});
    history.current = history.current.slice(0, target ? targetIndex : 0);
  };

  const moduleNavigation = {navigate, replace, pop, goBack: () => pop()};
  const moduleRoute = {
  params: {
    ...sessionParams,
    ...activeRoute.params,
  },
};

  const selectTab = (tab: 'operations' | 'indents') => {
  if (isVendor) {
    navigate('VendorVehicle', sessionParams);
    return;
  }

  if (isCustomer) {
    navigate('IndentList', sessionParams);
    return;
  }

  navigate('Menu', sessionParams);
};

  const renderModule = () => {
    if (isDriver)
{
    return <DriverModule />;
}
  if (
 isVendor &&
 activeRoute.name === 'VendorVehicle'
) {
 return (
   <VendorVehicleModule
     route={moduleRoute}
     navigation={moduleNavigation}
   />
 );
}
  if (isCustomer) {
    if (
      activeRoute.name !== 'IndentList' &&
      activeRoute.name !== 'IndentForm'
    ) {
      return (
        <IndentListModule
          navigation={moduleNavigation}
          route={moduleRoute}
        />
      );
    }
  } else {
    if (
      activeRoute.name === 'IndentList' ||
      activeRoute.name === 'IndentForm'
    ) {
      return (
        <OperationsMenu
          navigation={moduleNavigation}
          route={moduleRoute}
        />
      );
    }
  }
    switch (activeRoute.name) {
      case 'Menu':
        return (
          <OperationsMenu
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'IndentList':
        return (
          <IndentListModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'IndentForm':
        return (
          <IndentFormModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'PendingTruckList':
        return (
          <PendingTrucksModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'Booking':
        return (
          <BookingModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
        case 'SteelagesLoading':
  return (
    <SteelagesLoadingModule
      navigation={moduleNavigation}
      route={moduleRoute}
    />
  );

      case 'POD':
        return (
          <PODModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'DeliverySuccess':
        return (
          <DeliverySuccessModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'DOSLoading':
        return (
          <LoadingCaptureModule
            navigation={moduleNavigation}
            route={moduleRoute}
          />
        );
      case 'VendorVehicle':
  return (
    <VendorVehicleModule
      route={moduleRoute}
      navigation={moduleNavigation}
    />
  );
      case 'VendorVehicleEdit':
  return (
    <VendorVehicleEditModule
      route={moduleRoute}
      navigation={moduleNavigation}
    />
  );

  case 'Driver':
    return <DriverModule />;
    }
  };

  const isCamera = activeRoute.name === 'DOSLoading';
  const rootTab =
  activeRoute.name === 'IndentList' ||
  activeRoute.name === 'IndentForm'
    ? 'indents'
    : 'operations';

  return (
    <CommonLayout
    onLogout={onLogout}
 isCustomer={isCustomer}
 title={
   isCustomer
     ? 'Customer Portal'
     : isVendor
     ? 'Vendor Portal'
     : isDriver
     ? 'Driver Portal'
     : translatedTitles[activeRoute.name] ??
  moduleTitles[activeRoute.name]
 }
 subtitle={
   isCustomer
     ? 'Create and manage transportation indents'
     : isVendor
     ? 'Manage vehicle assignments and transportation jobs'
     : isDriver
     ? 'View trips and update transportation status'
     : moduleSubtitles[activeRoute.name]
 }
 showBack={
  activeRoute.name !== 'Menu' &&
  activeRoute.name !== 'VendorVehicle'
}
 activeTab={rootTab}
 chrome={!isCamera}
 statusBarStyle={isCamera ? 'light-content' : undefined}
 onBack={() => pop()}
 onSelectTab={selectTab}
>
      {renderModule()}
    </CommonLayout>
);

};

export default MainScreen;
