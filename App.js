// App.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
  ActivityIndicator,
  Platform,
} from 'react-native';
import HomeScreen from './screens/HomeScreen';

const COLORS = {
  primary: '#0EA5E9',
  primaryDark: '#0C4A6E',
  background: '#F0F9FF',
  white: '#FFFFFF',
};

function SplashScreen({ fadeAnim }) {
  const scaleAnim = useRef(new Animated.Value(0.75)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 55,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  return (
    <Animated.View style={[styles.splash, { opacity: fadeAnim }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.primaryDark}
      />

      <Animated.View
        style={[styles.iconBox, { transform: [{ scale: scaleAnim }] }]}
      >
        <Text style={styles.iconText}>🛒</Text>
      </Animated.View>

      <Text style={styles.appName}>ShopList</Text>
      <Text style={styles.appTagline}>Katalog Gadget & Tech</Text>

      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={styles.spinner}
      />

      <Text style={styles.version}>v1.0.0</Text>
    </Animated.View>
  );
}

export default function App() {
  const [showHome, setShowHome] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setShowHome(true);
      });
    }, 2500);

    return () => clearTimeout(timer);
  }, [fadeAnim]);

  if (showHome) {
    return (
      <View style={styles.root}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />
        <HomeScreen />
      </View>
    );
  }

  return <SplashScreen fadeAnim={fadeAnim} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  splash: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBox: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconText: {
    fontSize: 52,
  },
  appName: {
    fontSize: 38,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -1,
  },
  appTagline: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.4,
    marginTop: 4,
  },
  spinner: {
    marginTop: 48,
  },
  version: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 52 : 28,
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
    fontWeight: '500',
  },
});
