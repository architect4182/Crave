import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { TabScreenTransition } from '@/components/crave/tab-screen-transition';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import type { Order, OrderStatus } from '@/types/restaurant';

const STATUS_META: Record<OrderStatus, { label: string; progress: number }> = {
  confirmed: { label: 'Confirmed', progress: 0.25 },
  preparing: { label: 'Preparing', progress: 0.55 },
  picked_up: { label: 'Picked up', progress: 0.82 },
  delivered: { label: 'Delivered', progress: 1 },
};

export default function OrdersScreen() {
  const { orders, reorder } = useCrave();

  const activeOrders = orders.filter((order) => order.status !== 'delivered');
  const previousOrders = orders.filter((order) => order.status === 'delivered');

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
          <View style={styles.header}>
            <Text style={styles.title}>My Orders</Text>
            <Text style={styles.subtitle}>Track active deliveries and reorder favourites</Text>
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
          ) : (
            <>
              {activeOrders.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Active orders ({activeOrders.length})</Text>
                  <View style={styles.list}>
                    {activeOrders.map((order, index) => {
                      const meta = STATUS_META[order.status];
                      return (
                        <Animated.View
                          key={order.id}
                          entering={FadeInDown.duration(260).delay(index * 45)}
                          style={styles.activeCard}>
                          <View style={styles.cardTop}>
                            <Image
                              source={order.restaurantImage}
                              style={styles.thumb}
                              contentFit="cover"
                            />
                            <View style={styles.cardCopy}>
                              <View style={styles.topRow}>
                                <Text style={styles.restaurantName} numberOfLines={1}>
                                  {order.restaurantName}
                                </Text>
                                <View style={styles.activeBadge}>
                                  <Text style={styles.activeBadgeText}>{meta.label}</Text>
                                </View>
                              </View>
                              <Text style={styles.orderMeta}>
                                #{order.id} · {order.createdAtLabel}
                              </Text>
                              <Text style={styles.etaText}>
                                Arriving in ~{order.estimatedMinutes} min
                              </Text>
                            </View>
                          </View>

                          <View style={styles.progressTrack}>
                            <View
                              style={[styles.progressFill, { width: `${meta.progress * 100}%` }]}
                            />
                          </View>

                          <Text style={styles.itemsSummary} numberOfLines={2}>
                            {order.items
                              .map((entry) => `${entry.quantity}× ${entry.item.name}`)
                              .join(', ')}
                          </Text>

                          <View style={styles.cardFooter}>
                            <Text style={styles.totalText}>${order.total.toFixed(2)}</Text>
                            <Pressable
                              accessibilityRole="button"
                              onPress={() =>
                                router.push({
                                  pathname: '/order-tracking/[id]',
                                  params: { id: order.id },
                                })
                              }
                              style={({ pressed }) => [styles.trackBtn, pressed && styles.pressed]}>
                              <Text style={styles.trackBtnText}>Track Order</Text>
                              <SymbolView
                                name={{
                                  ios: 'arrow.right',
                                  android: 'arrow_forward',
                                  web: 'arrow_forward',
                                }}
                                tintColor={CraveColors.white}
                                size={14}
                              />
                            </Pressable>
                          </View>
                        </Animated.View>
                      );
                    })}
                  </View>
                </View>
              )}

              {previousOrders.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Previous orders</Text>
                  <View style={styles.list}>
                    {previousOrders.map((order, index) => (
                      <Animated.View
                        key={order.id}
                        entering={FadeInDown.duration(260).delay(index * 45)}
                        style={styles.pastCard}>
                        <View style={styles.cardTop}>
                          <Image
                            source={order.restaurantImage}
                            style={styles.thumb}
                            contentFit="cover"
                          />
                          <View style={styles.cardCopy}>
                            <View style={styles.topRow}>
                              <Text style={styles.restaurantName} numberOfLines={1}>
                                {order.restaurantName}
                              </Text>
                              <View style={styles.deliveredBadge}>
                                <Text style={styles.deliveredBadgeText}>Delivered</Text>
                              </View>
                            </View>
                            <Text style={styles.orderMeta}>
                              #{order.id} · {order.createdAtLabel}
                            </Text>
                            <Text style={styles.itemsSummary} numberOfLines={2}>
                              {order.items
                                .map((entry) => `${entry.quantity}× ${entry.item.name}`)
                                .join(', ')}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.cardFooter}>
                          <Text style={styles.totalText}>${order.total.toFixed(2)}</Text>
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
    backgroundColor: CraveColors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 18,
  },
  title: {
    color: CraveColors.ink,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: CraveColors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    color: CraveColors.ink,
    fontSize: 16.5,
    fontWeight: '800',
    marginBottom: 12,
  },
  list: {
    gap: 12,
  },
  activeCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 20,
    padding: 15,
    borderWidth: 1.5,
    borderColor: CraveColors.greenBorder,
    shadowColor: '#1B3425',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    gap: 12,
  },
  pastCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
  },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: CraveColors.greenPale,
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  restaurantName: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 15.5,
    fontWeight: '800',
  },
  activeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: CraveColors.greenPale,
  },
  activeBadgeText: {
    color: CraveColors.green,
    fontSize: 11,
    fontWeight: '800',
  },
  deliveredBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F0F3F1',
  },
  deliveredBadgeText: {
    color: CraveColors.inkSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  orderMeta: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 2,
  },
  etaText: {
    color: CraveColors.green,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: CraveColors.greenPale,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: CraveColors.green,
  },
  itemsSummary: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F4F1',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  totalText: {
    color: CraveColors.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: CraveColors.green,
  },
  trackBtnText: {
    color: CraveColors.white,
    fontSize: 12.5,
    fontWeight: '800',
  },
  pastActions: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  detailsBtnText: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  reorderBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
  },
  reorderBtnText: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.84,
  },
});
