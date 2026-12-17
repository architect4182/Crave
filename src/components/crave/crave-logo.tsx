import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { CraveColors } from '@/constants/crave';

type CraveLogoProps = {
  size?: number;
  variant?: 'green' | 'white' | 'badge';
};

export function CraveLogo({ size = 24, variant = 'green' }: CraveLogoProps) {
  if (variant === 'badge') {
    const radius = Math.round(size * 0.3);
    const markSize = Math.round(size * 0.7);
    return (
      <View
        style={[
          styles.badge,
          { width: size, height: size, borderRadius: radius },
        ]}>
        <Image
          source={require('@/assets/images/crave-logo.png')}
          style={{ width: markSize, height: markSize }}
          contentFit="contain"
          accessibilityLabel="Crave logo"
        />
      </View>
    );
  }

  return (
    <Image
      source={
        variant === 'white'
          ? require('@/assets/images/crave-logo.png')
          : require('@/assets/images/crave-logo-green.png')
      }
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel="Crave logo"
    />
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: CraveColors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
