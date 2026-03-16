import { StatusBar } from 'expo-status-bar';
import { Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

type TailoredScreenProps = {
  onGetStarted?: () => void;
};

export default function TailoredScreen({ onGetStarted }: TailoredScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.illustrationWrapper}>
          <Image
            source={require('../../assets/Current location-pana 1.png')}
            style={styles.illustrationImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Tailored for You</Text>

        <Text style={styles.subtitle}>
          Get location-based insights and crop recommendations now!
        </Text>

        <View style={styles.dotsRow}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>

        <Pressable style={styles.getStartedButton} onPress={onGetStarted}>
          <Text style={styles.getStartedText}>Get Started</Text>
        </Pressable>
      </View>

      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f3f5',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  illustrationWrapper: {
    width: '100%',
    maxWidth: 320,
    height: 280,
    borderRadius: 16,
    backgroundColor: '#ebebee',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  illustrationImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 41 / 2,
    fontWeight: '700',
    color: '#151515',
    textAlign: 'center',
    marginBottom: 14,
  },
  subtitle: {
    maxWidth: 330,
    textAlign: 'center',
    color: '#2b2b2b',
    fontSize: 33 / 2,
    lineHeight: 24,
    marginBottom: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 34,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#d1d1d1',
  },
  dotActive: {
    backgroundColor: '#1f6429',
  },
  getStartedButton: {
    minWidth: 145,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#1f6429',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 26,
  },
  getStartedText: {
    color: '#ffffff',
    fontSize: 34 / 2,
    fontWeight: '600',
  },
});
