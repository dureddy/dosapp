import React, {useMemo, useState} from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Settings from 'lucide-react-native/icons/settings';
import Languages from 'lucide-react-native/icons/languages';
import Sun from 'lucide-react-native/icons/sun';
import Moon from 'lucide-react-native/icons/moon';
import LogOut from 'lucide-react-native/icons/log-out';
import Check from 'lucide-react-native/icons/check';
import {LanguageService} from '../localization/LanguageService';

import type {
  SupportedLanguageCode,
} from '../localization/LanguageTypes';

import {
  FlatList,
  TextInput,
} from 'react-native';

import {useLanguage} from '../localization/LanguageContext';
import {
  useSystemTheme,
  useThemeActions,
} from '../styles/Theme';

interface AppSettingsProps {
  onLogout: () => Promise<void>;
}

export default function AppSettings({
  onLogout,
}: AppSettingsProps) {
  const theme = useSystemTheme();
  const {languageCode, changeLanguage} = useLanguage();
  const {toggleLightDark} = useThemeActions();
  const [languageSearch, setLanguageSearch] = useState('');

  const [visible, setVisible] = useState(false);
  const [section, setSection] = useState<
    'main' | 'language' | 'appearance'
  >('main');

  const close = () => {
    setVisible(false);
    setSection('main');
  };

  const handleLogout = () => {
    close();

    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            onLogout().catch(() => {
              Alert.alert('Error', 'Unable to logout.');
            });
          },
        },
      ],
    );
  };

  const selectLanguage = async (
  code: SupportedLanguageCode,
) => {
  try {
    await changeLanguage(code);
    setLanguageSearch('');
    close();
  } catch {
    Alert.alert(
      'Error',
      'Unable to change language.',
    );
  }
};

  const filteredLanguages = useMemo(
  () => LanguageService.searchLanguages(languageSearch),
  [languageSearch],
);

  const selectAppearance = async (dark: boolean) => {
    if (theme.isDark !== dark) {
      try {
        await toggleLightDark();
      } catch {
        Alert.alert('Error', 'Unable to change appearance.');
        return;
      }
    }

    close();
  };

  const styles = StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 9,
      gap: 6,
    },
    buttonText: {
      color: theme.colors.text,
      fontSize: 13,
      fontWeight: '700',
    },
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.35)',
      justifyContent: 'flex-start',
      alignItems: 'flex-end',
      paddingTop: 65,
      paddingRight: 12,
    },
    dropdown: {
      width: 245,
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 12,
      elevation: 8,
    },
    title: {
      color: theme.colors.text,
      fontSize: 16,
      fontWeight: '800',
      marginBottom: 10,
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      gap: 12,
    },
    itemText: {
      color: theme.colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
  });

  return (
    <>
      <Pressable
  accessibilityRole="button"
  accessibilityLabel="Settings"
  onPress={() => setVisible(true)}
  style={styles.button}>

  <Settings
    size={20}
    color="#FFFFFF"
  />

  <Text
    style={[
      styles.buttonText,
      {color: '#FFFFFF'},
    ]}>
    Settings
  </Text>
</Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={close}>
        <Pressable style={styles.overlay} onPress={close}>
          <Pressable
            style={styles.dropdown}
            onPress={event => event.stopPropagation()}>
            <Text style={styles.title}>
              {section === 'main'
                ? 'Settings'
                : section === 'language'
                ? 'Language'
                : 'Appearance'}
            </Text>

            {section === 'main' && (
              <>
                <Pressable
                  style={styles.item}
                  onPress={() => setSection('language')}>
                  <Languages size={20} color={theme.colors.primary} />
                  <Text style={styles.itemText}>Language</Text>
                </Pressable>

                <Pressable
                  style={styles.item}
                  onPress={() => setSection('appearance')}>
                  <Sun size={20} color={theme.colors.primary} />
                  <Text style={styles.itemText}>Appearance</Text>
                </Pressable>

                <Pressable
                  style={styles.item}
                  onPress={handleLogout}>
                  <LogOut size={20} color={theme.colors.danger} />
                  <Text
                    style={[
                      styles.itemText,
                      {color: theme.colors.danger},
                    ]}>
                    Logout
                  </Text>
                </Pressable>
              </>
            )}

            {section === 'language' && (
  <>
    <TextInput
      value={languageSearch}
      onChangeText={setLanguageSearch}
      placeholder="Search language"
      placeholderTextColor={theme.colors.placeholder}
      style={{
        color: theme.colors.text,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        marginBottom: 10,
      }}
    />

    <FlatList
      data={filteredLanguages}
      keyExtractor={item => item.code}
      style={{maxHeight: 350}}
      keyboardShouldPersistTaps="handled"
      renderItem={({item}) => (
        <Pressable
          style={styles.item}
          onPress={() => selectLanguage(item.code)}>
          <View style={{flex: 1}}>
            <Text style={styles.itemText}>
              {item.nativeName}
            </Text>

            <Text
              style={{
                color: theme.colors.secondaryText,
                fontSize: 11,
              }}>
              {item.englishName}
            </Text>
          </View>

          {languageCode === item.code && (
            <Check
              size={18}
              color={theme.colors.primary}
            />
          )}
        </Pressable>
      )}
      ListEmptyComponent={
        <Text style={styles.itemText}>
          No languages found
        </Text>
      }
    />

    <Pressable
      style={styles.item}
      onPress={() => setSection('main')}>
      <Text style={styles.itemText}>
        Back
      </Text>
    </Pressable>
  </>
)}

            {section === 'appearance' && (
              <>
                <Pressable
                  style={styles.item}
                  onPress={() => selectAppearance(false)}>
                  <Sun size={20} color={theme.colors.primary} />
                  <Text style={styles.itemText}>Light Mode</Text>
                  {!theme.isDark && (
                    <Check size={18} color={theme.colors.primary} />
                  )}
                </Pressable>

                <Pressable
                  style={styles.item}
                  onPress={() => selectAppearance(true)}>
                  <Moon size={20} color={theme.colors.primary} />
                  <Text style={styles.itemText}>Dark Mode</Text>
                  {theme.isDark && (
                    <Check size={18} color={theme.colors.primary} />
                  )}
                </Pressable>

                <Pressable onPress={() => setSection('main')}>
                  <Text style={styles.itemText}>Back</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}