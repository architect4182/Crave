import { DefaultTheme, Stack, ThemeProvider, router, usePathname, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  SafeAreaCornerAdaptedInsetsContext,
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  useSafeAreaFrame,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import {
  FloatingIPhonePreviewToggle,
  IPhonePreviewShell,
} from '@/components/crave/iphone-preview-shell.web';
import { CraveColors } from '@/constants/crave';
import { CraveProvider } from '@/context/crave-context';

SplashScreen.preventAutoHideAsync();

const CraveTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: CraveColors.green,
    background: CraveColors.background,
    card: CraveColors.white,
    text: CraveColors.ink,
    border: CraveColors.border,
  },
};

const IPHONE_16_PRO_INSETS = { top: 54, left: 0, right: 0, bottom: 26 };
const IPHONE_16_PRO_FRAME = { x: 0, y: 0, width: 393, height: 852 };

function WebSafeAreaBridge({
  isEmbedded,
  children,
}: {
  isEmbedded: boolean;
  children: ReactNode;
}) {
  const parentInsets = useSafeAreaInsets();
  const parentFrame = useSafeAreaFrame();

  const insets = isEmbedded ? IPHONE_16_PRO_INSETS : parentInsets;
  const frame = isEmbedded ? IPHONE_16_PRO_FRAME : parentFrame;
  const cornerInsets = useMemo(
    () => ({ vertical: insets, horizontal: insets }),
    [insets]
  );

  return (
    <SafeAreaFrameContext.Provider value={frame}>
      <SafeAreaInsetsContext.Provider value={insets}>
        <SafeAreaCornerAdaptedInsetsContext.Provider value={cornerInsets}>
          {children}
        </SafeAreaCornerAdaptedInsetsContext.Provider>
      </SafeAreaInsetsContext.Provider>
    </SafeAreaFrameContext.Provider>
  );
}

export default function RootLayoutWeb() {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [previewEnabled, setPreviewEnabled] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const embedded =
      window.name === 'crave-iphone-preview' ||
      new URLSearchParams(window.location.search).get('embedded') === '1';
    setIsEmbedded(embedded);
    if (!embedded && window.sessionStorage.getItem('crave_iphone_preview') === '1') {
      setPreviewEnabled(true);
    }
  }, []);

  function enterPreview() {
    window.sessionStorage.setItem('crave_iphone_preview', '1');
    setPreviewEnabled(true);
  }

  function exitPreview(latestPath: string) {
    window.sessionStorage.removeItem('crave_iphone_preview');
    setPreviewEnabled(false);
    if (latestPath && latestPath !== pathname) {
      router.replace(latestPath as Href);
    }
  }

  const showPreview = isMounted && !isEmbedded && previewEnabled;

  return (
    <WebSafeAreaBridge isEmbedded={isEmbedded}>
      <View
        style={[
          styles.visibleApp,
          showPreview && ({ display: 'none' } as unknown as { display: 'none' }),
        ]}>
        <ThemeProvider value={CraveTheme}>
          <CraveProvider>
            <AnimatedSplashOverlay />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: CraveColors.background },
                animation: 'fade',
                animationDuration: 220,
              }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="restaurant/[id]" />
              <Stack.Screen name="food/[id]" />
              <Stack.Screen name="cart" />
              <Stack.Screen name="checkout" />
              <Stack.Screen name="order-confirmation/[id]" />
              <Stack.Screen name="order-tracking/[id]" />
              <Stack.Screen name="favourites" />
            </Stack>
            {isMounted && !isEmbedded && !showPreview && (
              <FloatingIPhonePreviewToggle onEnterPreview={enterPreview} />
            )}
          </CraveProvider>
        </ThemeProvider>
      </View>

      {showPreview && (
        <IPhonePreviewShell currentPath={pathname} onExitPreview={exitPreview} />
      )}
    </WebSafeAreaBridge>
  );
}

const styles = StyleSheet.create({
  visibleApp: {
    flex: 1,
  },
});
