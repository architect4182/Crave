import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { EmptyState } from '@/components/crave/empty-state';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { allMenuItems } from '@/data/restaurants';
import type { AddonOption, CustomizationOption } from '@/types/restaurant';

const DISH_COLORS = {
  primary: '#00633A',
  primarySoft: '#C1FFD4',
  secondary: '#865300',
  secondaryContainer: '#FDAA3B',
  onSecondaryContainer: '#472A00',
  background: '#F6FBF4',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EE',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  divider: 'rgba(190, 201, 191, 0.42)',
} as const;

export default function FoodDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { addToCart, isFavoriteDish, toggleFavoriteDish } = useCrave();

  const match = useMemo(() => allMenuItems.find((entry) => entry.item.id === id), [id]);

  const defaultOption = match?.item.customizations[0]?.options[0];
  const [selectedOption, setSelectedOption] = useState<CustomizationOption | undefined>(
    defaultOption
  );
  const [selectedAddons, setSelectedAddons] = useState<AddonOption[]>([]);
  const [quantity, setQuantity] = useState(1);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate('/explore');
  }

  if (!match) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.notFoundWrap}>
          <EmptyState
            title="Dish not found"
            subtitle="This menu item is currently unavailable."
            iosIcon="fork.knife"
            androidIcon="restaurant_menu"
            ctaLabel="Browse restaurants"
            onCtaPress={handleBack}
          />
        </View>
      </SafeAreaView>
    );
  }

  const { item, restaurant } = match;
  const favored = isFavoriteDish(item.id);
  const activeOption = selectedOption ?? item.customizations[0]?.options[0];
  const addonsSum = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const unitPrice = item.price + (activeOption?.extraPrice ?? 0) + addonsSum;
  const lineTotal = unitPrice * quantity;

  function toggleAddon(addon: AddonOption) {
    setSelectedAddons((current) =>
      current.some((entry) => entry.id === addon.id)
        ? current.filter((entry) => entry.id !== addon.id)
        : [...current, addon]
    );
  }

  function handleAddToCart() {
    addToCart(restaurant, item, {
      selectedOption: activeOption,
      selectedAddons,
      quantity,
    });
    handleBack();
  }

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 18) + 104 }}>
        {/* Immersive Hero Media */}
        <View style={styles.heroWrap}>
          <Image
            source={item.imageUrl}
            style={styles.heroImage}
            contentFit="cover"
            transition={250}
            accessibilityLabel={item.name}
          />
          <View
            pointerEvents="none"
            style={[
              styles.heroScrim,
              Platform.OS === 'web' &&
                ({
                  backgroundImage:
                    'linear-gradient(to bottom, rgba(24,29,25,0.22) 0%, rgba(24,29,25,0) 40%, rgba(24,29,25,0.45) 100%)',
                  backgroundColor: 'transparent',
                } as unknown as Record<string, unknown>),
            ]}
          />

          {/* Top Floating Navigation */}
          <SafeAreaView edges={['top']} style={styles.heroTopBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={handleBack}
              style={({ pressed }) => [styles.heroCircleBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                tintColor={DISH_COLORS.onSurface}
                size={20}
              />
            </Pressable>

            <View style={styles.heroRightActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={favored ? 'Remove dish from favourites' : 'Save dish to favourites'}
                onPress={() => toggleFavoriteDish(item.id)}
                style={({ pressed }) => [styles.heroCircleBtn, pressed && styles.pressed]}>
                <SymbolView
                  name={{
                    ios: favored ? 'heart.fill' : 'heart',
                    android: favored ? 'favorite' : 'favorite_border',
                    web: favored ? 'favorite' : 'favorite_border',
                  }}
                  tintColor={favored ? DISH_COLORS.primary : DISH_COLORS.onSurfaceVariant}
                  size={20}
                />
              </Pressable>
              <CartButton variant="pill" />
            </View>
          </SafeAreaView>

          {/* Bottom Floating Meta Pills */}
          <View style={styles.heroBottomPills}>
            <View style={styles.heroRatingPill}>
              <SymbolView
                name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                tintColor={DISH_COLORS.secondary}
                size={15}
              />
              <Text style={styles.heroRatingText}>
                {restaurant.rating.toFixed(1)} ({restaurant.reviewCount}+) ·{' '}
                {restaurant.deliveryMinutes}–{restaurant.deliveryMinutes + 5} min
              </Text>
            </View>

            {item.isPopular && (
              <View style={styles.heroBestsellerPill}>
                <SymbolView
                  name={{
                    ios: 'flame.fill',
                    android: 'local_fire_department',
                    web: 'local_fire_department',
                  }}
                  tintColor={DISH_COLORS.onSecondaryContainer}
                  size={13}
                />
                <Text style={styles.heroBestsellerText}>Bestseller</Text>
              </View>
            )}
          </View>
        </View>

        {/* Overlapping Editorial Content Sheet */}
        <View style={styles.sheetContainer}>
          <View style={styles.page}>
            {/* Dish Overview Bento Card */}
            <Animated.View entering={FadeInDown.duration(280)} style={styles.overviewCard}>
              <View style={styles.overviewTopRow}>
                <View style={styles.dietaryGroup}>
                  <View
                    style={[
                      styles.dietaryBadge,
                      !item.isVeg && styles.dietaryBadgeNonVeg,
                    ]}>
                    <View
                      style={[
                        styles.dietaryDot,
                        !item.isVeg && styles.dietaryDotNonVeg,
                      ]}
                    />
                    <Text
                      style={[
                        styles.dietaryText,
                        !item.isVeg && styles.dietaryTextNonVeg,
                      ]}>
                      {item.isVeg ? 'Vegetarian' : 'Non-Veg'}
                    </Text>
                  </View>
                  {item.calories && <Text style={styles.caloriesText}>{item.calories}</Text>}
                </View>

                <Text style={styles.dishPrice}>${item.price.toFixed(2)}</Text>
              </View>

              <View style={styles.titleBlock}>
                <Text style={styles.dishName}>{item.name}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({ pathname: '/restaurant/[id]', params: { id: restaurant.id } })
                  }
                  style={({ pressed }) => [styles.kitchenLinkRow, pressed && styles.pressed]}>
                  <Text style={styles.restaurantLink}>From {restaurant.name} · View kitchen</Text>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    tintColor={DISH_COLORS.primary}
                    size={15}
                  />
                </Pressable>
              </View>

              <Text style={styles.description}>{item.description}</Text>

              {item.ingredients.length > 0 && (
                <View style={styles.ingredientsBlock}>
                  <Text style={styles.subLabel}>KEY INGREDIENTS</Text>
                  <View style={styles.ingredientsWrap}>
                    {item.ingredients.map((ingredient) => (
                      <View key={ingredient} style={styles.ingredientChip}>
                        <Text style={styles.ingredientText}>{ingredient}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </Animated.View>

            {/* Customization Option Cards */}
            {item.customizations.map((group) => (
              <Animated.View
                key={group.title}
                entering={FadeInDown.duration(280).delay(45)}
                style={styles.optionCard}>
                <View style={styles.optionHeader}>
                  <Text style={styles.optionTitle}>{group.title}</Text>
                  <View style={styles.requiredPill}>
                    <Text style={styles.requiredText}>Required</Text>
                  </View>
                </View>

                <View style={styles.optionList}>
                  {group.options.map((option) => {
                    const selected = activeOption?.id === option.id;
                    return (
                      <Pressable
                        key={option.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() => setSelectedOption(option)}
                        style={({ pressed }) => [
                          styles.optionRow,
                          selected && styles.optionRowSelected,
                          pressed && styles.pressed,
                        ]}>
                        <View style={styles.optionLeft}>
                          <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                            {selected && <View style={styles.radioInner} />}
                          </View>
                          <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                            {option.label}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.optionPrice,
                            option.extraPrice === 0 && styles.optionPriceIncluded,
                          ]}>
                          {option.extraPrice > 0
                            ? `+$${option.extraPrice.toFixed(2)}`
                            : 'Included'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Animated.View>
            ))}

            {/* Optional Add-ons Card */}
            {item.addons.length > 0 && (
              <Animated.View
                entering={FadeInDown.duration(280).delay(75)}
                style={styles.optionCard}>
                <View style={styles.optionHeader}>
                  <Text style={styles.optionTitle}>Add-ons & Extras</Text>
                  <View style={styles.optionalPill}>
                    <Text style={styles.optionalText}>Optional</Text>
                  </View>
                </View>

                <View style={styles.optionList}>
                  {item.addons.map((addon) => {
                    const checked = selectedAddons.some((a) => a.id === addon.id);
                    return (
                      <Pressable
                        key={addon.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: checked }}
                        onPress={() => toggleAddon(addon)}
                        style={({ pressed }) => [
                          styles.optionRow,
                          checked && styles.optionRowSelected,
                          pressed && styles.pressed,
                        ]}>
                        <View style={styles.optionLeft}>
                          <View style={[styles.checkbox, checked && styles.checkboxSelected]}>
                            {checked && (
                              <SymbolView
                                name={{
                                  ios: 'checkmark',
                                  android: 'check',
                                  web: 'check',
                                }}
                                tintColor={CraveColors.white}
                                size={12}
                              />
                            )}
                          </View>
                          <Text style={[styles.optionLabel, checked && styles.optionLabelSelected]}>
                            {addon.label}
                          </Text>
                        </View>
                        <Text style={styles.optionPrice}>+${addon.price.toFixed(2)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Animated.View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Frosted Bottom Action Bar */}
      <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.footerInner}>
          <View style={styles.qtyControl}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                tintColor={DISH_COLORS.onSurface}
                size={17}
              />
            </Pressable>
            <Text style={styles.qtyText}>{quantity}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
              onPress={() => setQuantity((q) => q + 1)}
              style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                tintColor={DISH_COLORS.onSurface}
                size={17}
              />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleAddToCart}
            style={({ pressed }) => [styles.primaryPillCta, pressed && styles.pressed]}>
            <Text style={styles.primaryPillCtaText}>
              Add to Cart · ${lineTotal.toFixed(2)}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DISH_COLORS.background,
  },
  notFoundWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  scrollView: {
    flex: 1,
  },

  /* Hero */
  heroWrap: {
    height: 292,
    position: 'relative',
    backgroundColor: '#1B3A29',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(24, 29, 25, 0.14)',
  },
  heroTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(190, 201, 191, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#181D19',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  heroRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroBottomPills: {
    position: 'absolute',
    bottom: 38,
    left: 0,
    right: 0,
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#181D19',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  heroRatingText: {
    color: DISH_COLORS.onSurface,
    fontSize: 12,
    fontWeight: '700',
  },
  heroBestsellerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.secondaryContainer,
    shadowColor: '#181D19',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  heroBestsellerText: {
    color: DISH_COLORS.onSecondaryContainer,
    fontSize: 11,
    fontWeight: '700',
  },

  /* Overlapping Editorial Sheet */
  sheetContainer: {
    marginTop: -24,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: DISH_COLORS.background,
    paddingTop: 18,
  },
  page: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },

  /* Overview Bento Card */
  overviewCard: {
    borderRadius: 24,
    backgroundColor: DISH_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: DISH_COLORS.outlineBorder,
    padding: 16,
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  overviewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dietaryGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dietaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.primarySoft,
  },
  dietaryBadgeNonVeg: {
    backgroundColor: '#FDE9E6',
  },
  dietaryDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: DISH_COLORS.primary,
  },
  dietaryDotNonVeg: {
    backgroundColor: CraveColors.nonVegRed,
  },
  dietaryText: {
    color: DISH_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  dietaryTextNonVeg: {
    color: CraveColors.nonVegRed,
  },
  caloriesText: {
    color: DISH_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  dishPrice: {
    color: DISH_COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  titleBlock: {
    gap: 4,
  },
  dishName: {
    color: DISH_COLORS.onSurface,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  kitchenLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  restaurantLink: {
    color: DISH_COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  description: {
    color: DISH_COLORS.onSurfaceVariant,
    fontSize: 14,
    lineHeight: 20,
  },
  ingredientsBlock: {
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: DISH_COLORS.divider,
  },
  subLabel: {
    color: DISH_COLORS.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  ingredientsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingredientChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.surfaceLow,
  },
  ingredientText: {
    color: DISH_COLORS.onSurface,
    fontSize: 12,
    fontWeight: '600',
  },

  /* Option Cards */
  optionCard: {
    borderRadius: 24,
    backgroundColor: DISH_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: DISH_COLORS.outlineBorder,
    padding: 16,
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  optionTitle: {
    color: DISH_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  requiredPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.primarySoft,
  },
  requiredText: {
    color: DISH_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  optionalPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.surfaceLow,
  },
  optionalText: {
    color: DISH_COLORS.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '600',
  },
  optionList: {
    gap: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: DISH_COLORS.outlineBorder,
    backgroundColor: DISH_COLORS.surfaceLowest,
  },
  optionRowSelected: {
    borderWidth: 2,
    borderColor: DISH_COLORS.primary,
    backgroundColor: 'rgba(193, 255, 212, 0.28)',
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  optionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#6F7A70',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: DISH_COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: DISH_COLORS.primary,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#6F7A70',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DISH_COLORS.surfaceLowest,
  },
  checkboxSelected: {
    borderColor: DISH_COLORS.primary,
    backgroundColor: DISH_COLORS.primary,
  },
  optionLabel: {
    flex: 1,
    color: DISH_COLORS.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  optionLabelSelected: {
    color: DISH_COLORS.onSurface,
  },
  optionPrice: {
    color: DISH_COLORS.onSurfaceVariant,
    fontSize: 12.5,
    fontWeight: '600',
  },
  optionPriceIncluded: {
    color: DISH_COLORS.primary,
  },

  /* Sticky Frosted Footer */
  footerBar: {
    borderTopWidth: 1,
    borderTopColor: DISH_COLORS.outlineBorder,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: DISH_COLORS.outlineBorder,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: DISH_COLORS.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    color: DISH_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  primaryPillCta: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: DISH_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#003820',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  primaryPillCtaText: {
    color: CraveColors.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
