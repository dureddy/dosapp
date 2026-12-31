export type SupportedLanguageCode =
  | 'en'
  | 'as'
  | 'bn'
  | 'brx'
  | 'doi'
  | 'gu'
  | 'hi'
  | 'kn'
  | 'ks'
  | 'kok'
  | 'mai'
  | 'ml'
  | 'mni'
  | 'mr'
  | 'ne'
  | 'or'
  | 'pa'
  | 'sa'
  | 'sat'
  | 'sd'
  | 'ta'
  | 'te'
  | 'ur'
  | 'ar';

export interface SupportedLanguage {
  code: SupportedLanguageCode;
  englishName: string;
  nativeName: string;
  searchTerms: string[];
  enabled: boolean;
  isRightToLeft?: boolean;
}

export interface TranslationValues {
  appName: string;
  appDescription: string;

  login: {
    changeLanguage: string;
    switchToLight: string;
    switchToDark: string;
    appearanceHint: string;
    welcomeTitle: string;
    welcomeMessage: string;
    secureSignIn: string;
    authorizedAccount: string;
    userId: string;
    userIdPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    rememberMe: string;
    rememberDescription: string;
    signIn: string;
    passwordNotStored: string;
    userIdRequired: string;
    invalidUserId: string;
    passwordRequired: string;
  };

  languageSelection: {
    title: string;
    description: string;
    searchPlaceholder: string;
    clearSearch: string;
    continueButton: string;
    noLanguagesFound: string;
    selectedAccessibilityLabel: string;
    unavailableMessage: string;
  };

  splash: {
    title: string;
    description: string;
    tagline: string;
    preparingApp: string;
    checkingNetwork: string;
    checkingApi: string;
    checkingSavedLogin: string;
    version: string;
    preparingWorkspace: string;
    checkingInternetDescription: string;
    noInternet: string;
    checkingServerDescription: string;
    checkingSessionDescription: string;
    updateRequired: string;
    updateAvailable: string;
    checksComplete: string;
    connectionUnavailable: string;
    serverReached: string;
    openingSignIn: string;
    startupChecks: string;
    internetConnection: string;
    dosServer: string;
    appVersion: string;
    savedSignIn: string;
    waiting: string;
    checking: string;
    complete: string;
    unavailable: string;
    online: string;
    offline: string;
    reachable: string;
    skipped: string;
    upToDate: string;
    versionAvailable: string;
    versionRequired: string;
    checkFailed: string;
    checked: string;
  };

  common: {
    retry: string;
    cancel: string;
    continue: string;
  };

  navigation: {
  settings: string;
  language: string;
  appearance: string;
  logout: string;
  operations: string;
  indents: string;
  loading: string;
  unloading: string;
  pod: string;
  cartOperations: string;
};
}
