import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { CraveColors } from '@/constants/crave';

export function RestaurantSkeletonList({ count = 3 }: { count?: number }) {
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(1, { duration: 650 }), withTiming(0.5, { duration: 650 })),
      -1,
      false
    );
  }, [opacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View key={index} style={[styles.card, pulseStyle]}>
          <View style={styles.imagePlaceholder} />
          <View style={styles.body}>
            <View style={styles.titleRow}>
              <View style={styles.titleBar} />
              <View style={styles.ratingBar} />
            </View>
            <View style={styles.cuisineBar} />
            <View style={styles.divider} />
            <View style={styles.footerRow}>
              <View style={styles.metaBar} />
              <View style={styles.badgeBar} />
            </View>
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 14,
  },
  card: {
    backgroundColor: CraveColors.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  imagePlaceholder: {
    height: 192,
    width: '100%',
    backgroundColor: CraveColors.skeletonBase,
  },
  body: {
    paddingHorizontal: 15,
    paddingVertical: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBar: {
    height: 18,
    width: '58%',
    borderRadius: 6,
    backgroundColor: CraveColors.skeletonBase,
  },
  ratingBar: {
    height: 24,
    width: 72,
    borderRadius: 9,
    backgroundColor: CraveColors.greenPale,
  },
  cuisineBar: {
    height: 13,
    width: '44%',
    borderRadius: 5,
    backgroundColor: CraveColors.skeletonHighlight,
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F4F1',
    marginVertical: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaBar: {
    height: 13,
    width: '45%',
    borderRadius: 5,
    backgroundColor: CraveColors.skeletonHighlight,
  },
  badgeBar: {
    height: 22,
    width: 82,
    borderRadius: 7,
    backgroundColor: CraveColors.greenPale,
  },
});
