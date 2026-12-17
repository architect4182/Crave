import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { CraveColors } from '@/constants/crave';
import type { Restaurant } from '@/types/restaurant';

type RestaurantCardProps = {
  restaurant: Restaurant;
  isFavorite: boolean;
  onToggleFavorite: (restaurantId: string) => void;
  onPress?: (restaurant: Restaurant) => void;
  variant?: 'compact' | 'discovery';
};

export function RestaurantCard({
  restaurant,
  isFavorite,
  onToggleFavorite,
  onPress,
  variant = 'compact',
}: RestaurantCardProps) {
  const cardScale = useSharedValue(1);
  const heartScale = useSharedValue(1);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  function handleFavoritePress() {
    heartScale.value = withSequence(
      withSpring(1.26, { damping: 10, stiffness: 320 }),
      withSpring(1, { damping: 12, stiffness: 260 })
    );
    onToggleFavorite(restaurant.id);
  }

  if (variant === 'discovery') {
    return (
      <Animated.View style={cardAnimatedStyle}>
        <Pressable
          accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
          accessibilityLabel={`${restaurant.name}, ${restaurant.cuisine}, rated ${restaurant.rating} from ${restaurant.reviewCount} reviews`}
          onPress={() => onPress?.(restaurant)}
          onPressIn={() => {
            cardScale.value = withSpring(0.985, { damping: 18, stiffness: 300 });
          }}
          onPressOut={() => {
            cardScale.value = withSpring(1, { damping: 16, stiffness: 280 });
          }}
          style={styles.discoveryCard}>
          <View style={styles.discoveryImageWrap}>
            <Image
              source={restaurant.imageUrl}
              style={styles.discoveryImage}
              contentFit="cover"
              transition={250}
              accessibilityLabel={`${restaurant.name} signature dish`}
            />

            <View style={styles.topOverlayRow}>
              {restaurant.offerBadge ? (
                <View style={styles.offerBadge}>
                  <SymbolView
                    name={{ ios: 'tag.fill', android: 'local_offer', web: 'local_offer' }}
                    tintColor={CraveColors.white}
                    size={11}
                  />
                  <Text style={styles.offerBadgeText}>{restaurant.offerBadge}</Text>
                </View>
              ) : (
                <View />
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
                accessibilityState={{ selected: isFavorite }}
                hitSlop={8}
                onPress={(event) => {
                  event.stopPropagation();
                  handleFavoritePress();
                }}
                style={styles.discoveryFavoriteBtn}>
                <Animated.View style={heartAnimatedStyle}>
                  <SymbolView
                    name={{
                      ios: isFavorite ? 'heart.fill' : 'heart',
                      android: isFavorite ? 'favorite' : 'favorite_border',
                      web: isFavorite ? 'favorite' : 'favorite_border',
                    }}
                    tintColor={isFavorite ? CraveColors.green : CraveColors.inkSecondary}
                    size={19}
                  />
                </Animated.View>
              </Pressable>
            </View>

            {restaurant.isPureVeg && (
              <View style={styles.vegPill}>
                <SymbolView
                  name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
                  tintColor={CraveColors.vegGreen}
                  size={11}
                />
                <Text style={styles.vegPillText}>Pure Veg</Text>
              </View>
            )}
          </View>

          <View style={styles.discoveryBody}>
            <View style={styles.discoveryTitleRow}>
              <Text style={styles.discoveryName} numberOfLines={1}>
                {restaurant.name}
              </Text>
              <View style={styles.ratingBadge}>
                <SymbolView
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  tintColor={CraveColors.amber}
                  size={12}
                />
                <Text style={styles.ratingBadgeScore}>{restaurant.rating.toFixed(1)}</Text>
                <Text style={styles.ratingBadgeCount}>({restaurant.reviewCount})</Text>
              </View>
            </View>

            <Text style={styles.discoveryCuisine} numberOfLines={1}>
              {restaurant.cuisine}
            </Text>

            <View style={styles.discoveryDivider} />

            <View style={styles.discoveryFooter}>
              <View style={styles.discoveryMetaGroup}>
                <View style={styles.metaChip}>
                  <SymbolView
                    name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                    tintColor={CraveColors.green}
                    size={13}
                  />
                  <Text style={styles.discoveryMetaText}>{restaurant.deliveryMinutes} min</Text>
                </View>
                <Text style={styles.dot}>·</Text>
                <Text style={styles.discoveryMetaText}>${restaurant.priceForTwo} for two</Text>
              </View>

              {restaurant.freeDelivery && (
                <View style={styles.deliveryTagInline}>
                  <Text style={styles.deliveryText}>Free delivery</Text>
                </View>
              )}
            </View>
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  const compactCard = (
    <View style={styles.card}>
      <Image
        source={restaurant.imageUrl}
        style={styles.image}
        contentFit="cover"
        transition={250}
        accessibilityLabel={`${restaurant.name} restaurant`}
      />
      <View style={styles.details}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
            hitSlop={8}
            onPress={(event) => {
              event.stopPropagation();
              handleFavoritePress();
            }}
            style={styles.favoriteButton}>
            <SymbolView
              name={{ ios: isFavorite ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
              tintColor={isFavorite ? CraveColors.green : CraveColors.muted}
              size={19}
            />
          </Pressable>
        </View>
        <Text style={styles.cuisine} numberOfLines={1}>
          {restaurant.cuisine}
        </Text>
        <View style={styles.metadata}>
          <View style={styles.rating}>
            <SymbolView
              name={{ ios: 'star.fill', android: 'star', web: 'star' }}
              tintColor={CraveColors.amber}
              size={13}
            />
            <Text style={styles.ratingText}>{restaurant.rating.toFixed(1)}</Text>
          </View>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.metaText}>{restaurant.deliveryMinutes} min</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.metaText}>${restaurant.priceForTwo} for two</Text>
        </View>
        {restaurant.freeDelivery && (
          <View style={styles.deliveryTag}>
            <Text style={styles.deliveryText}>Free delivery</Text>
          </View>
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
        onPress={() => onPress(restaurant)}
        style={({ pressed }) => pressed && styles.compactPressed}>
        {compactCard}
      </Pressable>
    );
  }

  return compactCard;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    minHeight: 128,
    padding: 10,
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    gap: 13,
    shadowColor: '#22372A',
    shadowOpacity: 0.055,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  compactPressed: {
    opacity: 0.92,
  },
  image: {
    width: 112,
    minHeight: 108,
    borderRadius: 12,
    backgroundColor: CraveColors.greenPale,
  },
  details: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  favoriteButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuisine: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 1,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: CraveColors.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  metaText: {
    color: CraveColors.muted,
    fontSize: 11,
  },
  dot: {
    color: '#B8BDB9',
    fontSize: 13,
  },
  deliveryTag: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: CraveColors.greenPale,
    borderRadius: 5,
  },
  deliveryText: {
    color: CraveColors.green,
    fontSize: 10,
    fontWeight: '700',
  },
  // Discovery variant
  discoveryCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: CraveColors.border,
    shadowColor: '#1B3425',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  discoveryImageWrap: {
    height: 192,
    width: '100%',
    backgroundColor: CraveColors.greenPale,
    position: 'relative',
  },
  discoveryImage: {
    width: '100%',
    height: '100%',
  },
  topOverlayRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: CraveColors.green,
    shadowColor: '#0E3320',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  offerBadgeText: {
    color: CraveColors.white,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  discoveryFavoriteBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    shadowColor: '#17251C',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  vegPill: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  vegPillText: {
    color: CraveColors.vegGreen,
    fontSize: 10.5,
    fontWeight: '700',
  },
  discoveryBody: {
    paddingHorizontal: 15,
    paddingVertical: 14,
  },
  discoveryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  discoveryName: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: CraveColors.greenPale,
  },
  ratingBadgeScore: {
    color: CraveColors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  ratingBadgeCount: {
    color: CraveColors.inkSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  discoveryCuisine: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  discoveryDivider: {
    height: 1,
    backgroundColor: '#F0F4F1',
    marginVertical: 11,
  },
  discoveryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  discoveryMetaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  discoveryMetaText: {
    color: CraveColors.inkSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  deliveryTagInline: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: CraveColors.greenPale,
    borderRadius: 7,
  },
});
