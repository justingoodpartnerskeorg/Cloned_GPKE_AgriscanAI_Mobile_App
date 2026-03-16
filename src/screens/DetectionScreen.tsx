import { StatusBar } from 'expo-status-bar';
import { Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

type DetectionScreenProps = {
  onNext?: () => void;
};

export default function DetectionScreen({ onNext }: DetectionScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.illustrationWrapper}>
          <Image
            source={require('../../assets/Scavenger hunt-bro 1.png')}
            style={styles.illustrationImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Instant Disease Detection</Text>

        <Text style={styles.subtitle}>Quickly scan crops and get AI-powered diagnoses.</Text>

        <View style={styles.dotsRow}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>

        <Pressable style={styles.nextButton} onPress={onNext}>
          <Text style={styles.nextButtonText}>→</Text>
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
    maxWidth: 320,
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
  nextButton: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#1f6429',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 34,
    lineHeight: 34,
    marginTop: -1,
  },
});
