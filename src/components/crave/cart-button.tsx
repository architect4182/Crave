import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';

type CartButtonProps = {
  variant?: 'pale' | 'white';
  onPress?: () => void;
};

export function CartButton({ variant = 'pale', onPress }: CartButtonProps) {
  const { totalCartCount } = useCrave();
  const badgeScale = useSharedValue(1);

  useEffect(() => {
    if (totalCartCount > 0) {
      badgeScale.value = withSequence(
        withSpring(1.22, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 12, stiffness: 260 })
      );
    }
  }, [totalCartCount, badgeScale]);

  const badgeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Shopping cart, ${totalCartCount} ${
        totalCartCount === 1 ? 'item' : 'items'
      }`}
      onPress={onPress ?? (() => router.push('/cart'))}
      style={({ pressed }) => [
        styles.button,
        variant === 'white' ? styles.whiteButton : styles.paleButton,
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={{ ios: 'bag.fill', android: 'shopping_cart', web: 'shopping_cart' }}
        tintColor={CraveColors.green}
        size={19}
      />
      {totalCartCount > 0 && (
        <Animated.View style={[styles.badge, badgeAnimatedStyle]}>
          <Text style={styles.badgeText}>{totalCartCount > 99 ? '99+' : totalCartCount}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
  },
  paleButton: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.greenBorder,
  },
  whiteButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderColor: CraveColors.border,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.green,
    borderWidth: 2,
    borderColor: CraveColors.background,
  },
  badgeText: {
    color: CraveColors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.82,
  },
});
