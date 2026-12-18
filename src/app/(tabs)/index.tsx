import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { EmptyState } from '@/components/crave/empty-state';
import { HomeRefreshLoader } from '@/components/crave/home-refresh-loader';
import { RestaurantCard } from '@/components/crave/restaurant-card';
import { TabScreenTransition } from '@/components/crave/tab-screen-transition';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { allMenuItems, restaurants } from '@/data/restaurants';
import type { RestaurantCategory, RestaurantSort } from '@/types/restaurant';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

const HOME_COLORS = {
  primary: '#00633A',
  primaryContainer: '#1B7D4E',
  onPrimaryContainer: '#C3FFD6',
  primarySoft: '#C1FFD4',
  inversePrimary: '#7ED9A2',
  secondary: '#865300',
  secondaryContainer: '#FDAA3B',
  onSecondaryContainer: '#472A00',
  secondarySoft: '#FFEEDF',
  background: '#F6FBF4',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EE',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  inverseSurface: '#2D322D',
  inverseOnSurface: '#EEF2EB',
  inverseMuted: '#BEC9BF',
} as const;

const CATEGORY_OPTIONS: {
  id: 'All' | RestaurantCategory;
  label: string;
  imageUrl?: string;
}[] = [
  { id: 'All', label: 'All' },
  {
    id: 'Pizza',
    label: 'Pizza',
    imageUrl: restaurants.find((r) => r.category === 'Pizza')?.menu[0]?.imageUrl,
  },
  {
    id: 'Burgers',
    label: 'Burgers',
    imageUrl: restaurants.find((r) => r.category === 'Burgers')?.menu[0]?.imageUrl,
  },
  {
    id: 'Indian',
    label: 'Indian',
    imageUrl: restaurants.find((r) => r.category === 'Indian')?.menu[0]?.imageUrl,
  },
  {
    id: 'Healthy',
    label: 'Healthy',
    imageUrl: restaurants.find((r) => r.category === 'Healthy')?.menu[0]?.imageUrl,
  },
];

let hasDoneInitialHomeRefresh = false;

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
    orders,
    vegModeOnly,
  } = useCrave();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [category, setCategory] = useState<'All' | RestaurantCategory>('All');
  const [modal, setModal] = useState<'location' | 'filter' | null>(null);
  const [sort, setSort] = useState<RestaurantSort>('recommended');
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [restaurantsOffset, setRestaurantsOffset] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshRotation = useSharedValue(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (!hasDoneInitialHomeRefresh) {
      hasDoneInitialHomeRefresh = true;
      setIsRefreshing(true);
      refreshTimeoutRef.current = setTimeout(() => {
        setIsRefreshing(false);
      }, 4900);
    }
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isRefreshing) {
      refreshRotation.value = 0;
      refreshRotation.value = withRepeat(
        withTiming(360, { duration: 750, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      refreshRotation.value = withTiming(0, { duration: 180 });
    }
  }, [isRefreshing, refreshRotation]);

  const refreshIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${refreshRotation.value}deg` }],
  }));

  function handleRefresh() {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    setIsRefreshing(true);
    refreshTimeoutRef.current = setTimeout(() => {
      setIsRefreshing(false);
    }, 1800);
  }

  const firstName = profile.name.trim().split(' ')[0] || 'Alex';
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const activeOrder = useMemo(
    () => orders.find((order) => order.status !== 'delivered'),
    [orders]
  );
  const cravePoints = useMemo(() => orders.length * 140 + 180, [orders.length]);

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
    const filtered = allMenuItems.filter(({ item, restaurant }) => {
      if (!item.isRecommended) return false;
      if (vegModeOnly && !item.isVeg) return false;
      if (category !== 'All' && restaurant.category !== category) return false;
      if (
        normalizedQuery &&
        !`${item.name} ${restaurant.name} ${restaurant.cuisine} ${restaurant.category}`
          .toLocaleLowerCase()
          .includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });
    return category === 'All' && !normalizedQuery ? filtered.slice(0, 4) : filtered;
  }, [vegModeOnly, category, normalizedQuery]);

  const dishPairs = useMemo(() => {
    const pairs: (typeof recommendedDishes)[] = [];
    for (let i = 0; i < recommendedDishes.length; i += 2) {
      pairs.push(recommendedDishes.slice(i, i + 2));
    }
    return pairs;
  }, [recommendedDishes]);

  function exploreRestaurants() {
    setCategory('All');
    scrollRef.current?.scrollTo({ y: restaurantsOffset, animated: true });
  }

  const filterActive = freeDeliveryOnly || sort !== 'recommended';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={HOME_COLORS.primary}
              colors={[HOME_COLORS.primary]}
            />
          }>
          <View style={styles.page}>
            {/* Top Delivery Bar */}
            <View style={styles.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delivery location: ${selectedAddress.addressLine}`}
                onPress={() => setModal('location')}
                style={({ pressed }) => [styles.locationPill, pressed && styles.pressed]}>
                <View style={styles.locationIconCircle}>
                  <SymbolView
                    name={{ ios: 'location.fill', android: 'location_on', web: 'location_on' }}
                    tintColor={HOME_COLORS.primary}
                    size={16}
                  />
                </View>
                <View style={styles.locationCopy}>
                  <Text style={styles.deliverEyebrow}>DELIVER TO</Text>
                  <Text style={styles.locationTitle} numberOfLines={1}>
                    {selectedAddress.label === 'Home' ? 'Home · Brooklyn' : selectedAddress.label}
                  </Text>
                </View>
                <SymbolView
                  name={{
                    ios: 'chevron.down',
                    android: 'keyboard_arrow_down',
                    web: 'keyboard_arrow_down',
                  }}
                  tintColor={HOME_COLORS.onSurfaceVariant}
                  size={18}
                />
              </Pressable>

              <CartButton variant="pill" />
            </View>

            {/* Editorial Greeting + Pill Search */}
            <View style={styles.greetingSection}>
              <View style={styles.greetingCopy}>
                <Text style={styles.greetingEyebrow}>
                  GOOD EVENING, {firstName.toUpperCase()}
                </Text>
                <Text style={styles.headline}>What are you craving today?</Text>
              </View>

              <View style={styles.searchRow}>
                <View style={[styles.searchPill, searchFocused && styles.searchPillFocused]}>
                  <SymbolView
                    name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                    tintColor={
                      searchFocused || query.length > 0
                        ? HOME_COLORS.primary
                        : HOME_COLORS.onSurfaceVariant
                    }
                    size={19}
                  />
                  <TextInput
                    accessibilityLabel="Search food and restaurants"
                    placeholder="Dishes, restaurants, cuisines"
                    placeholderTextColor={HOME_COLORS.onSurfaceVariant}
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
                  accessibilityLabel="Filter results"
                  onPress={() => setModal('filter')}
                  style={({ pressed }) => [
                    styles.filterCircleBtn,
                    filterActive && styles.filterCircleBtnActive,
                    pressed && styles.pressed,
                  ]}>
                  <SymbolView
                    name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
                    tintColor={CraveColors.white}
                    size={20}
                  />
                </Pressable>
              </View>
            </View>

            {/* Explore Categories Pills */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Explore categories</Text>
                <View style={styles.sectionActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Refresh home feed"
                    onPress={handleRefresh}
                    hitSlop={6}
                    style={({ pressed }) => [styles.refreshIconBtn, pressed && styles.pressed]}>
                    <Animated.View style={refreshIconStyle}>
                      <SymbolView
                        name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                        tintColor={HOME_COLORS.primary}
                        size={14}
                      />
                    </Animated.View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.navigate('/explore')}
                    hitSlop={6}>
                    <Text style={styles.seeAllLink}>See all</Text>
                  </Pressable>
                </View>
              </View>

              {isRefreshing ? (
                <HomeRefreshLoader />
              ) : (
              <View style={styles.categoryTileGrid} accessibilityRole="tablist">
                {CATEGORY_OPTIONS.map((option) => {
                  const selected = option.id === category;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setCategory(option.id)}
                      style={({ pressed }) => [
                        styles.catTile,
                        selected && styles.catTileSelected,
                        pressed && styles.pressed,
                      ]}>
                      {option.imageUrl ? (
                        <View style={styles.catTileImgWrap}>
                          <Image
                            source={option.imageUrl}
                            style={styles.catTileImg}
                            contentFit="cover"
                            transition={200}
                            accessibilityLabel={option.label}
                          />
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.catTileIconCircle,
                            selected && styles.catTileIconCircleSelected,
                          ]}>
                          <SymbolView
                            name={{ ios: 'fork.knife', android: 'restaurant_menu', web: 'restaurant_menu' }}
                            tintColor={selected ? CraveColors.white : HOME_COLORS.primary}
                            size={19}
                          />
                        </View>
                      )}
                      <Text
                        numberOfLines={1}
                        style={[styles.catTileText, selected && styles.catTileTextSelected]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              )}
            </View>

            {!isRefreshing && (
            <>
            {/* Editorial Bento Promo Card */}
            <Animated.View entering={FadeInDown.duration(360)} style={styles.promoCard}>
              <View style={styles.promoCopyCol}>
                <View style={styles.promoTextStack}>
                  <Text style={styles.promoEyebrow}>A LITTLE SOMETHING ON US</Text>
                  <Text style={styles.promoTitle}>30% off your first order</Text>
                  <Text style={styles.promoSub}>
                    Code <Text style={styles.promoCodeMono}>CRAVE30</Text> in cart
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={exploreRestaurants}
                  style={({ pressed }) => [styles.promoCta, pressed && styles.pressed]}>
                  <Text style={styles.promoCtaText}>Order now</Text>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    tintColor={HOME_COLORS.onSurface}
                    size={16}
                  />
                </Pressable>
              </View>

              <View style={styles.promoMediaCol}>
                <Image
                  source="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=85"
                  style={styles.promoImage}
                  contentFit="cover"
                  transition={250}
                  accessibilityLabel="Artisan sourdough margherita pizza"
                />
                <View style={styles.promoBadge}>
                  <Text style={styles.promoBadgeText}>30% OFF</Text>
                </View>
              </View>
            </Animated.View>

            {/* Live Order & Green Club Bento Strip */}
            <View style={styles.bentoStrip}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  activeOrder
                    ? router.push({
                        pathname: '/order-tracking/[id]',
                        params: { id: activeOrder.id },
                      })
                    : router.navigate('/orders')
                }
                style={({ pressed }) => [styles.stripLiveCard, pressed && styles.pressed]}>
                <View style={styles.stripLiveTop}>
                  <View style={styles.stripLiveBadge}>
                    <View style={styles.stripLiveDot} />
                    <Text style={styles.stripLiveBadgeText}>
                      {activeOrder ? 'LIVE' : 'ORDERS'}
                    </Text>
                  </View>
                  <Text style={styles.stripLiveEta}>
                    {activeOrder ? `~${activeOrder.estimatedMinutes} min` : `${orders.length} past`}
                  </Text>
                </View>

                <View style={styles.stripLiveCopy}>
                  <Text style={styles.stripLiveTitle} numberOfLines={1}>
                    {activeOrder ? activeOrder.restaurantName : 'Crave History'}
                  </Text>
                  <Text style={styles.stripLiveSub} numberOfLines={1}>
                    {activeOrder
                      ? `Courier ${activeOrder.courierName} en route`
                      : 'Tap to reorder favourites'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.navigate('/profile')}
                style={({ pressed }) => [styles.stripRewardsCard, pressed && styles.pressed]}>
                <View style={styles.stripRewardsIcons}>
                  <SymbolView
                    name={{
                      ios: 'rosette',
                      android: 'workspace_premium',
                      web: 'workspace_premium',
                    }}
                    tintColor={HOME_COLORS.secondary}
                    size={20}
                  />
                  <SymbolView
                    name={{ ios: 'arrow.up.right', android: 'arrow_outward', web: 'arrow_outward' }}
                    tintColor={HOME_COLORS.secondary}
                    size={16}
                  />
                </View>

                <View style={styles.stripRewardsCopy}>
                  <Text style={styles.stripRewardsTitle} numberOfLines={1}>
                    {cravePoints} pts
                  </Text>
                  <Text style={styles.stripRewardsSub} numberOfLines={1}>
                    2× Green Club
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Recommended Dishes Bento Grid */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeading}>
                <View>
                  <Text style={styles.dishesTitle}>Recommended dishes</Text>
                  <Text style={styles.sectionCaption}>Chef picks & local favourites</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/favourites')}
                  hitSlop={6}>
                  <Text style={styles.seeAllLink}>Favourites</Text>
                </Pressable>
              </View>

              {dishPairs.length > 0 ? (
                <View style={styles.dishGrid}>
                  {dishPairs.map((pair, rowIdx) => (
                    <View key={`row-${rowIdx}`} style={styles.dishGridRow}>
                      {pair.map(({ item, restaurant }) => {
                        const qty = getItemQuantity(restaurant.id, item.id);
                        const saved = isFavoriteDish(item.id);
                        return (
                          <Pressable
                            key={item.id}
                            accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
                            accessibilityLabel={`${item.name}, $${item.price.toFixed(2)}`}
                            onPress={() =>
                              router.push({ pathname: '/food/[id]', params: { id: item.id } })
                            }
                            style={({ pressed }) => [styles.dishCard, pressed && styles.pressed]}>
                            <View style={styles.dishImageWrap}>
                              <Image
                                source={item.imageUrl}
                                style={styles.dishImage}
                                contentFit="cover"
                                transition={220}
                                accessibilityLabel={item.name}
                              />
                              {item.isPopular && (
                                <View style={styles.dishBestsellerBadge}>
                                  <Text style={styles.dishBestsellerText}>Bestseller</Text>
                                </View>
                              )}
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={
                                  saved
                                    ? `Remove ${item.name} from favourites`
                                    : `Save ${item.name} to favourites`
                                }
                                hitSlop={6}
                                onPress={(event) => {
                                  event.stopPropagation();
                                  toggleFavoriteDish(item.id);
                                }}
                                style={({ pressed }) => [
                                  styles.dishFavBtn,
                                  pressed && styles.pressed,
                                ]}>
                                <SymbolView
                                  name={{
                                    ios: saved ? 'heart.fill' : 'heart',
                                    android: saved ? 'favorite' : 'favorite_border',
                                    web: saved ? 'favorite' : 'favorite_border',
                                  }}
                                  tintColor={
                                    saved ? HOME_COLORS.primary : HOME_COLORS.onSurfaceVariant
                                  }
                                  size={17}
                                />
                              </Pressable>

                              <View style={styles.dishRatingPill}>
                                <SymbolView
                                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                                  tintColor={HOME_COLORS.secondary}
                                  size={13}
                                />
                                <Text style={styles.dishRatingText}>
                                  {restaurant.rating.toFixed(1)}
                                </Text>
                              </View>
                            </View>

                            <View style={styles.dishBody}>
                              <View style={styles.dishCopy}>
                                <Text style={styles.dishName} numberOfLines={1}>
                                  {item.name}
                                </Text>
                                <Text style={styles.dishMeta} numberOfLines={1}>
                                  {restaurant.name} · {item.calories ?? `${restaurant.deliveryMinutes}m`}
                                </Text>
                              </View>

                              <View style={styles.dishFooter}>
                                <Text style={styles.dishPrice}>${item.price.toFixed(2)}</Text>
                                {qty === 0 ? (
                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={`Add ${item.name} to cart`}
                                    onPress={(event) => {
                                      event.stopPropagation();
                                      addToCart(restaurant, item);
                                    }}
                                    style={({ pressed }) => [
                                      styles.dishAddBtn,
                                      pressed && styles.pressed,
                                    ]}>
                                    <SymbolView
                                      name={{ ios: 'plus', android: 'add', web: 'add' }}
                                      tintColor={HOME_COLORS.primary}
                                      size={18}
                                    />
                                  </Pressable>
                                ) : (
                                  <View style={styles.dishStepper}>
                                    <Pressable
                                      accessibilityRole="button"
                                      accessibilityLabel={`Remove one ${item.name}`}
                                      onPress={(event) => {
                                        event.stopPropagation();
                                        updateMenuItemQuantity(restaurant.id, item.id, -1);
                                      }}
                                      hitSlop={4}
                                      style={styles.dishStepTouch}>
                                      <SymbolView
                                        name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                                        tintColor={CraveColors.white}
                                        size={13}
                                      />
                                    </Pressable>
                                    <Text style={styles.dishStepQty}>{qty}</Text>
                                    <Pressable
                                      accessibilityRole="button"
                                      accessibilityLabel={`Add one more ${item.name}`}
                                      onPress={(event) => {
                                        event.stopPropagation();
                                        updateMenuItemQuantity(restaurant.id, item.id, 1);
                                      }}
                                      hitSlop={4}
                                      style={styles.dishStepTouch}>
                                      <SymbolView
                                        name={{ ios: 'plus', android: 'add', web: 'add' }}
                                        tintColor={CraveColors.white}
                                        size={13}
                                      />
                                    </Pressable>
                                  </View>
                                )}
                              </View>
                            </View>
                          </Pressable>
                        );
                      })}
                      {pair.length === 1 && <View style={styles.dishCardPlaceholder} />}
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            {/* Popular Restaurants */}
            <View
              onLayout={(event) => setRestaurantsOffset(event.nativeEvent.layout.y)}
              style={styles.sectionBlock}>
              <View style={styles.sectionHeading}>
                <View>
                  <Text style={styles.dishesTitle}>Popular near you</Text>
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
                      entering={FadeInDown.duration(320).delay(Math.min(index, 4) * 45)}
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
            </>
            )}
          </View>
        </ScrollView>

        {/* Location & Filter Modals */}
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
                            name={{
                              ios: 'mappin.and.ellipse',
                              android: 'location_on',
                              web: 'location_on',
                            }}
                            tintColor={selected ? HOME_COLORS.primary : CraveColors.muted}
                            size={18}
                          />
                        </View>
                        <View style={styles.optionCopy}>
                          <Text style={styles.optionTitle}>{item.label}</Text>
                          <Text style={styles.optionDetail}>{item.addressLine}</Text>
                        </View>
                        {selected && (
                          <SymbolView
                            name={{
                              ios: 'checkmark.circle.fill',
                              android: 'check_circle',
                              web: 'check_circle',
                            }}
                            tintColor={HOME_COLORS.primary}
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
                    {(
                      [
                        ['recommended', 'Recommended'],
                        ['rating', 'Top rated'],
                        ['delivery', 'Fastest'],
                      ] as const
                    ).map(([value, label]) => {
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
                    <View style={styles.switchCopy}>
                      <Text style={styles.optionTitle}>Free delivery</Text>
                      <Text style={styles.optionDetail}>
                        Only show restaurants with no delivery fee
                      </Text>
                    </View>
                    <Switch
                      accessibilityLabel="Only show free delivery restaurants"
                      value={freeDeliveryOnly}
                      onValueChange={setFreeDeliveryOnly}
                      trackColor={{ false: '#D9DFDA', true: '#8AC9A5' }}
                      thumbColor={freeDeliveryOnly ? HOME_COLORS.primary : '#F6F7F6'}
                    />
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setModal(null)}
                    style={styles.applyButton}>
                    <Text style={styles.applyButtonText}>
                      Show {visibleRestaurants.length} places
                    </Text>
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
    backgroundColor: HOME_COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 112,
  },
  page: {
    width: '100%',
    maxWidth: 672,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },

  /* Top Delivery Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 4,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: HOME_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: HOME_COLORS.outlineBorder,
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
    maxWidth: '78%',
  },
  locationIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HOME_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  locationCopy: {
    flexShrink: 1,
  },
  deliverEyebrow: {
    color: HOME_COLORS.onSurfaceVariant,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  locationTitle: {
    color: HOME_COLORS.onSurface,
    fontSize: 13.5,
    fontWeight: '700',
  },

  /* Greeting & Search */
  greetingSection: {
    gap: 12,
    paddingTop: 2,
  },
  greetingCopy: {
    gap: 3,
  },
  greetingEyebrow: {
    color: HOME_COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  headline: {
    color: HOME_COLORS.onSurface,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.45,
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
    backgroundColor: HOME_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: HOME_COLORS.outlineBorder,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  searchPillFocused: {
    borderColor: HOME_COLORS.primary,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 40,
    paddingVertical: 0,
    color: HOME_COLORS.onSurface,
    fontSize: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, unknown>) : {}),
  },
  filterCircleBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: HOME_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    shadowColor: '#003820',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  filterCircleBtnActive: {
    backgroundColor: HOME_COLORS.primaryContainer,
    borderWidth: 2,
    borderColor: HOME_COLORS.inversePrimary,
  },

  /* Categories */
  sectionBlock: {
    gap: 10,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    color: HOME_COLORS.onSurface,
    fontSize: 16,
    fontWeight: '700',
  },
  dishesTitle: {
    color: HOME_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionCaption: {
    color: HOME_COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 1,
  },
  seeAllLink: {
    color: HOME_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  resultCount: {
    color: HOME_COLORS.onSurfaceVariant,
    fontSize: 12.5,
    fontWeight: '600',
  },
  categoryTileGrid: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  catTile: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 20,
    backgroundColor: HOME_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: HOME_COLORS.outlineBorder,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  catTileSelected: {
    backgroundColor: HOME_COLORS.primary,
    borderColor: HOME_COLORS.primary,
  },
  catTileIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: HOME_COLORS.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTileIconCircleSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  catTileImgWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: HOME_COLORS.surfaceLow,
  },
  catTileImg: {
    width: 42,
    height: 42,
  },
  catTileText: {
    color: HOME_COLORS.onSurface,
    fontSize: 11,
    fontWeight: '600',
  },
  catTileTextSelected: {
    color: CraveColors.white,
  },

  /* Editorial Bento Promo Card */
  promoCard: {
    flexDirection: 'row',
    borderRadius: 24,
    backgroundColor: HOME_COLORS.primary,
    overflow: 'hidden',
    minHeight: 176,
    shadowColor: '#003820',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  promoCopyCol: {
    flex: 7,
    padding: 16,
    justifyContent: 'space-between',
    gap: 12,
  },
  promoTextStack: {
    gap: 4,
  },
  promoEyebrow: {
    color: HOME_COLORS.onPrimaryContainer,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  promoTitle: {
    color: CraveColors.white,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  promoSub: {
    color: HOME_COLORS.onPrimaryContainer,
    fontSize: 12,
  },
  promoCodeMono: {
    fontWeight: '700',
    color: CraveColors.white,
  },
  promoCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: HOME_COLORS.inversePrimary,
  },
  promoCtaText: {
    color: HOME_COLORS.onSurface,
    fontSize: 13.5,
    fontWeight: '700',
  },
  promoMediaCol: {
    flex: 5,
    position: 'relative',
    minHeight: 176,
    overflow: 'hidden',
    backgroundColor: HOME_COLORS.primaryContainer,
  },
  promoImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  promoBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: HOME_COLORS.secondaryContainer,
  },
  promoBadgeText: {
    color: HOME_COLORS.onSecondaryContainer,
    fontSize: 11,
    fontWeight: '800',
  },

  /* Live Order & Green Club Bento Strip */
  bentoStrip: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'stretch',
  },
  stripLiveCard: {
    flex: 7,
    borderRadius: 24,
    backgroundColor: HOME_COLORS.inverseSurface,
    padding: 14,
    justifyContent: 'space-between',
    gap: 10,
    shadowColor: '#181D19',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  stripLiveTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  stripLiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: HOME_COLORS.primaryContainer,
  },
  stripLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: HOME_COLORS.inversePrimary,
  },
  stripLiveBadgeText: {
    color: HOME_COLORS.onPrimaryContainer,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  stripLiveEta: {
    color: HOME_COLORS.inversePrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  stripLiveCopy: {
    gap: 1,
  },
  stripLiveTitle: {
    color: HOME_COLORS.inverseOnSurface,
    fontSize: 15.5,
    fontWeight: '700',
  },
  stripLiveSub: {
    color: HOME_COLORS.inverseMuted,
    fontSize: 12,
  },
  stripRewardsCard: {
    flex: 5,
    borderRadius: 24,
    backgroundColor: HOME_COLORS.secondarySoft,
    borderWidth: 1,
    borderColor: 'rgba(253, 170, 59, 0.42)',
    padding: 14,
    justifyContent: 'space-between',
    gap: 10,
  },
  stripRewardsIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stripRewardsCopy: {
    gap: 1,
  },
  stripRewardsTitle: {
    color: HOME_COLORS.onSecondaryContainer,
    fontSize: 15.5,
    fontWeight: '700',
  },
  stripRewardsSub: {
    color: HOME_COLORS.secondary,
    fontSize: 12,
  },

  /* Recommended Dishes 2-col Bento Grid */
  dishGrid: {
    gap: 12,
  },
  dishGridRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'stretch',
  },
  dishCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: HOME_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: HOME_COLORS.outlineBorder,
    overflow: 'hidden',
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  dishCardPlaceholder: {
    flex: 1,
  },
  dishImageWrap: {
    position: 'relative',
    height: 126,
    overflow: 'hidden',
    backgroundColor: HOME_COLORS.surfaceLow,
  },
  dishImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  dishBestsellerBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: HOME_COLORS.primarySoft,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  dishBestsellerText: {
    color: HOME_COLORS.primary,
    fontSize: 10.5,
    fontWeight: '700',
  },
  dishFavBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  dishRatingPill: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  dishRatingText: {
    color: HOME_COLORS.onSurface,
    fontSize: 11,
    fontWeight: '700',
  },
  dishBody: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
    gap: 8,
  },
  dishCopy: {
    gap: 2,
  },
  dishName: {
    color: HOME_COLORS.onSurface,
    fontSize: 15,
    fontWeight: '700',
  },
  dishMeta: {
    color: HOME_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  dishFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  dishPrice: {
    color: HOME_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  dishAddBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: HOME_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dishStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: HOME_COLORS.primary,
  },
  dishStepTouch: {
    padding: 2,
  },
  dishStepQty: {
    color: CraveColors.white,
    fontSize: 12.5,
    fontWeight: '800',
    minWidth: 12,
    textAlign: 'center',
  },

  /* Popular Near You */
  sectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  refreshIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HOME_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restaurantList: {
    gap: 12,
  },
  emptyWrap: {
    paddingTop: 8,
  },
  pressed: {
    opacity: 0.82,
  },

  /* Modals */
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
    marginBottom: 12,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 19,
    fontWeight: '700',
  },
  modalOptions: {
    gap: 8,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CraveColors.border,
    backgroundColor: '#FAFBF9',
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EEF2EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconSelected: {
    backgroundColor: HOME_COLORS.primarySoft,
  },
  optionCopy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    color: CraveColors.ink,
    fontSize: 14.5,
    fontWeight: '700',
  },
  optionDetail: {
    color: CraveColors.muted,
    fontSize: 12.5,
  },
  filterOptions: {
    gap: 14,
  },
  filterLabel: {
    color: CraveColors.muted,
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: CraveColors.border,
    backgroundColor: '#FAFBF9',
  },
  sortChipSelected: {
    backgroundColor: HOME_COLORS.primary,
    borderColor: HOME_COLORS.primary,
  },
  sortText: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  sortTextSelected: {
    color: CraveColors.white,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchCopy: {
    flex: 1,
  },
  applyButton: {
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: HOME_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    color: CraveColors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
