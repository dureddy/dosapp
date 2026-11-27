import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  StatusBar,
  View,
} from 'react-native';

import {SafeAreaProvider} from
  'react-native-safe-area-context';

import {LanguageProvider} from
  './src/localization/LanguageContext';

import {
  SupportedLanguageCode,
} from './src/localization/LanguageTypes';

import AppNavigator, {
  InitialScreen,
} from './src/navigation/AppNavigator';

import {
  StartupService,
} from './src/services/StartupService';

import {
  createAppStyles,
} from './src/styles/AppStyles';

import {
  useSystemTheme,
  ThemeProvider,
} from './src/styles/Theme';

interface ApplicationState {
  initialized: boolean;
  initialScreen: InitialScreen;
  initialLanguageCode:
    SupportedLanguageCode;
}

function ApplicationRoot() {
  const theme = useSystemTheme();

  const styles = useMemo(
    () => createAppStyles(theme),
    [theme],
  );

  const [
    applicationState,
    setApplicationState,
  ] = useState<ApplicationState>({
    initialized: false,
    initialScreen: 'LanguageSelection',
    initialLanguageCode: 'en',
  });

  useEffect(() => {
    let isMounted = true;

    const initializeApplication =
      async (): Promise<void> => {
        try {
          const startupResult =
            await StartupService.initialize();

          if (!isMounted) {
            return;
          }

          setApplicationState({
            initialized: true,

            initialScreen:
              startupResult
                .showLanguageSelection
                ? 'LanguageSelection'
                : 'Splash',

            initialLanguageCode:
              startupResult
                .initialLanguageCode,
          });
        } catch {
          if (!isMounted) {
            return;
          }

          setApplicationState({
            initialized: true,
            initialScreen:
              'LanguageSelection',
            initialLanguageCode: 'en',
          });
        }
      };

    initializeApplication();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!applicationState.initialized) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar
          barStyle={
            theme.isDark
              ? 'light-content'
              : 'dark-content'
          }
        />

        <ActivityIndicator
          size="small"
          color={theme.colors.primary}
        />
      </View>
    );
  }

  return (
    <LanguageProvider
      initialLanguageCode={
        applicationState
          .initialLanguageCode
      }>
      <AppNavigator
        initialScreen={
          applicationState.initialScreen
        }
      />
    </LanguageProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ApplicationRoot />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}