import AsyncStorage from '@react-native-async-storage/async-storage';

import {StorageKeys} from '../constants/StorageKeys';

import {
  SupportedLanguage,
  SupportedLanguageCode,
  TranslationValues,
} from './LanguageTypes';

import {
  getLanguageByCode,
  supportedLanguages,
} from './SupportedLanguages';

import {en} from './translations/en';
import {regionalTranslations} from './translations/regional';

const translationCollections: Partial<
  Record<SupportedLanguageCode, TranslationValues>
> = {
  en,
  ...regionalTranslations,
};

class LanguageServiceClass {
  getSupportedLanguages(): SupportedLanguage[] {
    return supportedLanguages.filter(
      language => language.enabled,
    );
  }

  searchLanguages(
    searchText: string,
  ): SupportedLanguage[] {
    const normalizedSearchText = searchText
      .trim()
      .toLocaleLowerCase();

    if (!normalizedSearchText) {
      return this.getSupportedLanguages();
    }

    return this.getSupportedLanguages().filter(
      language => {
        const searchableValues = [
          language.englishName,
          language.nativeName,
          language.code,
          ...language.searchTerms,
        ];

        return searchableValues.some(value =>
          value
            .toLocaleLowerCase()
            .includes(normalizedSearchText),
        );
      },
    );
  }

  getTranslations(
    languageCode: SupportedLanguageCode,
  ): TranslationValues {
    return (
      translationCollections[languageCode] ??
      translationCollections.en ??
      en
    );
  }

  isTranslationAvailable(
    languageCode: SupportedLanguageCode,
  ): boolean {
    return Boolean(
      translationCollections[languageCode],
    );
  }

  async getSelectedLanguageCode(): Promise<
    SupportedLanguageCode | null
  > {
    const savedLanguageCode =
      await AsyncStorage.getItem(
        StorageKeys.selectedLanguageCode,
      );

    if (!savedLanguageCode) {
      return null;
    }

    const language = getLanguageByCode(
      savedLanguageCode as SupportedLanguageCode,
    );

    return language?.code ?? null;
  }

  async isLanguageSelectionCompleted(): Promise<boolean> {
    const savedValue =
      await AsyncStorage.getItem(
        StorageKeys.languageSelectionCompleted,
      );

    return savedValue === 'true';
  }

  async saveSelectedLanguage(
    languageCode: SupportedLanguageCode,
  ): Promise<void> {
    const language =
      getLanguageByCode(languageCode);

    if (!language) {
      throw new Error(
        'The selected language is not supported.',
      );
    }

   await Promise.all([
  AsyncStorage.setItem(
    StorageKeys.selectedLanguageCode,
    language.code,
  ),
  AsyncStorage.setItem(
    StorageKeys.languageSelectionCompleted,
    'true',
  ),
]);
}

  async getInitialLanguageCode(): Promise<
    SupportedLanguageCode
  > {
    const savedLanguageCode =
      await this.getSelectedLanguageCode();

    return savedLanguageCode ?? 'en';
  }

  async clearLanguageForTesting(): Promise<void> {
    await Promise.all([
  AsyncStorage.removeItem(
    StorageKeys.selectedLanguageCode,
  ),
  AsyncStorage.removeItem(
    StorageKeys.languageSelectionCompleted,
  ),
]);
  }
}

export const LanguageService =
  new LanguageServiceClass();