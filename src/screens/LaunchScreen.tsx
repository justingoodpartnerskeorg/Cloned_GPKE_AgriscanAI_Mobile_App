import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, SafeAreaView, StyleSheet, View } from 'react-native';

type LaunchScreenProps = {
  durationMs?: number;
  onFinished?: () => void;
};

export default function LaunchScreen({ durationMs = 2500, onFinished }: LaunchScreenProps) {
  useEffect(() => {
    if (!onFinished) {
      return;
    }

    const timeoutId = setTimeout(onFinished, durationMs);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [durationMs, onFinished]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoWrapper}>
        <Image
          source={require('../../assets/AgriScanAI Main Logo II.jpg')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  logoWrapper: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logo: {
    width: '85%',
    maxWidth: 360,
    height: 180,
  },
});
