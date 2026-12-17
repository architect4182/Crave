import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';

import { CraveColors } from '@/constants/crave';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  iosIcon?: NonNullable<PlatformSymbol['ios']>;
  androidIcon?: NonNullable<PlatformSymbol['android']>;
};

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  variant = 'primary',
  iosIcon,
  androidIcon,
}: PrimaryButtonProps) {
  const isSecondary = variant === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isSecondary ? styles.secondary : styles.primary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text style={[styles.label, isSecondary && styles.secondaryLabel]}>{label}</Text>
      {iosIcon && androidIcon && (
        <SymbolView
          name={{ ios: iosIcon, android: androidIcon, web: androidIcon }}
          tintColor={isSecondary ? CraveColors.green : CraveColors.white}
          size={17}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primary: {
    backgroundColor: CraveColors.green,
    shadowColor: '#123824',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  secondary: {
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
  },
  disabled: {
    opacity: 0.48,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    color: CraveColors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryLabel: {
    color: CraveColors.green,
  },
});
