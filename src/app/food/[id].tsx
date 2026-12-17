import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { EmptyState } from '@/components/crave/empty-state';
import { PrimaryButton } from '@/components/crave/primary-button';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { allMenuItems } from '@/data/restaurants';
import type { AddonOption, CustomizationOption } from '@/types/restaurant';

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
  const vegColor = item.isVeg ? CraveColors.vegGreen : CraveColors.nonVegRed;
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
        <View style={styles.heroWrap}>
          <Image
            source={item.imageUrl}
            style={styles.heroImage}
            contentFit="cover"
            transition={250}
            accessibilityLabel={item.name}
          />
          <View style={styles.heroScrim} />

          <SafeAreaView edges={['top']} style={styles.heroTopBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={handleBack}
              style={({ pressed }) => [styles.heroCircleBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                tintColor={CraveColors.ink}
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
                  tintColor={favored ? CraveColors.green : CraveColors.ink}
                  size={20}
                />
              </Pressable>
              <CartButton variant="white" />
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.page}>
          <Animated.View entering={FadeInDown.duration(280)} style={styles.mainCard}>
            <View style={styles.metaTopRow}>
              <View style={[styles.vegBox, { borderColor: vegColor }]}>
                <View style={[styles.vegDot, { backgroundColor: vegColor }]} />
              </View>
              <Text style={styles.vegLabel}>{item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}</Text>
              {item.calories && (
                <>
                  <Text style={styles.dot}>·</Text>
                  <Text style={styles.caloriesText}>{item.calories}</Text>
                </>
              )}
              {item.isPopular && (
                <View style={styles.bestsellerPill}>
                  <Text style={styles.bestsellerText}>Bestseller</Text>
                </View>
              )}
            </View>

            <View style={styles.titlePriceRow}>
              <Text style={styles.dishName}>{item.name}</Text>
              <Text style={styles.dishPrice}>${item.price.toFixed(2)}</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: '/restaurant/[id]', params: { id: restaurant.id } })
              }>
              <Text style={styles.restaurantLink}>From {restaurant.name} · View kitchen</Text>
            </Pressable>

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

          {item.customizations.map((group) => (
            <View key={group.title} style={styles.optionCard}>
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
                      style={[styles.optionRow, selected && styles.optionRowSelected]}>
                      <View style={styles.optionLeft}>
                        <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                          {selected && <View style={styles.radioInner} />}
                        </View>
                        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                          {option.label}
                        </Text>
                      </View>
                      <Text style={styles.optionPrice}>
                        {option.extraPrice > 0 ? `+$${option.extraPrice.toFixed(2)}` : 'Included'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          {item.addons.length > 0 && (
            <View style={styles.optionCard}>
              <View style={styles.optionHeader}>
                <Text style={styles.optionTitle}>Add-ons & Extras</Text>
                <Text style={styles.optionalText}>Optional</Text>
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
                      style={[styles.optionRow, checked && styles.optionRowSelected]}>
                      <View style={styles.optionLeft}>
                        <View style={[styles.checkbox, checked && styles.checkboxSelected]}>
                          {checked && (
                            <SymbolView
                              name={{ ios: 'checkmark', android: 'check_circle', web: 'check_circle' }}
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
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.footerInner}>
          <View style={styles.qtyControl}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              style={styles.qtyBtn}>
              <SymbolView
                name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                tintColor={CraveColors.ink}
                size={15}
              />
            </Pressable>
            <Text style={styles.qtyText}>{quantity}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
              onPress={() => setQuantity((q) => q + 1)}
              style={styles.qtyBtn}>
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                tintColor={CraveColors.ink}
                size={15}
              />
            </Pressable>
          </View>

          <View style={styles.addBtnWrap}>
            <PrimaryButton
              label={`Add to Cart · $${lineTotal.toFixed(2)}`}
              onPress={handleAddToCart}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CraveColors.background,
  },
  scrollView: {
    flex: 1,
  },
  heroWrap: {
    height: 270,
    width: '100%',
    position: 'relative',
    backgroundColor: CraveColors.greenPale,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(18, 30, 22, 0.18)',
  },
  heroTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  heroRightActions: {
    flexDirection: 'row',
    gap: 10,
  },
  heroCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  mainCard: {
    marginTop: -24,
    backgroundColor: CraveColors.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: CraveColors.border,
    shadowColor: '#1B3425',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  vegBox: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  vegLabel: {
    color: CraveColors.inkSecondary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  dot: {
    color: '#B8BDB9',
    fontSize: 12,
  },
  caloriesText: {
    color: CraveColors.muted,
    fontSize: 11.5,
  },
  bestsellerPill: {
    marginLeft: 'auto',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: CraveColors.greenPale,
  },
  bestsellerText: {
    color: CraveColors.green,
    fontSize: 10.5,
    fontWeight: '700',
  },
  titlePriceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 10,
  },
  dishName: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  dishPrice: {
    color: CraveColors.green,
    fontSize: 19,
    fontWeight: '800',
  },
  restaurantLink: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 4,
  },
  description: {
    color: CraveColors.inkSecondary,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 12,
  },
  ingredientsBlock: {
    marginTop: 16,
  },
  subLabel: {
    color: CraveColors.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  ingredientsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  ingredientChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  ingredientText: {
    color: CraveColors.inkSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  optionCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  optionTitle: {
    color: CraveColors.ink,
    fontSize: 15.5,
    fontWeight: '800',
  },
  requiredPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: CraveColors.greenPale,
  },
  requiredText: {
    color: CraveColors.green,
    fontSize: 10.5,
    fontWeight: '700',
  },
  optionalText: {
    color: CraveColors.muted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  optionList: {
    gap: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 10,
  },
  optionRowSelected: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.green,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C5CEC8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: CraveColors.green,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: CraveColors.green,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 6,
    borderWidth: 1.8,
    borderColor: '#C5CEC8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.white,
  },
  checkboxSelected: {
    borderColor: CraveColors.green,
    backgroundColor: CraveColors.green,
  },
  optionLabel: {
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  optionLabelSelected: {
    fontWeight: '700',
    color: CraveColors.greenDark,
  },
  optionPrice: {
    color: CraveColors.inkSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  footerBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: CraveColors.white,
    borderTopWidth: 1,
    borderTopColor: CraveColors.border,
  },
  footerInner: {
    maxWidth: 580,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 10,
    borderRadius: 15,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 12,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
    minWidth: 16,
    textAlign: 'center',
  },
  addBtnWrap: {
    flex: 1,
  },
  notFoundWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.84,
  },
});
