import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { CraveColors } from '@/constants/crave';
import type { MenuItem } from '@/types/restaurant';

type FoodCardProps = {
  item: MenuItem;
  restaurantName?: string;
  quantity: number;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onPress: () => void;
  onAdd: () => void;
  onUpdateQuantity: (delta: number) => void;
  variant?: 'row' | 'featured';
};

export function FoodCard({
  item,
  restaurantName,
  quantity,
  isFavorite = false,
  onToggleFavorite,
  onPress,
  onAdd,
  onUpdateQuantity,
  variant = 'row',
}: FoodCardProps) {
  const vegColor = item.isVeg ? CraveColors.vegGreen : CraveColors.nonVegRed;

  if (variant === 'featured') {
    return (
      <Pressable
        accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
        accessibilityLabel={`${item.name}, $${item.price}`}
        onPress={onPress}
        style={({ pressed }) => [styles.featuredCard, pressed && styles.pressed]}>
        <View style={styles.featuredImageWrap}>
          <Image
            source={item.imageUrl}
            style={styles.featuredImage}
            contentFit="cover"
            transition={220}
            accessibilityLabel={item.name}
          />
          {onToggleFavorite && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isFavorite ? 'Remove dish from favourites' : 'Save dish to favourites'}
              hitSlop={8}
              onPress={(event) => {
                event.stopPropagation();
                onToggleFavorite();
              }}
              style={styles.featuredFavBtn}>
              <SymbolView
                name={{
                  ios: isFavorite ? 'heart.fill' : 'heart',
                  android: isFavorite ? 'favorite' : 'favorite_border',
                  web: isFavorite ? 'favorite' : 'favorite_border',
                }}
                tintColor={isFavorite ? CraveColors.green : CraveColors.inkSecondary}
                size={15}
              />
            </Pressable>
          )}
        </View>

        <View style={styles.featuredBody}>
          <View style={styles.vegRow}>
            <View style={[styles.vegBox, { borderColor: vegColor }]}>
              <View style={[styles.vegDot, { backgroundColor: vegColor }]} />
            </View>
            {restaurantName && (
              <Text style={styles.featuredRestaurant} numberOfLines={1}>
                {restaurantName}
              </Text>
            )}
          </View>

          <Text style={styles.featuredName} numberOfLines={1}>
            {item.name}
          </Text>

          <View style={styles.featuredFooter}>
            <Text style={styles.featuredPrice}>${item.price}</Text>
            {quantity === 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add ${item.name} to cart`}
                onPress={(event) => {
                  event.stopPropagation();
                  onAdd();
                }}
                style={({ pressed }) => [styles.miniAddBtn, pressed && styles.pressed]}>
                <Text style={styles.miniAddText}>ADD</Text>
              </Pressable>
            ) : (
              <View style={styles.miniStepper}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Decrease ${item.name}`}
                  onPress={(event) => {
                    event.stopPropagation();
                    onUpdateQuantity(-1);
                  }}
                  style={styles.miniStepBtn}>
                  <SymbolView
                    name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                    tintColor={CraveColors.white}
                    size={12}
                  />
                </Pressable>
                <Text style={styles.miniStepQty}>{quantity}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Increase ${item.name}`}
                  onPress={(event) => {
                    event.stopPropagation();
                    onUpdateQuantity(1);
                  }}
                  style={styles.miniStepBtn}>
                  <SymbolView
                    name={{ ios: 'plus', android: 'add', web: 'add' }}
                    tintColor={CraveColors.white}
                    size={12}
                  />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
      accessibilityLabel={`${item.name}, $${item.price}`}
      onPress={onPress}
      style={({ pressed }) => [styles.rowCard, pressed && styles.pressed]}>
      <View style={styles.rowInfo}>
        <View style={styles.vegRow}>
          <View style={[styles.vegBox, { borderColor: vegColor }]}>
            <View style={[styles.vegDot, { backgroundColor: vegColor }]} />
          </View>
          {item.isPopular && (
            <View style={styles.popularBadge}>
              <Text style={styles.popularBadgeText}>Bestseller</Text>
            </View>
          )}
          {restaurantName && (
            <Text style={styles.rowRestaurant} numberOfLines={1}>
              {restaurantName}
            </Text>
          )}
        </View>

        <Text style={styles.rowName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.rowDesc} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.rowBottomMeta}>
          <Text style={styles.rowPrice}>${item.price}</Text>
          {item.calories && <Text style={styles.calories}>{item.calories}</Text>}
          {onToggleFavorite && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isFavorite ? 'Remove dish from favourites' : 'Save dish to favourites'}
              hitSlop={8}
              onPress={(event) => {
                event.stopPropagation();
                onToggleFavorite();
              }}
              style={styles.inlineFav}>
              <SymbolView
                name={{
                  ios: isFavorite ? 'heart.fill' : 'heart',
                  android: isFavorite ? 'favorite' : 'favorite_border',
                  web: isFavorite ? 'favorite' : 'favorite_border',
                }}
                tintColor={isFavorite ? CraveColors.green : CraveColors.muted}
                size={16}
              />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.rowMediaCol}>
        <Image
          source={item.imageUrl}
          style={styles.rowImage}
          contentFit="cover"
          transition={220}
          accessibilityLabel={item.name}
        />
        <View style={styles.rowActionSlot}>
          {quantity === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${item.name} to cart`}
              onPress={(event) => {
                event.stopPropagation();
                onAdd();
              }}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
              <Text style={styles.addButtonText}>ADD</Text>
            </Pressable>
          ) : (
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Decrease ${item.name}`}
                onPress={(event) => {
                  event.stopPropagation();
                  onUpdateQuantity(-1);
                }}
                style={styles.stepBtn}>
                <SymbolView
                  name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                  tintColor={CraveColors.white}
                  size={13}
                />
              </Pressable>
              <Text style={styles.stepQty}>{quantity}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Increase ${item.name}`}
                onPress={(event) => {
                  event.stopPropagation();
                  onUpdateQuantity(1);
                }}
                style={styles.stepBtn}>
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
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.88,
  },
  vegRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 5,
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
  popularBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: CraveColors.greenPale,
  },
  popularBadgeText: {
    color: CraveColors.green,
    fontSize: 10,
    fontWeight: '700',
  },
  // Row variant
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  rowInfo: {
    flex: 1,
    minWidth: 0,
  },
  rowRestaurant: {
    flex: 1,
    color: CraveColors.green,
    fontSize: 11,
    fontWeight: '700',
  },
  rowName: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  rowDesc: {
    color: CraveColors.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  rowBottomMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 9,
  },
  rowPrice: {
    color: CraveColors.ink,
    fontSize: 14.5,
    fontWeight: '800',
  },
  calories: {
    color: CraveColors.muted,
    fontSize: 11,
  },
  inlineFav: {
    marginLeft: 'auto',
    padding: 2,
  },
  rowMediaCol: {
    width: 102,
    alignItems: 'center',
  },
  rowImage: {
    width: 102,
    height: 92,
    borderRadius: 14,
    backgroundColor: CraveColors.greenPale,
  },
  rowActionSlot: {
    marginTop: -14,
  },
  addButton: {
    minWidth: 82,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.green,
    shadowColor: '#1B3425',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  addButtonText: {
    color: CraveColors.green,
    fontSize: 12,
    fontWeight: '800',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    borderRadius: 10,
    backgroundColor: CraveColors.green,
    paddingHorizontal: 6,
    gap: 8,
    shadowColor: '#1B3425',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  stepBtn: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepQty: {
    color: CraveColors.white,
    fontSize: 12.5,
    fontWeight: '800',
    minWidth: 14,
    textAlign: 'center',
  },
  // Featured horizontal card variant
  featuredCard: {
    width: 210,
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: CraveColors.border,
    shadowColor: '#1B3425',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  featuredImageWrap: {
    height: 116,
    width: '100%',
    backgroundColor: CraveColors.greenPale,
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredFavBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  featuredBody: {
    padding: 12,
  },
  featuredRestaurant: {
    flex: 1,
    color: CraveColors.green,
    fontSize: 10.5,
    fontWeight: '700',
  },
  featuredName: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  featuredFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  featuredPrice: {
    color: CraveColors.ink,
    fontSize: 14.5,
    fontWeight: '800',
  },
  miniAddBtn: {
    paddingHorizontal: 13,
    height: 29,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.greenPale,
    borderWidth: 1,
    borderColor: CraveColors.green,
  },
  miniAddText: {
    color: CraveColors.green,
    fontSize: 11.5,
    fontWeight: '800',
  },
  miniStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 29,
    borderRadius: 9,
    backgroundColor: CraveColors.green,
    paddingHorizontal: 6,
    gap: 7,
  },
  miniStepBtn: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniStepQty: {
    color: CraveColors.white,
    fontSize: 12,
    fontWeight: '800',
    minWidth: 12,
    textAlign: 'center',
  },
});
