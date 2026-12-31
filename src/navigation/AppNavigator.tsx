import React, {
  useCallback,
  useState,
} from 'react';

import LanguageSelectionScreen from '../screens/LanguageSelectionScreen';
import LoginScreen from '../screens/LoginScreen';
import SplashScreen from '../screens/SplashScreen';
import MainScreen from '../screens/MainScreen';
import {AuthSessionService} from '../services/AuthSessionService';

import type {
  SplashStartupResult,
} from '../screens/SplashScreen';

import {useThemeActions} from '../styles/Theme';

export type InitialScreen =
  | 'LanguageSelection'
  | 'Splash'
  | 'Login'
  | 'Main';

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
      setStartupNotice('');
      setCurrentScreen('Login');
    },
    [],
  );

  const [sessionParams, setSessionParams] =
  useState<any>(null);

  const openLanguage = useCallback(() => {
    setCurrentScreen(
      'LanguageSelection',
    );
  }, []);

  const handleLogout = useCallback(async () => {
  await AuthSessionService.clearSession();

  setSessionParams(null);
  setStartupNotice('');
  setCurrentScreen('Login');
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

  if (currentScreen === 'Main') {
  return (
    <MainScreen
      sessionParams={sessionParams}
      onLogout={handleLogout}
    />
  );
}

  return (
    <LoginScreen
      onChangeLanguage={openLanguage}
      onOpenAppearance={toggleLightDark}
      startupNotice={startupNotice}
      onLoginSuccess={(userInfo) => {
  console.log('============== APPNAV USER INFO ==============');
console.log(JSON.stringify(userInfo, null, 2));
console.log('==============================================');

  setSessionParams(userInfo);
  setCurrentScreen('Main');
}}

    />
  );
}