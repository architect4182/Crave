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
  variant?: 'pale' | 'white' | 'pill';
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
        variant === 'white'
          ? styles.whiteButton
          : variant === 'pill'
            ? styles.pillButton
            : styles.paleButton,
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={{ ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' }}
        tintColor={variant === 'pill' ? '#00633A' : CraveColors.green}
        size={variant === 'pill' ? 20 : 19}
      />
      {totalCartCount > 0 && (
        <Animated.View
          style={[
            styles.badge,
            variant === 'pill' && styles.pillBadge,
            badgeAnimatedStyle,
          ]}>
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
  pillButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(190, 201, 191, 0.65)',
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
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
  pillBadge: {
    minWidth: 20,
    height: 20,
    backgroundColor: '#00633A',
    borderColor: '#F6FBF4',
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
