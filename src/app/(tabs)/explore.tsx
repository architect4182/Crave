import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { EmptyState } from '@/components/crave/empty-state';
import { RestaurantSkeletonList } from '@/components/crave/restaurant-skeleton';
import { TabScreenTransition } from '@/components/crave/tab-screen-transition';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { restaurants } from '@/data/restaurants';
import type {
  DiscoveryFilter,
  DiscoverySort,
  Restaurant,
  RestaurantCategory,
} from '@/types/restaurant';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

const EXPLORE_COLORS = {
  primary: '#00633A',
  primaryContainer: '#1B7D4E',
  onPrimaryContainer: '#C3FFD6',
  primarySoft: '#C1FFD4',
  inversePrimary: '#7ED9A2',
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
  inverseSurface: '#2D322D',
  inverseOnSurface: '#EEF2EB',
  inverseMuted: '#BEC9BF',
  inverseDivider: 'rgba(190, 201, 191, 0.22)',
} as const;

const FILTER_CHIPS: {
  id: DiscoveryFilter;
  label: string;
  iosIcon: NonNullable<PlatformSymbol['ios']>;
  androidIcon: NonNullable<PlatformSymbol['android']>;
  iconColor?: string;
}[] = [
  { id: 'All', label: 'All', iosIcon: 'sparkles', androidIcon: 'auto_awesome' },
  {
    id: 'Top Rated',
    label: 'Top Rated',
    iosIcon: 'star.fill',
    androidIcon: 'star',
    iconColor: EXPLORE_COLORS.secondary,
  },
  { id: 'Fast Delivery', label: 'Fast', iosIcon: 'bolt.fill', androidIcon: 'bolt' },
  { id: 'Pure Veg', label: 'Pure Veg', iosIcon: 'leaf.fill', androidIcon: 'eco' },
  { id: 'Offers', label: 'Offers', iosIcon: 'tag.fill', androidIcon: 'local_offer' },
];

const CUISINE_CHIPS: { id: 'All' | RestaurantCategory; label: string }[] = [
  { id: 'All', label: 'All Cuisines' },
  { id: 'Pizza', label: 'Pizza' },
  { id: 'Burgers', label: 'Burgers' },
  { id: 'Indian', label: 'Indian' },
  { id: 'Healthy', label: 'Healthy' },
  { id: 'Desserts', label: 'Desserts' },
];

type SortOptionConfig = {
  id: DiscoverySort;
  label: string;
  description: string;
};

const SORT_OPTIONS: SortOptionConfig[] = [
  { id: 'popularity', label: 'Popularity', description: 'Most ordered & neighbourhood favourites' },
  { id: 'rating', label: 'Rating', description: 'Highest guest ratings first' },
  { id: 'delivery', label: 'Delivery time', description: 'Fastest kitchens to your door' },
  { id: 'cost_asc', label: 'Cost: Low to High', description: 'Most affordable price for two first' },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { favorites, toggleFavorite, vegModeOnly } = useCrave();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeFilter, setActiveFilter] = useState<DiscoveryFilter>('All');
  const [activeCuisine, setActiveCuisine] = useState<'All' | RestaurantCategory>('All');
  const [activeSort, setActiveSort] = useState<DiscoverySort>('popularity');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 280);
    return () => clearTimeout(timer);
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase();

  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((restaurant) => !vegModeOnly || restaurant.isPureVeg)
      .filter((restaurant) => activeCuisine === 'All' || restaurant.category === activeCuisine)
      .filter((restaurant) => {
        if (activeFilter === 'Top Rated') return restaurant.rating >= 4.8;
        if (activeFilter === 'Fast Delivery') return restaurant.deliveryMinutes <= 22;
        if (activeFilter === 'Pure Veg') return restaurant.isPureVeg;
        if (activeFilter === 'Offers') return Boolean(restaurant.offerBadge);
        return true;
      })
      .filter((restaurant) => {
        if (!normalizedQuery) return true;
        return `${restaurant.name} ${restaurant.cuisine} ${restaurant.category}`
          .toLocaleLowerCase()
          .includes(normalizedQuery);
      })
      .sort((first, second) => {
        if (activeSort === 'rating') {
          return second.rating - first.rating || second.reviewCount - first.reviewCount;
        }
        if (activeSort === 'delivery') {
          return first.deliveryMinutes - second.deliveryMinutes;
        }
        if (activeSort === 'cost_asc') {
          return first.priceForTwo - second.priceForTwo;
        }
        return second.popularityScore - first.popularityScore;
      });
  }, [vegModeOnly, activeCuisine, activeFilter, activeSort, normalizedQuery]);

  const activeSortConfig =
    SORT_OPTIONS.find((option) => option.id === activeSort) ?? SORT_OPTIONS[0];

  const hasActiveControls =
    query.trim().length > 0 ||
    activeFilter !== 'All' ||
    activeCuisine !== 'All' ||
    activeSort !== 'popularity';

  function handleOpenRestaurant(restaurant: Restaurant) {
    router.push({ pathname: '/restaurant/[id]', params: { id: restaurant.id } });
  }

  function handleResetFilters() {
    setQuery('');
    setActiveFilter('All');
    setActiveCuisine('All');
    setActiveSort('popularity');
  }

  function handleRefresh() {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  }

  function renderKitchenCard(restaurant: Restaurant, index: number) {
    const favored = favorites.includes(restaurant.id);
    const isFeatured = index === 0;
    const isBogoStyle =
      Boolean(restaurant.offerBadge) && !restaurant.offerBadge?.includes('%');
    const rightBadgeText = restaurant.isPureVeg
      ? 'Pure Veg'
      : restaurant.deliveryMinutes <= 22
        ? 'Fast delivery'
        : restaurant.freeDelivery
          ? 'Free delivery'
          : null;

    return (
      <Animated.View
        entering={FadeInDown.duration(280).delay(Math.min(index, 5) * 40)}
        layout={LinearTransition.springify().damping(18).stiffness(180)}>
        <Pressable
          accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
          accessibilityLabel={`${restaurant.name}, ${restaurant.cuisine}, rated ${restaurant.rating}`}
          onPress={() => handleOpenRestaurant(restaurant)}
          style={({ pressed }) => [
            isFeatured ? styles.featuredCard : styles.kitchenCard,
            pressed && styles.pressed,
          ]}>
          <View style={isFeatured ? styles.featuredMedia : styles.kitchenMedia}>
            <Image
              source={restaurant.imageUrl}
              style={styles.cardImage}
              contentFit="cover"
              transition={240}
              accessibilityLabel={`${restaurant.name} food`}
            />
            {isFeatured && <View pointerEvents="none" style={styles.featuredScrim} />}

            {/* Top-left Offer or Pure Veg Pill */}
            {restaurant.offerBadge ? (
              <View
                style={[
                  styles.topLeftBadge,
                  isBogoStyle ? styles.offerAmberBadge : styles.offerGreenBadge,
                ]}>
                <SymbolView
                  name={{ ios: 'tag.fill', android: 'sell', web: 'sell' }}
                  tintColor={
                    isBogoStyle ? EXPLORE_COLORS.onSecondaryContainer : CraveColors.white
                  }
                  size={13}
                />
                <Text
                  style={[
                    styles.offerBadgeText,
                    isBogoStyle && styles.offerAmberText,
                  ]}>
                  {restaurant.offerBadge}
                </Text>
              </View>
            ) : restaurant.isPureVeg ? (
              <View style={[styles.topLeftBadge, styles.pureVegFloatBadge]}>
                <SymbolView
                  name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
                  tintColor={EXPLORE_COLORS.primary}
                  size={13}
                />
                <Text style={styles.pureVegFloatText}>Pure Veg</Text>
              </View>
            ) : null}

            {/* Top-right Favourite Heart Button */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                favored
                  ? `Remove ${restaurant.name} from favourites`
                  : `Save ${restaurant.name} to favourites`
              }
              hitSlop={8}
              onPress={(event) => {
                event.stopPropagation();
                toggleFavorite(restaurant.id);
              }}
              style={({ pressed }) => [styles.favCircleBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{
                  ios: favored ? 'heart.fill' : 'heart',
                  android: favored ? 'favorite' : 'favorite_border',
                  web: favored ? 'favorite' : 'favorite_border',
                }}
                tintColor={favored ? EXPLORE_COLORS.primary : EXPLORE_COLORS.onSurfaceVariant}
                size={18}
              />
            </Pressable>

            {isFeatured && (
              <View style={styles.featuredTagPill}>
                <Text style={styles.featuredTagText}>FEATURED KITCHEN</Text>
              </View>
            )}
          </View>

          <View style={styles.cardBody}>
            <View style={styles.cardTitleRow}>
              <View style={styles.cardTitleCopy}>
                <Text
                  style={isFeatured ? styles.featuredTitle : styles.kitchenTitle}
                  numberOfLines={1}>
                  {restaurant.name}
                </Text>
                <Text
                  style={isFeatured ? styles.featuredSubtitle : styles.kitchenSubtitle}
                  numberOfLines={1}>
                  {restaurant.cuisine}
                </Text>
              </View>

              <View style={isFeatured ? styles.featuredRatingPill : styles.kitchenRatingPill}>
                <SymbolView
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  tintColor={
                    isFeatured ? EXPLORE_COLORS.secondaryContainer : EXPLORE_COLORS.secondary
                  }
                  size={14}
                />
                <Text
                  style={
                    isFeatured ? styles.featuredRatingText : styles.kitchenRatingText
                  }>
                  {restaurant.rating.toFixed(1)} ({restaurant.reviewCount})
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.cardFooterRow,
                isFeatured && styles.featuredFooterRow,
              ]}>
              <View style={styles.deliveryMetaGroup}>
                <SymbolView
                  name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                  tintColor={
                    isFeatured ? EXPLORE_COLORS.inversePrimary : EXPLORE_COLORS.primary
                  }
                  size={16}
                />
                <Text
                  style={
                    isFeatured ? styles.featuredMetaText : styles.kitchenMetaText
                  }>
                  {restaurant.deliveryMinutes} min · ${restaurant.priceForTwo} for two
                </Text>
              </View>

              {isFeatured && restaurant.freeDelivery ? (
                <View style={styles.featuredDeliveryBadge}>
                  <Text style={styles.featuredDeliveryText}>Free delivery</Text>
                </View>
              ) : !isFeatured && rightBadgeText ? (
                <View style={styles.kitchenDeliveryBadge}>
                  <Text style={styles.kitchenDeliveryText}>{rightBadgeText}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  const listHeader = (
    <View style={styles.controlsWrap}>
      {/* Search + Tune Filter Button */}
      <View style={styles.searchRow}>
        <View style={[styles.searchPill, searchFocused && styles.searchPillFocused]}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            tintColor={
              searchFocused || query.length > 0
                ? EXPLORE_COLORS.primary
                : EXPLORE_COLORS.onSurfaceVariant
            }
            size={19}
          />
          <TextInput
            accessibilityLabel="Search restaurants or cuisines"
            placeholder="Search restaurants or cuisines..."
            placeholderTextColor={EXPLORE_COLORS.onSurfaceVariant}
            returnKeyType="search"
            autoCorrect={false}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={10}
              style={({ pressed }) => pressed && styles.pressed}>
              <SymbolView
                name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
                tintColor="#7E8A80"
                size={18}
              />
            </Pressable>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cuisine and sort options"
          onPress={() => setSortModalVisible(true)}
          style={({ pressed }) => [
            styles.tuneCircleBtn,
            (activeCuisine !== 'All' || activeSort !== 'popularity') && styles.tuneCircleBtnActive,
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            tintColor={CraveColors.white}
            size={20}
          />
        </Pressable>
      </View>

      {/* Unified Discovery Filter Pills */}
      <View style={styles.filterPillsRow}>
        {FILTER_CHIPS.map((chip) => {
          const selected = activeFilter === chip.id;
          return (
            <Pressable
              key={chip.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setActiveFilter(chip.id)}
              style={({ pressed }) => [
                styles.filterPill,
                selected && styles.filterPillSelected,
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{
                  ios: chip.iosIcon,
                  android: chip.androidIcon,
                  web: chip.androidIcon,
                }}
                tintColor={
                  selected
                    ? CraveColors.white
                    : chip.iconColor ?? EXPLORE_COLORS.primary
                }
                size={16}
              />
              <Text style={[styles.filterPillText, selected && styles.filterPillTextSelected]}>
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Results Header */}
      <View style={styles.resultsBar}>
        <View style={styles.resultsLeft}>
          <Text style={styles.resultsCount}>
            {isLoading || isRefreshing
              ? 'Finding kitchens...'
              : `${filteredRestaurants.length} ${
                  filteredRestaurants.length === 1 ? 'local kitchen' : 'local kitchens'
                }`}
          </Text>
          {hasActiveControls && !isLoading && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset filters and search"
              onPress={handleResetFilters}
              hitSlop={6}>
              <Text style={styles.resetLink}>Reset</Text>
            </Pressable>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sort restaurants, currently ${activeSortConfig.label}`}
          onPress={() => setSortModalVisible(true)}
          style={({ pressed }) => [
            styles.sortPillBtn,
            activeSort !== 'popularity' && styles.sortPillBtnActive,
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: 'arrow.up.arrow.down', android: 'swap_vert', web: 'swap_vert' }}
            tintColor={EXPLORE_COLORS.primary}
            size={16}
          />
          <Text style={styles.sortPillText} numberOfLines={1}>
            {activeSortConfig.label}
          </Text>
          <SymbolView
            name={{
              ios: 'chevron.down',
              android: 'keyboard_arrow_down',
              web: 'keyboard_arrow_down',
            }}
            tintColor={EXPLORE_COLORS.onSurfaceVariant}
            size={16}
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
        <View style={styles.page}>
          {/* Editorial Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.headerEyebrow}>CRAVE · BROOKLYN</Text>
              <Text style={styles.headerTitle}>Explore</Text>
            </View>
            <CartButton variant="pill" />
          </View>

          {isLoading || isRefreshing ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}>
              {listHeader}
              <RestaurantSkeletonList count={3} />
            </ScrollView>
          ) : (
            <FlatList
              data={filteredRestaurants}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              ListHeaderComponent={listHeader}
              contentContainerStyle={[
                styles.listContent,
                filteredRestaurants.length === 0 && styles.emptyListContainer,
              ]}
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  onRefresh={handleRefresh}
                  tintColor={EXPLORE_COLORS.primary}
                  colors={[EXPLORE_COLORS.primary]}
                />
              }
              renderItem={({ item, index }) => renderKitchenCard(item, index)}
              ListEmptyComponent={
                <Animated.View entering={FadeIn.duration(260)}>
                  <EmptyState
                    title="No kitchens found"
                    subtitle={
                      query.trim().length > 0
                        ? `We couldn't find matches for "${query.trim()}" with the selected filters.`
                        : 'No kitchens currently match your active filters.'
                    }
                    iosIcon="magnifyingglass"
                    androidIcon="restaurant"
                    ctaLabel="Reset all filters"
                    onCtaPress={handleResetFilters}
                  />
                </Animated.View>
              }
            />
          )}
        </View>

        {/* Cuisine & Sort Modal */}
        <Modal
          animationType="slide"
          transparent
          visible={sortModalVisible}
          onRequestClose={() => setSortModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close filter and sort options"
              onPress={() => setSortModalVisible(false)}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) + 16 }]}>
              <View style={styles.sheetHandle} />
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Cuisines & Sort</Text>
                  <Text style={styles.modalSubtitle}>Tailor how local kitchens appear</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close dialog"
                  onPress={() => setSortModalVisible(false)}
                  hitSlop={10}
                  style={styles.modalCloseBtn}>
                  <SymbolView
                    name={{ ios: 'xmark', android: 'close', web: 'close' }}
                    tintColor={CraveColors.ink}
                    size={18}
                  />
                </Pressable>
              </View>

              <Text style={styles.sheetSectionLabel}>CUISINE</Text>
              <View style={styles.cuisineWrap}>
                {CUISINE_CHIPS.map((cuisine) => {
                  const selected = activeCuisine === cuisine.id;
                  return (
                    <Pressable
                      key={cuisine.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setActiveCuisine(cuisine.id)}
                      style={({ pressed }) => [
                        styles.cuisineChip,
                        selected && styles.cuisineChipSelected,
                        pressed && styles.pressed,
                      ]}>
                      <Text
                        style={[
                          styles.cuisineChipText,
                          selected && styles.cuisineChipTextSelected,
                        ]}>
                        {cuisine.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.sheetSectionLabel, { marginTop: 16 }]}>SORT BY</Text>
              <View style={styles.sortList}>
                {SORT_OPTIONS.map((option) => {
                  const selected = activeSort === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setActiveSort(option.id);
                        setSortModalVisible(false);
                      }}
                      style={({ pressed }) => [
                        styles.sortRow,
                        selected && styles.sortRowSelected,
                        pressed && styles.pressed,
                      ]}>
                      <View style={styles.sortRowCopy}>
                        <Text
                          style={[styles.sortRowTitle, selected && styles.sortRowTitleSelected]}>
                          {option.label}
                        </Text>
                        <Text style={styles.sortRowDesc}>{option.description}</Text>
                      </View>
                      <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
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
    backgroundColor: EXPLORE_COLORS.background,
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
    paddingBottom: 10,
  },
  headerTitleCol: {
    gap: 1,
  },
  headerEyebrow: {
    color: EXPLORE_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  headerTitle: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  /* Controls */
  controlsWrap: {
    gap: 12,
    paddingTop: 2,
    paddingBottom: 6,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchPill: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 15,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: EXPLORE_COLORS.outlineBorder,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  searchPillFocused: {
    borderColor: EXPLORE_COLORS.primary,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 40,
    paddingVertical: 0,
    color: EXPLORE_COLORS.onSurface,
    fontSize: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, unknown>) : {}),
  },
  tuneCircleBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: EXPLORE_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    shadowColor: '#003820',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tuneCircleBtnActive: {
    backgroundColor: EXPLORE_COLORS.primaryContainer,
    borderWidth: 2,
    borderColor: EXPLORE_COLORS.inversePrimary,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: EXPLORE_COLORS.outlineBorder,
  },
  filterPillSelected: {
    backgroundColor: EXPLORE_COLORS.primary,
    borderColor: EXPLORE_COLORS.primary,
  },
  filterPillText: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 13.5,
    fontWeight: '600',
  },
  filterPillTextSelected: {
    color: CraveColors.white,
  },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  resultsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultsCount: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  resetLink: {
    color: EXPLORE_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  sortPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: EXPLORE_COLORS.outlineBorder,
  },
  sortPillBtnActive: {
    borderColor: EXPLORE_COLORS.primary,
    backgroundColor: 'rgba(193, 255, 212, 0.35)',
  },
  sortPillText: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 12,
    fontWeight: '700',
  },

  /* Restaurant List */
  listContent: {
    gap: 16,
    paddingBottom: 112,
  },
  emptyListContainer: {
    flexGrow: 1,
  },

  /* Featured Kitchen Dark Card */
  featuredCard: {
    borderRadius: 24,
    backgroundColor: EXPLORE_COLORS.inverseSurface,
    overflow: 'hidden',
    shadowColor: '#181D19',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  featuredMedia: {
    height: 192,
    position: 'relative',
    overflow: 'hidden',
  },
  featuredScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(24, 29, 25, 0.24)',
  },
  featuredTagPill: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.secondaryContainer,
  },
  featuredTagText: {
    color: EXPLORE_COLORS.onSecondaryContainer,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },

  /* Standard Bento Kitchen Card */
  kitchenCard: {
    borderRadius: 24,
    backgroundColor: EXPLORE_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: EXPLORE_COLORS.outlineBorder,
    overflow: 'hidden',
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  kitchenMedia: {
    height: 176,
    position: 'relative',
    overflow: 'hidden',
  },
  cardImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  topLeftBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  offerGreenBadge: {
    backgroundColor: EXPLORE_COLORS.primary,
  },
  offerAmberBadge: {
    backgroundColor: EXPLORE_COLORS.secondaryContainer,
  },
  offerBadgeText: {
    color: CraveColors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  offerAmberText: {
    color: EXPLORE_COLORS.onSecondaryContainer,
  },
  pureVegFloatBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  pureVegFloatText: {
    color: EXPLORE_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  favCircleBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },

  /* Card Body */
  cardBody: {
    padding: 16,
    gap: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitleCopy: {
    flex: 1,
    gap: 2,
  },
  featuredTitle: {
    color: EXPLORE_COLORS.inverseOnSurface,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  featuredSubtitle: {
    color: EXPLORE_COLORS.inverseMuted,
    fontSize: 12.5,
  },
  kitchenTitle: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.15,
  },
  kitchenSubtitle: {
    color: EXPLORE_COLORS.onSurfaceVariant,
    fontSize: 12.5,
  },
  featuredRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.primaryContainer,
    flexShrink: 0,
  },
  featuredRatingText: {
    color: EXPLORE_COLORS.onPrimaryContainer,
    fontSize: 12,
    fontWeight: '700',
  },
  kitchenRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.surfaceLow,
    flexShrink: 0,
  },
  kitchenRatingText: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 12,
    fontWeight: '700',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: EXPLORE_COLORS.divider,
  },
  featuredFooterRow: {
    borderTopColor: EXPLORE_COLORS.inverseDivider,
  },
  deliveryMetaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featuredMetaText: {
    color: EXPLORE_COLORS.inverseMuted,
    fontSize: 12.5,
  },
  kitchenMetaText: {
    color: EXPLORE_COLORS.onSurfaceVariant,
    fontSize: 12.5,
  },
  featuredDeliveryBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.inversePrimary,
  },
  featuredDeliveryText: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 11,
    fontWeight: '700',
  },
  kitchenDeliveryBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: EXPLORE_COLORS.primarySoft,
  },
  kitchenDeliveryText: {
    color: EXPLORE_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
  },

  /* Bottom Sheet Modal */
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
    maxHeight: '85%',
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
    marginBottom: 14,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 19,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: CraveColors.muted,
    fontSize: 12.5,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: EXPLORE_COLORS.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSectionLabel: {
    color: EXPLORE_COLORS.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  cuisineWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cuisineChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: EXPLORE_COLORS.outlineBorder,
    backgroundColor: EXPLORE_COLORS.surfaceLowest,
  },
  cuisineChipSelected: {
    backgroundColor: EXPLORE_COLORS.primary,
    borderColor: EXPLORE_COLORS.primary,
  },
  cuisineChipText: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 13,
    fontWeight: '600',
  },
  cuisineChipTextSelected: {
    color: CraveColors.white,
  },
  sortList: {
    gap: 8,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: EXPLORE_COLORS.outlineBorder,
    backgroundColor: '#FAFBF9',
  },
  sortRowSelected: {
    borderWidth: 2,
    borderColor: EXPLORE_COLORS.primary,
    backgroundColor: 'rgba(193, 255, 212, 0.25)',
  },
  sortRowCopy: {
    flex: 1,
    gap: 2,
  },
  sortRowTitle: {
    color: EXPLORE_COLORS.onSurface,
    fontSize: 15,
    fontWeight: '700',
  },
  sortRowTitleSelected: {
    color: EXPLORE_COLORS.primary,
  },
  sortRowDesc: {
    color: CraveColors.muted,
    fontSize: 12,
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
    borderColor: EXPLORE_COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: EXPLORE_COLORS.primary,
  },
});
