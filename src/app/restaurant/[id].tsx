import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { CategoryChips, type ChipOption } from '@/components/crave/category-chips';
import { EmptyState } from '@/components/crave/empty-state';
import { FoodCard } from '@/components/crave/food-card';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { restaurants } from '@/data/restaurants';
import type { MenuCategory } from '@/types/restaurant';

type MenuFilter = 'All' | 'Popular' | MenuCategory;

export default function RestaurantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const {
    isFavorite,
    toggleFavorite,
    isFavoriteDish,
    toggleFavoriteDish,
    addToCart,
    updateMenuItemQuantity,
    getItemQuantity,
    totalCartCount,
    cartSubtotal,
  } = useCrave();

  const restaurant = restaurants.find((entry) => entry.id === id);
  const [menuFilter, setMenuFilter] = useState<MenuFilter>('All');
  const [vegOnly, setVegOnly] = useState(false);

  const categoryChips = useMemo<ChipOption<MenuFilter>[]>(() => {
    if (!restaurant) return [{ id: 'All', label: 'All' }];
    const cats = Array.from(new Set(restaurant.menu.map((m) => m.category)));
    return [
      { id: 'All', label: 'All' },
      { id: 'Popular', label: 'Popular' },
      ...cats.map((c) => ({ id: c, label: c })),
    ];
  }, [restaurant]);

  const filteredMenu = useMemo(() => {
    if (!restaurant) return [];
    return restaurant.menu.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (menuFilter === 'Popular') return Boolean(item.isPopular);
      if (menuFilter !== 'All') return item.category === menuFilter;
      return true;
    });
  }, [restaurant, vegOnly, menuFilter]);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate('/explore');
  }

  if (!restaurant) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.notFoundWrap}>
          <EmptyState
            title="Restaurant not found"
            subtitle="This restaurant is currently unavailable or moved."
            iosIcon="fork.knife"
            androidIcon="restaurant"
            ctaLabel="Back to Explore"
            onCtaPress={handleBack}
          />
        </View>
      </SafeAreaView>
    );
  }

  const favored = isFavorite(restaurant.id);
  const popularDishes = restaurant.menu.filter((item) => item.isPopular && (!vegOnly || item.isVeg));

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: totalCartCount > 0 ? Math.max(insets.bottom, 16) + 92 : insets.bottom + 28,
        }}>
        <View style={styles.heroWrap}>
          <Image
            source={restaurant.imageUrl}
            style={styles.heroImage}
            contentFit="cover"
            transition={250}
            accessibilityLabel={restaurant.name}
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
                accessibilityLabel={favored ? 'Remove from favourites' : 'Add to favourites'}
                onPress={() => toggleFavorite(restaurant.id)}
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
          <Animated.View entering={FadeInDown.duration(300)} style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.title}>{restaurant.name}</Text>
              <View style={styles.ratingPill}>
                <SymbolView
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  tintColor={CraveColors.amber}
                  size={14}
                />
                <Text style={styles.ratingValue}>{restaurant.rating.toFixed(1)}</Text>
                <Text style={styles.reviewCount}>({restaurant.reviewCount})</Text>
              </View>
            </View>

            <Text style={styles.cuisine}>{restaurant.cuisine}</Text>
            <Text style={styles.addressText}>{restaurant.address}</Text>
            <Text style={styles.description}>{restaurant.description}</Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <SymbolView
                  name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                  tintColor={CraveColors.green}
                  size={14}
                />
                <Text style={styles.statText}>{restaurant.deliveryMinutes} min</Text>
              </View>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.statText}>${restaurant.priceForTwo} for two</Text>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.statText}>{restaurant.distanceKm.toFixed(1)} km away</Text>
            </View>

            {(restaurant.offerBadge || restaurant.isPureVeg || restaurant.freeDelivery) && (
              <View style={styles.badgesRow}>
                {restaurant.offerBadge && (
                  <View style={styles.offerPill}>
                    <SymbolView
                      name={{ ios: 'tag.fill', android: 'local_offer', web: 'local_offer' }}
                      tintColor={CraveColors.white}
                      size={11}
                    />
                    <Text style={styles.offerPillText}>{restaurant.offerBadge}</Text>
                  </View>
                )}
                {restaurant.freeDelivery && (
                  <View style={styles.palePill}>
                    <Text style={styles.palePillText}>Free delivery</Text>
                  </View>
                )}
                {restaurant.isPureVeg && (
                  <View style={styles.palePill}>
                    <SymbolView
                      name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
                      tintColor={CraveColors.vegGreen}
                      size={11}
                    />
                    <Text style={styles.palePillText}>Pure Veg</Text>
                  </View>
                )}
              </View>
            )}
          </Animated.View>

          {popularDishes.length > 0 && menuFilter === 'All' && (
            <View style={styles.popularSection}>
              <Text style={styles.sectionTitle}>Popular dishes</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.popularCarousel}>
                {popularDishes.map((dish) => (
                  <FoodCard
                    key={dish.id}
                    variant="featured"
                    item={dish}
                    quantity={getItemQuantity(restaurant.id, dish.id)}
                    isFavorite={isFavoriteDish(dish.id)}
                    onToggleFavorite={() => toggleFavoriteDish(dish.id)}
                    onPress={() =>
                      router.push({ pathname: '/food/[id]', params: { id: dish.id } })
                    }
                    onAdd={() => addToCart(restaurant, dish)}
                    onUpdateQuantity={(delta) =>
                      updateMenuItemQuantity(restaurant.id, dish.id, delta)
                    }
                  />
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.menuSection}>
            <View style={styles.menuHeader}>
              <View>
                <Text style={styles.sectionTitle}>Full menu</Text>
                <Text style={styles.menuSub}>{filteredMenu.length} dishes available</Text>
              </View>
              {!restaurant.isPureVeg && (
                <View style={styles.vegSwitchRow}>
                  <Text style={styles.vegSwitchLabel}>Veg only</Text>
                  <Switch
                    accessibilityLabel="Show vegetarian dishes only"
                    value={vegOnly}
                    onValueChange={setVegOnly}
                    trackColor={{ false: '#D9DFDA', true: '#8AC9A5' }}
                    thumbColor={vegOnly ? CraveColors.green : '#F6F7F6'}
                  />
                </View>
              )}
            </View>

            <View style={styles.menuChipsWrap}>
              <CategoryChips
                compact
                options={categoryChips}
                selected={menuFilter}
                onSelect={setMenuFilter}
              />
            </View>

            {filteredMenu.length > 0 ? (
              <View style={styles.menuList}>
                {filteredMenu.map((menuItem, index) => (
                  <Animated.View
                    key={menuItem.id}
                    entering={FadeInDown.duration(260).delay(Math.min(index, 4) * 40)}>
                    <FoodCard
                      variant="row"
                      item={menuItem}
                      quantity={getItemQuantity(restaurant.id, menuItem.id)}
                      isFavorite={isFavoriteDish(menuItem.id)}
                      onToggleFavorite={() => toggleFavoriteDish(menuItem.id)}
                      onPress={() =>
                        router.push({ pathname: '/food/[id]', params: { id: menuItem.id } })
                      }
                      onAdd={() => addToCart(restaurant, menuItem)}
                      onUpdateQuantity={(delta) =>
                        updateMenuItemQuantity(restaurant.id, menuItem.id, delta)
                      }
                    />
                  </Animated.View>
                ))}
              </View>
            ) : (
              <EmptyState
                title="No dishes match this filter"
                subtitle="Try switching menu categories or turning off Veg only."
                iosIcon="fork.knife"
                androidIcon="restaurant_menu"
                ctaLabel="Show all dishes"
                onCtaPress={() => {
                  setMenuFilter('All');
                  setVegOnly(false);
                }}
              />
            )}
          </View>
        </View>
      </ScrollView>

      {totalCartCount > 0 && (
        <Animated.View
          entering={FadeInUp.duration(240)}
          style={[styles.cartBarWrap, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/cart')}
            style={({ pressed }) => [styles.cartBar, pressed && styles.pressed]}>
            <View>
              <Text style={styles.cartBarCount}>
                {totalCartCount} {totalCartCount === 1 ? 'item' : 'items'} in cart
              </Text>
              <Text style={styles.cartBarTotal}>${cartSubtotal.toFixed(2)} subtotal</Text>
            </View>
            <View style={styles.cartBarCta}>
              <Text style={styles.cartBarCtaText}>View Cart</Text>
              <SymbolView
                name={{ ios: 'bag.fill', android: 'shopping_cart', web: 'shopping_cart' }}
                tintColor={CraveColors.white}
                size={16}
              />
            </View>
          </Pressable>
        </Animated.View>
      )}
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
    height: 245,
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
    backgroundColor: 'rgba(18, 30, 22, 0.22)',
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
  },
  summaryCard: {
    marginTop: -26,
    backgroundColor: CraveColors.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: CraveColors.border,
    shadowColor: '#1B3425',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: CraveColors.greenPale,
  },
  ratingValue: {
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  reviewCount: {
    color: CraveColors.inkSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  cuisine: {
    color: CraveColors.green,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  addressText: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  description: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 13,
    flexWrap: 'wrap',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: CraveColors.ink,
    fontSize: 12.5,
    fontWeight: '600',
  },
  dot: {
    color: '#B8BDB9',
    fontSize: 13,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 13,
  },
  offerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: CraveColors.green,
  },
  offerPillText: {
    color: CraveColors.white,
    fontSize: 11,
    fontWeight: '800',
  },
  palePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: CraveColors.greenPale,
  },
  palePillText: {
    color: CraveColors.green,
    fontSize: 11,
    fontWeight: '700',
  },
  popularSection: {
    marginTop: 24,
  },
  sectionTitle: {
    color: CraveColors.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  popularCarousel: {
    gap: 12,
    paddingTop: 12,
    paddingBottom: 4,
  },
  menuSection: {
    marginTop: 22,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuSub: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  vegSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vegSwitchLabel: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  menuChipsWrap: {
    marginTop: 12,
    marginBottom: 14,
  },
  menuList: {
    gap: 12,
  },
  cartBarWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: 'rgba(248, 250, 248, 0.94)',
  },
  cartBar: {
    maxWidth: 580,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CraveColors.green,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 13,
    shadowColor: '#123824',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cartBarCount: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '600',
  },
  cartBarTotal: {
    color: CraveColors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  cartBarCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  cartBarCtaText: {
    color: CraveColors.white,
    fontSize: 14,
    fontWeight: '800',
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
