import {StyleSheet} from 'react-native';

import {AppTheme} from './Theme';

export function createAppStyles(theme: AppTheme) {
  return StyleSheet.create({
    // =========================================================
    // Common screen styles
    // =========================================================

    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    screenContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 24,
    },

    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.background,
    },

    // =========================================================
    // Common branding styles
    // =========================================================

    brandContainer: {
      alignItems: 'center',
      marginBottom: 24,
    },

    logoContainer: {
      width: 76,
      height: 76,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primary,
      marginBottom: 14,
    },

    logoText: {
      color: theme.isDark
        ? '#10131A'
        : '#FFFFFF',
      fontSize: 24,
      fontWeight: '800',
      letterSpacing: 0.5,
    },

    applicationName: {
      color: theme.colors.text,
      fontSize: 24,
      fontWeight: '800',
      textAlign: 'center',
    },

    applicationDescription: {
      color: theme.colors.secondaryText,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      marginTop: 3,
    },

    title: {
      color: theme.colors.text,
      fontSize: 25,
      fontWeight: '800',
      lineHeight: 32,
      textAlign: 'center',
    },

    subtitle: {
      color: theme.colors.secondaryText,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      marginTop: 8,
      marginBottom: 22,
      paddingHorizontal: 6,
    },

    // =========================================================
    // Language search styles
    // =========================================================

    searchContainer: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 14,
      paddingHorizontal: 14,
      marginBottom: 14,
    },

    searchIcon: {
      marginRight: 10,
    },

    searchInput: {
      flex: 1,
      minHeight: 50,
      color: theme.colors.text,
      fontSize: 16,
      paddingVertical: 0,
    },

    clearSearchButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
    },

    // =========================================================
    // Language list styles
    // =========================================================

    languageList: {
      flex: 1,
    },

    languageListContent: {
      paddingBottom: 12,
    },

    emptyLanguageListContent: {
      flexGrow: 1,
    },

    languageRow: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      marginBottom: 10,
    },

    languageRowSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primarySoft,
      borderWidth: 2,
    },

    languageRowPressed: {
      opacity: 0.78,
    },

    languageSelectionIcon: {
      width: 34,
      alignItems: 'flex-start',
      justifyContent: 'center',
      marginRight: 8,
    },

    languageTextContainer: {
      flex: 1,
    },

    nativeLanguageName: {
      color: theme.colors.text,
      fontSize: 17,
      lineHeight: 24,
      fontWeight: '700',
    },

    nativeLanguageNameRtl: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },

    englishLanguageName: {
      color: theme.colors.secondaryText,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 2,
    },

    languageCodeContainer: {
      minWidth: 42,
      minHeight: 30,
      borderRadius: 8,
      backgroundColor:
        theme.colors.elevatedSurface,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      marginLeft: 8,
    },

    languageCodeText: {
      color: theme.colors.secondaryText,
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
    },

    // =========================================================
    // Empty-state styles
    // =========================================================

    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 40,
    },

    emptyStateText: {
      color: theme.colors.secondaryText,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      marginTop: 12,
    },

    // =========================================================
    // Button styles
    // =========================================================

    bottomActionContainer: {
      paddingTop: 12,
    },

    primaryButton: {
      minHeight: 54,
      borderRadius: 14,
      backgroundColor: theme.colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 18,
    },

    primaryButtonDisabled: {
      backgroundColor:
        theme.colors.disabledBackground,
    },

    primaryButtonPressed: {
      opacity: 0.82,
    },

    primaryButtonText: {
      color: theme.isDark
        ? '#10131A'
        : '#FFFFFF',
      fontSize: 16,
      fontWeight: '800',
    },

    primaryButtonTextDisabled: {
      color: theme.colors.disabledText,
    },

    primaryButtonIcon: {
      marginLeft: 10,
    },

    // =========================================================
    // Error styles
    // =========================================================

    errorContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: theme.isDark
        ? '#3B2427'
        : '#FFF0F0',
      borderWidth: 1,
      borderColor: theme.colors.danger,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
    },

    errorIcon: {
      marginRight: 9,
      marginTop: 1,
    },

    errorText: {
      flex: 1,
      color: theme.colors.danger,
      fontSize: 14,
      lineHeight: 20,
    },

    // =========================================================
    // Splash screen base
    // =========================================================

    splashScreen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    splashContent: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingTop: 10,
      paddingBottom: 14,
    },

    // =========================================================
    // Splash background decorations
    // =========================================================

    splashBackgroundDecorationTop: {
      position: 'absolute',
      top: -125,
      right: -105,
      width: 270,
      height: 270,
      borderRadius: 135,
      backgroundColor:
        theme.colors.primarySoft,
      opacity: theme.isDark ? 0.28 : 0.6,
    },

    splashBackgroundDecorationBottom: {
      position: 'absolute',
      bottom: -150,
      left: -120,
      width: 290,
      height: 290,
      borderRadius: 145,
      backgroundColor:
        theme.colors.primarySoft,
      opacity: theme.isDark ? 0.2 : 0.42,
    },

    // =========================================================
    // APL Logistics logo
    // =========================================================

    splashLogoContainer: {
      width: '82%',
      maxWidth: 330,
      height: 96,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 2,
    },

    splashLogo: {
      width: '100%',
      height: '100%',
      resizeMode: 'contain',
    },

    // =========================================================
    // DOS App title
    // =========================================================

    splashTitleContainer: {
      alignItems: 'center',
      marginBottom: 9,
    },

    splashTitle: {
      color: theme.colors.text,
      fontSize: 23,
      lineHeight: 29,
      fontWeight: '900',
      textAlign: 'center',
    },

    splashDescription: {
      color: theme.colors.secondaryText,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
      marginTop: 1,
    },

    // =========================================================
    // Logistics network image
    // =========================================================

    splashImageCard: {
      flex: 1,
      width: '100%',
      maxWidth: 430,
      minHeight: 270,
      alignItems: 'center',
      justifyContent: 'center',

      /*
       * The logistics illustration has a white
       * background. The card remains white in
       * Light and Dark modes.
       */
      backgroundColor: '#FFFFFF',

      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 24,
      overflow: 'hidden',
      padding: 4,

      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 5,
      },
      shadowOpacity: theme.isDark
        ? 0.28
        : 0.12,
      shadowRadius: 12,
      elevation: 5,
    },

    splashNetworkImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'contain',
    },

    // =========================================================
    // Splash status area
    // =========================================================

    splashMessageContainer: {
      width: '100%',
      maxWidth: 430,
      alignItems: 'center',
      paddingTop: 10,
    },

    splashTagline: {
      color: theme.colors.text,
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: 7,
    },

    splashStatusRow: {
      minHeight: 32,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },

    splashActivityIndicator: {
      marginRight: 10,
    },

    splashStatus: {
      flexShrink: 1,
      color: theme.colors.secondaryText,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      textAlign: 'center',
    },

    splashVersionText: {
      color: theme.colors.secondaryText,
      fontSize: 11,
      lineHeight: 16,
      textAlign: 'center',
      marginTop: 5,
    },
  });
}