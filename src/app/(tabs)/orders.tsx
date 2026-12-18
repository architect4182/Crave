import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { EmptyState } from '@/components/crave/empty-state';
import { TabScreenTransition } from '@/components/crave/tab-screen-transition';
import { useCrave } from '@/context/crave-context';
import type { Order, OrderStatus } from '@/types/restaurant';

const ORDERS_COLORS = {
  primary: '#00633A',
  primaryContainer: '#1B7D4E',
  onPrimaryContainer: '#C3FFD6',
  primarySoft: '#C1FFD4',
  inversePrimary: '#7ED9A2',
  background: '#F6FBF4',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EE',
  surfaceContainer: '#EBEFE8',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  divider: 'rgba(190, 201, 191, 0.42)',
  inverseSurface: '#2D322D',
  inverseOnSurface: '#EEF2EB',
  inverseMuted: '#BEC9BF',
  inverseDivider: 'rgba(190, 201, 191, 0.22)',
} as const;

const STATUS_META: Record<
  OrderStatus,
  { label: string; stageHint: string; segments: number }
> = {
  confirmed: { label: 'Confirmed', stageHint: 'Order received', segments: 1 },
  preparing: { label: 'Preparing', stageHint: 'Kitchen packing', segments: 2 },
  picked_up: { label: 'Picked up', stageHint: 'Courier en route', segments: 2 },
  delivered: { label: 'Delivered', stageHint: 'Delivered', segments: 3 },
};

type OrderTab = 'all' | 'active' | 'past';

export default function OrdersScreen() {
  const { orders, reorder } = useCrave();
  const [selectedTab, setSelectedTab] = useState<OrderTab>('all');

  const activeOrders = orders.filter((order) => order.status !== 'delivered');
  const previousOrders = orders.filter((order) => order.status === 'delivered');

  const showActive = selectedTab !== 'past' && activeOrders.length > 0;
  const showPast = selectedTab !== 'active' && previousOrders.length > 0;

  function handleReorder(order: Order) {
    reorder(order.id);
    router.push('/cart');
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <View style={styles.page}>
            {/* Editorial Header */}
            <View style={styles.headerRow}>
              <View style={styles.headerTitleCol}>
                <Text style={styles.headerEyebrow}>CRAVE · BROOKLYN</Text>
                <Text style={styles.headerTitle}>My Orders</Text>
              </View>
              <CartButton variant="pill" />
            </View>

            {/* Segmented Order Filter Pills */}
            <View style={styles.segmentWrap}>
              {(
                [
                  ['all', `All (${orders.length})`],
                  ['active', `Active (${activeOrders.length})`],
                  ['past', `Past (${previousOrders.length})`],
                ] as const
              ).map(([tabKey, label]) => {
                const selected = selectedTab === tabKey;
                return (
                  <Pressable
                    key={tabKey}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setSelectedTab(tabKey)}
                    style={({ pressed }) => [
                      styles.segmentBtn,
                      selected && styles.segmentBtnSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {orders.length === 0 ? (
              <EmptyState
                title="No orders yet"
                subtitle="When you place an order, you can track it live and reorder in one tap."
                iosIcon="bag"
                androidIcon="receipt_long"
                ctaLabel="Explore Restaurants"
                onCtaPress={() => router.navigate('/explore')}
              />
            ) : !showActive && !showPast ? (
              <EmptyState
                title={selectedTab === 'active' ? 'No active orders' : 'No past orders'}
                subtitle={
                  selectedTab === 'active'
                    ? 'Any live deliveries in progress will appear here.'
                    : 'Completed deliveries appear here for quick reordering.'
                }
                iosIcon="bag"
                androidIcon="receipt_long"
                ctaLabel="Show all orders"
                onCtaPress={() => setSelectedTab('all')}
              />
            ) : (
              <>
                {/* Active Orders Section */}
                {showActive && (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <Text style={styles.sectionLabel}>
                        ACTIVE DELIVERY ({activeOrders.length})
                      </Text>
                      <Text style={styles.etaCaption}>
                        ~{activeOrders[0].estimatedMinutes} min ETA
                      </Text>
                    </View>

                    <View style={styles.list}>
                      {activeOrders.map((order, index) => {
                        const meta = STATUS_META[order.status];
                        return (
                          <Animated.View
                            key={order.id}
                            entering={FadeInDown.duration(260).delay(index * 45)}
                            style={styles.activeCard}>
                            <View style={styles.cardTopRow}>
                              <View style={styles.cardLeftGroup}>
                                <Image
                                  source={order.restaurantImage}
                                  style={styles.activeThumb}
                                  contentFit="cover"
                                  accessibilityLabel={order.restaurantName}
                                />
                                <View style={styles.cardCopy}>
                                  <Text style={styles.activeTitle} numberOfLines={1}>
                                    {order.restaurantName}
                                  </Text>
                                  <Text style={styles.activeOrderId} numberOfLines={1}>
                                    #{order.id} · {order.createdAtLabel}
                                  </Text>
                                </View>
                              </View>

                              <View style={styles.statusPill}>
                                <View style={styles.statusDot} />
                                <Text style={styles.statusPillText}>{meta.label}</Text>
                              </View>
                            </View>

                            {/* 3-Stage Progress */}
                            <View style={styles.progressSection}>
                              <View style={styles.progressLabelsRow}>
                                <Text style={styles.arrivingLabel}>
                                  Arriving in ~{order.estimatedMinutes} min
                                </Text>
                                <Text style={styles.stageHint}>{meta.stageHint}</Text>
                              </View>
                              <View style={styles.segmentTrack}>
                                {[1, 2, 3].map((step) => (
                                  <View
                                    key={step}
                                    style={[
                                      styles.segmentBar,
                                      step <= meta.segments && styles.segmentBarActive,
                                    ]}
                                  />
                                ))}
                              </View>
                            </View>

                            <Text style={styles.activeItemsSummary} numberOfLines={2}>
                              {order.items
                                .map((entry) => `${entry.quantity}× ${entry.item.name}`)
                                .join(', ')}
                            </Text>

                            <View style={styles.activeFooter}>
                              <Text style={styles.activeTotal}>${order.total.toFixed(2)}</Text>
                              <Pressable
                                accessibilityRole="button"
                                onPress={() =>
                                  router.push({
                                    pathname: '/order-tracking/[id]',
                                    params: { id: order.id },
                                  })
                                }
                                style={({ pressed }) => [
                                  styles.trackCtaBtn,
                                  pressed && styles.pressed,
                                ]}>
                                <Text style={styles.trackCtaText}>Track Order</Text>
                                <SymbolView
                                  name={{
                                    ios: 'arrow.right',
                                    android: 'arrow_forward',
                                    web: 'arrow_forward',
                                  }}
                                  tintColor={ORDERS_COLORS.onSurface}
                                  size={16}
                                />
                              </Pressable>
                            </View>
                          </Animated.View>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Previous Orders Section */}
                {showPast && (
                  <View style={styles.sectionBlock}>
                    <Text style={styles.sectionLabel}>
                      PREVIOUS ORDERS ({previousOrders.length})
                    </Text>

                    <View style={styles.list}>
                      {previousOrders.map((order, index) => (
                        <Animated.View
                          key={order.id}
                          entering={FadeInDown.duration(260).delay(index * 45)}
                          style={styles.pastCard}>
                          <View style={styles.cardTopRow}>
                            <View style={styles.cardLeftGroup}>
                              <Image
                                source={order.restaurantImage}
                                style={styles.pastThumb}
                                contentFit="cover"
                                accessibilityLabel={order.restaurantName}
                              />
                              <View style={styles.cardCopy}>
                                <Text style={styles.pastTitle} numberOfLines={1}>
                                  {order.restaurantName}
                                </Text>
                                <Text style={styles.pastOrderId} numberOfLines={1}>
                                  #{order.id} · {order.createdAtLabel}
                                </Text>
                              </View>
                            </View>

                            <View style={styles.deliveredBadge}>
                              <Text style={styles.deliveredBadgeText}>Delivered</Text>
                            </View>
                          </View>

                          <Text style={styles.pastItemsSummary} numberOfLines={2}>
                            {order.items
                              .map((entry) => `${entry.quantity}× ${entry.item.name}`)
                              .join(', ')}
                          </Text>

                          <View style={styles.pastFooter}>
                            <Text style={styles.pastTotal}>${order.total.toFixed(2)}</Text>
                            <View style={styles.pastActions}>
                              <Pressable
                                accessibilityRole="button"
                                onPress={() =>
                                  router.push({
                                    pathname: '/order-tracking/[id]',
                                    params: { id: order.id },
                                  })
                                }
                                style={({ pressed }) => [
                                  styles.detailsBtn,
                                  pressed && styles.pressed,
                                ]}>
                                <Text style={styles.detailsBtnText}>Details</Text>
                              </Pressable>

                              <Pressable
                                accessibilityRole="button"
                                onPress={() => handleReorder(order)}
                                style={({ pressed }) => [
                                  styles.reorderBtn,
                                  pressed && styles.pressed,
                                ]}>
                                <SymbolView
                                  name={{
                                    ios: 'arrow.clockwise',
                                    android: 'refresh',
                                    web: 'refresh',
                                  }}
                                  tintColor={ORDERS_COLORS.primary}
                                  size={16}
                                />
                                <Text style={styles.reorderBtnText}>Reorder</Text>
                              </Pressable>
                            </View>
                          </View>
                        </Animated.View>
                      ))}
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        </ScrollView>
      </TabScreenTransition>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ORDERS_COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 112,
  },
  page: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },

  /* Header */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 4,
  },
  headerTitleCol: {
    gap: 1,
  },
  headerEyebrow: {
    color: ORDERS_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  headerTitle: {
    color: ORDERS_COLORS.onSurface,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  /* Segmented Filter */
  segmentWrap: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: ORDERS_COLORS.outlineBorder,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnSelected: {
    backgroundColor: ORDERS_COLORS.primary,
  },
  segmentText: {
    color: ORDERS_COLORS.onSurfaceVariant,
    fontSize: 12.5,
    fontWeight: '700',
  },
  segmentTextSelected: {
    color: '#FFFFFF',
  },

  /* Sections */
  sectionBlock: {
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    color: ORDERS_COLORS.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  etaCaption: {
    color: ORDERS_COLORS.primary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  list: {
    gap: 12,
  },

  /* Dark-Contrast Active Card */
  activeCard: {
    borderRadius: 24,
    backgroundColor: ORDERS_COLORS.inverseSurface,
    padding: 16,
    gap: 13,
    shadowColor: '#181D19',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardLeftGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: ORDERS_COLORS.primaryContainer,
    borderWidth: 1,
    borderColor: 'rgba(190, 201, 191, 0.35)',
    flexShrink: 0,
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  activeTitle: {
    color: ORDERS_COLORS.inverseOnSurface,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  activeOrderId: {
    color: ORDERS_COLORS.inverseMuted,
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.primaryContainer,
    flexShrink: 0,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ORDERS_COLORS.inversePrimary,
  },
  statusPillText: {
    color: ORDERS_COLORS.onPrimaryContainer,
    fontSize: 11,
    fontWeight: '700',
  },

  /* 3-Stage Progress */
  progressSection: {
    gap: 6,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  arrivingLabel: {
    color: ORDERS_COLORS.inversePrimary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  stageHint: {
    color: ORDERS_COLORS.inverseMuted,
    fontSize: 12,
  },
  segmentTrack: {
    flexDirection: 'row',
    gap: 5,
  },
  segmentBar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.onSurfaceVariant,
  },
  segmentBarActive: {
    backgroundColor: ORDERS_COLORS.inversePrimary,
  },
  activeItemsSummary: {
    color: ORDERS_COLORS.inverseMuted,
    fontSize: 12.5,
    lineHeight: 17,
  },
  activeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: ORDERS_COLORS.inverseDivider,
  },
  activeTotal: {
    color: ORDERS_COLORS.inverseOnSurface,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  trackCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.inversePrimary,
  },
  trackCtaText: {
    color: ORDERS_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '700',
  },

  /* Light Bento Past Cards */
  pastCard: {
    borderRadius: 24,
    backgroundColor: ORDERS_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: ORDERS_COLORS.outlineBorder,
    padding: 16,
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  pastThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: ORDERS_COLORS.surfaceLow,
    flexShrink: 0,
  },
  pastTitle: {
    color: ORDERS_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
  },
  pastOrderId: {
    color: ORDERS_COLORS.onSurfaceVariant,
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  deliveredBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.surfaceContainer,
    flexShrink: 0,
  },
  deliveredBadgeText: {
    color: ORDERS_COLORS.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '600',
  },
  pastItemsSummary: {
    color: ORDERS_COLORS.onSurfaceVariant,
    fontSize: 12.5,
    lineHeight: 17,
  },
  pastFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: ORDERS_COLORS.divider,
  },
  pastTotal: {
    color: ORDERS_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.1,
  },
  pastActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailsBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: ORDERS_COLORS.outlineBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsBtnText: {
    color: ORDERS_COLORS.onSurface,
    fontSize: 13.5,
    fontWeight: '600',
  },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: ORDERS_COLORS.primarySoft,
  },
  reorderBtnText: {
    color: ORDERS_COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
