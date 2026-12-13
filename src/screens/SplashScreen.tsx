import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import Truck from 'lucide-react-native/icons/truck';

import {CURRENT_APP_VERSION} from '../constants/AppVersion';
import {useLanguage} from '../localization/LanguageContext';
import {AppTheme, useSystemTheme} from '../styles/Theme';
import {
  AppVersionInfo,
  isNewerVersion,
  StartupService,
} from '../services/StartupService';

type SplashStage =
  | 'preparing'
  | 'network'
  | 'api'
  | 'session'
  | 'ready';

interface SplashScreenProps {
  onCompleted?: (result: SplashStartupResult) => void;
}

export interface SplashStartupResult {
  internetConnected: boolean;
  apiReachable: boolean;
  apiStatusCode: number | null;
  rememberMe: boolean;
  hasValidSession: boolean;
  shouldAutoLogin: boolean;
  sessionCheckFailed: boolean;
  versionInfo: AppVersionInfo | null;
  versionCheckFailed: boolean;
  updateAvailable: boolean;
  updateRequired: boolean;
}

interface SplashStageContent {
  title: string;
  description: string;
  progress: number;
  completed: boolean;
}

type StartupCheckStatus =
  | 'pending'
  | 'active'
  | 'complete'
  | 'update'
  | 'unavailable';

interface StartupCheckRowProps {
  label: string;
  status: StartupCheckStatus;
  delay: number;
  completeText: string;
  updateText: string;
  unavailableText: string;
  reduceMotion: boolean;
  styles: ReturnType<typeof createStyles>;
  theme: AppTheme;
}

function StartupCheckRow({
  label,
  status,
  delay,
  completeText,
  updateText,
  unavailableText,
  reduceMotion,
  styles,
  theme,
}: StartupCheckRowProps) {
  const {translations} = useLanguage();
  const opacity = useRef(
    new Animated.Value(reduceMotion ? 1 : 0),
  ).current;
  const translateY = useRef(
    new Animated.Value(reduceMotion ? 0 : 7),
  ).current;
  const iconScale = useRef(
    new Animated.Value(1),
  ).current;
  const previousStatus = useRef(status);

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }

    const entrance = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]);

    entrance.start();
    return () => entrance.stop();
  }, [delay, opacity, reduceMotion, translateY]);

  useEffect(() => {
    if (
      status === 'complete' &&
      previousStatus.current !== 'complete' &&
      !reduceMotion
    ) {
      Animated.sequence([
        Animated.timing(iconScale, {
          toValue: 1.16,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: 1,
          speed: 20,
          bounciness: 4,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      iconScale.setValue(1);
    }

    previousStatus.current = status;
  }, [iconScale, reduceMotion, status]);

  const statusText: Record<
    StartupCheckStatus,
    string
  > = {
    pending: translations.splash.waiting,
    active: translations.splash.checking,
    complete: completeText,
    update: updateText,
    unavailable: unavailableText,
  };

  return (
    <Animated.View
      accessibilityLabel={`${label}: ${statusText[status]}`}
      accessibilityRole="text"
      style={[
        styles.checkRow,
        {
          opacity,
          transform: [{translateY}],
        },
      ]}>
      <View
        style={[
          styles.checkStatusIcon,
          status === 'complete' &&
            styles.checkStatusIconComplete,
          status === 'update' &&
            styles.checkStatusIconUnavailable,
          status === 'unavailable' &&
            styles.checkStatusIconUnavailable,
        ]}>
        {status === 'active' && !reduceMotion ? (
          <ActivityIndicator
            size="small"
            color={theme.colors.primary}
          />
        ) : status === 'active' ? (
          <View style={styles.activeDot} />
        ) : status === 'complete' ? (
          <Animated.Text
            style={[
              styles.checkStatusGlyph,
              {
                color: theme.colors.success,
                transform: [{scale: iconScale}],
              },
            ]}>
            ✓
          </Animated.Text>
        ) : status === 'update' ? (
          <Text
            style={[
              styles.checkStatusGlyph,
              {color: theme.colors.warning},
            ]}>
            ↑
          </Text>
        ) : status === 'unavailable' ? (
          <Text
            style={[
              styles.checkStatusGlyph,
              {color: theme.colors.warning},
            ]}>
            !
          </Text>
        ) : (
          <View style={styles.pendingDot} />
        )}
      </View>

      <Text style={styles.checkRowLabel}>
        {label}
      </Text>

      <Text
        style={[
          styles.checkRowStatus,
          status === 'complete' &&
            styles.checkRowStatusComplete,
          status === 'update' &&
            styles.checkRowStatusUnavailable,
          status === 'unavailable' &&
            styles.checkRowStatusUnavailable,
        ]}>
        {statusText[status]}
      </Text>
    </Animated.View>
  );
}

export default function SplashScreen({
  onCompleted,
}: SplashScreenProps) {
  const theme = useSystemTheme();
  const {translations} = useLanguage();
  const {height, width} = useWindowDimensions();

  const compactHeight = height < 720;
  const narrowWidth = width < 360;

  const styles = useMemo(
    () =>
      createStyles(
        theme,
        compactHeight,
        narrowWidth,
      ),
    [theme, compactHeight, narrowWidth],
  );

  const [stage, setStage] =
    useState<SplashStage>('preparing');

  const splashStartedAt = useRef(Date.now());

  const [minimumSplashDurationElapsed, setMinimumSplashDurationElapsed] =
    useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinimumSplashDurationElapsed(true);
    }, Math.max(0, 5000 - (Date.now() - splashStartedAt.current)));

    return () => {
      clearTimeout(timer);
    };
  }, []);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  useEffect(() => {
    let isMounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (isMounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {
        if (isMounted) {
          setReduceMotion(true);
        }
      });

    const subscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduceMotion,
      );

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  /*
   * APL Logistics logo entrance.
   */
  const logoOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const logoTranslateY = useRef(
    new Animated.Value(-12),
  ).current;

  /*
   * DOS product information entrance.
   */
  const productOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const productTranslateY = useRef(
    new Animated.Value(10),
  ).current;

  /*
   * Logistics image transition.
   */
  const imageOpacity = useRef(
    new Animated.Value(1),
  ).current;

  const imageScale = useRef(
    new Animated.Value(1),
  ).current;

  /*
   * DOS hub entrance.
   */
  const hubOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const hubScale = useRef(
    new Animated.Value(0.72),
  ).current;

  const hubPulse = useRef(
    new Animated.Value(1),
  ).current;

  /*
   * Orbit rotation values.
   */
  const outerOrbitProgress = useRef(
    new Animated.Value(0),
  ).current;

  const middleOrbitProgress = useRef(
    new Animated.Value(0),
  ).current;

  const innerOrbitProgress = useRef(
    new Animated.Value(0),
  ).current;

  /*
   * Startup status entrance and transitions.
   */
  const loadingOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const loadingTranslateY = useRef(
    new Animated.Value(10),
  ).current;

  const statusTextOpacity = useRef(
    new Animated.Value(1),
  ).current;

  const statusCardScale = useRef(
    new Animated.Value(1),
  ).current;

  const successScale = useRef(
    new Animated.Value(0),
  ).current;

  const successOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const successRotation = useRef(
    new Animated.Value(0),
  ).current;

  /*
   * Progress animations.
   */
  const progressAnimation = useRef(
    new Animated.Value(0.12),
  ).current;

  const shimmerProgress = useRef(
    new Animated.Value(0),
  ).current;

  /*
   * Background decorations.
   */
  const topCircleTranslateY = useRef(
    new Animated.Value(0),
  ).current;

  const bottomCircleTranslateY = useRef(
    new Animated.Value(0),
  ).current;

  /*
   * Logo, product title and status entrance.
   */
  useEffect(() => {
    if (reduceMotion) {
      logoOpacity.setValue(1);
      logoTranslateY.setValue(0);
      productOpacity.setValue(1);
      productTranslateY.setValue(0);
      loadingOpacity.setValue(1);
      loadingTranslateY.setValue(0);
      return;
    }

    const entranceAnimation =
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 420,
            easing:
              Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),

          Animated.timing(
            logoTranslateY,
            {
              toValue: 0,
              duration: 420,
              easing:
                Easing.out(Easing.cubic),
              useNativeDriver: true,
            },
          ),
        ]),

        Animated.parallel([
          Animated.timing(
            productOpacity,
            {
              toValue: 1,
              duration: 320,
              easing:
                Easing.out(Easing.quad),
              useNativeDriver: true,
            },
          ),

          Animated.timing(
            productTranslateY,
            {
              toValue: 0,
              duration: 320,
              easing:
                Easing.out(Easing.quad),
              useNativeDriver: true,
            },
          ),
        ]),

        Animated.parallel([
          Animated.timing(
            loadingOpacity,
            {
              toValue: 1,
              duration: 280,
              useNativeDriver: true,
            },
          ),

          Animated.timing(
            loadingTranslateY,
            {
              toValue: 0,
              duration: 280,
              easing:
                Easing.out(Easing.quad),
              useNativeDriver: true,
            },
          ),
        ]),
      ]);

    entranceAnimation.start();

    return () => {
      entranceAnimation.stop();
    };
  }, [
    loadingOpacity,
    loadingTranslateY,
    logoOpacity,
    logoTranslateY,
    productOpacity,
    productTranslateY,
    reduceMotion,
  ]);

  /*
   * Shrink the logistics image in visible stages,
   * hide it, and reveal the DOS Operations hub.
   */
  useEffect(() => {
    if (reduceMotion) {
      imageScale.setValue(0.08);
      imageOpacity.setValue(0);
      hubOpacity.setValue(1);
      hubScale.setValue(1);
      return;
    }

    const imageToHubAnimation =
      Animated.sequence([
        Animated.delay(650),

        Animated.parallel([
          Animated.timing(imageScale, {
            toValue: 0.76,
            duration: 420,
            easing:
              Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),

          Animated.timing(imageOpacity, {
            toValue: 0.86,
            duration: 420,
            easing:
              Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),

        Animated.parallel([
          Animated.timing(imageScale, {
            toValue: 0.46,
            duration: 400,
            easing:
              Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),

          Animated.timing(imageOpacity, {
            toValue: 0.52,
            duration: 400,
            easing:
              Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),

        Animated.parallel([
          Animated.timing(imageScale, {
            toValue: 0.08,
            duration: 360,
            easing:
              Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),

          Animated.timing(imageOpacity, {
            toValue: 0,
            duration: 300,
            easing:
              Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ]),

        Animated.parallel([
          Animated.timing(hubOpacity, {
            toValue: 1,
            duration: 320,
            easing:
              Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),

          Animated.spring(hubScale, {
            toValue: 1,
            speed: 12,
            bounciness: 4,
            useNativeDriver: true,
          }),
        ]),
      ]);

    imageToHubAnimation.start();

    return () => {
      imageToHubAnimation.stop();
    };
  }, [
    hubOpacity,
    hubScale,
    imageOpacity,
    imageScale,
    reduceMotion,
  ]);

  /*
   * Rotate the three orbit rings.
   */
  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const outerOrbit = Animated.loop(
      Animated.timing(
        outerOrbitProgress,
        {
          toValue: 1,
          duration: 7000,
          easing: Easing.linear,
          useNativeDriver: true,
        },
      ),
    );

    const middleOrbit = Animated.loop(
      Animated.timing(
        middleOrbitProgress,
        {
          toValue: 1,
          duration: 5200,
          easing: Easing.linear,
          useNativeDriver: true,
        },
      ),
    );

    const innerOrbit = Animated.loop(
      Animated.timing(
        innerOrbitProgress,
        {
          toValue: 1,
          duration: 3900,
          easing: Easing.linear,
          useNativeDriver: true,
        },
      ),
    );

    outerOrbit.start();
    middleOrbit.start();
    innerOrbit.start();

    return () => {
      outerOrbit.stop();
      middleOrbit.stop();
      innerOrbit.stop();
    };
  }, [
    innerOrbitProgress,
    middleOrbitProgress,
    outerOrbitProgress,
    reduceMotion,
  ]);

  /*
   * Subtle centre-hub pulse.
   */
  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(hubPulse, {
          toValue: 1.025,
          duration: 1500,
          easing:
            Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),

        Animated.timing(hubPulse, {
          toValue: 1,
          duration: 1500,
          easing:
            Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    pulseAnimation.start();

    return () => {
      pulseAnimation.stop();
    };
  }, [hubPulse, reduceMotion]);

  /*
   * Slow background-circle movement.
   */
  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const topAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(
          topCircleTranslateY,
          {
            toValue: 14,
            duration: 5500,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          },
        ),

        Animated.timing(
          topCircleTranslateY,
          {
            toValue: 0,
            duration: 5500,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          },
        ),
      ]),
    );

    const bottomAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(
          bottomCircleTranslateY,
          {
            toValue: -12,
            duration: 6200,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          },
        ),

        Animated.timing(
          bottomCircleTranslateY,
          {
            toValue: 0,
            duration: 6200,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          },
        ),
      ]),
    );

    topAnimation.start();
    bottomAnimation.start();

    return () => {
      topAnimation.stop();
      bottomAnimation.stop();
    };
  }, [
    bottomCircleTranslateY,
    topCircleTranslateY,
    reduceMotion,
  ]);

  /*
   * Progress-bar shimmer.
   */
  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(
          shimmerProgress,
          {
            toValue: 1,
            duration: 1300,
            easing: Easing.linear,
            useNativeDriver: true,
          },
        ),

        Animated.timing(
          shimmerProgress,
          {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          },
        ),
      ]),
    );

    shimmerAnimation.start();

    return () => {
      shimmerAnimation.stop();
    };
  }, [reduceMotion, shimmerProgress]);

  const [internetConnected, setInternetConnected] =
    useState<boolean | null>(null);

  const [apiReachable, setApiReachable] =
    useState<boolean | null>(null);

  const [apiStatusCode, setApiStatusCode] =
    useState<number | null>(null);

  const [versionInfo, setVersionInfo] =
    useState<AppVersionInfo | null>(null);

  const [versionCheckFailed, setVersionCheckFailed] =
    useState(false);

  const [startupResult, setStartupResult] =
    useState<SplashStartupResult | null>(null);

  const startupCompletionSent = useRef(false);

  /*
   * Run real device, API, preference, and secure-session checks.
   */
  useEffect(() => {
    let isMounted = true;

    const runStartupChecks = async (): Promise<void> => {
      setStage('network');

      let isInternetConnected = false;
      let isApiReachable = false;
      let statusCode: number | null = null;
      let latestVersionInfo: AppVersionInfo | null = null;
      let hasVersionCheckFailed = false;
      let rememberMe = false;
      let hasValidSession = false;
      let hasStorageError = false;

      try {
        isInternetConnected =
          await StartupService.checkInternetConnectivity();
      } catch {
        isInternetConnected = false;
      }

      if (!isMounted) {
        return;
      }

      setInternetConnected(isInternetConnected);

      setStage('api');

      if (isInternetConnected) {
        try {
          const apiResult =
            await StartupService.checkApiReachability();

          isApiReachable = apiResult.reachable;
          statusCode = apiResult.statusCode;
          latestVersionInfo = apiResult.versionInfo;
          hasVersionCheckFailed =
            apiResult.versionCheckFailed;
        } catch {
          isApiReachable = false;
          hasVersionCheckFailed = true;
        }
      } else {
        hasVersionCheckFailed = true;
      }

      if (!isMounted) {
        return;
      }

      setApiReachable(isApiReachable);
      setApiStatusCode(statusCode);
      setVersionInfo(latestVersionInfo);
      setVersionCheckFailed(hasVersionCheckFailed);
      setStage('session');

      try {
        [rememberMe, hasValidSession] =
          await Promise.all([
            StartupService.getRememberMePreference(),
            StartupService.hasValidSavedSession(),
          ]);
      } catch {
        hasStorageError = true;
      }

      if (!isMounted) {
        return;
      }

      const shouldAutoLogin =
        rememberMe && hasValidSession;

      const result: SplashStartupResult = {
        internetConnected: isInternetConnected,
        apiReachable: isApiReachable,
        apiStatusCode: statusCode,
        rememberMe,
        hasValidSession,
        shouldAutoLogin,
        sessionCheckFailed: hasStorageError,
        versionInfo: latestVersionInfo,
        versionCheckFailed: hasVersionCheckFailed,
        updateAvailable:
          latestVersionInfo !== null &&
          isNewerVersion(
            latestVersionInfo.latestVersion,
          ),
        updateRequired:
          latestVersionInfo?.forceUpdate === true &&
          isNewerVersion(
            latestVersionInfo.latestVersion,
          ),
      };

      setStartupResult(result);
      setStage('ready');
    };

    runStartupChecks();

    return () => {
      isMounted = false;
    };
  }, []);

  /*
   * Current status cross-fade and card pulse.
   */
  useEffect(() => {
    if (reduceMotion) {
      statusTextOpacity.setValue(1);
      statusCardScale.setValue(1);
      return;
    }

    statusTextOpacity.setValue(0);
    statusCardScale.setValue(0.985);

    const animation = Animated.parallel([
      Animated.timing(
        statusTextOpacity,
        {
          toValue: 1,
          duration: 240,
          easing:
            Easing.out(Easing.quad),
          useNativeDriver: true,
        },
      ),

      Animated.spring(
        statusCardScale,
        {
          toValue: 1,
          speed: 20,
          bounciness: 1,
          useNativeDriver: true,
        },
      ),
    ]);

    animation.start();

    return () => {
      animation.stop();
    };
  }, [
    stage,
    reduceMotion,
    statusCardScale,
    statusTextOpacity,
  ]);

  /*
   * Completion-check animation.
   */
  useEffect(() => {
    if (
      stage !== 'ready' ||
      !startupResult ||
      !minimumSplashDurationElapsed
    ) {
      successScale.setValue(0);
      return;
    }

    if (reduceMotion) {
      successScale.setValue(1);
      successOpacity.setValue(1);
      successRotation.setValue(1);

      if (!startupCompletionSent.current) {
        startupCompletionSent.current = true;
        onCompleted?.(startupResult);
      }

      return;
    }

    const animation = Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        speed: 16,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(successRotation, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
    ]);

    animation.start(({finished}) => {
      if (
        finished &&
        !startupCompletionSent.current
      ) {
        startupCompletionSent.current = true;
        onCompleted?.(startupResult);
      }
    });

    return () => {
      animation.stop();
    };
  }, [
    onCompleted,
    minimumSplashDurationElapsed,
    reduceMotion,
    stage,
    startupResult,
    successOpacity,
    successRotation,
    successScale,
  ]);

  /*
   * Startup progress.
   */
  useEffect(() => {
    const stageProgress: Record<
      SplashStage,
      number
    > = {
      preparing: 0.12,
      network: 0.34,
      api: 0.58,
      session: 0.8,
      ready: 1,
    };

    if (reduceMotion) {
      progressAnimation.setValue(
        stageProgress[stage],
      );
      return;
    }

    const animation = Animated.timing(
      progressAnimation,
      {
        toValue: stageProgress[stage],
        duration: 500,
        easing:
          Easing.out(Easing.cubic),
        useNativeDriver: false,
      },
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [progressAnimation, reduceMotion, stage]);

  const stageContent =
    useMemo<SplashStageContent>(() => {
      switch (stage) {
        case 'network':
          return {
            title:
              translations.splash
                .checkingNetwork,
            description:
              translations.splash
                .checkingInternetDescription,
            progress: 34,
            completed: false,
          };

        case 'api':
          return {
            title:
              translations.splash
                .checkingApi,
            description:
              internetConnected === false
                ? translations.splash.noInternet
                : translations.splash
                    .checkingServerDescription,
            progress: 58,
            completed: false,
          };

        case 'session':
          return {
            title:
              translations.splash
                .checkingSavedLogin,
            description:
              translations.splash
                .checkingSessionDescription,
            progress: 80,
            completed: false,
          };

        case 'ready':
          return {
            title: startupResult?.updateRequired
              ? translations.splash.updateRequired
              : startupResult?.updateAvailable
                ? translations.splash.updateAvailable
                : translations.splash.checksComplete,
            description: startupResult?.updateAvailable
              ? `${translations.splash.version} ${startupResult.versionInfo?.latestVersion} ${
                  startupResult.updateRequired
                    ? translations.splash.versionRequired
                    : translations.splash.versionAvailable
                }.`
              : !internetConnected || !apiReachable
                ? translations.splash.connectionUnavailable
                : apiStatusCode === 401
                  ? translations.splash.serverReached
                  : translations.splash.openingSignIn,
            progress: 100,
            completed: true,
          };

        case 'preparing':
        default:
          return {
            title:
              translations.splash
                .preparingApp,
            description:
              translations.splash.preparingWorkspace,
            progress: 12,
            completed: false,
          };
      }
    }, [
      apiReachable,
      apiStatusCode,
      internetConnected,
      stage,
      startupResult,
      translations,
    ]);

  const networkCheckStatus: StartupCheckStatus =
    internetConnected === null
      ? 'active'
      : internetConnected
        ? 'complete'
        : 'unavailable';

  const apiCheckStatus: StartupCheckStatus =
    apiReachable === null
      ? stage === 'api'
        ? 'active'
        : 'pending'
      : apiReachable
        ? 'complete'
        : 'unavailable';

  const sessionCheckStatus: StartupCheckStatus =
    stage === 'ready'
      ? startupResult?.sessionCheckFailed
        ? 'unavailable'
        : 'complete'
      : stage === 'session'
        ? 'active'
        : 'pending';

  const versionCheckStatus: StartupCheckStatus =
    stage === 'api'
      ? 'active'
      : versionInfo === null
        ? versionCheckFailed
          ? 'unavailable'
          : 'pending'
        : isNewerVersion(versionInfo.latestVersion)
          ? 'update'
          : 'complete';

  /*
   * Orbit rotations.
   */
  const outerOrbitRotation =
    outerOrbitProgress.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

  const middleOrbitRotation =
    middleOrbitProgress.interpolate({
      inputRange: [0, 1],
      outputRange: ['360deg', '0deg'],
    });

  const innerOrbitRotation =
    innerOrbitProgress.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

  /*
   * Progress width.
   */
  const progressWidth =
    progressAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
      extrapolate: 'clamp',
    });

  /*
   * Moving truck.
   */
  const truckTravelDistance = Math.max(
    130,
    Math.min(width - 100, 350),
  );

  const truckTranslateX =
    progressAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [
        0,
        truckTravelDistance,
      ],
      extrapolate: 'clamp',
    });

  const truckOpacity =
    progressAnimation.interpolate({
      inputRange: [0, 0.05, 1],
      outputRange: [0, 1, 1],
      extrapolate: 'clamp',
    });

  /*
   * Progress shimmer.
   */
  const shimmerTranslateX =
    shimmerProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [-80, width],
      extrapolate: 'clamp',
    });

  const successRotate =
    successRotation.interpolate({
      inputRange: [0, 1],
      outputRange: ['-18deg', '0deg'],
    });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle={
          theme.isDark
            ? 'light-content'
            : 'dark-content'
        }
      />

      <View style={styles.screen}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.backgroundCircleTop,
            {
              transform: [
                {
                  translateY:
                    topCircleTranslateY,
                },
              ],
            },
          ]}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.backgroundCircleBottom,
            {
              transform: [
                {
                  translateY:
                    bottomCircleTranslateY,
                },
              ],
            },
          ]}
        />

        <View style={styles.content}>
          {/* APL Logistics logo */}

          <Animated.View
            style={[
              styles.logoSection,
              {
                opacity: logoOpacity,
                transform: [
                  {
                    translateY:
                      logoTranslateY,
                  },
                ],
              },
            ]}>
            <Image
              source={require(
                '../assets/images/apl-logistics-logo.png'
              )}
              style={styles.logoImage}
              resizeMode="contain"
              accessible
              accessibilityLabel={
                'APL Logistics, a member of the KWE Group'
              }
            />
          </Animated.View>

          {/* DOS product identity */}

          <Animated.View
            style={[
              styles.productSection,
              {
                opacity: productOpacity,
                transform: [
                  {
                    translateY:
                      productTranslateY,
                  },
                ],
              },
            ]}>
            <Text style={styles.productCode}>
              DOS
            </Text>

            <Text style={styles.productTitle}>
              {translations.splash.description}
            </Text>

            <Text
              style={
                styles.productSubtitle
              }>
              {translations.splash.tagline}
            </Text>

            <View style={styles.accentLine} />
          </Animated.View>

          {/* Image-to-DOS transition area */}

          <View style={styles.visualSection}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.imageLayer,
                {
                  opacity: imageOpacity,
                  transform: [
                    {
                      scale: imageScale,
                    },
                  ],
                },
              ]}>
              <View style={styles.visualCard}>
                <Image
                  source={require(
                    '../assets/images/dos-logistics-network.png'
                  )}
                  style={
                    styles.logisticsImage
                  }
                  resizeMode="contain"
                  accessible
                  accessibilityLabel={
                    'DOS connected logistics network'
                  }
                />
              </View>
            </Animated.View>

            <Animated.View
              pointerEvents="none"
              style={[
                styles.hubLayer,
                {
                  opacity: hubOpacity,
                  transform: [
                    {
                      scale: hubScale,
                    },
                  ],
                },
              ]}>
              <Animated.View
                style={[
                  styles.orbitRing,
                  styles.outerOrbitRing,
                  {
                    transform: [
                      {
                        rotate:
                          outerOrbitRotation,
                      },
                    ],
                  },
                ]}>
                <View
                  style={
                    styles.outerOrbitDot
                  }
                />
              </Animated.View>

              <Animated.View
                style={[
                  styles.orbitRing,
                  styles.middleOrbitRing,
                  {
                    transform: [
                      {
                        rotate:
                          middleOrbitRotation,
                      },
                    ],
                  },
                ]}>
                <View
                  style={
                    styles.middleOrbitDot
                  }
                />

                <View
                  style={
                    styles
                      .middleOrbitDotSecond
                  }
                />
              </Animated.View>

              <Animated.View
                style={[
                  styles.orbitRing,
                  styles.innerOrbitRing,
                  {
                    transform: [
                      {
                        rotate:
                          innerOrbitRotation,
                      },
                    ],
                  },
                ]}>
                <View
                  style={
                    styles.innerOrbitDot
                  }
                />
              </Animated.View>

              <Animated.View
                style={[
                  styles.dosHub,
                  {
                    transform: [
                      {
                        scale: hubPulse,
                      },
                    ],
                  },
                ]}>
                <Text style={styles.dosHubText}>
                  DOS
                </Text>

                <Text
                  style={
                    styles.dosHubCaption
                  }>
                  OPERATIONS
                </Text>
              </Animated.View>
            </Animated.View>
          </View>

          {/* Startup status */}

          <Animated.View
            style={[
              styles.loadingSection,
              {
                opacity: loadingOpacity,
                transform: [
                  {
                    translateY:
                      loadingTranslateY,
                  },
                ],
              },
            ]}>
            <Animated.View
              style={[
                styles.statusCard,
                {
                  transform: [
                    {
                      scale:
                        statusCardScale,
                    },
                  ],
                },
              ]}>
              <View
                style={
                  styles
                    .statusIconContainer
                }>
                {stageContent.completed ? (
                  <Animated.Text
                    accessibilityLabel="Startup complete"
                    style={[
                      styles
                        .completedIconText,
                      {
                        opacity: successOpacity,
                        transform: [
                          {
                            scale:
                              successScale,
                          },
                          {
                            rotate: successRotate,
                          },
                        ],
                      },
                    ]}>
                    ✓
                  </Animated.Text>
                ) : reduceMotion ? (
                  <View style={styles.statusStaticIndicator} />
                ) : (
                  <ActivityIndicator
                    size="small"
                    color={
                      theme.colors.primary
                    }
                  />
                )}
              </View>

              <Animated.View
                style={[
                  styles
                    .statusTextContainer,
                  {
                    opacity:
                      statusTextOpacity,
                  },
                ]}>
                <Text
                  numberOfLines={2}
                  style={
                    styles.statusTitle
                  }>
                  {stageContent.title}
                </Text>

                <Text
                  numberOfLines={2}
                  style={
                    styles
                      .statusDescription
                  }>
                  {
                    stageContent.description
                  }
                </Text>
              </Animated.View>

              <Text
                accessibilityLabel={`${stageContent.progress} percent complete`}
                style={styles.progressText}>
                {stageContent.progress}%
              </Text>
            </Animated.View>

            <View
              accessibilityLabel={
                translations.splash.startupChecks
              }
              style={styles.checklist}>
              <Text style={styles.checklistTitle}>
                {translations.splash.startupChecks}
              </Text>

              <StartupCheckRow
                label={
                  translations.splash.internetConnection
                }
                status={networkCheckStatus}
                delay={0}
                completeText={translations.splash.online}
                updateText={translations.splash.online}
                unavailableText={translations.splash.offline}
                reduceMotion={reduceMotion}
                styles={styles}
                theme={theme}
              />
              <StartupCheckRow
                label={translations.splash.dosServer}
                status={apiCheckStatus}
                delay={70}
                completeText={translations.splash.reachable}
                updateText={translations.splash.reachable}
                unavailableText={
                  internetConnected
                    ? translations.splash.unavailable
                    : translations.splash.skipped
                }
                reduceMotion={reduceMotion}
                styles={styles}
                theme={theme}
              />
              <StartupCheckRow
                label={`${translations.splash.appVersion} ${CURRENT_APP_VERSION}`}
                status={versionCheckStatus}
                delay={110}
                completeText={translations.splash.upToDate}
                updateText={
                  versionInfo?.forceUpdate
                    ? `${versionInfo.latestVersion} ${translations.splash.versionRequired}`
                    : `${versionInfo?.latestVersion} ${translations.splash.versionAvailable}`
                }
                unavailableText={
                  !internetConnected
                    ? translations.splash.skipped
                    : apiStatusCode === 401
                      ? 'Unauthorized (401)'
                      : apiStatusCode
                        ? `HTTP ${apiStatusCode}`
                        : translations.splash.checkFailed
                }
                reduceMotion={reduceMotion}
                styles={styles}
                theme={theme}
              />
              <StartupCheckRow
                label={translations.splash.savedSignIn}
                status={sessionCheckStatus}
                delay={170}
                completeText={translations.splash.checked}
                updateText={translations.splash.checked}
                unavailableText={translations.splash.checkFailed}
                reduceMotion={reduceMotion}
                styles={styles}
                theme={theme}
              />
            </View>

            {/* Moving truck */}

            <View style={styles.truckTrack}>
              <Animated.View
                style={[
                  styles.truckContainer,
                  {
                    opacity: truckOpacity,
                    transform: [
                      {
                        translateX:
                          truckTranslateX,
                      },
                    ],
                  },
                ]}>
                <Truck
                  size={18}
                  color={
                    theme.colors.primary
                  }
                  strokeWidth={2}
                />
              </Animated.View>
            </View>

            {/* Progress bar */}

            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: progressWidth,
                  },
                ]}>
                <Animated.View
                  style={[
                    styles.progressShimmer,
                    {
                      transform: [
                        {
                          translateX:
                            shimmerTranslateX,
                        },
                      ],
                    },
                  ]}
                />
              </Animated.View>
            </View>
          </Animated.View>

          {/* Footer */}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Secure mobile logistics operations
            </Text>

            <View style={styles.footerDot} />

            <Text style={styles.footerText}>
              DOS App
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(
  theme: AppTheme,
  compactHeight: boolean,
  narrowWidth: boolean,
) {
  const horizontalPadding =
    narrowWidth ? 12 : 18;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor:
        theme.colors.background,
    },

    screen: {
      flex: 1,
      overflow: 'hidden',
      backgroundColor:
        theme.colors.background,
    },

    backgroundCircleTop: {
      position: 'absolute',
      width: 280,
      height: 280,
      borderRadius: 140,
      top: -130,
      right: -105,
      backgroundColor:
        theme.colors.primarySoft,
      opacity: theme.isDark
        ? 0.3
        : 0.65,
    },

    backgroundCircleBottom: {
      position: 'absolute',
      width: 270,
      height: 270,
      borderRadius: 135,
      bottom: -145,
      left: -115,
      backgroundColor:
        theme.colors.primarySoft,
      opacity: theme.isDark
        ? 0.2
        : 0.4,
    },

    content: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      paddingHorizontal:
        horizontalPadding,
      paddingTop: compactHeight
        ? 5
        : 10,
      paddingBottom: compactHeight
        ? 7
        : 12,
    },

    logoSection: {
      width: '100%',
      height: compactHeight
        ? 62
        : 76,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: compactHeight
        ? 1
        : 3,
    },

    logoImage: {
      width: narrowWidth
        ? 195
        : 230,
      height: '100%',
      resizeMode: 'contain',
    },

    productSection: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: compactHeight
        ? 5
        : 8,
    },

    productCode: {
      color: theme.colors.primary,
      fontSize: 11,
      lineHeight: 15,
      fontWeight: '900',
      letterSpacing: 3,
      textAlign: 'center',
    },

    productTitle: {
      color: theme.colors.text,
      fontSize: compactHeight
        ? 16
        : 19,
      lineHeight: compactHeight
        ? 21
        : 25,
      fontWeight: '800',
      textAlign: 'center',
      marginTop: 1,
    },

    productSubtitle: {
      color:
        theme.colors.secondaryText,
      fontSize: 11,
      lineHeight: 16,
      fontWeight: '500',
      textAlign: 'center',
      marginTop: 1,
    },

    accentLine: {
      width: 32,
      height: 3,
      borderRadius: 2,
      backgroundColor:
        theme.colors.accent,
      marginTop: 5,
    },

    visualSection: {
      flex: 1,
      width: '100%',
      maxWidth: 430,
      minHeight: compactHeight
        ? 270
        : 350,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },

    imageLayer: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },

    visualCard: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.whiteSurface,
      borderRadius: 20,
      overflow: 'hidden',
      padding: 3,
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: theme.isDark
        ? 0.22
        : 0.07,
      shadowRadius: 10,
      elevation: 4,
    },

    logisticsImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'contain',
    },

    hubLayer: {
      width: compactHeight
        ? 230
        : 285,
      height: compactHeight
        ? 230
        : 285,
      alignItems: 'center',
      justifyContent: 'center',
    },

    orbitRing: {
      position: 'absolute',
      alignItems: 'center',
      borderColor:
        theme.colors.border,
    },

    outerOrbitRing: {
      width: compactHeight
        ? 220
        : 275,
      height: compactHeight
        ? 220
        : 275,
      borderRadius: compactHeight
        ? 110
        : 138,
      borderWidth: 1,
    },

    middleOrbitRing: {
      width: compactHeight
        ? 172
        : 214,
      height: compactHeight
        ? 172
        : 214,
      borderRadius: compactHeight
        ? 86
        : 107,
      borderWidth: 1,
      borderStyle: 'dashed',
    },

    innerOrbitRing: {
      width: compactHeight
        ? 132
        : 158,
      height: compactHeight
        ? 132
        : 158,
      borderRadius: compactHeight
        ? 66
        : 79,
      borderWidth: 1,
    },

    outerOrbitDot: {
      position: 'absolute',
      top: -7,
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor:
        theme.colors.primary,
      shadowColor:
        theme.colors.primary,
      shadowOffset: {
        width: 0,
        height: 0,
      },
      shadowOpacity: 0.65,
      shadowRadius: 7,
      elevation: 5,
    },

    middleOrbitDot: {
      position: 'absolute',
      top: -6,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor:
        theme.colors.accent,
      shadowColor:
        theme.colors.accent,
      shadowOffset: {
        width: 0,
        height: 0,
      },
      shadowOpacity: 0.6,
      shadowRadius: 6,
      elevation: 5,
    },

    middleOrbitDotSecond: {
      position: 'absolute',
      bottom: -5,
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor:
        theme.colors.warning,
    },

    innerOrbitDot: {
      position: 'absolute',
      right: -5,
      top: '46%',
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor:
        theme.colors.success,
    },

    dosHub: {
      width: compactHeight
        ? 112
        : 132,
      height: compactHeight
        ? 112
        : 132,
      borderRadius: compactHeight
        ? 32
        : 38,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        theme.colors.primary,
      borderWidth: 5,
      borderColor:
        theme.colors.primarySoft,
      shadowColor:
        theme.colors.primary,
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: theme.isDark
        ? 0.36
        : 0.22,
      shadowRadius: 15,
      elevation: 10,
    },

    dosHubText: {
      color: theme.colors.onPrimary,
      fontSize: compactHeight
        ? 32
        : 39,
      lineHeight: compactHeight
        ? 38
        : 45,
      fontWeight: '900',
      letterSpacing: 2,
    },

    dosHubCaption: {
      color: theme.isDark
        ? theme.colors.overlayDark
        : theme.colors.overlayLight,
      fontSize: 8,
      lineHeight: 12,
      fontWeight: '800',
      letterSpacing: 1.7,
      marginTop: 1,
    },

    loadingSection: {
      width: '100%',
      maxWidth: 430,
      paddingTop: compactHeight
        ? 6
        : 9,
    },

    checklist: {
      marginTop: 7,
      paddingHorizontal: 12,
      paddingVertical: compactHeight ? 4 : 7,
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    checklistTitle: {
      color: theme.colors.secondaryText,
      fontSize: 9,
      lineHeight: 13,
      fontWeight: '800',
      letterSpacing: 1.1,
      marginBottom: compactHeight ? 1 : 2,
    },

    checkRow: {
      minHeight: compactHeight ? 23 : 27,
      flexDirection: 'row',
      alignItems: 'center',
    },

    checkStatusIcon: {
      width: 18,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 9,
      backgroundColor: theme.colors.primarySoft,
      marginRight: 9,
    },

    checkStatusIconComplete: {
      backgroundColor: theme.isDark
        ? theme.colors.successSoft
        : theme.colors.successSoft,
    },

    checkStatusIconUnavailable: {
      backgroundColor: theme.isDark
        ? theme.colors.warningSoft
        : theme.colors.warningSoft,
    },

    checkStatusGlyph: {
      fontSize: 12,
      lineHeight: 15,
      fontWeight: '900',
      textAlign: 'center',
    },

    pendingDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.secondaryText,
      opacity: 0.55,
    },

    activeDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: theme.colors.primary,
    },

    checkRowLabel: {
      flex: 1,
      color: theme.colors.text,
      fontSize: 11,
      lineHeight: 16,
      fontWeight: '600',
    },

    checkRowStatus: {
      color: theme.colors.secondaryText,
      fontSize: 10,
      lineHeight: 14,
      fontWeight: '500',
    },

    checkRowStatusComplete: {
      color: theme.colors.success,
      fontWeight: '700',
    },

    checkRowStatusUnavailable: {
      color: theme.colors.warning,
      fontWeight: '700',
    },

    statusCard: {
      minHeight: compactHeight
        ? 54
        : 60,
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        theme.colors.surface,
      borderWidth: 1,
      borderColor:
        theme.colors.border,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 8,
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: theme.isDark
        ? 0.18
        : 0.06,
      shadowRadius: 7,
      elevation: 3,
    },

    statusIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        theme.colors.primarySoft,
      marginRight: 11,
    },

    statusStaticIndicator: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.primary,
    },

    completedIconText: {
      color: theme.colors.success,
      fontSize: 19,
      lineHeight: 22,
      fontWeight: '900',
    },

    statusTextContainer: {
      flex: 1,
      justifyContent: 'center',
      paddingRight: 8,
    },

    statusTitle: {
      color: theme.colors.text,
      fontSize: 14,
      lineHeight: 19,
      fontWeight: '700',
    },

    statusDescription: {
      color:
        theme.colors.secondaryText,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 1,
    },

    progressText: {
      minWidth: 35,
      color: theme.colors.primary,
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '800',
      textAlign: 'right',
    },

    truckTrack: {
      width: '100%',
      height: 22,
      overflow: 'hidden',
      justifyContent: 'center',
      marginTop: 3,
    },

    truckContainer: {
      position: 'absolute',
      left: 0,
      width: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },

    progressTrack: {
      width: '100%',
      height: 5,
      overflow: 'hidden',
      borderRadius: 5,
      backgroundColor:
        theme.colors.border,
    },

    progressFill: {
      height: '100%',
      overflow: 'hidden',
      borderRadius: 5,
      backgroundColor:
        theme.colors.primary,
    },

    progressShimmer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 70,
      backgroundColor:
        theme.colors.overlayLight,
    },

    footer: {
      minHeight: 22,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: compactHeight
        ? 3
        : 6,
    },

    footerText: {
      color:
        theme.colors.secondaryText,
      fontSize: 10,
      lineHeight: 14,
      fontWeight: '500',
      textAlign: 'center',
    },

    footerDot: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor:
        theme.colors.secondaryText,
      marginHorizontal: 8,
    },
  });
}