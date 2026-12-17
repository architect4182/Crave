import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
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

const HORIZONTAL_PUSH = Platform.OS === 'android' ? 'ios_from_right' : 'default';

export default function RootLayout() {
  return (
    <ThemeProvider value={CraveTheme}>
      <CraveProvider>
        <AnimatedSplashOverlay />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: CraveColors.background },
            gestureEnabled: true,
            fullScreenGestureEnabled: true,
            animation: HORIZONTAL_PUSH,
            animationDuration: 300,
          }}>
          <Stack.Screen
            name="(tabs)"
            options={{
              animation: 'fade',
            }}
          />
          <Stack.Screen
            name="restaurant/[id]"
            options={{
              animation: HORIZONTAL_PUSH,
              animationDuration: 300,
            }}
          />
          <Stack.Screen
            name="food/[id]"
            options={{
              animation: 'slide_from_bottom',
              gestureDirection: 'vertical',
              animationMatchesGesture: true,
              animationDuration: 320,
            }}
          />
          <Stack.Screen
            name="cart"
            options={{
              animation: 'slide_from_bottom',
              gestureDirection: 'vertical',
              animationMatchesGesture: true,
              animationDuration: 320,
            }}
          />
          <Stack.Screen
            name="checkout"
            options={{
              animation: HORIZONTAL_PUSH,
              animationDuration: 300,
            }}
          />
          <Stack.Screen
            name="order-confirmation/[id]"
            options={{
              animation: 'fade',
              animationDuration: 280,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="order-tracking/[id]"
            options={{
              animation: HORIZONTAL_PUSH,
              animationDuration: 300,
            }}
          />
          <Stack.Screen
            name="favourites"
            options={{
              animation: HORIZONTAL_PUSH,
              animationDuration: 300,
            }}
          />
        </Stack>
      </CraveProvider>
    </ThemeProvider>
  );
}
