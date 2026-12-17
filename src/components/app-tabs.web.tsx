import type { Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
  type TabListProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CraveColors } from '@/constants/crave';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;
type AndroidIconName = NonNullable<PlatformSymbol['android']>;

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href={'/' as Href} asChild>
            <TabButton icon="home">Home</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton icon="explore">Explore</TabButton>
          </TabTrigger>
          <TabTrigger name="orders" href="/orders" asChild>
            <TabButton icon="receipt_long">Orders</TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon="person">Profile</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: AndroidIconName;
  };

export function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  const color = isFocused ? CraveColors.green : '#56615A';

  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.tabTrigger,
        isFocused && styles.tabTriggerFocused,
        pressed && styles.pressed,
      ]}>
      <View style={styles.tabContent}>
        <SymbolView
          name={{ web: icon, android: icon }}
          tintColor={color}
          size={21}
        />
        <Text style={[styles.tabLabel, isFocused && styles.tabLabelSelected]}>{children}</Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 14);

  return (
    <View {...props} style={[styles.tabListContainer, { bottom: bottomOffset }]}>
      <View style={styles.glassCapsule}>
        <View style={styles.topSpecularLine} />
        <View style={styles.linksRow}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  glassCapsule: {
    width: '100%',
    maxWidth: 372,
    borderRadius: 999,
    padding: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.88)',
    position: 'relative',
    overflow: 'hidden',
    boxShadow:
      '0px 10px 28px rgba(18, 36, 24, 0.14), inset 0px 1.5px 0px rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(24px) saturate(180%)',
  } as Record<string, unknown>,
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    pointerEvents: 'none',
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
  },
  tabTrigger: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 6,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabTriggerFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.84)',
    boxShadow:
      '0px 2px 10px rgba(18, 36, 24, 0.08), inset 0px 1px 0px rgba(255, 255, 255, 0.96)',
  } as Record<string, unknown>,
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pressed: {
    opacity: 0.78,
  },
  tabLabel: {
    color: '#56615A',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  tabLabelSelected: {
    color: CraveColors.green,
  },
});
