import { router, useLocalSearchParams, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';

const CONFIRM_COLORS = {
  primary: '#00633A',
  primarySoft: '#C1FFD4',
  background: '#F6FBF4',
  surfaceLowest: '#FFFFFF',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  divider: 'rgba(190, 201, 191, 0.42)',
} as const;

export default function OrderConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { orders } = useCrave();

  const order = orders.find((o) => o.id === id) ?? orders[0];

  const badgeScale = useSharedValue(0.6);

  useEffect(() => {
    badgeScale.value = withSequence(
      withSpring(1.12, { damping: 10, stiffness: 220 }),
      withSpring(1, { damping: 14, stiffness: 240 })
    );
  }, [badgeScale]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  if (!order) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.centerEmpty}>
          <EmptyState
            title="Order not found"
            subtitle="Explore restaurants to place a fresh order."
            iosIcon="bag"
            androidIcon="receipt_long"
            ctaLabel="Back to Home"
            onCtaPress={() => router.replace('/' as Href)}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 16 },
        ]}>
        <View style={styles.page}>
          {/* Confirmation Hero */}
          <View style={styles.heroCenter}>
            <Animated.View style={[styles.successOuter, badgeStyle]}>
              <View style={styles.successInner}>
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check_circle', web: 'check_circle' }}
                  tintColor={CraveColors.white}
                  size={28}
                />
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(300).delay(110)} style={styles.heroCopy}>
              <Text style={styles.orderNum}>ORDER #{order.id}</Text>
              <Text style={styles.title}>Order confirmed!</Text>
              <Text style={styles.subtitle}>
                {order.restaurantName} has received your order and started preparing it fresh.
              </Text>
            </Animated.View>

            <View style={styles.etaBanner}>
              <SymbolView
                name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                tintColor={CONFIRM_COLORS.primary}
                size={18}
              />
              <Text style={styles.etaText}>
                Estimated delivery in {order.estimatedMinutes}–{order.estimatedMinutes + 6} mins
              </Text>
            </View>
          </View>

          {/* Delivery Details */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Delivery details</Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailStrong}>{order.deliveryAddress.label}: </Text>
              {order.deliveryAddress.addressLine}
            </Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailStrong}>Contact: </Text>
              {order.contactName} · {order.contactPhone}
            </Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailStrong}>Paid via: </Text>
              {order.paymentLabel}
            </Text>
          </View>

          {/* Ordered Items */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Items from {order.restaurantName}</Text>
            {order.items.map((entry) => (
              <View key={entry.cartKey} style={styles.itemRow}>
                <Text style={styles.itemLabel}>
                  {entry.quantity}× {entry.item.name}
                </Text>
                <Text style={styles.itemPrice}>
                  ${(entry.unitPrice * entry.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>

          {/* Bill Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Bill summary</Text>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item subtotal</Text>
              <Text style={styles.billValue}>${order.subtotal.toFixed(2)}</Text>
            </View>

            {order.discount > 0 && (
              <View style={styles.billRow}>
                <Text style={styles.billDiscountLabel}>
                  Promo{order.couponCode ? ` (${order.couponCode})` : ''}
                </Text>
                <Text style={styles.billDiscountValue}>-${order.discount.toFixed(2)}</Text>
              </View>
            )}

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery fee</Text>
              <Text style={order.deliveryFee === 0 ? styles.billFree : styles.billValue}>
                {order.deliveryFee === 0 ? 'FREE' : `$${order.deliveryFee.toFixed(2)}`}
              </Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Taxes & service fee</Text>
              <Text style={styles.billValue}>${order.tax.toFixed(2)}</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total paid</Text>
              <Text style={styles.totalValue}>${order.total.toFixed(2)}</Text>
            </View>
          </View>

          {/* Primary & Secondary Actions */}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.replace({ pathname: '/order-tracking/[id]', params: { id: order.id } })
              }
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
              <Text style={styles.primaryBtnText}>Track Order</Text>
              <SymbolView
                name={{ ios: 'bicycle', android: 'local_shipping', web: 'local_shipping' }}
                tintColor={CraveColors.white}
                size={18}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/' as Href)}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
              <Text style={styles.secondaryBtnText}>Back to Home</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: CONFIRM_COLORS.background,
  },
  centerEmpty: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  scrollContent: {
    paddingTop: 18,
  },
  page: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },

  /* Hero */
  heroCenter: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 6,
  },
  successOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(193, 255, 212, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: CONFIRM_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#003820',
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  heroCopy: {
    alignItems: 'center',
    gap: 4,
  },
  orderNum: {
    color: CONFIRM_COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    color: CONFIRM_COLORS.onSurface,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  subtitle: {
    color: CONFIRM_COLORS.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
  },
  etaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(193, 255, 212, 0.52)',
    borderWidth: 1,
    borderColor: 'rgba(0, 99, 58, 0.2)',
  },
  etaText: {
    color: CONFIRM_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },

  /* Bento Cards */
  card: {
    borderRadius: 24,
    backgroundColor: CONFIRM_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CONFIRM_COLORS.outlineBorder,
    padding: 16,
    gap: 9,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTitle: {
    color: CONFIRM_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.1,
    marginBottom: 2,
  },
  detailLine: {
    color: CONFIRM_COLORS.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
  },
  detailStrong: {
    color: CONFIRM_COLORS.onSurface,
    fontWeight: '600',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemLabel: {
    flex: 1,
    color: CONFIRM_COLORS.onSurface,
    fontSize: 14,
  },
  itemPrice: {
    color: CONFIRM_COLORS.onSurface,
    fontSize: 15.5,
    fontWeight: '600',
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billLabel: {
    color: CONFIRM_COLORS.onSurfaceVariant,
    fontSize: 14,
  },
  billValue: {
    color: CONFIRM_COLORS.onSurface,
    fontSize: 15.5,
    fontWeight: '600',
  },
  billDiscountLabel: {
    color: CONFIRM_COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  billDiscountValue: {
    color: CONFIRM_COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  billFree: {
    color: CONFIRM_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: CONFIRM_COLORS.divider,
  },
  totalLabel: {
    color: CONFIRM_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
  },
  totalValue: {
    color: CONFIRM_COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
  },

  /* Actions */
  actions: {
    gap: 10,
    paddingTop: 4,
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: CONFIRM_COLORS.primary,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#003820',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  primaryBtnText: {
    color: CraveColors.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  secondaryBtn: {
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: 'rgba(193, 255, 212, 0.6)',
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: CONFIRM_COLORS.primary,
    fontSize: 14.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
