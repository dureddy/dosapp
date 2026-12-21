import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

import {
  createDosApiHeaders,
  DOS_API_ENDPOINTS,
} from '../constants/Api';
import {StorageKeys} from '../constants/StorageKeys';
import {CURRENT_APP_VERSION} from '../constants/AppVersion';
import {LanguageService} from '../localization/LanguageService';
import {SupportedLanguageCode} from '../localization/LanguageTypes';
import {AuthSessionService} from './AuthSessionService';

const API_CHECK_TIMEOUT_MS = 20000;

export interface StartupResult {
  showLanguageSelection: boolean;
  initialLanguageCode: SupportedLanguageCode;
}

export interface ApiReachabilityResult {
  reachable: boolean;
  statusCode: number | null;
  versionInfo: AppVersionInfo | null;
  versionCheckFailed: boolean;
}

export interface AppVersionInfo {
  latestVersion: string;
  forceUpdate: boolean;
  message: string;
  playStoreUrl: string;
}

export function isNewerVersion(
  latestVersion: string,
  currentVersion: string = CURRENT_APP_VERSION,
): boolean {
  const latestParts = latestVersion
    .split('.')
    .map(Number);
  const currentParts = currentVersion
    .split('.')
    .map(Number);

  if (
    latestParts.length === 0 ||
    currentParts.length === 0 ||
    [...latestParts, ...currentParts].some(
      part => !Number.isInteger(part) || part < 0,
    )
  ) {
    return false;
  }

  const partCount = Math.max(
    latestParts.length,
    currentParts.length,
  );

  for (let index = 0; index < partCount; index += 1) {
    const latestPart = latestParts[index] ?? 0;
    const currentPart = currentParts[index] ?? 0;

    if (latestPart !== currentPart) {
      return latestPart > currentPart;
    }
  }

  return false;
}

class StartupServiceClass {
  async initialize(): Promise<StartupResult> {
    const [
      languageSelectionCompleted,
      selectedLanguageCode,
    ] = await Promise.all([
      LanguageService.isLanguageSelectionCompleted(),
      LanguageService.getSelectedLanguageCode(),
    ]);

    const showLanguageSelection =
      !languageSelectionCompleted ||
      !selectedLanguageCode;

    return {
      showLanguageSelection,
      initialLanguageCode:
        selectedLanguageCode ?? 'en',
    };
  }

  async checkInternetConnectivity(): Promise<boolean> {
    
    const networkState = await NetInfo.fetch();
    console.log('NETWORK STATE =', JSON.stringify(networkState, null, 2));

    return (
      networkState.isConnected === true &&
      networkState.isInternetReachable !== false
    );
  }

  async checkApiReachability(): Promise<ApiReachabilityResult> {
  // STEP 1: Test general HTTPS connectivity
  try {
    const testResponse = await fetch(
      'https://www.google.com/generate_204',
    );

    console.log(
      'HTTPS TEST RESPONSE =',
      testResponse.status,
    );
  } catch (error) {
    console.error('HTTPS TEST ERROR:', error);
  }

  // STEP 2: Configure API request timeout
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    API_CHECK_TIMEOUT_MS,
  );

  // STEP 3: Verify production API URL
  console.log(
    'STARTUP API URL =',
    DOS_API_ENDPOINTS.appVersion,
  );

  try {
    // STEP 4: Call production API
    const response = await fetch(
      DOS_API_ENDPOINTS.appVersion,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      },
    );

    console.log(
      'STARTUP API STATUS =',
      response.status,
    );

    let versionInfo: AppVersionInfo | null = null;
    let versionCheckFailed = true;

    // STEP 5: Read and validate API response
    if (response.ok) {
      let payload: unknown;

      try {
        payload = await response.json();

        console.log(
          'STARTUP API RESPONSE =',
          JSON.stringify(payload, null, 2),
        );
      } catch (error) {
        payload = null;

        console.error(
          'STARTUP API INVALID JSON:',
          error,
        );
      }

      if (
        typeof payload === 'object' &&
        payload !== null &&
        'latestVersion' in payload &&
        typeof payload.latestVersion === 'string' &&
        /^\d+(?:\.\d+)*$/.test(payload.latestVersion) &&
        'forceUpdate' in payload &&
        typeof payload.forceUpdate === 'boolean' &&
        'message' in payload &&
        typeof payload.message === 'string' &&
        'playStoreUrl' in payload &&
        typeof payload.playStoreUrl === 'string'
      ) {
        versionInfo = {
          latestVersion: payload.latestVersion,
          forceUpdate: payload.forceUpdate,
          message: payload.message,
          playStoreUrl: payload.playStoreUrl,
        };

        versionCheckFailed = false;

        console.log(
          'STARTUP API VERSION CHECK SUCCESS',
        );
      }
    }

    // STEP 6: Return API reachability result
    return {
      reachable: response.status < 500,
      statusCode: response.status,
      versionInfo,
      versionCheckFailed,
    };
  } catch (error) {
    console.error(
      'STARTUP API URL:',
      DOS_API_ENDPOINTS.appVersion,
    );

    if (error instanceof Error && error.name === 'AbortError') {
      console.error(
        `STARTUP API TIMED OUT after ${API_CHECK_TIMEOUT_MS}ms`,
      );
    }

    console.error(
      'STARTUP API ERROR:',
      error,
    );

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

  async getRememberMePreference(): Promise<boolean> {
    const value = await AsyncStorage.getItem(
      StorageKeys.rememberMe,
    );

    return value === 'true';
  }

  async setRememberMePreference(
    enabled: boolean,
  ): Promise<void> {
    await AsyncStorage.setItem(
      StorageKeys.rememberMe,
      String(enabled),
    );
  }

  async hasValidSavedSession(): Promise<boolean> {
    const session =
      await AuthSessionService.getValidSession();

    return session !== null;
  }
}

export const StartupService =
  new StartupServiceClass();