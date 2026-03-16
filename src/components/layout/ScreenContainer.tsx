import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { SafeAreaView, ScrollView, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import AppFooter, { TabKey } from './AppFooter';
import AppHeader from './AppHeader';

type ScreenContainerProps = {
  headerTitle: string;
  headerSubtitle: string;
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export default function ScreenContainer({
  headerTitle,
  headerSubtitle,
  activeTab,
  onTabPress,
  children,
  contentContainerStyle,
}: ScreenContainerProps) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <AppHeader title={headerTitle} subtitle={headerSubtitle} />
      <ScrollView style={styles.contentScroll} contentContainerStyle={contentContainerStyle}>
        {children}
      </ScrollView>
      <AppFooter activeTab={activeTab} onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f3f5',
  },
  contentScroll: {
    flex: 1,
  },
});
