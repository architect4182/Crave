import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CraveColors } from '@/constants/crave';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

type EmptyStateProps = {
  title: string;
  subtitle: string;
  iosIcon: NonNullable<PlatformSymbol['ios']>;
  androidIcon: NonNullable<PlatformSymbol['android']>;
  ctaLabel?: string;
  onCtaPress?: () => void;
};

export function EmptyState({
  title,
  subtitle,
  iosIcon,
  androidIcon,
  ctaLabel,
  onCtaPress,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <SymbolView
          name={{ ios: iosIcon, android: androidIcon, web: androidIcon }}
          tintColor={CraveColors.green}
          size={28}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {ctaLabel && onCtaPress && (
        <Pressable
          accessibilityRole="button"
          onPress={onCtaPress}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
          <Text style={styles.ctaText}>{ctaLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
    borderRadius: 20,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.greenPale,
    marginBottom: 14,
  },
  title: {
    color: CraveColors.ink,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: CraveColors.muted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },
  cta: {
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: CraveColors.green,
  },
  ctaText: {
    color: CraveColors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
  },
});
