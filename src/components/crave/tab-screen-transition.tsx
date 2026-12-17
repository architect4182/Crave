import { useIsFocused } from 'expo-router';
import { type ReactNode, useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { CraveColors } from '@/constants/crave';

export function TabScreenTransition({ children }: { children: ReactNode }) {
  const isFocused = useIsFocused();
  const hasMountedRef = useRef(false);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (isFocused) {
      opacity.value = 0.86;
      translateY.value = 8;
      opacity.value = withTiming(1, {
        duration: 210,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withTiming(0, {
        duration: 230,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      opacity.value = 0.86;
      translateY.value = 8;
    }
  }, [isFocused, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[styles.container, animatedStyle]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CraveColors.background,
  },
});
