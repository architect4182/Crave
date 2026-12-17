import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { CategoryChips, type ChipOption } from '@/components/crave/category-chips';
import { EmptyState } from '@/components/crave/empty-state';
import { RestaurantCard } from '@/components/crave/restaurant-card';
import { RestaurantSkeletonList } from '@/components/crave/restaurant-skeleton';
import { ScreenHeader } from '@/components/crave/screen-header';
import { SearchBar } from '@/components/crave/search-bar';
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

const FILTER_CHIPS: ChipOption<DiscoveryFilter>[] = [
  { id: 'All', label: 'All', iosIcon: 'sparkles', androidIcon: 'auto_awesome' },
  { id: 'Top Rated', label: 'Top Rated', iosIcon: 'star.fill', androidIcon: 'star' },
  { id: 'Fast Delivery', label: 'Fast Delivery', iosIcon: 'bolt.fill', androidIcon: 'bolt' },
  { id: 'Pure Veg', label: 'Pure Veg', iosIcon: 'leaf.fill', androidIcon: 'eco' },
  { id: 'Offers', label: 'Offers', iosIcon: 'tag.fill', androidIcon: 'local_offer' },
];

const CUISINE_CHIPS: ChipOption<'All' | RestaurantCategory>[] = [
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
  const [activeFilter, setActiveFilter] = useState<DiscoveryFilter>('All');
  const [activeCuisine, setActiveCuisine] = useState<'All' | RestaurantCategory>('All');
  const [activeSort, setActiveSort] = useState<DiscoverySort>('popularity');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 320);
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
    }, 550);
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
      <View style={styles.page}>
        <ScreenHeader
          title="Explore Restaurants"
          subtitle="Discover delicious food near you"
          showBack={false}
          rightSlot={<CartButton variant="pale" />}
        />

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search restaurants or cuisines..."
          accessibilityLabel="Search restaurants by name or cuisine"
        />

        <View style={styles.filtersSection}>
          <CategoryChips
            options={FILTER_CHIPS}
            selected={activeFilter}
            onSelect={setActiveFilter}
          />
        </View>

        <View style={styles.cuisinesSection}>
          <CategoryChips
            compact
            options={CUISINE_CHIPS}
            selected={activeCuisine}
            onSelect={setActiveCuisine}
          />
        </View>

        <View style={styles.toolbarRow}>
          <View style={styles.resultsMeta}>
            <Text style={styles.resultsCount}>
              {isLoading || isRefreshing
                ? 'Finding restaurants...'
                : `${filteredRestaurants.length} ${
                    filteredRestaurants.length === 1 ? 'restaurant' : 'restaurants'
                  }`}
            </Text>
            {hasActiveControls && !isLoading && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset filters and search"
                onPress={handleResetFilters}
                hitSlop={6}>
                <Text style={styles.resetText}>Reset</Text>
              </Pressable>
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Sort restaurants, currently ${activeSortConfig.label}`}
            onPress={() => setSortModalVisible(true)}
            style={({ pressed }) => [
              styles.sortButton,
              activeSort !== 'popularity' && styles.sortButtonActive,
              pressed && styles.buttonPressed,
            ]}>
            <SymbolView
              name={{ ios: 'arrow.up.arrow.down', android: 'swap_vert', web: 'swap_vert' }}
              tintColor={CraveColors.green}
              size={14}
            />
            <Text style={styles.sortButtonText} numberOfLines={1}>
              {activeSortConfig.label}
            </Text>
            <SymbolView
              name={{
                ios: 'chevron.down',
                android: 'keyboard_arrow_down',
                web: 'keyboard_arrow_down',
              }}
              tintColor={CraveColors.inkSecondary}
              size={14}
            />
          </Pressable>
        </View>

        {isLoading || isRefreshing ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}>
            <RestaurantSkeletonList count={3} />
          </ScrollView>
        ) : (
          <FlatList
            data={filteredRestaurants}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.listContent,
              filteredRestaurants.length === 0 && styles.emptyListContainer,
            ]}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={CraveColors.green}
                colors={[CraveColors.green]}
              />
            }
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInDown.duration(300).delay(Math.min(index, 5) * 45)}
                layout={LinearTransition.springify().damping(18).stiffness(180)}>
                <RestaurantCard
                  variant="discovery"
                  restaurant={item}
                  isFavorite={favorites.includes(item.id)}
                  onToggleFavorite={toggleFavorite}
                  onPress={handleOpenRestaurant}
                />
              </Animated.View>
            )}
            ListEmptyComponent={
              <Animated.View entering={FadeIn.duration(260)}>
                <EmptyState
                  title="No restaurants found"
                  subtitle={
                    query.trim().length > 0
                      ? `We couldn't find matches for "${query.trim()}" with the selected filters.`
                      : 'No restaurants currently match your active filters.'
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

      <Modal
        animationType="slide"
        transparent
        visible={sortModalVisible}
        onRequestClose={() => setSortModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sort options"
            onPress={() => setSortModalVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) + 16 }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Sort restaurants</Text>
                <Text style={styles.modalSubtitle}>Choose how results are ordered</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close sort options"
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
                      pressed && styles.buttonPressed,
                    ]}>
                    <View style={styles.sortRowCopy}>
                      <Text style={[styles.sortRowTitle, selected && styles.sortRowTitleSelected]}>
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
    backgroundColor: CraveColors.background,
  },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  filtersSection: {
    marginTop: 12,
  },
  cuisinesSection: {
    marginTop: 8,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 10,
    gap: 10,
  },
  resultsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultsCount: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  resetText: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '700',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
    maxWidth: 185,
  },
  sortButtonActive: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.greenBorder,
  },
  sortButtonText: {
    color: CraveColors.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    gap: 15,
    paddingTop: 2,
    paddingBottom: 24,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.82,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: CraveColors.overlay,
  },
  modalSheet: {
    backgroundColor: CraveColors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 11,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4DAD5',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 19,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.white,
  },
  sortList: {
    gap: 9,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  sortRowSelected: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.green,
  },
  sortRowCopy: {
    flex: 1,
  },
  sortRowTitle: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  sortRowTitleSelected: {
    color: CraveColors.greenDark,
  },
  sortRowDesc: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 2,
  },
  radioOuter: {
    width: 20,
    height: 20,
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
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: CraveColors.green,
  },
});
