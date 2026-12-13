import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ColorSchemeName,
  useColorScheme,
} from 'react-native';

import {StorageKeys} from '../constants/StorageKeys';

export type ThemePreference =
  | 'system'
  | 'light'
  | 'dark';

export interface AppTheme {
  isDark: boolean;

  colors: {
    background: string;
    surface: string;
    elevatedSurface: string;
    primary: string;
    primarySoft: string;
    onPrimary: string;
    accent: string;
    text: string;
    secondaryText: string;
    placeholder: string;
    border: string;
    divider: string;
    success: string;
    warning: string;
    danger: string;
    disabledBackground: string;
    disabledText: string;
    statusBar: string;
    shadow: string;
    errorSurface: string;
    warningSurface: string;
    successSurface: string;
    whiteSurface: string;
    overlayDark: string;
    overlayLight: string;
    successSoft: string;
    warningSoft: string;
  };
}

export const lightTheme: AppTheme = {
  isDark: false,

  colors: {
    background: '#F4F6FA',
    surface: '#FFFFFF',
    elevatedSurface: '#FFFFFF',
    primary: '#17255F',
    primarySoft: '#EEF1FA',
    onPrimary: '#FFFFFF',
    accent: '#D62035',
    text: '#172033',
    secondaryText: '#687188',
    placeholder: '#8992A5',
    border: '#D7DCE5',
    divider: '#E8EBF0',
    success: '#157A46',
    warning: '#A86100',
    danger: '#B42318',
    disabledBackground: '#D9DEE8',
    disabledText: '#7C8597',
    statusBar: '#F4F6FA',
    shadow: '#000000',
    errorSurface: '#FFF0F0',
    warningSurface: '#FFF7E6',
    successSurface: '#E8F5E9',
    whiteSurface: '#FFFFFF',
    overlayDark: 'rgba(16,19,26,0.72)',
    overlayLight: 'rgba(255,255,255,0.78)',
    successSoft: 'rgba(21,122,70,0.10)',
    warningSoft: 'rgba(168,97,0,0.10)',
  },
};

export const darkTheme: AppTheme = {
  isDark: true,

  colors: {
    background: '#10131A',
    surface: '#191E28',
    elevatedSurface: '#222938',
    primary: '#8EA8FF',
    primarySoft: '#242C40',
    onPrimary: '#10131A',
    accent: '#FF6F7F',
    text: '#F4F6FA',
    secondaryText: '#AEB8C8',
    placeholder: '#8590A2',
    border: '#343D4D',
    divider: '#2D3544',
    success: '#55D98D',
    warning: '#FFC266',
    danger: '#FF827A',
    disabledBackground: '#303744',
    disabledText: '#7C879A',
    statusBar: '#10131A',
    shadow: '#000000',
    errorSurface: '#3B2427',
    warningSurface: '#3A3020',
    successSurface: '#1E3A29',
    whiteSurface: '#FFFFFF',
    overlayDark: 'rgba(16,19,26,0.72)',
    overlayLight: 'rgba(255,255,255,0.78)',
    successSoft: 'rgba(85,217,141,0.14)',
    warningSoft: 'rgba(255,194,102,0.14)',
  },
};

interface ThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  toggleLightDark: () => Promise<void>;
}

const ThemeContext =
  createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [preference, setPreference] =
    useState<ThemePreference>('system');
  const preferenceChanged = useRef(false);

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(StorageKeys.themePreference)
      .then(savedPreference => {
        if (
          isMounted &&
          !preferenceChanged.current &&
          (savedPreference === 'system' ||
            savedPreference === 'light' ||
            savedPreference === 'dark')
        ) {
          setPreference(savedPreference);
        }
      })
      .catch(error => {
        console.warn(
          'Unable to load the saved theme preference.',
          error,
        );
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleLightDark = useCallback(async () => {
    const currentTheme = resolveTheme(
      preference,
      systemColorScheme ?? 'light',
    );
    const nextPreference: ThemePreference =
      currentTheme.isDark ? 'light' : 'dark';

    preferenceChanged.current = true;

    try {
      await AsyncStorage.setItem(
        StorageKeys.themePreference,
        nextPreference,
      );
      setPreference(nextPreference);
    } catch (error) {
      preferenceChanged.current = false;
      throw error;
    }
  }, [preference, systemColorScheme]);

  const value = useMemo(
    () => ({
      theme: resolveTheme(
        preference,
        systemColorScheme ?? 'light',
      ),
      preference,
      toggleLightDark,
    }),
    [preference, systemColorScheme, toggleLightDark],
  );

  return React.createElement(
    ThemeContext.Provider,
    {value},
    children,
  );
}

function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'Theme hooks must be used within ThemeProvider.',
    );
  }

  return context;
}

export function resolveTheme(
  preference: ThemePreference,
  systemColorScheme: ColorSchemeName,
): AppTheme {
  if (preference === 'light') {
    return lightTheme;
  }

  if (preference === 'dark') {
    return darkTheme;
  }

  return systemColorScheme === 'dark'
    ? darkTheme
    : lightTheme;
}

export function useSystemTheme(): AppTheme {
  return useThemeContext().theme;
}

export function useThemeActions(): Pick<
  ThemeContextValue,
  'preference' | 'toggleLightDark'
> {
  const {preference, toggleLightDark} =
    useThemeContext();

  return {
    preference,
    toggleLightDark,
  };
}