import React, {
  useCallback,
  useState,
} from 'react';

import LanguageSelectionScreen from
  '../screens/LanguageSelectionScreen';

import LoginScreen from
  '../screens/LoginScreen';

import SplashScreen from
  '../screens/SplashScreen';

import type {
  SplashStartupResult,
} from '../screens/SplashScreen';

import {useThemeActions} from '../styles/Theme';

export type InitialScreen =
  | 'LanguageSelection'
  | 'Splash'
  | 'Login';

interface AppNavigatorProps {
  initialScreen: InitialScreen;
}

export default function AppNavigator({
  initialScreen,
}: AppNavigatorProps) {
  const {toggleLightDark} = useThemeActions();

  const [currentScreen, setCurrentScreen] =
    useState<InitialScreen>(
      initialScreen,
    );

  const [startupNotice, setStartupNotice] =
    useState('');

  const openSplash = useCallback(() => {
    setCurrentScreen('Splash');
  }, []);

  const completeSplash = useCallback(
    (result: SplashStartupResult) => {
      const notices: string[] = [];

      if (result.updateAvailable && result.versionInfo) {
        notices.push(
          result.updateRequired
            ? `A required update (${result.versionInfo.latestVersion}) is available.`
            : `Version ${result.versionInfo.latestVersion} is available.`,
        );

        if (result.versionInfo.message) {
          notices.push(result.versionInfo.message);
        }
      } else if (result.versionCheckFailed) {
        notices.push(
          result.apiStatusCode === 401
            ? 'App version check unauthorized (401): the DOSApiKey value is missing or invalid. Configure a secure server-side proxy.'
            : result.apiStatusCode
              ? `The app version could not be checked (HTTP ${result.apiStatusCode}).`
              : 'The app version could not be checked.',
        );
      }

      if (
        !result.internetConnected ||
        !result.apiReachable
      ) {
        notices.push(
          'DOS services are unavailable. You can sign in when your connection is restored.',
        );
      } else if (result.sessionCheckFailed) {
        notices.push(
          'Your saved sign-in could not be checked. Please sign in.',
        );
      } else if (result.shouldAutoLogin) {
        notices.push(
          'A saved session was found, but automatic sign-in is not available yet. Please sign in.',
        );
      }

      setStartupNotice(notices.join(' '));
      setCurrentScreen('Login');
    },
    [],
  );

  const openLanguage = useCallback(() => {
    setCurrentScreen(
      'LanguageSelection',
    );
  }, []);

  if (
    currentScreen ===
    'LanguageSelection'
  ) {
    return (
      <LanguageSelectionScreen
        onCompleted={openSplash}
      />
    );
  }

  if (currentScreen === 'Splash') {
    return (
      <SplashScreen
        onCompleted={completeSplash}
      />
    );
  }

  return (
    <LoginScreen
      onChangeLanguage={openLanguage}
      onOpenAppearance={toggleLightDark}
      startupNotice={startupNotice}
      onLoginSuccess={() => {
        /*
         * Main Menu navigation will be added
         * after LoginService/API integration.
         */
      }}
    />
  );
}