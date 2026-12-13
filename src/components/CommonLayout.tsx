import React, {ReactNode} from 'react';
import {useMemo} from 'react';
import {StatusBar, Text, TouchableOpacity, View} from 'react-native';
import {createAppStyles} from '../styles/AppStyles';
import {useSystemTheme} from '../styles/Theme';
import {SafeAreaView} from 'react-native-safe-area-context';

type MainTab = 'operations' | 'indents';

interface CommonLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  chrome?: boolean;
  showBack?: boolean;
  activeTab?: MainTab;
  statusBarStyle?: 'light-content' | 'dark-content';
  onBack?: () => void;
  onSelectTab?: (tab: MainTab) => void;
  isCustomer?: boolean;
}

const tabs: {id: MainTab; label: string}[] = [
  {id: 'operations', label: 'Operations'},
  {id: 'indents', label: 'Indents'},
];

const CommonLayout = ({
  children,
  title = 'APL Operations',
  subtitle = 'Manage transportation workflows',
  chrome = true,
  showBack = false,
  activeTab = 'operations',
  statusBarStyle,
  onBack,
  onSelectTab,
  isCustomer = false,
}: CommonLayoutProps) => {
  const theme = useSystemTheme();
  const styles = useMemo(() => createAppStyles(theme), [theme]);

  return (
  <SafeAreaView
  style={styles.root}
  edges={['top']}>
    <StatusBar
      barStyle={statusBarStyle || (theme.isDark ? 'light-content' : 'dark-content')}
    />
    {chrome ? (
      <>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            {showBack ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={onBack}
                style={styles.backButton}>
                <Text style={styles.backButtonText}>‹</Text>
              </TouchableOpacity>
            ) : null}
            <Text style={styles.headerTitle}>{title}</Text>
          </View>
          {subtitle ? (
            <Text style={styles.headerSubtitle}>{subtitle}</Text>
          ) : null}
        </View>
        <View style={styles.tabBar}>
          {tabs
  .filter(tab =>
    isCustomer
      ? tab.id === 'indents'
      : tab.id === 'operations',
  )
  .map(tab => {

            const selected = tab.id === activeTab;
            return (
              <TouchableOpacity
                key={tab.id}
                accessibilityRole="button"
                accessibilityState={{selected}}
                onPress={() => onSelectTab?.(tab.id)}
                style={[
                  styles.tab,
                  selected && styles.activeTab,
                ]}>
                <Text
                  style={[
                    styles.tabText,
                    selected && styles.activeTabText,
                  ]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.content}>{children}</View>
      </>
    ) : (
      <View style={styles.bareLayout}>{children}</View>
    )}
  </SafeAreaView>
  );
};

export default CommonLayout;
