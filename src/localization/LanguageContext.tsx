import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import {LanguageService} from './LanguageService';

import {
  SupportedLanguageCode,
  TranslationValues,
} from './LanguageTypes';

interface LanguageContextValue {
  languageCode: SupportedLanguageCode;
  translations: TranslationValues;
  changeLanguage: (
    languageCode: SupportedLanguageCode,
  ) => Promise<void>;
}

interface LanguageProviderProps {
  initialLanguageCode: SupportedLanguageCode;
  children: ReactNode;
}

const LanguageContext = createContext<
  LanguageContextValue | undefined
>(undefined);

export function LanguageProvider({
  initialLanguageCode,
  children,
}: LanguageProviderProps) {
  const [languageCode, setLanguageCode] =
    useState<SupportedLanguageCode>(
      initialLanguageCode,
    );

  const changeLanguage = useCallback(
    async (
      newLanguageCode: SupportedLanguageCode,
    ): Promise<void> => {
      await LanguageService.saveSelectedLanguage(
        newLanguageCode,
      );

      setLanguageCode(newLanguageCode);
    },
    [],
  );

  const translations = useMemo(
    () =>
      LanguageService.getTranslations(
        languageCode,
      ),
    [languageCode],
  );

  const contextValue =
    useMemo<LanguageContextValue>(
      () => ({
        languageCode,
        translations,
        changeLanguage,
      }),
      [
        languageCode,
        translations,
        changeLanguage,
      ],
    );

  return (
    <LanguageContext.Provider
      value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      'useLanguage must be used inside LanguageProvider.',
    );
  }

  return context;
}