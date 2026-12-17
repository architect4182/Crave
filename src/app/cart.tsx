import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { PriceSummary } from '@/components/crave/price-summary';
import { PrimaryButton } from '@/components/crave/primary-button';
import { ScreenHeader } from '@/components/crave/screen-header';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { coupons } from '@/data/restaurants';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const {
    cartItems,
    totalCartCount,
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
        <ScreenHeader
          title="Your Cart"
          subtitle={`${totalCartCount} ${totalCartCount === 1 ? 'item' : 'items'} ready for checkout`}
          fallbackRoute="/explore"
          rightSlot={
            cartItems.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear cart"
                onPress={clearCart}
                hitSlop={8}>
                <Text style={styles.clearLink}>Clear</Text>
              </Pressable>
            ) : undefined
          }
        />

        {cartItems.length === 0 ? (
          <Animated.View entering={FadeIn.duration(260)} style={styles.emptyWrap}>
            <EmptyState
              title="Your cart is empty"
              subtitle="Discover restaurants near you and add your favourite dishes."
              iosIcon="bag"
              androidIcon="shopping_cart"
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
              {cartItems.map((entry, index) => (
                <Animated.View
                  key={entry.cartKey}
                  entering={FadeInDown.duration(240).delay(Math.min(index, 5) * 35)}
                  style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <Image
                      source={entry.item.imageUrl}
                      style={styles.thumbnail}
                      contentFit="cover"
                      transition={200}
                      accessibilityLabel={entry.item.name}
                    />

                    <View style={styles.itemCopy}>
                      <View style={styles.itemTopLine}>
                        <Text style={styles.restaurantTag} numberOfLines={1}>
                          {entry.restaurantName}
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${entry.item.name}`}
                          onPress={() => removeFromCart(entry.cartKey)}
                          hitSlop={8}>
                          <SymbolView
                            name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                            tintColor={CraveColors.muted}
                            size={17}
                          />
                        </Pressable>
                      </View>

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

                      <View style={styles.itemBottom}>
                        <View style={styles.qtyStepper}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Decrease ${entry.item.name}`}
                            onPress={() => updateCartItemQuantity(entry.cartKey, -1)}
                            style={styles.qtyBtn}>
                            <SymbolView
                              name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                              tintColor={CraveColors.green}
                              size={13}
                            />
                          </Pressable>
                          <Text style={styles.qtyValue}>{entry.quantity}</Text>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Increase ${entry.item.name}`}
                            onPress={() => updateCartItemQuantity(entry.cartKey, 1)}
                            style={styles.qtyBtn}>
                            <SymbolView
                              name={{ ios: 'plus', android: 'add', web: 'add' }}
                              tintColor={CraveColors.green}
                              size={13}
                            />
                          </Pressable>
                        </View>
                        <Text style={styles.itemSubtotal}>
                          ${(entry.unitPrice * entry.quantity).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              ))}

              {/* Coupons Card */}
              <View style={styles.couponCard}>
                <View style={styles.couponHeader}>
                  <SymbolView
                    name={{ ios: 'tag.fill', android: 'local_offer', web: 'local_offer' }}
                    tintColor={CraveColors.green}
                    size={16}
                  />
                  <Text style={styles.couponTitle}>Offers & Coupons</Text>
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
                      }}>
                      <Text style={styles.removeCouponText}>Remove</Text>
                    </Pressable>
                  </View>
                ) : (
                  <>
                    <View style={styles.couponInputRow}>
                      <TextInput
                        accessibilityLabel="Enter coupon code"
                        placeholder="Enter code (e.g. CRAVE30)"
                        placeholderTextColor={CraveColors.muted}
                        autoCapitalize="characters"
                        value={couponInput}
                        onChangeText={(t) => {
                          setCouponInput(t);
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

                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.couponChipsRow}>
                      {coupons.map((c) => (
                        <Pressable
                          key={c.code}
                          accessibilityRole="button"
                          onPress={() => handleApplyCode(c.code)}
                          style={({ pressed }) => [styles.couponChip, pressed && styles.pressed]}>
                          <Text style={styles.couponChipCode}>{c.code}</Text>
                          <Text style={styles.couponChipTitle}>{c.title}</Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </>
                )}
              </View>

              <PriceSummary
                subtotal={billSummary.subtotal}
                discount={billSummary.discount}
                couponCode={appliedCoupon?.code}
                deliveryFee={billSummary.deliveryFee}
                tax={billSummary.tax}
                total={billSummary.total}
              />
            </ScrollView>

            <View style={[styles.checkoutWrap, { paddingBottom: Math.max(insets.bottom, 16) }]}>
              <PrimaryButton
                label={`Proceed to Checkout · $${billSummary.total.toFixed(2)}`}
                iosIcon="arrow.right"
                androidIcon="arrow_forward"
                onPress={() => router.push('/checkout')}
              />
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  clearLink: {
    color: CraveColors.green,
    fontSize: 13,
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
    gap: 12,
    paddingBottom: 24,
  },
  itemCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  itemRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumbnail: {
    width: 74,
    height: 74,
    borderRadius: 14,
    backgroundColor: CraveColors.greenPale,
  },
  itemCopy: {
    flex: 1,
    minWidth: 0,
  },
  itemTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  restaurantTag: {
    flex: 1,
    color: CraveColors.green,
    fontSize: 11,
    fontWeight: '700',
  },
  itemName: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  customSummary: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 3,
  },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  qtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
    paddingHorizontal: 6,
    height: 32,
    gap: 10,
  },
  qtyBtn: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '800',
    minWidth: 14,
    textAlign: 'center',
  },
  itemSubtotal: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  couponCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 11,
  },
  couponHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  couponTitle: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  couponInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  couponInput: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  applyBtn: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: CraveColors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    color: CraveColors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  feedbackText: {
    color: CraveColors.green,
    fontSize: 12,
    fontWeight: '600',
  },
  feedbackError: {
    color: CraveColors.nonVegRed,
  },
  couponChipsRow: {
    gap: 8,
    paddingTop: 2,
  },
  couponChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
  },
  couponChipCode: {
    color: CraveColors.greenDark,
    fontSize: 12,
    fontWeight: '800',
  },
  couponChipTitle: {
    color: CraveColors.inkSecondary,
    fontSize: 10.5,
    marginTop: 2,
  },
  appliedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
  },
  appliedCopy: {
    flex: 1,
  },
  appliedCode: {
    color: CraveColors.greenDark,
    fontSize: 13,
    fontWeight: '800',
  },
  appliedDesc: {
    color: CraveColors.inkSecondary,
    fontSize: 11.5,
    marginTop: 1,
  },
  removeCouponText: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '800',
  },
  checkoutWrap: {
    paddingTop: 10,
  },
  pressed: {
    opacity: 0.84,
  },
});
