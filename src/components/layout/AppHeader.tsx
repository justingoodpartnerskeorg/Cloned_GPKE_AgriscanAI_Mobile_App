import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

type AppHeaderProps = {
  title: string;
  subtitle: string;
};

export default function AppHeader({ title, subtitle }: AppHeaderProps) {
  return (
    <View style={styles.header}>
      <LinearGradient
        colors={['#2A652B', '#2FC12F']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.headerBanner}
      >
        <Text style={styles.headerTitle}>{title}</Text>
        <Text style={styles.headerSubtitle}>{subtitle}</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: '#f3f3f5',
  },
  headerBanner: {
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 39 / 2,
    fontWeight: '700',
    marginBottom: 2,
  },
  headerSubtitle: {
    color: '#e8f8e8',
    fontSize: 33 / 2,
  },
});
