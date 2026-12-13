import React, {
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import AppIcon from '../components/AppIcon';
import LanguageRow from '../components/LanguageRow';

import {useLanguage} from '../localization/LanguageContext';
import {LanguageService} from '../localization/LanguageService';

import {
  SupportedLanguage,
  SupportedLanguageCode,
} from '../localization/LanguageTypes';

import {createAppStyles} from '../styles/AppStyles';
import {useSystemTheme} from '../styles/Theme';

interface LanguageSelectionScreenProps {
  onCompleted: () => void;
}

export default function LanguageSelectionScreen({
  onCompleted,
}: LanguageSelectionScreenProps) {
  const theme = useSystemTheme();

  const styles = useMemo(
    () => createAppStyles(theme),
    [theme],
  );

  const {
    translations,
    changeLanguage,
  } = useLanguage();

  const [searchText, setSearchText] =
    useState('');

  const [
    selectedLanguage,
    setSelectedLanguage,
  ] = useState<SupportedLanguageCode | null>(
    null,
  );

  const [isSaving, setIsSaving] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState('');

  const filteredLanguages = useMemo(
    () =>
      LanguageService.searchLanguages(
        searchText,
      ),
    [searchText],
  );

  const selectLanguage = useCallback(
    (language: SupportedLanguage) => {
      setSelectedLanguage(language.code);
      setErrorMessage('');
      Keyboard.dismiss();
    },
    [],
  );

  const clearSearch = useCallback(() => {
    setSearchText('');
  }, []);

  const continueToSplash =
    useCallback(async () => {
      if (!selectedLanguage || isSaving) {
        return;
      }

      setIsSaving(true);
      setErrorMessage('');

      try {
        await changeLanguage(
          selectedLanguage,
        );

        onCompleted();
      } catch {
        setErrorMessage(
          translations.languageSelection
            .unavailableMessage,
        );
      } finally {
        setIsSaving(false);
      }
    }, [
      selectedLanguage,
      isSaving,
      changeLanguage,
      onCompleted,
      translations,
    ]);

  const renderLanguage = useCallback(
    ({
      item,
    }: {
      item: SupportedLanguage;
    }) => (
      <LanguageRow
        language={item}
        selected={
          selectedLanguage === item.code
        }
        theme={theme}
        selectedAccessibilityLabel={
          translations.languageSelection
            .selectedAccessibilityLabel
        }
        onPress={selectLanguage}
      />
    ),
    [
      selectedLanguage,
      theme,
      translations,
      selectLanguage,
    ],
  );

  const keyExtractor = useCallback(
    (item: SupportedLanguage) =>
      item.code,
    [],
  );

  const continueDisabled =
    !selectedLanguage || isSaving;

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
        <View style={styles.screenContent}>
          <View style={styles.brandContainer}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>
                DOS
              </Text>
            </View>

            <Text style={styles.applicationName}>
              {translations.appName}
            </Text>

            <Text
              style={
                styles.applicationDescription
              }>
              {translations.appDescription}
            </Text>
          </View>

          <Text style={styles.title}>
            {
              translations
                .languageSelection.title
            }
          </Text>

          <Text style={styles.subtitle}>
            {
              translations
                .languageSelection
                .description
            }
          </Text>

          <View style={styles.searchContainer}>
            <View style={styles.searchIcon}>
              <AppIcon
                name="search"
                size={21}
                color={
                  theme.colors.secondaryText
                }
              />
            </View>

            <TextInput
              accessibilityLabel={
                translations
                  .languageSelection
                  .searchPlaceholder
              }
              value={searchText}
              onChangeText={setSearchText}
              placeholder={
                translations
                  .languageSelection
                  .searchPlaceholder
              }
              placeholderTextColor={
                theme.colors.placeholder
              }
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              style={styles.searchInput}
            />

            {searchText.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  translations
                    .languageSelection
                    .clearSearch
                }
                onPress={clearSearch}
                style={
                  styles.clearSearchButton
                }>
                <AppIcon
                  name="close"
                  size={20}
                  color={
                    theme.colors.secondaryText
                  }
                />
              </Pressable>
            )}
          </View>

          <FlatList
            data={filteredLanguages}
            keyExtractor={keyExtractor}
            renderItem={renderLanguage}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={
              false
            }
            style={styles.languageList}
            contentContainerStyle={[
              styles.languageListContent,
              filteredLanguages.length ===
                0 &&
                styles.emptyLanguageListContent,
            ]}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <AppIcon
                  name="languages"
                  size={38}
                  color={
                    theme.colors.secondaryText
                  }
                  strokeWidth={1.7}
                />

                <Text
                  style={
                    styles.emptyStateText
                  }>
                  {
                    translations
                      .languageSelection
                      .noLanguagesFound
                  }
                </Text>
              </View>
            }
          />

          {errorMessage.length > 0 && (
            <View style={styles.errorContainer}>
              <View style={styles.errorIcon}>
                <AppIcon
                  name="warning"
                  size={20}
                  color={
                    theme.colors.danger
                  }
                />
              </View>

              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            </View>
          )}

          <View
            style={
              styles.bottomActionContainer
            }>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: continueDisabled,
              }}
              disabled={continueDisabled}
              onPress={continueToSplash}
              style={({pressed}) => [
                styles.primaryButton,

                continueDisabled &&
                  styles.primaryButtonDisabled,

                pressed &&
                  !continueDisabled &&
                  styles.primaryButtonPressed,
              ]}>
              {isSaving ? (
                <ActivityIndicator
                  color={
                    theme.isDark
                      ? theme.colors.onPrimary
                      : theme.colors.onPrimary
                  }
                />
              ) : (
                <>
                  <Text
                    style={[
                      styles.primaryButtonText,

                      continueDisabled &&
                        styles.primaryButtonTextDisabled,
                    ]}>
                    {
                      translations
                        .languageSelection
                        .continueButton
                    }
                  </Text>

                  <View
                    style={
                      styles.primaryButtonIcon
                    }>
                    <AppIcon
                      name="arrow-right"
                      size={21}
                      color={
                        continueDisabled
                          ? theme.colors
                              .disabledText
                          : theme.isDark
                            ? theme.colors.onPrimary
                            : theme.colors.onPrimary
                      }
                    />
                  </View>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}