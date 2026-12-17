import { router, useLocalSearchParams, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { PriceSummary } from '@/components/crave/price-summary';
import { PrimaryButton } from '@/components/crave/primary-button';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';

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
          { paddingBottom: Math.max(insets.bottom, 20) + 16 },
        ]}>
        <View style={styles.page}>
          <View style={styles.heroCenter}>
            <Animated.View style={[styles.successOuter, badgeStyle]}>
              <View style={styles.successInner}>
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check_circle', web: 'check_circle' }}
                  tintColor={CraveColors.white}
                  size={36}
                />
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(300).delay(120)} style={styles.heroCopy}>
              <Text style={styles.orderNum}>ORDER #{order.id}</Text>
              <Text style={styles.title}>Order confirmed!</Text>
              <Text style={styles.subtitle}>
                {order.restaurantName} has received your order and started preparing it fresh.
              </Text>
            </Animated.View>

            <View style={styles.etaBanner}>
              <SymbolView
                name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                tintColor={CraveColors.green}
                size={18}
              />
              <Text style={styles.etaText}>
                Estimated delivery in {order.estimatedMinutes}–{order.estimatedMinutes + 6} mins
              </Text>
            </View>
          </View>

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

          <PriceSummary
            subtotal={order.subtotal}
            discount={order.discount}
            couponCode={order.couponCode}
            deliveryFee={order.deliveryFee}
            tax={order.tax}
            total={order.total}
          />

          <View style={styles.actions}>
            <PrimaryButton
              label="Track Order"
              iosIcon="location.fill"
              androidIcon="local_shipping"
              onPress={() =>
                router.replace({ pathname: '/order-tracking/[id]', params: { id: order.id } })
              }
            />
            <PrimaryButton
              label="Back to Home"
              variant="secondary"
              onPress={() => router.replace('/' as Href)}
            />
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
    backgroundColor: CraveColors.background,
  },
  centerEmpty: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 22,
  },
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  heroCenter: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  successOuter: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: CraveColors.greenPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successInner: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: CraveColors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    alignItems: 'center',
    marginTop: 16,
  },
  orderNum: {
    color: CraveColors.green,
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    color: CraveColors.ink,
    fontSize: 25,
    fontWeight: '800',
    marginTop: 4,
  },
  subtitle: {
    color: CraveColors.inkSecondary,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
    maxWidth: 320,
  },
  etaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
  },
  etaText: {
    color: CraveColors.greenDark,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 8,
  },
  cardTitle: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  detailLine: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  detailStrong: {
    color: CraveColors.ink,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemLabel: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 13.5,
    fontWeight: '600',
  },
  itemPrice: {
    color: CraveColors.ink,
    fontSize: 13.5,
    fontWeight: '700',
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
});
