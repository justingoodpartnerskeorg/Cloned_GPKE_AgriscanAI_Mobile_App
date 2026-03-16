import { Pressable, StyleSheet, Text, View } from 'react-native';

export type TabKey = 'dashboard' | 'scan' | 'mwanedu' | 'carbon' | 'profile';

type AppFooterProps = {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
};

const footerTabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'scan', label: 'Scan', icon: '📷' },
  { key: 'mwanedu', label: 'Mwanedu', icon: '💬' },
  { key: 'carbon', label: 'Carbon', icon: '🍃' },
  { key: 'profile', label: 'Profile', icon: '👤' },
];

export default function AppFooter({ activeTab, onTabPress }: AppFooterProps) {
  return (
    <View style={styles.footerNav}>
      {footerTabs.map((tab) => {
        const active = tab.key === activeTab;

        return (
          <Pressable key={tab.key} style={styles.footerItem} onPress={() => onTabPress(tab.key)}>
            <Text style={[styles.footerIcon, active && styles.footerActive]}>{tab.icon}</Text>
            <Text style={[styles.footerLabel, active && styles.footerActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  footerNav: {
    height: 72,
    borderTopWidth: 1,
    borderTopColor: '#d2d8de',
    backgroundColor: '#f5f6f8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  footerItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerIcon: {
    fontSize: 22,
    color: '#7a8794',
    marginBottom: 1,
  },
  footerLabel: {
    fontSize: 14,
    color: '#7a8794',
  },
  footerActive: {
    color: '#1f6429',
  },
});
