import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { coupons } from '@/data/restaurants';

const CART_COLORS = {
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
} as const;

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const {
    cartItems,
    totalCartCount,
    selectedAddress,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    billSummary,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
  } = useCrave();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate('/');
  }

  function handleApplyCode(code: string) {
    const result = applyCoupon(code);
    setCouponFeedback(result);
    if (result.ok) {
      setCouponInput('');
    }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.page}>
        {/* Contextual Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to previous screen"
              onPress={handleBack}
              style={({ pressed }) => [styles.backCircleBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                tintColor={CART_COLORS.onSurface}
                size={20}
              />
            </Pressable>
            <View style={styles.headerCopy}>
              <Text style={styles.headerTitle}>Your Cart</Text>
              <Text style={styles.headerSubtitle}>
                {totalCartCount} {totalCartCount === 1 ? 'item' : 'items'} ready for checkout
              </Text>
            </View>
          </View>

          {cartItems.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear cart"
              onPress={clearCart}
              style={({ pressed }) => [styles.clearPillBtn, pressed && styles.pressed]}>
              <Text style={styles.clearPillText}>Clear</Text>
            </Pressable>
          )}
        </View>

        {cartItems.length === 0 ? (
          <Animated.View entering={FadeIn.duration(260)} style={styles.emptyWrap}>
            <EmptyState
              title="Your cart is empty"
              subtitle="Discover restaurants near you and add your favourite dishes."
              iosIcon="bag"
              androidIcon="shopping_bag"
              ctaLabel="Explore Restaurants"
              onCtaPress={() => router.navigate('/explore')}
            />
          </Animated.View>
        ) : (
          <>
            <ScrollView
              style={styles.scroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}>
              {/* Compact Delivery Strip */}
              <View style={styles.deliveryStrip}>
                <View style={styles.deliveryIconCircle}>
                  <SymbolView
                    name={{ ios: 'location.fill', android: 'location_on', web: 'location_on' }}
                    tintColor={CART_COLORS.inversePrimary}
                    size={18}
                  />
                </View>
                <View style={styles.deliveryCopy}>
                  <Text style={styles.deliveryEyebrow}>
                    DELIVERING TO {selectedAddress.label.toUpperCase()}
                  </Text>
                  <Text style={styles.deliveryLine} numberOfLines={1}>
                    {selectedAddress.addressLine} · 15–20 min
                  </Text>
                </View>
              </View>

              {/* Cart Items */}
              <View style={styles.itemsStack}>
                {cartItems.map((entry, index) => (
                  <Animated.View
                    key={entry.cartKey}
                    entering={FadeInDown.duration(240).delay(Math.min(index, 5) * 35)}
                    style={styles.itemCard}>
                    <Image
                      source={entry.item.imageUrl}
                      style={styles.thumbnail}
                      contentFit="cover"
                      transition={200}
                      accessibilityLabel={entry.item.name}
                    />

                    <View style={styles.itemCopyCol}>
                      <View style={styles.itemTopLine}>
                        <View style={styles.itemTitleCopy}>
                          <Text style={styles.restaurantTag} numberOfLines={1}>
                            {entry.restaurantName}
                          </Text>
                          <Text style={styles.itemName} numberOfLines={2}>
                            {entry.item.name}
                          </Text>
                          {(entry.selectedOption || entry.selectedAddons.length > 0) && (
                            <Text style={styles.customSummary} numberOfLines={2}>
                              {[
                                entry.selectedOption?.label,
                                ...entry.selectedAddons.map((a) => `+ ${a.label}`),
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </Text>
                          )}
                        </View>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${entry.item.name}`}
                          onPress={() => removeFromCart(entry.cartKey)}
                          hitSlop={6}
                          style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}>
                          <SymbolView
                            name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                            tintColor={CART_COLORS.onSurfaceVariant}
                            size={18}
                          />
                        </Pressable>
                      </View>

                      <View style={styles.itemBottomRow}>
                        <View style={styles.qtyStepper}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Decrease ${entry.item.name}`}
                            onPress={() => updateCartItemQuantity(entry.cartKey, -1)}
                            style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}>
                            <SymbolView
                              name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                              tintColor={CART_COLORS.onSurface}
                              size={15}
                            />
                          </Pressable>
                          <Text style={styles.qtyValue}>{entry.quantity}</Text>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Increase ${entry.item.name}`}
                            onPress={() => updateCartItemQuantity(entry.cartKey, 1)}
                            style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}>
                            <SymbolView
                              name={{ ios: 'plus', android: 'add', web: 'add' }}
                              tintColor={CART_COLORS.onSurface}
                              size={15}
                            />
                          </Pressable>
                        </View>

                        <Text style={styles.itemSubtotal}>
                          ${(entry.unitPrice * entry.quantity).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  </Animated.View>
                ))}
              </View>

              {/* Offers & Coupons */}
              <View style={styles.bentoCard}>
                <View style={styles.couponHeader}>
                  <SymbolView
                    name={{ ios: 'tag.fill', android: 'sell', web: 'sell' }}
                    tintColor={CART_COLORS.primary}
                    size={19}
                  />
                  <Text style={styles.cardHeading}>Offers & Coupons</Text>
                </View>

                {appliedCoupon ? (
                  <View style={styles.appliedBox}>
                    <View style={styles.appliedCopy}>
                      <Text style={styles.appliedCode}>{appliedCoupon.code} applied</Text>
                      <Text style={styles.appliedDesc}>{appliedCoupon.title}</Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                      }}
                      style={({ pressed }) => [styles.removeCouponBtn, pressed && styles.pressed]}>
                      <Text style={styles.removeCouponText}>Remove</Text>
                    </Pressable>
                  </View>
                ) : (
                  <>
                    <View style={styles.couponInputRow}>
                      <TextInput
                        accessibilityLabel="Promo code"
                        placeholder="Enter code (e.g. CRAVE30)"
                        placeholderTextColor={CART_COLORS.onSurfaceVariant}
                        autoCapitalize="characters"
                        value={couponInput}
                        onChangeText={(text) => {
                          setCouponInput(text);
                          setCouponFeedback(null);
                        }}
                        style={styles.couponInput}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => handleApplyCode(couponInput)}
                        style={({ pressed }) => [styles.applyBtn, pressed && styles.pressed]}>
                        <Text style={styles.applyBtnText}>Apply</Text>
                      </Pressable>
                    </View>

                    {couponFeedback && (
                      <Text
                        style={[
                          styles.feedbackText,
                          !couponFeedback.ok && styles.feedbackError,
                        ]}>
                        {couponFeedback.message}
                      </Text>
                    )}

                    <View style={styles.couponGrid}>
                      {coupons.map((c) => (
                        <Pressable
                          key={c.code}
                          accessibilityRole="button"
                          onPress={() => handleApplyCode(c.code)}
                          style={({ pressed }) => [styles.couponChip, pressed && styles.pressed]}>
                          <Text style={styles.couponChipCode} numberOfLines={1}>
                            {c.code}
                          </Text>
                          <Text style={styles.couponChipTitle} numberOfLines={2}>
                            {c.title}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </>
                )}
              </View>

              {/* Bill Summary */}
              <View style={styles.bentoCard}>
                <Text style={styles.cardHeading}>Bill summary</Text>

                <View style={styles.billRows}>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Item subtotal</Text>
                    <Text style={styles.billValue}>${billSummary.subtotal.toFixed(2)}</Text>
                  </View>

                  {billSummary.discount > 0 && (
                    <View style={styles.billRow}>
                      <Text style={styles.billDiscountLabel}>
                        Promo{appliedCoupon ? ` (${appliedCoupon.code})` : ''}
                      </Text>
                      <Text style={styles.billDiscountValue}>
                        -${billSummary.discount.toFixed(2)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Delivery fee</Text>
                    <Text
                      style={
                        billSummary.deliveryFee === 0 ? styles.billFreeValue : styles.billValue
                      }>
                      {billSummary.deliveryFee === 0
                        ? 'FREE'
                        : `$${billSummary.deliveryFee.toFixed(2)}`}
                    </Text>
                  </View>

                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Taxes & service fee</Text>
                    <Text style={styles.billValue}>${billSummary.tax.toFixed(2)}</Text>
                  </View>

                  <View style={styles.billTotalRow}>
                    <Text style={styles.billTotalLabel}>Total to pay</Text>
                    <Text style={styles.billTotalValue}>${billSummary.total.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          </>
        )}
      </View>

      {cartItems.length > 0 && (
        <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.footerInner}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/checkout')}
              style={({ pressed }) => [styles.checkoutCta, pressed && styles.pressed]}>
              <Text style={styles.checkoutCtaText}>
                Proceed to Checkout · ${billSummary.total.toFixed(2)}
              </Text>
              <SymbolView
                name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                tintColor={CraveColors.white}
                size={18}
              />
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CART_COLORS.background,
  },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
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
    backgroundColor: CART_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CART_COLORS.outlineBorder,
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
    color: CART_COLORS.onSurface,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    color: CART_COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 1,
  },
  clearPillBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: CART_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CART_COLORS.outlineBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
    flexShrink: 0,
  },
  clearPillText: {
    color: CART_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },

  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 28,
  },

  /* Compact Delivery Strip */
  deliveryStrip: {
    borderRadius: 24,
    backgroundColor: CART_COLORS.inverseSurface,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  deliveryIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: CART_COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  deliveryCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  deliveryEyebrow: {
    color: CART_COLORS.inversePrimary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  deliveryLine: {
    color: CART_COLORS.inverseOnSurface,
    fontSize: 12.5,
  },

  /* Cart Items */
  itemsStack: {
    gap: 12,
  },
  itemCard: {
    borderRadius: 24,
    backgroundColor: CART_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CART_COLORS.outlineBorder,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 14,
    backgroundColor: CART_COLORS.surfaceLow,
    flexShrink: 0,
  },
  itemCopyCol: {
    flex: 1,
    minWidth: 0,
    gap: 10,
  },
  itemTopLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitleCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  restaurantTag: {
    color: CART_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  itemName: {
    color: CART_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
  },
  customSummary: {
    color: CART_COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 1,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  qtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: CART_COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: CART_COLORS.outlineBorder,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: CART_COLORS.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    color: CART_COLORS.onSurface,
    fontSize: 12.5,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  itemSubtotal: {
    color: CART_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
  },

  /* Bento Card Base */
  bentoCard: {
    borderRadius: 24,
    backgroundColor: CART_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CART_COLORS.outlineBorder,
    padding: 16,
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  couponHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardHeading: {
    color: CART_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.1,
  },
  couponInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  couponInput: {
    flex: 1,
    minWidth: 0,
    height: 44,
    paddingVertical: 0,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: CART_COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: CART_COLORS.outlineBorder,
    color: CART_COLORS.onSurface,
    fontSize: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, unknown>) : {}),
  },
  applyBtn: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: CART_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  applyBtnText: {
    color: CART_COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  feedbackText: {
    color: CART_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '600',
  },
  feedbackError: {
    color: '#BA1A1A',
  },
  appliedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(193, 255, 212, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(0, 99, 58, 0.25)',
  },
  appliedCopy: {
    flex: 1,
    gap: 2,
  },
  appliedCode: {
    color: CART_COLORS.primary,
    fontSize: 13.5,
    fontWeight: '800',
  },
  appliedDesc: {
    color: CART_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  removeCouponBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: CART_COLORS.surfaceLowest,
  },
  removeCouponText: {
    color: '#BA1A1A',
    fontSize: 12,
    fontWeight: '700',
  },
  couponGrid: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
  },
  couponChip: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: 'rgba(193, 255, 212, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(0, 99, 58, 0.2)',
    padding: 9,
    gap: 2,
  },
  couponChipCode: {
    color: CART_COLORS.primary,
    fontSize: 11.5,
    fontWeight: '800',
  },
  couponChipTitle: {
    color: CART_COLORS.onSurfaceVariant,
    fontSize: 11.5,
    lineHeight: 15,
  },

  /* Bill Summary */
  billRows: {
    gap: 8,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billLabel: {
    color: CART_COLORS.onSurfaceVariant,
    fontSize: 14,
  },
  billValue: {
    color: CART_COLORS.onSurface,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  billDiscountLabel: {
    color: CART_COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  billDiscountValue: {
    color: CART_COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  billFreeValue: {
    color: CART_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  billTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: CART_COLORS.divider,
  },
  billTotalLabel: {
    color: CART_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
  },
  billTotalValue: {
    color: CART_COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
  },

  /* Sticky Footer */
  footerBar: {
    borderTopWidth: 1,
    borderTopColor: CART_COLORS.outlineBorder,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 6,
  },
  footerInner: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  checkoutCta: {
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: CART_COLORS.primary,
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
  checkoutCtaText: {
    color: CraveColors.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
