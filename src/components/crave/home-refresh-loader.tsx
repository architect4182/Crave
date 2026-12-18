import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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

import { CraveLogo } from '@/components/crave/crave-logo';
import { RestaurantSkeletonList } from '@/components/crave/restaurant-skeleton';

const LOADER_COLORS = {
  primary: '#00633A',
  primarySoft: '#C1FFD4',
  inversePrimary: '#7ED9A2',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EE',
  skeletonBase: '#E5EDE6',
  skeletonLight: '#EEF4EF',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
} as const;

export function HomeRefreshLoader() {
  const spin = useSharedValue(0);
  const halo = useSharedValue(0);
  const badgeBeat = useSharedValue(1);
  const pulse = useSharedValue(0.45);
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);
  const sweep = useSharedValue(-1);

  useEffect(() => {
    spin.value = withRepeat(
      withTiming(360, { duration: 850, easing: Easing.linear }),
      -1,
      false
    );
    halo.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
    badgeBeat.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 480, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.94, { duration: 480, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    pulse.value = withRepeat(
      withSequence(withTiming(0.96, { duration: 550 }), withTiming(0.42, { duration: 550 })),
      -1,
      false
    );
    dot1.value = withRepeat(
      withSequence(withTiming(1, { duration: 320 }), withTiming(0, { duration: 320 })),
      -1,
      false
    );
    dot2.value = withDelay(
      140,
      withRepeat(
        withSequence(withTiming(1, { duration: 320 }), withTiming(0, { duration: 320 })),
        -1,
        false
      )
    );
    dot3.value = withDelay(
      280,
      withRepeat(
        withSequence(withTiming(1, { duration: 320 }), withTiming(0, { duration: 320 })),
        -1,
        false
      )
    );
    sweep.value = withRepeat(
      withTiming(1, { duration: 950, easing: Easing.inOut(Easing.ease) }),
      -1,
      false
    );

  return () => {
    cancelAnimation(spin);
    cancelAnimation(halo);
    cancelAnimation(badgeBeat);
    cancelAnimation(pulse);
    cancelAnimation(dot1);
    cancelAnimation(dot2);
    cancelAnimation(dot3);
    cancelAnimation(sweep);
  };
}, [badgeBeat, dot1, dot2, dot3, halo, pulse, spin, sweep]);

const ringSpinStyle = useAnimatedStyle(() => ({
  transform: [{ rotate: `${spin.value}deg` }],
}));

const haloPulseStyle = useAnimatedStyle(() => ({
  opacity: (1 - halo.value) * 0.55,
  transform: [{ scale: 0.92 + halo.value * 0.42 }],
}));

const badgeBeatStyle = useAnimatedStyle(() => ({
  transform: [{ scale: badgeBeat.value }],
}));

const shimmerStyle = useAnimatedStyle(() => ({
  opacity: pulse.value,
}));

const dot1Style = useAnimatedStyle(() => ({
  opacity: 0.35 + dot1.value * 0.65,
  transform: [{ translateY: -dot1.value * 4 }, { scale: 0.85 + dot1.value * 0.25 }],
}));

const dot2Style = useAnimatedStyle(() => ({
  opacity: 0.35 + dot2.value * 0.65,
  transform: [{ translateY: -dot2.value * 4 }, { scale: 0.85 + dot2.value * 0.25 }],
}));

const dot3Style = useAnimatedStyle(() => ({
  opacity: 0.35 + dot3.value * 0.65,
  transform: [{ translateY: -dot3.value * 4 }, { scale: 0.85 + dot3.value * 0.25 }],
}));

const sweepStyle = useAnimatedStyle(() => ({
  transform: [{ translateX: sweep.value * 145 }],
}));

return (
  <View style={styles.wrap} accessibilityLabel="Refreshing Home feed">
    {/* Animated Botanical Status Card */}
    <View style={styles.bannerCard}>
      <View style={styles.spinnerWrap}>
        <Animated.View style={[styles.spinnerHalo, haloPulseStyle]} />
        <Animated.View style={[styles.spinnerArc, ringSpinStyle]} />
          <Animated.View style={[styles.logoCenterBadge, badgeBeatStyle]}>
            <CraveLogo size={17} variant="white" />
      </Animated.View>
    </View>

    <View style={styles.bannerCopy}>
      <Text style={styles.bannerTitle}>Refreshing fresh picks</Text>
      <Text style={styles.bannerSub}>Checking kitchens & specials near you</Text>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressThumb, sweepStyle]} />
      </View>
    </View>

    <View style={styles.dotsRow}>
      <Animated.View style={[styles.dot, dot1Style]} />
      <Animated.View style={[styles.dot, dot2Style]} />
      <Animated.View style={[styles.dot, dot3Style]} />
    </View>
  </View>

      {/* Shimmering 2-Column Dish Bento Skeletons */ }
<View style={styles.dishGrid}>
  {[0, 1].map((row) => (
    <View key={row} style={styles.dishRow}>
      {[0, 1].map((col) => (
        <Animated.View key={col} style={[styles.dishSkeletonCard, shimmerStyle]}>
          <View style={styles.dishSkeletonImg} />
          <View style={styles.dishSkeletonBody}>
            <View style={styles.barTitle} />
            <View style={styles.barSub} />
            <View style={styles.dishSkeletonFooter}>
              <View style={styles.barPrice} />
              <View style={styles.circleBtn} />
            </View>
          </View>
        </Animated.View>
      ))}
    </View>
  ))}
</View>

{/* Restaurant Skeletons */ }
<RestaurantSkeletonList count={2} />
    </View >
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    backgroundColor: LOADER_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: LOADER_COLORS.outlineBorder,
    padding: 14,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  spinnerWrap: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  spinnerHalo: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: LOADER_COLORS.primarySoft,
  },
  spinnerArc: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: LOADER_COLORS.primarySoft,
    borderTopColor: LOADER_COLORS.primary,
    borderRightColor: LOADER_COLORS.primary,
  },
  logoCenterBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: LOADER_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  bannerTitle: {
    color: LOADER_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  bannerSub: {
    color: LOADER_COLORS.onSurfaceVariant,
    fontSize: 11.5,
  },
  progressTrack: {
    marginTop: 4,
    height: 4,
    width: '100%',
    borderRadius: 999,
    backgroundColor: LOADER_COLORS.surfaceLow,
    overflow: 'hidden',
  },
  progressThumb: {
    width: '45%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: LOADER_COLORS.primary,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: LOADER_COLORS.primary,
  },

  /* Bento Dish Grid Skeletons */
  dishGrid: {
    gap: 12,
  },
  dishRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dishSkeletonCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: LOADER_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: LOADER_COLORS.outlineBorder,
    overflow: 'hidden',
  },
  dishSkeletonImg: {
    height: 126,
    backgroundColor: LOADER_COLORS.skeletonBase,
  },
  dishSkeletonBody: {
    padding: 12,
    gap: 7,
  },
  barTitle: {
    height: 15,
    width: '78%',
    borderRadius: 6,
    backgroundColor: LOADER_COLORS.skeletonBase,
  },
  barSub: {
    height: 11,
    width: '56%',
    borderRadius: 5,
    backgroundColor: LOADER_COLORS.skeletonLight,
  },
  dishSkeletonFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
  },
  barPrice: {
    height: 14,
    width: 48,
    borderRadius: 6,
    backgroundColor: LOADER_COLORS.skeletonBase,
  },
  circleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: LOADER_COLORS.primarySoft,
  },
});
