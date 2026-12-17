import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartButton } from '@/components/crave/cart-button';
import { EmptyState } from '@/components/crave/empty-state';
import { FoodCard } from '@/components/crave/food-card';
import { RestaurantCard } from '@/components/crave/restaurant-card';
import { ScreenHeader } from '@/components/crave/screen-header';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { allMenuItems, restaurants } from '@/data/restaurants';

type FavTab = 'restaurants' | 'dishes';

export default function FavouritesScreen() {
  const insets = useSafeAreaInsets();
  const {
    favorites,
    toggleFavorite,
    favoriteDishes,
    toggleFavoriteDish,
    addToCart,
    updateMenuItemQuantity,
    getItemQuantity,
  } = useCrave();

  const [activeTab, setActiveTab] = useState<FavTab>('restaurants');

  const savedRestaurants = useMemo(
    () => restaurants.filter((r) => favorites.includes(r.id)),
    [favorites]
  );

  const savedDishes = useMemo(
    () => allMenuItems.filter(({ item }) => favoriteDishes.includes(item.id)),
    [favoriteDishes]
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.page}>
        <ScreenHeader
          title="Favourites"
          subtitle="Your saved kitchens & signature dishes"
          fallbackRoute="/index"
          rightSlot={<CartButton variant="pale" />}
        />

        {/* Segmented Control */}
        <View style={styles.segmentWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'restaurants' }}
            onPress={() => setActiveTab('restaurants')}
            style={[styles.segmentBtn, activeTab === 'restaurants' && styles.segmentBtnActive]}>
            <Text
              style={[
                styles.segmentText,
                activeTab === 'restaurants' && styles.segmentTextActive,
              ]}>
              Restaurants ({savedRestaurants.length})
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'dishes' }}
            onPress={() => setActiveTab('dishes')}
            style={[styles.segmentBtn, activeTab === 'dishes' && styles.segmentBtnActive]}>
            <Text style={[styles.segmentText, activeTab === 'dishes' && styles.segmentTextActive]}>
              Dishes ({savedDishes.length})
            </Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 12 },
          ]}>
          {activeTab === 'restaurants' ? (
            savedRestaurants.length > 0 ? (
              <View style={styles.list}>
                {savedRestaurants.map((restaurant, index) => (
                  <Animated.View
                    key={restaurant.id}
                    entering={FadeInDown.duration(260).delay(index * 45)}>
                    <RestaurantCard
                      variant="discovery"
                      restaurant={restaurant}
                      isFavorite
                      onToggleFavorite={toggleFavorite}
                      onPress={(selected) =>
                        router.push({ pathname: '/restaurant/[id]', params: { id: selected.id } })
                      }
                    />
                  </Animated.View>
                ))}
              </View>
            ) : (
              <EmptyState
                title="No saved restaurants yet"
                subtitle="Tap the heart icon on any restaurant to save it here for quick reordering."
                iosIcon="heart"
                androidIcon="favorite"
                ctaLabel="Explore Restaurants"
                onCtaPress={() => router.navigate('/explore')}
              />
            )
          ) : savedDishes.length > 0 ? (
            <View style={styles.list}>
              {savedDishes.map(({ item, restaurant }, index) => (
                <Animated.View
                  key={item.id}
                  entering={FadeInDown.duration(260).delay(index * 45)}>
                  <FoodCard
                    variant="row"
                    item={item}
                    restaurantName={restaurant.name}
                    quantity={getItemQuantity(restaurant.id, item.id)}
                    isFavorite
                    onToggleFavorite={() => toggleFavoriteDish(item.id)}
                    onPress={() =>
                      router.push({ pathname: '/food/[id]', params: { id: item.id } })
                    }
                    onAdd={() => addToCart(restaurant, item)}
                    onUpdateQuantity={(delta) =>
                      updateMenuItemQuantity(restaurant.id, item.id, delta)
                    }
                  />
                </Animated.View>
              ))}
            </View>
          ) : (
            <EmptyState
              title="No saved dishes yet"
              subtitle="Heart your favourite dishes from any menu to find them easily here."
              iosIcon="heart"
              androidIcon="favorite"
              ctaLabel="Discover Dishes"
              onCtaPress={() => router.navigate('/explore')}
            />
          )}
        </ScrollView>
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
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
    marginBottom: 16,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: CraveColors.green,
  },
  segmentText: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: CraveColors.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  list: {
    gap: 14,
  },
});
