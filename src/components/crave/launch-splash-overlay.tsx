import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CraveLogo } from '@/components/crave/crave-logo';

const LAUNCH_COLORS = {
  primary: '#00633A',
  primaryContainer: '#1B7D4E',
  onPrimaryContainer: '#C3FFD6',
  inversePrimary: '#7ED9A2',
  white: '#FFFFFF',
} as const;

const LAUNCH_DURATION_MS = 3000;

export function LaunchSplashOverlay() {
  const insets = useSafeAreaInsets();
  const [dismissed, setDismissed] = useState(false);
  const [trackWidth, setTrackWidth] = useState(280);

  const containerOpacity = useSharedValue(1);
  const outerRingScale = useSharedValue(0.72);
  const outerRingOpacity = useSharedValue(0);
  const innerRingScale = useSharedValue(0.72);
  const innerRingOpacity = useSharedValue(0);

  const emblemScale = useSharedValue(0.65);
  const emblemRotate = useSharedValue(-10);
  const emblemOpacity = useSharedValue(0);

  const wordmarkTranslateY = useSharedValue(16);
  const wordmarkOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(16);
  const taglineOpacity = useSharedValue(0);

  const progressFraction = useSharedValue(0);

  useEffect(() => {
    let mounted = true;
    SplashScreen.hideAsync().catch(() => {});

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!mounted) return;
        if (reduced) {
          outerRingScale.value = 1;
          outerRingOpacity.value = 1;
          innerRingScale.value = 1;
          innerRingOpacity.value = 1;
          emblemScale.value = 1;
          emblemRotate.value = 0;
          emblemOpacity.value = 1;
          wordmarkTranslateY.value = 0;
          wordmarkOpacity.value = 1;
          taglineTranslateY.value = 0;
          taglineOpacity.value = 1;
          progressFraction.value = 1;
          return;
        }

        const easeOut = Easing.bezier(0.2, 0, 0, 1);

        outerRingScale.value = withDelay(
          100,
          withSequence(
            withTiming(1, { duration: 900, easing: easeOut }),
            withRepeat(
              withSequence(
                withTiming(1.06, { duration: 850, easing: Easing.inOut(Easing.ease) }),
                withTiming(0.95, { duration: 850, easing: Easing.inOut(Easing.ease) })
              ),
              -1,
              false
            )
          )
        );
        outerRingOpacity.value = withDelay(100, withTiming(1, { duration: 500, easing: easeOut }));

        innerRingScale.value = withDelay(
          220,
          withSequence(
            withTiming(1, { duration: 800, easing: easeOut }),
            withRepeat(
              withSequence(
                withTiming(0.94, { duration: 750, easing: Easing.inOut(Easing.ease) }),
                withTiming(1.05, { duration: 750, easing: Easing.inOut(Easing.ease) })
              ),
              -1,
              false
            )
          )
        );
        innerRingOpacity.value = withDelay(220, withTiming(1, { duration: 480, easing: easeOut }));

        emblemOpacity.value = withDelay(150, withTiming(1, { duration: 380, easing: easeOut }));
        emblemScale.value = withDelay(
          150,
          withSequence(
            withTiming(1.08, { duration: 480, easing: easeOut }),
            withTiming(1, { duration: 280, easing: easeOut }),
            withRepeat(
              withSequence(
                withTiming(1.04, { duration: 700, easing: Easing.inOut(Easing.ease) }),
                withTiming(0.97, { duration: 700, easing: Easing.inOut(Easing.ease) })
              ),
              -1,
              false
            )
          )
        );
        emblemRotate.value = withDelay(
          180,
          withSequence(
            withTiming(2, { duration: 580, easing: easeOut }),
            withTiming(0, { duration: 320, easing: easeOut })
          )
        );

        wordmarkOpacity.value = withDelay(450, withTiming(1, { duration: 550, easing: easeOut }));
        wordmarkTranslateY.value = withDelay(
          450,
          withTiming(0, { duration: 550, easing: easeOut })
        );

        taglineOpacity.value = withDelay(700, withTiming(1, { duration: 550, easing: easeOut }));
        taglineTranslateY.value = withDelay(
          700,
          withTiming(0, { duration: 550, easing: easeOut })
        );

        progressFraction.value = withTiming(1, {
          duration: LAUNCH_DURATION_MS,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
      })
      .catch(() => {});

    const fadeTimer = setTimeout(() => {
      if (!mounted) return;
      containerOpacity.value = withTiming(0, {
        duration: 320,
        easing: Easing.out(Easing.cubic),
      });
    }, LAUNCH_DURATION_MS + 120);

    const dismissTimer = setTimeout(() => {
      if (!mounted) return;
      setDismissed(true);
    }, LAUNCH_DURATION_MS + 480);

    return () => {
      mounted = false;
      clearTimeout(fadeTimer);
      clearTimeout(dismissTimer);
      cancelAnimation(outerRingScale);
      cancelAnimation(innerRingScale);
      cancelAnimation(emblemScale);
    };
  }, [
    containerOpacity,
    emblemOpacity,
    emblemRotate,
    emblemScale,
    innerRingOpacity,
    innerRingScale,
    outerRingOpacity,
    outerRingScale,
    progressFraction,
    taglineOpacity,
    taglineTranslateY,
    wordmarkOpacity,
    wordmarkTranslateY,
  ]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const outerRingAnimStyle = useAnimatedStyle(() => ({
    opacity: outerRingOpacity.value,
    transform: [{ scale: outerRingScale.value }],
  }));

  const innerRingAnimStyle = useAnimatedStyle(() => ({
    opacity: innerRingOpacity.value,
    transform: [{ scale: innerRingScale.value }],
  }));

  const emblemAnimStyle = useAnimatedStyle(() => ({
    opacity: emblemOpacity.value,
    transform: [{ scale: emblemScale.value }, { rotate: `${emblemRotate.value}deg` }],
  }));

  const wordmarkAnimStyle = useAnimatedStyle(() => ({
    opacity: wordmarkOpacity.value,
    transform: [{ translateY: wordmarkTranslateY.value }],
  }));

  const taglineAnimStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const progressFillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -trackWidth * (1 - progressFraction.value) }],
  }));

  if (dismissed) return null;

  return (
    <Animated.View
      pointerEvents="auto"
      accessibilityLabel="Crave launch screen"
      style={[
        styles.overlay,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24) + 16,
        },
        containerAnimStyle,
      ]}>
      <StatusBar style="light" />

      {/* Subtle Botanical Concentric Rings */}
      <View pointerEvents="none" style={styles.ringsLayer}>
        <Animated.View style={[styles.ringOuter, outerRingAnimStyle]} />
        <Animated.View style={[styles.ringInner, innerRingAnimStyle]} />
      </View>

      <View style={styles.topSpacer} />

      {/* Center Brand Emblem & Wordmark */}
      <View style={styles.centerBlock}>
        <Animated.View style={[styles.emblemCard, emblemAnimStyle]}>
          <CraveLogo size={74} variant="white" />
        </Animated.View>

        <View style={styles.copyStack}>
          <Animated.Text style={[styles.wordmark, wordmarkAnimStyle]}>Crave</Animated.Text>
          <Animated.Text style={[styles.tagline, taglineAnimStyle]}>
            Fresh food. Fast delivery. Good vibes.
          </Animated.Text>
        </View>
      </View>

      {/* Bottom 3-Second Launch Progress */}
      <View style={styles.footerBlock}>
        <View
          onLayout={(event) => {
            const measured = event.nativeEvent.layout.width;
            if (measured > 0) setTrackWidth(measured);
          }}
          accessibilityRole="progressbar"
          accessibilityLabel="Starting Crave"
          style={styles.progressTrack}>
          <Animated.View
            style={[styles.progressFill, { width: trackWidth }, progressFillAnimStyle]}
          />
        </View>

        <Text style={styles.preparingText}>Preparing your neighbourhood</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    backgroundColor: LAUNCH_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  ringsLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOuter: {
    position: 'absolute',
    width: 384,
    height: 384,
    borderRadius: 192,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.11)',
  },
  ringInner: {
    position: 'absolute',
    width: 256,
    height: 256,
    borderRadius: 128,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  topSpacer: {
    height: 20,
  },
  centerBlock: {
    alignItems: 'center',
    gap: 18,
  },
  emblemCard: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: LAUNCH_COLORS.primaryContainer,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#002514',
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    overflow: 'hidden',
  },
  copyStack: {
    alignItems: 'center',
    gap: 4,
  },
  wordmark: {
    color: LAUNCH_COLORS.white,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    color: LAUNCH_COLORS.onPrimaryContainer,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  footerBlock: {
    width: '100%',
    maxWidth: 320,
    gap: 8,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 999,
    backgroundColor: LAUNCH_COLORS.primaryContainer,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: LAUNCH_COLORS.inversePrimary,
  },
  preparingText: {
    color: LAUNCH_COLORS.onPrimaryContainer,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
