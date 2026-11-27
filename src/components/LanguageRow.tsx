import React, {useMemo} from 'react';

import {
  Pressable,
  Text,
  View,
} from 'react-native';

import AppIcon from './AppIcon';

import {SupportedLanguage} from '../localization/LanguageTypes';

import {
  createAppStyles,
} from '../styles/AppStyles';

import {AppTheme} from '../styles/Theme';

interface LanguageRowProps {
  language: SupportedLanguage;
  selected: boolean;
  theme: AppTheme;
  selectedAccessibilityLabel: string;
  onPress: (
    language: SupportedLanguage,
  ) => void;
}

export default function LanguageRow({
  language,
  selected,
  theme,
  selectedAccessibilityLabel,
  onPress,
}: LanguageRowProps) {
  const styles = useMemo(
    () => createAppStyles(theme),
    [theme],
  );

  const accessibilityLabel = selected
    ? `${language.englishName}, ${selectedAccessibilityLabel}`
    : language.englishName;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={
        accessibilityLabel
      }
      accessibilityState={{
        selected,
      }}
      onPress={() => onPress(language)}
      style={({pressed}) => [
        styles.languageRow,

        selected &&
          styles.languageRowSelected,

        pressed &&
          styles.languageRowPressed,
      ]}>
      <View
        style={
          styles.languageSelectionIcon
        }>
        <AppIcon
          name={
            selected
              ? 'selected'
              : 'unselected'
          }
          size={24}
          color={
            selected
              ? theme.colors.primary
              : theme.colors.secondaryText
          }
          strokeWidth={2}
        />
      </View>

      <View
        style={
          styles.languageTextContainer
        }>
        <Text
          numberOfLines={2}
          style={[
            styles.nativeLanguageName,

            language.isRightToLeft &&
              styles.nativeLanguageNameRtl,
          ]}>
          {language.nativeName}
        </Text>

        {language.nativeName !==
          language.englishName && (
          <Text
            numberOfLines={1}
            style={
              styles.englishLanguageName
            }>
            {language.englishName}
          </Text>
        )}
      </View>

      <View
        style={
          styles.languageCodeContainer
        }>
        <Text
          style={
            styles.languageCodeText
          }>
          {language.code}
        </Text>
      </View>
    </Pressable>
  );
}