import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import Check from 'lucide-react-native/icons/check';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import Languages from 'lucide-react-native/icons/languages';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import LogIn from 'lucide-react-native/icons/log-in';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import UserRound from 'lucide-react-native/icons/user-round';

import {useLanguage} from '../localization/LanguageContext';
import {
  AppTheme,
  useSystemTheme,
} from '../styles/Theme';
import {StartupService} from '../services/StartupService';
import {LoginService} from '../services/LoginService';

interface LoginScreenProps {
  onLoginSuccess?: (userInfo: any) => void;
  onChangeLanguage?: () => void;
  onOpenAppearance?: () => void;
  startupNotice?: string;
}

interface LoginValidationErrors {
  userId?: string;
  password?: string;
}

export default function LoginScreen({
  onLoginSuccess,
  onChangeLanguage,
  onOpenAppearance,
  startupNotice,
}: LoginScreenProps) {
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

  const [userId, setUserId] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [errors, setErrors] =
    useState<LoginValidationErrors>({});

  const [loginError, setLoginError] =
    useState('');

  useEffect(() => {
    let isMounted = true;

    StartupService.getRememberMePreference()
      .then(value => {
        if (isMounted) {
          setRememberMe(value);
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoginError(
            'Unable to read your Remember Me preference.',
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const validateForm =
    useCallback((): boolean => {
      const nextErrors: LoginValidationErrors =
        {};

      const normalizedUserId =
        userId.trim();

      if (!normalizedUserId) {
        nextErrors.userId =
          translations.login.userIdRequired;
      } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          normalizedUserId,
        )
      ) {
        nextErrors.userId =
          translations.login.invalidUserId;
      }

      if (!password) {
        nextErrors.password =
          translations.login.passwordRequired;
      }

      setErrors(nextErrors);

      return (
        Object.keys(nextErrors).length ===
        0
      );
    }, [password, translations, userId]);

  const handleUserIdChange =
    useCallback(
      (value: string) => {
        setUserId(value);
        setLoginError('');

        if (errors.userId) {
          setErrors(currentErrors => ({
            ...currentErrors,
            userId: undefined,
          }));
        }
      },
      [errors.userId],
    );

  const handlePasswordChange =
    useCallback(
      (value: string) => {
        setPassword(value);
        setLoginError('');

        if (errors.password) {
          setErrors(currentErrors => ({
            ...currentErrors,
            password: undefined,
          }));
        }
      },
      [errors.password],
    );

  const togglePasswordVisibility =
    useCallback(() => {
      setShowPassword(
        currentValue => !currentValue,
      );
    }, []);

  const handleAppearanceToggle =
    useCallback(async () => {
      try {
        await onOpenAppearance?.();
        setLoginError('');
      } catch {
        setLoginError(
          'Unable to save the appearance preference. Please try again.',
        );
      }
    }, [onOpenAppearance]);

  const toggleRememberMe =
    useCallback(() => {
      const nextValue = !rememberMe;

      StartupService.setRememberMePreference(
        nextValue,
      )
        .then(() => {
          setRememberMe(nextValue);
          setLoginError('');
        })
        .catch(() => {
          setLoginError(
            'Unable to save your Remember Me preference.',
          );
        });
    }, [rememberMe]);

  const handleLogin =
    useCallback(async () => {
      Keyboard.dismiss();
      setLoginError('');

      if (
        isSubmitting ||
        !validateForm()
      ) {
        return;
      }

      setIsSubmitting(true);

      try {
        const userInfo =
  await LoginService.login(
    userId,
    password,
    rememberMe,
  );

onLoginSuccess?.(userInfo);
      } catch (error) {
        setLoginError(
          error instanceof Error
            ? error.message
            : 'Unable to sign in. Please try again.',
        );
      } finally {
        setIsSubmitting(false);
      }
    }, [
      isSubmitting,
      onLoginSuccess,
      password,
      rememberMe,
      userId,
      validateForm,
    ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle={
          theme.isDark
            ? 'light-content'
            : 'dark-content'
        }
      />

      <KeyboardAvoidingView
        style={styles.screen}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }>
        <ScrollView
          contentContainerStyle={
            styles.scrollContent
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={
            false
          }>
          {/* Decorative background */}

          <View
            pointerEvents="none"
            style={styles.decorationTop}
          />

          <View
            pointerEvents="none"
            style={styles.decorationBottom}
          />

          {/* Language and appearance actions */}

          <View style={styles.topActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                translations.login.changeLanguage
              }
              onPress={
                onChangeLanguage
              }
              style={({pressed}) => [
                styles.headerAction,
                pressed &&
                  styles.pressedControl,
              ]}>
              <Languages
                size={20}
                color={
                  theme.colors.primary
                }
                strokeWidth={2}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                theme.isDark
                  ? translations.login.switchToLight
                  : translations.login.switchToDark
              }
              accessibilityHint={
                translations.login.appearanceHint
              }
              onPress={handleAppearanceToggle}
              style={({pressed}) => [
                styles.headerAction,
                pressed &&
                  styles.pressedControl,
              ]}>
              {theme.isDark ? (
                <Sun
                  size={20}
                  color={theme.colors.primary}
                  strokeWidth={2}
                />
              ) : (
                <Moon
                  size={20}
                  color={theme.colors.primary}
                  strokeWidth={2}
                />
              )}
            </Pressable>
          </View>

          {/* Branding */}

          <View style={styles.brandSection}>
            <Image
              source={require(
                '../assets/images/apl-logistics-logo.png'
              )}
              style={styles.logo}
              resizeMode="contain"
              accessible
              accessibilityLabel="APL Logistics, a member of the KWE Group"
            />

            <Text style={styles.productCode}>
              DOS
            </Text>

            <Text style={styles.productName}>
              {translations.appDescription}
            </Text>

            <Text style={styles.welcomeTitle}>
              {translations.login.welcomeTitle}
            </Text>

            <Text
              style={
                styles.welcomeMessage
              }>
              {translations.login.welcomeMessage}
            </Text>
          </View>

          {/* Login form */}

          <View style={styles.formCard}>
            <View
              style={styles.securityHeader}>
              <View
                style={styles.securityIcon}>
                <LockKeyhole
                  size={20}
                  color={
                    theme.colors.primary
                  }
                  strokeWidth={2}
                />
              </View>

              <View
                style={
                  styles.securityText
                }>
                <Text
                  style={
                    styles.securityTitle
                  }>
                  {translations.login.secureSignIn}
                </Text>

                <Text
                  style={
                    styles
                      .securityDescription
                  }>
                  {translations.login.authorizedAccount}
                </Text>
              </View>
            </View>

            {startupNotice ? (
              <View
                accessibilityRole="alert"
                style={styles.startupNotice}>
                <Text
                  style={styles.startupNoticeText}>
                  {startupNotice}
                </Text>
              </View>
            ) : null}

            {loginError.length > 0 && (
              <View
                style={styles.loginError}>
                <Text
                  style={
                    styles.loginErrorText
                  }>
                  {loginError}
                </Text>
              </View>
            )}

            {/* User ID */}

            <Text style={styles.label}>
              {translations.login.userId}
            </Text>

            <View
              style={[
                styles.inputContainer,
                Boolean(errors.userId) &&
                  styles
                    .inputContainerError,
              ]}>
              <UserRound
                size={20}
                color={
                  errors.userId
                    ? theme.colors.danger
                    : theme.colors
                        .secondaryText
                }
                strokeWidth={2}
              />

              <TextInput
                accessibilityLabel={translations.login.userId}
                value={userId}
                onChangeText={
                  handleUserIdChange
                }
                placeholder={
                  translations.login.userIdPlaceholder
                }
                placeholderTextColor={
                  theme.colors.placeholder
                }
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                keyboardType="email-address"
                returnKeyType="next"
                editable={!isSubmitting}
                style={styles.input}
              />
            </View>

            {errors.userId && (
              <Text
                style={styles.fieldError}>
                {errors.userId}
              </Text>
            )}

            {/* Password */}

            <Text
              style={[
                styles.label,
                !errors.userId &&
                  styles.passwordLabel,
              ]}>
              {translations.login.password}
            </Text>

            <View
              style={[
                styles.inputContainer,
                Boolean(errors.password) &&
                  styles
                    .inputContainerError,
              ]}>
              <LockKeyhole
                size={20}
                color={
                  errors.password
                    ? theme.colors.danger
                    : theme.colors
                        .secondaryText
                }
                strokeWidth={2}
              />

              <TextInput
                accessibilityLabel={
                  translations.login.password
                }
                value={password}
                onChangeText={
                  handlePasswordChange
                }
                placeholder={
                  translations.login.passwordPlaceholder
                }
                placeholderTextColor={
                  theme.colors.placeholder
                }
                secureTextEntry={
                  !showPassword
                }
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                returnKeyType="done"
                editable={!isSubmitting}
                onSubmitEditing={
                  handleLogin
                }
                style={styles.input}
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? translations.login.hidePassword
                    : translations.login.showPassword
                }
                onPress={
                  togglePasswordVisibility
                }
                disabled={isSubmitting}
                hitSlop={8}
                style={({pressed}) => [
                  styles.passwordButton,
                  pressed &&
                    styles.pressedControl,
                ]}>
                {showPassword ? (
                  <EyeOff
                    size={21}
                    color={
                      theme.colors
                        .secondaryText
                    }
                    strokeWidth={2}
                  />
                ) : (
                  <Eye
                    size={21}
                    color={
                      theme.colors
                        .secondaryText
                    }
                    strokeWidth={2}
                  />
                )}
              </Pressable>
            </View>

            {errors.password && (
              <Text
                style={styles.fieldError}>
                {errors.password}
              </Text>
            )}

            {/* Remember Me */}

            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: rememberMe,
              }}
              accessibilityLabel={
                translations.login.rememberMe
              }
              onPress={toggleRememberMe}
              disabled={isSubmitting}
              style={({pressed}) => [
                styles.rememberRow,
                pressed &&
                  styles.pressedControl,
              ]}>
              <View
                style={[
                  styles.checkbox,
                  rememberMe &&
                    styles.checkboxSelected,
                ]}>
                {rememberMe && (
                  <Check
                    size={15}
                    color={
                      theme.isDark
                        ? theme.colors.onPrimary
                        : theme.colors.onPrimary
                    }
                    strokeWidth={3}
                  />
                )}
              </View>

              <View
                style={
                  styles
                    .rememberTextContainer
                }>
                <Text
                  style={
                    styles.rememberTitle
                  }>
                  {translations.login.rememberMe}
                </Text>

                <Text
                  style={
                    styles
                      .rememberDescription
                  }>
                  {translations.login.rememberDescription}
                </Text>
              </View>
            </Pressable>

            {/* Login button */}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                translations.login.signIn
              }
              accessibilityState={{
                disabled: isSubmitting,
              }}
              disabled={isSubmitting}
              onPress={handleLogin}
              style={({pressed}) => [
                styles.loginButton,
                isSubmitting &&
                  styles
                    .loginButtonDisabled,
                pressed &&
                  !isSubmitting &&
                  styles
                    .loginButtonPressed,
              ]}>
              {isSubmitting ? (
                <ActivityIndicator
                  size="small"
                  color={
                    theme.isDark
                      ? theme.colors.onPrimary
                      : theme.colors.onPrimary
                  }
                />
              ) : (
                <>
                  <LogIn
                    size={20}
                    color={
                      theme.isDark
                        ? theme.colors.onPrimary
                        : theme.colors.onPrimary
                    }
                    strokeWidth={2.3}
                  />

                  <Text
                    style={
                      styles
                        .loginButtonText
                    }>
                    {translations.login.signIn}
                  </Text>
                </>
              )}
            </Pressable>

            {/* Security notice */}

            <View
              style={
                styles.securityNotice
              }>
              <LockKeyhole
                size={14}
                color={
                  theme.colors
                    .secondaryText
                }
                strokeWidth={2}
              />

              <Text
                style={
                  styles
                    .securityNoticeText
                }>
                {translations.login.passwordNotStored}
              </Text>
            </View>
          </View>

          {/* Footer */}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              DOS App
            </Text>

            <View style={styles.footerDot} />

            <Text style={styles.footerText}>
              Secure mobile logistics
              operations
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(
  theme: AppTheme,
  compactHeight: boolean,
  narrowWidth: boolean,
) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor:
        theme.colors.background,
    },

    screen: {
      flex: 1,
      backgroundColor:
        theme.colors.background,
    },

    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: narrowWidth
        ? 14
        : 20,
      paddingTop: compactHeight
        ? 8
        : 14,
      paddingBottom: 20,
    },

    decorationTop: {
      position: 'absolute',
      top: -130,
      right: -105,
      width: 280,
      height: 280,
      borderRadius: 140,
      backgroundColor:
        theme.colors.primarySoft,
      opacity: theme.isDark
        ? 0.3
        : 0.65,
    },

    decorationBottom: {
      position: 'absolute',
      bottom: -145,
      left: -115,
      width: 270,
      height: 270,
      borderRadius: 135,
      backgroundColor:
        theme.colors.primarySoft,
      opacity: theme.isDark
        ? 0.2
        : 0.4,
    },

    topActions: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginBottom: compactHeight
        ? 2
        : 6,
    },

    headerAction: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        theme.colors.surface,
      borderWidth: 1,
      borderColor:
        theme.colors.border,
    },

    pressedControl: {
      opacity: 0.7,
    },

    brandSection: {
      alignItems: 'center',
      marginBottom: compactHeight
        ? 12
        : 18,
    },

    logo: {
      width: compactHeight
        ? 195
        : 225,
      height: compactHeight
        ? 62
        : 76,
      resizeMode: 'contain',
    },

    productCode: {
      color: theme.colors.primary,
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '900',
      letterSpacing: 3,
      marginTop: 2,
    },

    productName: {
      color: theme.colors.text,
      fontSize: compactHeight
        ? 17
        : 19,
      lineHeight: compactHeight
        ? 22
        : 25,
      fontWeight: '800',
      textAlign: 'center',
      marginTop: 1,
    },

    welcomeTitle: {
      color: theme.colors.text,
      fontSize: compactHeight
        ? 22
        : 25,
      lineHeight: compactHeight
        ? 28
        : 31,
      fontWeight: '900',
      textAlign: 'center',
      marginTop: compactHeight
        ? 7
        : 12,
    },

    welcomeMessage: {
      maxWidth: 330,
      color:
        theme.colors.secondaryText,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
      marginTop: 4,
    },

    formCard: {
      width: '100%',
      maxWidth: 460,
      alignSelf: 'center',
      backgroundColor:
        theme.colors.surface,
      borderWidth: 1,
      borderColor:
        theme.colors.border,
      borderRadius: 20,
      padding: compactHeight
        ? 16
        : 20,
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 5,
      },
      shadowOpacity: theme.isDark
        ? 0.2
        : 0.07,
      shadowRadius: 12,
      elevation: 4,
    },

    securityHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
    },

    securityIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        theme.colors.primarySoft,
      marginRight: 11,
    },

    securityText: {
      flex: 1,
    },

    securityTitle: {
      color: theme.colors.text,
      fontSize: 15,
      lineHeight: 20,
      fontWeight: '800',
    },

    securityDescription: {
      color:
        theme.colors.secondaryText,
      fontSize: 12,
      lineHeight: 17,
      marginTop: 1,
    },

    startupNotice: {
      backgroundColor: theme.isDark
        ? theme.colors.warningSurface
        : theme.colors.warningSurface,
      borderWidth: 1,
      borderColor: theme.colors.warning,
      borderRadius: 11,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 14,
    },

    startupNoticeText: {
      color: theme.colors.warning,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600',
    },

    loginError: {
      backgroundColor: theme.isDark
        ? theme.colors.errorSurface
        : theme.colors.errorSurface,
      borderWidth: 1,
      borderColor:
        theme.colors.danger,
      borderRadius: 11,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 14,
    },

    loginErrorText: {
      color: theme.colors.danger,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600',
    },

    label: {
      color: theme.colors.text,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '700',
      marginBottom: 6,
    },

    passwordLabel: {
      marginTop: 14,
    },

    inputContainer: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        theme.colors.background,
      borderWidth: 1,
      borderColor:
        theme.colors.border,
      borderRadius: 13,
      paddingHorizontal: 14,
    },

    inputContainerError: {
      borderColor:
        theme.colors.danger,
    },

    input: {
      flex: 1,
      minHeight: 50,
      color: theme.colors.text,
      fontSize: 15,
      paddingHorizontal: 11,
      paddingVertical: 0,
    },

    passwordButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
    },

    fieldError: {
      color: theme.colors.danger,
      fontSize: 12,
      lineHeight: 17,
      fontWeight: '600',
      marginTop: 5,
      marginBottom: 10,
    },

    rememberRow: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 15,
      marginBottom: 16,
    },

    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor:
        theme.colors.border,
      backgroundColor:
        theme.colors.background,
      marginRight: 11,
    },

    checkboxSelected: {
      borderColor:
        theme.colors.primary,
      backgroundColor:
        theme.colors.primary,
    },

    rememberTextContainer: {
      flex: 1,
    },

    rememberTitle: {
      color: theme.colors.text,
      fontSize: 14,
      lineHeight: 19,
      fontWeight: '700',
    },

    rememberDescription: {
      color:
        theme.colors.secondaryText,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 1,
    },

    loginButton: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor:
        theme.colors.primary,
      gap: 10,
    },

    loginButtonPressed: {
      opacity: 0.82,
    },

    loginButtonDisabled: {
      opacity: 0.65,
    },

    loginButtonText: {
      color: theme.isDark
        ? theme.colors.onPrimary
        : theme.colors.onPrimary,
      fontSize: 16,
      lineHeight: 21,
      fontWeight: '800',
    },

    securityNotice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 14,
    },

    securityNoticeText: {
      flexShrink: 1,
      color:
        theme.colors.secondaryText,
      fontSize: 11,
      lineHeight: 16,
      marginLeft: 7,
    },

    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 14,
    },

    footerText: {
      color:
        theme.colors.secondaryText,
      fontSize: 10,
      lineHeight: 14,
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