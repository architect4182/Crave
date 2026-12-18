import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { PrimaryButton } from '@/components/crave/primary-button';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import type { OrderStatus } from '@/types/restaurant';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

const TRACK_COLORS = {
  primary: '#00633A',
  primaryContainer: '#1B7D4E',
  onPrimaryContainer: '#C3FFD6',
  primarySoft: '#C1FFD4',
  inversePrimary: '#7ED9A2',
  background: '#F6FBF4',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EE',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  divider: 'rgba(190, 201, 191, 0.42)',
  inverseSurface: '#2D322D',
  inverseOnSurface: '#EEF2EB',
  inverseMuted: '#BEC9BF',
} as const;

type TrackingStep = {
  status: OrderStatus;
  title: string;
  subtitle: string;
  iosIcon: NonNullable<PlatformSymbol['ios']>;
  androidIcon: NonNullable<PlatformSymbol['android']>;
};

const STEPS: TrackingStep[] = [
  {
    status: 'confirmed',
    title: 'Confirmed',
    subtitle: 'Restaurant accepted your order and queued it.',
    iosIcon: 'checkmark',
    androidIcon: 'check',
  },
  {
    status: 'preparing',
    title: 'Preparing',
    subtitle: 'Chefs are freshly preparing and packing your meal.',
    iosIcon: 'flame.fill',
    androidIcon: 'skillet',
  },
  {
    status: 'picked_up',
    title: 'Picked up',
    subtitle: 'Your Crave courier is heading to your address.',
    iosIcon: 'bicycle',
    androidIcon: 'local_shipping',
  },
  {
    status: 'delivered',
    title: 'Delivered',
    subtitle: 'Order dropped off. Enjoy every bite!',
    iosIcon: 'house.fill',
    androidIcon: 'home',
  },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { orders, advanceOrderStatus, reorder } = useCrave();
  const [pinged, setPinged] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const order = orders.find((o) => o.id === id) ?? orders[0];

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate('/orders');
  }

  if (!order) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.page}>
          <View style={styles.headerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to My Orders"
              onPress={handleBack}
              style={({ pressed }) => [styles.backCircleBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                tintColor={TRACK_COLORS.onSurface}
                size={20}
              />
            </Pressable>
            <Text style={styles.headerTitle}>Order Status</Text>
          </View>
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
        {/* Contextual Task Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to My Orders"
              onPress={handleBack}
              style={({ pressed }) => [styles.backCircleBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                tintColor={TRACK_COLORS.onSurface}
                size={20}
              />
            </Pressable>
            <View style={styles.headerCopy}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Order #{order.id}
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {order.createdAtLabel}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Order help"
            onPress={() => setHelpOpen(true)}
            style={({ pressed }) => [styles.helpPillBtn, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: 'questionmark.circle.fill', android: 'help', web: 'help' }}
              tintColor={TRACK_COLORS.primary}
              size={16}
            />
            <Text style={styles.helpPillText}>Help</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 16 },
          ]}>
          {/* Dark-Contrast Live ETA & Timeline Hero Card */}
          <Animated.View entering={FadeInDown.duration(260)} style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View style={styles.heroCopy}>
                <Text style={styles.heroEyebrow}>
                  {isDelivered ? 'COMPLETED' : 'ESTIMATED ARRIVAL'}
                </Text>
                <Text style={styles.heroEta}>
                  {isDelivered
                    ? 'Delivered'
                    : `${order.estimatedMinutes}–${order.estimatedMinutes + 5} mins`}
                </Text>
              </View>

              <View style={styles.heroIconTile}>
                <SymbolView
                  name={{
                    ios: isDelivered ? 'checkmark.circle.fill' : 'bicycle',
                    android: isDelivered ? 'check_circle' : 'directions_bike',
                    web: isDelivered ? 'check_circle' : 'directions_bike',
                  }}
                  tintColor={TRACK_COLORS.inversePrimary}
                  size={24}
                />
              </View>
            </View>

            {/* 4-Step Vertical Timeline */}
            <View style={styles.stepsWrap}>
              {STEPS.map((step, index) => {
                const completed = index < currentStepIndex || (isDelivered && index === 3);
                const active = index === currentStepIndex && !isDelivered;
                const doneOrActive = completed || active;
                const isLast = index === STEPS.length - 1;

                const dotIcon = completed
                  ? { ios: 'checkmark' as const, android: 'check' as const }
                  : { ios: step.iosIcon, android: step.androidIcon };

                return (
                  <View key={step.status} style={styles.stepRow}>
                    <View style={styles.stepIndicatorCol}>
                      <View
                        style={[
                          styles.stepDot,
                          doneOrActive && styles.stepDotDone,
                          active && styles.stepDotActiveHalo,
                        ]}>
                        <SymbolView
                          name={{
                            ios: dotIcon.ios,
                            android: dotIcon.android,
                            web: dotIcon.android,
                          }}
                          tintColor={
                            doneOrActive
                              ? TRACK_COLORS.onSurface
                              : TRACK_COLORS.inverseOnSurface
                          }
                          size={doneOrActive ? 15 : 13}
                        />
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.stepLine,
                            completed && styles.stepLineDone,
                          ]}
                        />
                      )}
                    </View>

                    <View style={styles.stepCopy}>
                      <Text
                        style={[
                          styles.stepTitle,
                          active && styles.stepTitleActive,
                        ]}>
                        {step.title}
                      </Text>
                      <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {!isDelivered && (
              <Pressable
                accessibilityRole="button"
                onPress={() => advanceOrderStatus(order.id)}
                style={({ pressed }) => [styles.simulateBtn, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'forward.fill', android: 'fast_forward', web: 'fast_forward' }}
                  tintColor={TRACK_COLORS.inversePrimary}
                  size={15}
                />
                <Text style={styles.simulateBtnText}>Simulate Next Progress Step</Text>
              </Pressable>
            )}
          </Animated.View>

          {/* Restaurant Card */}
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: '/restaurant/[id]', params: { id: order.restaurantId } })
            }
            style={({ pressed }) => [styles.restaurantCard, pressed && styles.pressed]}>
            <View style={styles.restaurantLeft}>
              <Image
                source={order.restaurantImage}
                style={styles.restThumb}
                contentFit="cover"
                accessibilityLabel={order.restaurantName}
              />
              <View style={styles.restCopy}>
                <Text style={styles.restEyebrow}>RESTAURANT</Text>
                <Text style={styles.restName} numberOfLines={1}>
                  {order.restaurantName}
                </Text>
                <Text style={styles.restAddress} numberOfLines={1}>
                  {order.restaurantAddress}
                </Text>
              </View>
            </View>
            <SymbolView
              name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
              tintColor={TRACK_COLORS.onSurfaceVariant}
              size={20}
            />
          </Pressable>

          {/* Delivery Information & Courier */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Delivery information</Text>

            <View style={styles.courierBox}>
              <View style={styles.courierLeft}>
                <View style={styles.courierAvatar}>
                  <SymbolView
                    name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                    tintColor={TRACK_COLORS.primary}
                    size={20}
                  />
                </View>
                <View style={styles.courierCopy}>
                  <Text style={styles.courierName}>{order.courierName}</Text>
                  <Text style={styles.courierMeta}>Crave Eco Courier · Contactless</Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ping courier"
                onPress={() => setPinged(true)}
                style={({ pressed }) => [
                  styles.pingBtn,
                  pinged && styles.pingBtnActive,
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.pingBtnText, pinged && styles.pingBtnTextActive]}>
                  {pinged ? 'Pinged' : 'Ping'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.metaList}>
              <View style={styles.metaBlock}>
                <Text style={styles.metaLabel}>
                  DELIVERING TO ({order.deliveryAddress.label.toUpperCase()})
                </Text>
                <Text style={styles.metaValue}>{order.deliveryAddress.addressLine}</Text>
              </View>
              {order.deliveryInstructions && (
                <View style={styles.metaBlock}>
                  <Text style={styles.metaLabel}>INSTRUCTIONS</Text>
                  <Text style={styles.metaValue}>{order.deliveryInstructions}</Text>
                </View>
              )}
              <View style={styles.metaBlock}>
                <Text style={styles.metaLabel}>PAYMENT</Text>
                <Text style={styles.metaValue}>{order.paymentLabel}</Text>
              </View>
            </View>
          </View>

          {/* Order Items & Bill Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Order items</Text>

            <View style={styles.itemsList}>
              {order.items.map((entry, idx) => (
                <View
                  key={entry.cartKey}
                  style={[styles.itemRow, idx > 0 && styles.itemRowBorder]}>
                  <Text style={styles.itemText}>
                    {entry.quantity}× {entry.item.name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    ${(entry.unitPrice * entry.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.billSection}>
              <Text style={styles.billHeading}>Bill summary</Text>

              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Item subtotal</Text>
                <Text style={styles.billValue}>${order.subtotal.toFixed(2)}</Text>
              </View>

              {order.discount > 0 && (
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>
                    Promo{order.couponCode ? ` (${order.couponCode})` : ''}
                  </Text>
                  <Text style={styles.billFree}>-${order.discount.toFixed(2)}</Text>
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
                <Text style={styles.totalLabel}>Total to pay</Text>
                <Text style={styles.totalValue}>${order.total.toFixed(2)}</Text>
              </View>
            </View>
          </View>

          {isDelivered && (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                reorder(order.id);
                router.push('/cart');
              }}
              style={({ pressed }) => [styles.reorderCtaBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                tintColor={CraveColors.white}
                size={18}
              />
              <Text style={styles.reorderCtaText}>Reorder These Items</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>

      {/* Support Modal */}
      <Modal
        animationType="slide"
        transparent
        visible={helpOpen}
        onRequestClose={() => setHelpOpen(false)}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close dialog"
            onPress={() => setHelpOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) + 14 }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Order Support</Text>
              <Pressable onPress={() => setHelpOpen(false)} hitSlop={8}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  tintColor={CraveColors.ink}
                  size={19}
                />
              </Pressable>
            </View>
            <View style={styles.modalCopyBlock}>
              <Text style={styles.faqQ}>Need to reach {order.courierName}?</Text>
              <Text style={styles.faqA}>
                Tap Ping on the Delivery card to send a doorstep arrival reminder.
              </Text>
              <Text style={styles.faqQ}>Issue with your order?</Text>
              <Text style={styles.faqA}>
                Live Crave Kitchen Concierge is standing by 24/7 at support@crave.app for order #
                {order.id}.
              </Text>
            </View>
            <PrimaryButton label="Back to Tracking" onPress={() => setHelpOpen(false)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: TRACK_COLORS.background,
  },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },

  /* Header */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 14,
    paddingBottom: 14,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: TRACK_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: TRACK_COLORS.outlineBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
    flexShrink: 0,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    color: TRACK_COLORS.onSurface,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    color: TRACK_COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 1,
  },
  helpPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: TRACK_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: TRACK_COLORS.outlineBorder,
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
    flexShrink: 0,
  },
  helpPillText: {
    color: TRACK_COLORS.onSurface,
    fontSize: 12.5,
    fontWeight: '600',
  },

  scrollContent: {
    gap: 16,
  },

  /* Dark-Contrast Live ETA Hero Card */
  heroCard: {
    borderRadius: 24,
    backgroundColor: TRACK_COLORS.inverseSurface,
    padding: 18,
    gap: 18,
    shadowColor: '#181D19',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroCopy: {
    flex: 1,
    gap: 3,
  },
  heroEyebrow: {
    color: TRACK_COLORS.inversePrimary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroEta: {
    color: TRACK_COLORS.inverseOnSurface,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  heroIconTile: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: TRACK_COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  /* Vertical Timeline */
  stepsWrap: {
    gap: 0,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepIndicatorCol: {
    alignItems: 'center',
    paddingTop: 2,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(63, 73, 65, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: TRACK_COLORS.inversePrimary,
  },
  stepDotActiveHalo: {
    borderWidth: 3,
    borderColor: 'rgba(126, 217, 162, 0.3)',
  },
  stepLine: {
    width: 2,
    height: 28,
    marginVertical: 3,
    backgroundColor: 'rgba(63, 73, 65, 0.5)',
    borderRadius: 1,
  },
  stepLineDone: {
    backgroundColor: 'rgba(126, 217, 162, 0.65)',
  },
  stepCopy: {
    flex: 1,
    paddingBottom: 14,
    gap: 2,
  },
  stepTitle: {
    color: TRACK_COLORS.inverseOnSurface,
    fontSize: 15.5,
    fontWeight: '700',
  },
  stepTitleActive: {
    color: TRACK_COLORS.inversePrimary,
  },
  stepSubtitle: {
    color: TRACK_COLORS.inverseMuted,
    fontSize: 12,
    lineHeight: 16,
  },
  simulateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 42,
    borderRadius: 999,
    backgroundColor: TRACK_COLORS.primaryContainer,
    paddingHorizontal: 16,
  },
  simulateBtnText: {
    color: TRACK_COLORS.onPrimaryContainer,
    fontSize: 13,
    fontWeight: '700',
  },

  /* Restaurant Card */
  restaurantCard: {
    borderRadius: 24,
    backgroundColor: TRACK_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: TRACK_COLORS.outlineBorder,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  restaurantLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  restThumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: TRACK_COLORS.surfaceLow,
    flexShrink: 0,
  },
  restCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  restEyebrow: {
    color: TRACK_COLORS.primary,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  restName: {
    color: TRACK_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
  },
  restAddress: {
    color: TRACK_COLORS.onSurfaceVariant,
    fontSize: 12,
  },

  /* Bento Card Base */
  card: {
    borderRadius: 24,
    backgroundColor: TRACK_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: TRACK_COLORS.outlineBorder,
    padding: 16,
    gap: 14,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTitle: {
    color: TRACK_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.1,
  },

  /* Courier Box */
  courierBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: TRACK_COLORS.surfaceLow,
  },
  courierLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  courierAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: TRACK_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  courierCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  courierName: {
    color: TRACK_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '600',
  },
  courierMeta: {
    color: TRACK_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  pingBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: TRACK_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  pingBtnActive: {
    backgroundColor: TRACK_COLORS.primary,
  },
  pingBtnText: {
    color: TRACK_COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  pingBtnTextActive: {
    color: CraveColors.white,
  },

  /* Delivery Details */
  metaList: {
    gap: 10,
    paddingTop: 2,
  },
  metaBlock: {
    gap: 2,
  },
  metaLabel: {
    color: TRACK_COLORS.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  metaValue: {
    color: TRACK_COLORS.onSurface,
    fontSize: 14,
    lineHeight: 20,
  },

  /* Items & Bill Summary */
  itemsList: {
    gap: 0,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderTopColor: TRACK_COLORS.divider,
  },
  itemText: {
    flex: 1,
    color: TRACK_COLORS.onSurface,
    fontSize: 14,
  },
  itemPrice: {
    color: TRACK_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  billSection: {
    borderTopWidth: 1,
    borderTopColor: TRACK_COLORS.outlineBorder,
    paddingTop: 12,
    gap: 8,
  },
  billHeading: {
    color: TRACK_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billLabel: {
    color: TRACK_COLORS.onSurfaceVariant,
    fontSize: 14,
  },
  billValue: {
    color: TRACK_COLORS.onSurface,
    fontSize: 14,
  },
  billFree: {
    color: TRACK_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 2,
    borderTopWidth: 1,
    borderTopColor: TRACK_COLORS.divider,
  },
  totalLabel: {
    color: TRACK_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
  },
  totalValue: {
    color: TRACK_COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  reorderCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: TRACK_COLORS.primary,
    paddingHorizontal: 20,
  },
  reorderCtaText: {
    color: CraveColors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },

  /* Help Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: CraveColors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: CraveColors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D5DDD7',
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 19,
    fontWeight: '700',
  },
  modalCopyBlock: {
    gap: 6,
    marginBottom: 18,
  },
  faqQ: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  faqA: {
    color: CraveColors.inkSecondary,
    fontSize: 13.5,
    lineHeight: 20,
  },
});
