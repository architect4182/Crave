import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CraveColors } from '@/constants/crave';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  fallbackRoute?: '/index' | '/explore';
  rightSlot?: ReactNode;
};

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  onBack,
  fallbackRoute = '/index',
  rightSlot,
}: ScreenHeaderProps) {
  function handleBack() {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate(fallbackRoute);
  }

  return (
    <View style={styles.header}>
      {showBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={handleBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            tintColor={CraveColors.ink}
            size={20}
          />
        </Pressable>
      )}
      <View style={styles.textWrap}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightSlot ?? (showBack ? <View style={styles.spacer} /> : null)}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 14,
    gap: 12,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: CraveColors.ink,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: CraveColors.muted,
    fontSize: 12.5,
    marginTop: 2,
  },
  spacer: {
    width: 42,
  },
  pressed: {
    opacity: 0.82,
  },
});
