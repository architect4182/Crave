import type { Href } from 'expo-router';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
  type TabListProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CraveLogo } from '@/components/crave/crave-logo';
import { CraveColors } from '@/constants/crave';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href={'/' as Href} asChild>
            <TabButton>Home</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton>Explore</TabButton>
          </TabTrigger>
          <TabTrigger name="orders" href="/orders" asChild>
            <TabButton>Orders</TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton>Profile</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'>;

export function TabButton({ children, isFocused, ...props }: TabButtonProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 460;

  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <View
        style={[
          styles.tabButtonView,
          isCompact && styles.tabButtonCompact,
          isFocused && styles.tabButtonSelected,
        ]}>
        <Text
          style={[
            styles.tabLabel,
            isCompact && styles.tabLabelCompact,
            isFocused && styles.tabLabelSelected,
          ]}>
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = width < 460;
  const bottomOffset = Math.max(insets.bottom, 14);

  return (
    <View {...props} style={[styles.tabListContainer, { bottom: bottomOffset }]}>
      <View style={[styles.innerContainer, isCompact && styles.innerContainerCompact]}>
        {!isCompact && (
          <View style={styles.brandRow}>
            <CraveLogo size={24} variant="badge" />
            <Text style={styles.brandText}>Crave</Text>
          </View>
        )}
        <View style={[styles.linksRow, isCompact && styles.linksRowCompact]}>{props.children}</View>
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
  innerContainer: {
    width: '100%',
    maxWidth: 620,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    boxShadow: '0px 8px 24px rgba(21, 40, 29, 0.12), inset 0px 1px 0px rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px) saturate(180%)',
  } as Record<string, unknown>,
  innerContainerCompact: {
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  brandText: {
    color: CraveColors.green,
    fontSize: 15,
    fontWeight: '800',
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linksRowCompact: {
    flex: 1,
    justifyContent: 'space-around',
    gap: 4,
  },
  pressed: {
    opacity: 0.78,
  },
  tabButtonView: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  tabButtonCompact: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tabButtonSelected: {
    backgroundColor: CraveColors.greenPale,
  },
  tabLabel: {
    color: CraveColors.muted,
    fontSize: 12.5,
    fontWeight: '700',
  },
  tabLabelCompact: {
    fontSize: 12,
  },
  tabLabelSelected: {
    color: CraveColors.green,
  },
});
