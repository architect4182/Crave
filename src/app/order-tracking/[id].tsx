import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { PriceSummary } from '@/components/crave/price-summary';
import { PrimaryButton } from '@/components/crave/primary-button';
import { ScreenHeader } from '@/components/crave/screen-header';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import type { OrderStatus } from '@/types/restaurant';

type TrackingStep = {
  status: OrderStatus;
  title: string;
  subtitle: string;
};

const STEPS: TrackingStep[] = [
  {
    status: 'confirmed',
    title: 'Confirmed',
    subtitle: 'Restaurant accepted your order and queued it.',
  },
  {
    status: 'preparing',
    title: 'Preparing',
    subtitle: 'Chefs are freshly preparing and packing your meal.',
  },
  {
    status: 'picked_up',
    title: 'Picked up',
    subtitle: 'Your Crave courier is heading to your address.',
  },
  {
    status: 'delivered',
    title: 'Delivered',
    subtitle: 'Order dropped off. Enjoy every bite!',
  },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { orders, advanceOrderStatus, reorder } = useCrave();

  const order = orders.find((o) => o.id === id) ?? orders[0];

  if (!order) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.page}>
          <ScreenHeader title="Order Tracking" fallbackRoute="/index" />
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Order not found"
              subtitle="This order record is unavailable."
              iosIcon="bag"
              androidIcon="receipt_long"
              ctaLabel="Back to Orders"
              onCtaPress={() => router.navigate('/orders')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.status === order.status);
  const isDelivered = order.status === 'delivered';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.page}>
        <ScreenHeader
          title={`Order #${order.id}`}
          subtitle={order.createdAtLabel}
          fallbackRoute="/index"
        />

        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 16 },
          ]}>
          {/* ETA Banner */}
          <Animated.View entering={FadeInDown.duration(260)} style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroEyebrow}>
                  {isDelivered ? 'COMPLETED' : 'ESTIMATED ARRIVAL'}
                </Text>
                <Text style={styles.heroStatus}>
                  {isDelivered
                    ? 'Delivered'
                    : `${order.estimatedMinutes}–${order.estimatedMinutes + 5} mins`}
                </Text>
              </View>
              <View style={styles.statusIconWrap}>
                <SymbolView
                  name={{
                    ios: isDelivered ? 'checkmark.circle.fill' : 'bicycle',
                    android: isDelivered ? 'check_circle' : 'local_shipping',
                    web: isDelivered ? 'check_circle' : 'local_shipping',
                  }}
                  tintColor={CraveColors.green}
                  size={24}
                />
              </View>
            </View>

            {/* 4-Step Progress Tracker */}
            <View style={styles.stepsWrap}>
              {STEPS.map((step, index) => {
                const completed = index <= currentStepIndex;
                const active = index === currentStepIndex;
                const isLast = index === STEPS.length - 1;

                return (
                  <View key={step.status} style={styles.stepRow}>
                    <View style={styles.stepIndicatorCol}>
                      <View
                        style={[
                          styles.stepDot,
                          completed && styles.stepDotCompleted,
                          active && styles.stepDotActive,
                        ]}>
                        {completed && (
                          <SymbolView
                            name={{ ios: 'checkmark', android: 'check_circle', web: 'check_circle' }}
                            tintColor={CraveColors.white}
                            size={12}
                          />
                        )}
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.stepLine,
                            index < currentStepIndex && styles.stepLineCompleted,
                          ]}
                        />
                      )}
                    </View>

                    <View style={styles.stepCopy}>
                      <Text style={[styles.stepTitle, completed && styles.stepTitleCompleted]}>
                        {step.title}
                      </Text>
                      <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {!isDelivered && (
              <View style={styles.simWrap}>
                <PrimaryButton
                  label="Simulate Next Progress Step"
                  variant="secondary"
                  onPress={() => advanceOrderStatus(order.id)}
                />
              </View>
            )}
          </Animated.View>

          {/* Restaurant Details */}
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: '/restaurant/[id]', params: { id: order.restaurantId } })
            }
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <View style={styles.restaurantRow}>
              <Image
                source={order.restaurantImage}
                style={styles.restThumb}
                contentFit="cover"
              />
              <View style={styles.restCopy}>
                <Text style={styles.cardEyebrow}>RESTAURANT</Text>
                <Text style={styles.restName}>{order.restaurantName}</Text>
                <Text style={styles.restAddress}>{order.restaurantAddress}</Text>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'arrow_forward', web: 'arrow_forward' }}
                tintColor={CraveColors.muted}
                size={16}
              />
            </View>
          </Pressable>

          {/* Courier & Delivery Information */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Delivery information</Text>
            <View style={styles.courierRow}>
              <View style={styles.courierAvatar}>
                <SymbolView
                  name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                  tintColor={CraveColors.green}
                  size={18}
                />
              </View>
              <View style={styles.courierCopy}>
                <Text style={styles.courierName}>{order.courierName}</Text>
                <Text style={styles.courierMeta}>Crave Eco Courier · Contactless delivery</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Contact courier"
                onPress={() =>
                  Alert.alert(
                    'Simulated courier message',
                    `${order.courierName} received your ping and will arrive shortly.`
                  )
                }
                style={styles.pingBtn}>
                <Text style={styles.pingBtnText}>Ping</Text>
              </Pressable>
            </View>

            <View style={styles.divider} />

            <Text style={styles.detailLine}>
              <Text style={styles.detailStrong}>Delivering to ({order.deliveryAddress.label}): </Text>
              {order.deliveryAddress.addressLine}
            </Text>
            {order.deliveryInstructions && (
              <Text style={styles.detailLine}>
                <Text style={styles.detailStrong}>Instructions: </Text>
                {order.deliveryInstructions}
              </Text>
            )}
            <Text style={styles.detailLine}>
              <Text style={styles.detailStrong}>Payment: </Text>
              {order.paymentLabel}
            </Text>
          </View>

          {/* Items Ordered */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Order items</Text>
            {order.items.map((entry) => (
              <View key={entry.cartKey} style={styles.itemRow}>
                <Text style={styles.itemText}>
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

          {isDelivered && (
            <PrimaryButton
              label="Reorder These Items"
              iosIcon="arrow.clockwise"
              androidIcon="shopping_cart"
              onPress={() => {
                reorder(order.id);
                router.push('/cart');
              }}
            />
          )}
        </ScrollView>
      </View>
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
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 14,
  },
  heroCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: CraveColors.border,
    shadowColor: '#1B3425',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  heroEyebrow: {
    color: CraveColors.green,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroStatus: {
    color: CraveColors.ink,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 2,
  },
  statusIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: CraveColors.greenPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsWrap: {
    gap: 2,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 13,
  },
  stepIndicatorCol: {
    alignItems: 'center',
    width: 24,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E4EAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotCompleted: {
    backgroundColor: CraveColors.green,
  },
  stepDotActive: {
    borderWidth: 3,
    borderColor: CraveColors.greenSoft,
  },
  stepLine: {
    width: 2,
    flex: 1,
    minHeight: 24,
    backgroundColor: '#E4EAE5',
    marginVertical: 3,
  },
  stepLineCompleted: {
    backgroundColor: CraveColors.green,
  },
  stepCopy: {
    flex: 1,
    paddingBottom: 16,
  },
  stepTitle: {
    color: CraveColors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  stepTitleCompleted: {
    color: CraveColors.ink,
    fontWeight: '800',
  },
  stepSubtitle: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  simWrap: {
    marginTop: 6,
  },
  card: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 10,
  },
  restaurantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  restThumb: {
    width: 56,
    height: 56,
    borderRadius: 13,
    backgroundColor: CraveColors.greenPale,
  },
  restCopy: {
    flex: 1,
  },
  cardEyebrow: {
    color: CraveColors.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  restName: {
    color: CraveColors.ink,
    fontSize: 15.5,
    fontWeight: '800',
    marginTop: 2,
  },
  restAddress: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 1,
  },
  cardTitle: {
    color: CraveColors.ink,
    fontSize: 15.5,
    fontWeight: '800',
  },
  courierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  courierAvatar: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: CraveColors.greenPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierCopy: {
    flex: 1,
  },
  courierName: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  courierMeta: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 1,
  },
  pingBtn: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
  },
  pingBtnText: {
    color: CraveColors.green,
    fontSize: 12,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#EFF3F0',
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
  itemText: {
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
  pressed: {
    opacity: 0.84,
  },
});
