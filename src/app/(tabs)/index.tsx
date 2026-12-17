import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { CategoryChips, type ChipOption } from '@/components/crave/category-chips';
import { CraveLogo } from '@/components/crave/crave-logo';
import { EmptyState } from '@/components/crave/empty-state';
import { FoodCard } from '@/components/crave/food-card';
import { RestaurantCard } from '@/components/crave/restaurant-card';
import { SearchBar } from '@/components/crave/search-bar';
import { TabScreenTransition } from '@/components/crave/tab-screen-transition';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { allMenuItems, restaurants } from '@/data/restaurants';
import type { RestaurantCategory, RestaurantSort } from '@/types/restaurant';

const CATEGORY_OPTIONS: ChipOption<'All' | RestaurantCategory>[] = [
  { id: 'All', label: 'All' },
  { id: 'Pizza', label: 'Pizza' },
  { id: 'Burgers', label: 'Burgers' },
  { id: 'Indian', label: 'Indian' },
  { id: 'Healthy', label: 'Healthy' },
  { id: 'Desserts', label: 'Desserts' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    favorites,
    toggleFavorite,
    isFavoriteDish,
    toggleFavoriteDish,
    addToCart,
    updateMenuItemQuantity,
    getItemQuantity,
    addresses,
    selectedAddress,
    selectAddress,
    profile,
    vegModeOnly,
  } = useCrave();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | RestaurantCategory>('All');
  const [modal, setModal] = useState<'location' | 'filter' | null>(null);
  const [sort, setSort] = useState<RestaurantSort>('recommended');
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [restaurantsOffset, setRestaurantsOffset] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const firstName = profile.name.trim().split(' ')[0] || 'Alex';
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const visibleRestaurants = useMemo(() => {
    return restaurants
      .filter((restaurant) => category === 'All' || restaurant.category === category)
      .filter((restaurant) => !vegModeOnly || restaurant.isPureVeg)
      .filter(
        (restaurant) =>
          !normalizedQuery ||
          `${restaurant.name} ${restaurant.cuisine} ${restaurant.category}`
            .toLocaleLowerCase()
            .includes(normalizedQuery)
      )
      .filter((restaurant) => !freeDeliveryOnly || restaurant.freeDelivery)
      .sort((first, second) => {
        if (sort === 'rating') return second.rating - first.rating;
        if (sort === 'delivery') return first.deliveryMinutes - second.deliveryMinutes;
        return second.popularityScore - first.popularityScore;
      });
  }, [category, vegModeOnly, normalizedQuery, freeDeliveryOnly, sort]);

  const recommendedDishes = useMemo(() => {
    return allMenuItems.filter(({ item }) => {
      if (!item.isRecommended) return false;
      if (vegModeOnly && !item.isVeg) return false;
      return true;
    });
  }, [vegModeOnly]);

  function exploreRestaurants() {
    setCategory('All');
    scrollRef.current?.scrollTo({ y: restaurantsOffset, animated: true });
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.page}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delivery location: ${selectedAddress.addressLine}`}
              onPress={() => setModal('location')}
              style={styles.locationButton}>
              <View style={styles.locationIcon}>
                <SymbolView
                  name={{ ios: 'location.fill', android: 'location_on', web: 'location_on' }}
                  tintColor={CraveColors.green}
                  size={17}
                />
              </View>
              <View style={styles.locationCopy}>
                <Text style={styles.eyebrow}>DELIVER TO</Text>
                <View style={styles.locationLine}>
                  <Text style={styles.locationName} numberOfLines={1}>
                    {selectedAddress.label}
                  </Text>
                  <SymbolView
                    name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }}
                    tintColor={CraveColors.ink}
                    size={15}
                  />
                </View>
              </View>
            </Pressable>

            <View style={styles.topBarActions}>
              <CartButton variant="pale" />
            </View>
          </View>

          <View style={styles.welcome}>
            <View style={styles.brandRow}>
              <CraveLogo size={20} variant="green" />
              <Text style={styles.brand}>Crave</Text>
            </View>
            <Text style={styles.greeting}>Good evening, {firstName}</Text>
            <Text style={styles.headline}>What are you craving today?</Text>
            <Text style={styles.subheading}>Fresh food. Fast delivery. Good vibes.</Text>
          </View>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Dishes, restaurants, cuisines"
            accessibilityLabel="Search food and restaurants"
            onFilterPress={() => setModal('filter')}
            filterActive={freeDeliveryOnly || sort !== 'recommended'}
          />

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Explore categories</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.navigate('/explore')}
                hitSlop={6}>
                <Text style={styles.seeAllLink}>See all</Text>
              </Pressable>
            </View>
            <View style={styles.categoryWrap}>
              <CategoryChips
                options={CATEGORY_OPTIONS}
                selected={category}
                onSelect={setCategory}
              />
            </View>
          </View>

          <Animated.View entering={FadeInDown.duration(420)} style={styles.promo}>
            <View style={styles.promoCopy}>
              <Text style={styles.promoEyebrow}>A LITTLE SOMETHING ON US</Text>
              <Text style={styles.promoTitle}>30% off{'\n'}your first order</Text>
              <Text style={styles.promoDetail}>Use code CRAVE30 in your cart.</Text>
              <Pressable
                accessibilityRole="button"
                onPress={exploreRestaurants}
                style={({ pressed }) => [styles.promoButton, pressed && styles.pressed]}>
                <Text style={styles.promoButtonText}>Find your first bite</Text>
                <SymbolView
                  name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                  tintColor={CraveColors.green}
                  size={15}
                />
              </Pressable>
            </View>
            <Image
              source="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=85"
              style={styles.promoImage}
              contentFit="cover"
              transition={250}
              accessibilityLabel="Freshly baked pizza"
            />
            <View style={styles.discountBadge}>
              <Text style={styles.discountValue}>30%</Text>
              <Text style={styles.discountLabel}>OFF</Text>
            </View>
          </Animated.View>

          {/* Recommended Dishes */}
          {recommendedDishes.length > 0 && (
            <View style={styles.dishesSection}>
              <View style={styles.sectionHeading}>
                <View>
                  <Text style={styles.sectionTitle}>Recommended dishes</Text>
                  <Text style={styles.sectionCaption}>Chef picks & local favourites</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/favourites')}
                  hitSlop={6}>
                  <Text style={styles.seeAllLink}>Favourites</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dishesCarousel}>
                {recommendedDishes.map(({ item, restaurant }) => (
                  <FoodCard
                    key={item.id}
                    variant="featured"
                    item={item}
                    restaurantName={restaurant.name}
                    quantity={getItemQuantity(restaurant.id, item.id)}
                    isFavorite={isFavoriteDish(item.id)}
                    onToggleFavorite={() => toggleFavoriteDish(item.id)}
                    onPress={() =>
                      router.push({ pathname: '/food/[id]', params: { id: item.id } })
                    }
                    onAdd={() => addToCart(restaurant, item)}
                    onUpdateQuantity={(delta) =>
                      updateMenuItemQuantity(restaurant.id, item.id, delta)
                    }
                  />
                ))}
              </ScrollView>
            </View>
          )}

          <View
            onLayout={(event) => setRestaurantsOffset(event.nativeEvent.layout.y)}
            style={styles.restaurantSection}>
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Popular near you</Text>
                <Text style={styles.sectionCaption}>
                  {category === 'All' ? 'Loved by your neighbourhood' : `${category} near you`}
                </Text>
              </View>
              <Text style={styles.resultCount}>{visibleRestaurants.length} places</Text>
            </View>

            {visibleRestaurants.length > 0 ? (
              <View style={styles.restaurantList}>
                {visibleRestaurants.map((restaurant, index) => (
                  <Animated.View
                    entering={FadeInDown.duration(340).delay(Math.min(index, 4) * 50)}
                    key={restaurant.id}>
                    <RestaurantCard
                      restaurant={restaurant}
                      isFavorite={favorites.includes(restaurant.id)}
                      onToggleFavorite={toggleFavorite}
                      onPress={(selected) =>
                        router.push({ pathname: '/restaurant/[id]', params: { id: selected.id } })
                      }
                    />
                  </Animated.View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState
                  title="No spots found"
                  subtitle="Try another search or category."
                  iosIcon="magnifyingglass"
                  androidIcon="search"
                  ctaLabel="Clear filters"
                  onCtaPress={() => {
                    setQuery('');
                    setCategory('All');
                    setFreeDeliveryOnly(false);
                    setSort('recommended');
                  }}
                />
              </View>
            )}
          </View>
          <Text style={styles.footerTagline}>Made for your cravings.</Text>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={modal !== null}
        onRequestClose={() => setModal(null)}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close dialog"
            onPress={() => setModal(null)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) + 18 }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modal === 'location' ? 'Delivery address' : 'Find your kind of place'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
                onPress={() => setModal(null)}
                hitSlop={10}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  tintColor={CraveColors.ink}
                  size={19}
                />
              </Pressable>
            </View>
            {modal === 'location' ? (
              <View style={styles.modalOptions}>
                {addresses.map((item) => {
                  const selected = item.id === selectedAddress.id;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={item.id}
                      onPress={() => {
                        selectAddress(item.id);
                        setModal(null);
                      }}
                      style={styles.locationOption}>
                      <View style={[styles.optionIcon, selected && styles.optionIconSelected]}>
                        <SymbolView
                          name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
                          tintColor={selected ? CraveColors.green : CraveColors.muted}
                          size={18}
                        />
                      </View>
                      <View style={styles.optionCopy}>
                        <Text style={styles.optionTitle}>{item.label}</Text>
                        <Text style={styles.optionDetail}>{item.addressLine}</Text>
                      </View>
                      {selected && (
                        <SymbolView
                          name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                          tintColor={CraveColors.green}
                          size={19}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={styles.filterOptions}>
                <Text style={styles.filterLabel}>SORT BY</Text>
                <View style={styles.sortOptions}>
                  {([
                    ['recommended', 'Recommended'],
                    ['rating', 'Top rated'],
                    ['delivery', 'Fastest'],
                  ] as const).map(([value, label]) => {
                    const selected = sort === value;
                    return (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        key={value}
                        onPress={() => setSort(value)}
                        style={[styles.sortChip, selected && styles.sortChipSelected]}>
                        <Text style={[styles.sortText, selected && styles.sortTextSelected]}>
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.switchRow}>
                  <View>
                    <Text style={styles.optionTitle}>Free delivery</Text>
                    <Text style={styles.optionDetail}>Only show restaurants with no delivery fee</Text>
                  </View>
                  <Switch
                    accessibilityLabel="Only show free delivery restaurants"
                    value={freeDeliveryOnly}
                    onValueChange={setFreeDeliveryOnly}
                    trackColor={{ false: '#D9DFDA', true: '#8AC9A5' }}
                    thumbColor={freeDeliveryOnly ? CraveColors.green : '#F6F7F6'}
                  />
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setModal(null)}
                  style={styles.applyButton}>
                  <Text style={styles.applyButtonText}>Show {visibleRestaurants.length} places</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
      </TabScreenTransition>
    </SafeAreaView>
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
  scrollContent: {
    paddingBottom: 28,
  },
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  topBar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  locationIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.greenPale,
  },
  locationCopy: {
    gap: 2,
    flex: 1,
  },
  eyebrow: {
    color: CraveColors.muted,
    fontSize: 9,
    fontWeight: '700',
  },
  locationLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  locationName: {
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  welcome: {
    paddingTop: 14,
    paddingBottom: 19,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  brand: {
    color: CraveColors.green,
    fontSize: 15,
    fontWeight: '800',
  },
  greeting: {
    color: CraveColors.muted,
    fontSize: 13,
    marginBottom: 5,
  },
  headline: {
    color: CraveColors.ink,
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    maxWidth: 340,
  },
  subheading: {
    color: CraveColors.muted,
    fontSize: 13,
    marginTop: 6,
  },
  section: {
    marginTop: 24,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: CraveColors.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  seeAllLink: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '700',
  },
  categoryWrap: {
    marginTop: 12,
  },
  promo: {
    height: 188,
    overflow: 'hidden',
    flexDirection: 'row',
    marginTop: 22,
    borderRadius: 19,
    backgroundColor: '#E8F3E8',
  },
  promoCopy: {
    zIndex: 1,
    width: '67%',
    justifyContent: 'center',
    paddingLeft: 17,
    paddingVertical: 13,
  },
  promoEyebrow: {
    color: CraveColors.green,
    fontSize: 8,
    fontWeight: '800',
    marginBottom: 7,
  },
  promoTitle: {
    color: CraveColors.ink,
    fontSize: 20,
    lineHeight: 23,
    fontWeight: '800',
  },
  promoDetail: {
    color: '#65736A',
    fontSize: 10,
    marginTop: 5,
  },
  promoButton: {
    alignSelf: 'flex-start',
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 11,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: CraveColors.white,
  },
  promoButtonText: {
    color: CraveColors.green,
    fontSize: 10,
    fontWeight: '700',
  },
  promoImage: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: '48%',
    height: '100%',
    opacity: 0.94,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: CraveColors.green,
  },
  discountValue: {
    color: CraveColors.white,
    fontSize: 13,
    lineHeight: 15,
    fontWeight: '800',
  },
  discountLabel: {
    color: CraveColors.white,
    fontSize: 8,
    fontWeight: '700',
  },
  dishesSection: {
    marginTop: 26,
  },
  dishesCarousel: {
    gap: 12,
    paddingTop: 13,
    paddingBottom: 4,
  },
  restaurantSection: {
    marginTop: 26,
  },
  sectionCaption: {
    color: CraveColors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  resultCount: {
    color: CraveColors.muted,
    fontSize: 11,
  },
  restaurantList: {
    gap: 12,
    marginTop: 15,
  },
  emptyWrap: {
    marginTop: 15,
  },
  footerTagline: {
    color: '#9AA39C',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 24,
  },
  pressed: {
    opacity: 0.82,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: CraveColors.overlay,
  },
  modalSheet: {
    paddingHorizontal: 21,
    paddingTop: 11,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    backgroundColor: CraveColors.background,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 37,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4DAD5',
    marginBottom: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 19,
    fontWeight: '800',
  },
  modalOptions: {
    gap: 6,
  },
  locationOption: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0ED',
  },
  optionIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F0F2F0',
  },
  optionIconSelected: {
    backgroundColor: CraveColors.greenPale,
  },
  optionCopy: {
    flex: 1,
    gap: 3,
  },
  optionTitle: {
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  optionDetail: {
    color: CraveColors.muted,
    fontSize: 11,
  },
  filterOptions: {
    gap: 15,
  },
  filterLabel: {
    color: CraveColors.muted,
    fontSize: 9,
    fontWeight: '800',
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  sortChip: {
    flex: 1,
    minHeight: 39,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E3E8E3',
    backgroundColor: CraveColors.white,
  },
  sortChipSelected: {
    borderColor: CraveColors.green,
    backgroundColor: CraveColors.greenPale,
  },
  sortText: {
    color: '#59645D',
    fontSize: 11,
    fontWeight: '600',
  },
  sortTextSelected: {
    color: CraveColors.green,
  },
  switchRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EDF0ED',
  },
  applyButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: CraveColors.green,
  },
  applyButtonText: {
    color: CraveColors.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
