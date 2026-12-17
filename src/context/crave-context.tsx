import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import {
  coupons,
  initialAddresses,
  initialCartItems,
  initialOrders,
  initialProfile,
  restaurants,
} from '@/data/restaurants';
import type {
  AddonOption,
  CartItem,
  Coupon,
  CustomizationOption,
  MenuItem,
  NotificationPrefs,
  Order,
  OrderStatus,
  Restaurant,
  SavedAddress,
  UserProfile,
} from '@/types/restaurant';

type AddToCartOptions = {
  selectedOption?: CustomizationOption;
  selectedAddons?: AddonOption[];
  quantity?: number;
};

type PlaceOrderInput = {
  deliveryAddress: SavedAddress;
  deliveryInstructions?: string;
  contactName: string;
  contactPhone: string;
  paymentLabel: string;
};

type BillSummary = {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
};

type CraveContextValue = {
  // Favourites
  favorites: string[];
  toggleFavorite: (restaurantId: string) => void;
  isFavorite: (restaurantId: string) => boolean;
  favoriteDishes: string[];
  toggleFavoriteDish: (dishId: string) => void;
  isFavoriteDish: (dishId: string) => boolean;
  // Cart & Coupons
  cartItems: CartItem[];
  totalCartCount: number;
  cartSubtotal: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  billSummary: BillSummary;
  addToCart: (restaurant: Restaurant, item: MenuItem, options?: AddToCartOptions) => void;
  updateCartItemQuantity: (cartKey: string, delta: number) => void;
  updateMenuItemQuantity: (restaurantId: string, itemId: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  getItemQuantity: (restaurantId: string, itemId: string) => number;
  // Addresses
  addresses: SavedAddress[];
  selectedAddressId: string;
  selectedAddress: SavedAddress;
  selectAddress: (addressId: string) => void;
  addAddress: (input: Omit<SavedAddress, 'id'>) => SavedAddress;
  deleteAddress: (addressId: string) => void;
  // Profile & Preferences
  profile: UserProfile;
  updateProfile: (next: Partial<UserProfile>) => void;
  notifications: NotificationPrefs;
  updateNotifications: (next: Partial<NotificationPrefs>) => void;
  vegModeOnly: boolean;
  setVegModeOnly: (value: boolean) => void;
  // Orders
  orders: Order[];
  placeOrder: (input: PlaceOrderInput) => Order;
  advanceOrderStatus: (orderId: string) => void;
  reorder: (orderId: string) => void;
};

const CraveContext = createContext<CraveContextValue | null>(null);

function buildCartKey(
  restaurantId: string,
  itemId: string,
  selectedOption?: CustomizationOption,
  selectedAddons: AddonOption[] = []
) {
  const optionKey = selectedOption?.id ?? 'default';
  const addonKey = selectedAddons
    .map((a) => a.id)
    .sort()
    .join(',');
  return `${restaurantId}::${itemId}::${optionKey}::${addonKey}`;
}

const ORDER_FLOW: OrderStatus[] = ['confirmed', 'preparing', 'picked_up', 'delivered'];

export function CraveProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(['marlow-pizza', 'greenhouse-kitchen']);
  const [favoriteDishes, setFavoriteDishes] = useState<string[]>([
    'marlow-margherita',
    'gh-avocado-bowl',
  ]);
  const [cartItems, setCartItems] = useState<CartItem[]>(initialCartItems);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const [addresses, setAddresses] = useState<SavedAddress[]>(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(initialAddresses[0].id);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [notifications, setNotifications] = useState<NotificationPrefs>({
    orderUpdates: true,
    promosAndOffers: true,
    newRestaurants: false,
  });
  const [vegModeOnly, setVegModeOnly] = useState(false);
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  const toggleFavorite = useCallback((restaurantId: string) => {
    setFavorites((current) =>
      current.includes(restaurantId)
        ? current.filter((id) => id !== restaurantId)
        : [...current, restaurantId]
    );
  }, []);

  const isFavorite = useCallback(
    (restaurantId: string) => favorites.includes(restaurantId),
    [favorites]
  );

  const toggleFavoriteDish = useCallback((dishId: string) => {
    setFavoriteDishes((current) =>
      current.includes(dishId) ? current.filter((id) => id !== dishId) : [...current, dishId]
    );
  }, []);

  const isFavoriteDish = useCallback(
    (dishId: string) => favoriteDishes.includes(dishId),
    [favoriteDishes]
  );

  const addToCart = useCallback(
    (restaurant: Restaurant, item: MenuItem, options?: AddToCartOptions) => {
      const defaultOption = item.customizations[0]?.options[0];
      const selectedOption = options?.selectedOption ?? defaultOption;
      const selectedAddons = options?.selectedAddons ?? [];
      const qtyToAdd = options?.quantity ?? 1;
      const addonsTotal = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
      const unitPrice = item.price + (selectedOption?.extraPrice ?? 0) + addonsTotal;
      const cartKey = buildCartKey(restaurant.id, item.id, selectedOption, selectedAddons);

      setCartItems((current) => {
        const existingIndex = current.findIndex((entry) => entry.cartKey === cartKey);
        if (existingIndex >= 0) {
          return current.map((entry, idx) =>
            idx === existingIndex ? { ...entry, quantity: entry.quantity + qtyToAdd } : entry
          );
        }
        return [
          ...current,
          {
            cartKey,
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            item,
            selectedOption,
            selectedAddons,
            unitPrice,
            quantity: qtyToAdd,
          },
        ];
      });
    },
    []
  );

  const updateCartItemQuantity = useCallback((cartKey: string, delta: number) => {
    setCartItems((current) =>
      current
        .map((entry) =>
          entry.cartKey === cartKey ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const updateMenuItemQuantity = useCallback(
    (restaurantId: string, itemId: string, delta: number) => {
      setCartItems((current) => {
        const matchingIndex = current.findIndex(
          (entry) => entry.restaurantId === restaurantId && entry.item.id === itemId
        );
        if (matchingIndex === -1) return current;
        return current
          .map((entry, idx) =>
            idx === matchingIndex ? { ...entry, quantity: entry.quantity + delta } : entry
          )
          .filter((entry) => entry.quantity > 0);
      });
    },
    []
  );

  const removeFromCart = useCallback((cartKey: string) => {
    setCartItems((current) => current.filter((entry) => entry.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
  }, []);

  const getItemQuantity = useCallback(
    (restaurantId: string, itemId: string) =>
      cartItems
        .filter((entry) => entry.restaurantId === restaurantId && entry.item.id === itemId)
        .reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cartItems]
  );

  const applyCoupon = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a coupon code to apply.' };
      }
      const match = coupons.find((c) => c.code === normalized);
      if (!match) {
        return { ok: false, message: `Coupon "${normalized}" is not valid.` };
      }
      if (cartSubtotal < match.minSubtotal) {
        return {
          ok: false,
          message: `Add $${(match.minSubtotal - cartSubtotal).toFixed(2)} more to unlock ${match.code}.`,
        };
      }
      setAppliedCoupon(match);
      return { ok: true, message: `${match.code} applied!` };
    },
    [cartSubtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const billSummary = useMemo<BillSummary>(() => {
    if (cartItems.length === 0) {
      return { subtotal: 0, discount: 0, deliveryFee: 0, tax: 0, total: 0 };
    }

    let discount = 0;
    const validCoupon =
      appliedCoupon && cartSubtotal >= appliedCoupon.minSubtotal ? appliedCoupon : null;

    if (validCoupon?.type === 'percent') {
      const raw = (cartSubtotal * validCoupon.value) / 100;
      discount = validCoupon.maxDiscount ? Math.min(raw, validCoupon.maxDiscount) : raw;
    } else if (validCoupon?.type === 'flat') {
      discount = Math.min(validCoupon.value, cartSubtotal);
    }

    const baseDeliveryFee = cartSubtotal >= 25 ? 0 : 2.99;
    const deliveryFee = validCoupon?.type === 'free_delivery' ? 0 : baseDeliveryFee;
    const taxable = Math.max(cartSubtotal - discount, 0);
    const tax = Number((taxable * 0.05).toFixed(2));
    const total = Number((taxable + deliveryFee + tax).toFixed(2));

    return {
      subtotal: Number(cartSubtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      deliveryFee,
      tax,
      total,
    };
  }, [cartItems.length, cartSubtotal, appliedCoupon]);

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? addresses[0],
    [addresses, selectedAddressId]
  );

  const selectAddress = useCallback((addressId: string) => {
    setSelectedAddressId(addressId);
  }, []);

  const addAddress = useCallback((input: Omit<SavedAddress, 'id'>) => {
    const created: SavedAddress = {
      ...input,
      id: `addr-${Date.now()}`,
    };
    setAddresses((current) => [created, ...current]);
    setSelectedAddressId(created.id);
    return created;
  }, []);

  const deleteAddress = useCallback((addressId: string) => {
    setAddresses((current) => {
      if (current.length <= 1) return current;
      const next = current.filter((a) => a.id !== addressId);
      setSelectedAddressId((prevId) => (prevId === addressId ? next[0].id : prevId));
      return next;
    });
  }, []);

  const updateProfile = useCallback((next: Partial<UserProfile>) => {
    setProfile((current) => ({ ...current, ...next }));
  }, []);

  const updateNotifications = useCallback((next: Partial<NotificationPrefs>) => {
    setNotifications((current) => ({ ...current, ...next }));
  }, []);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      const firstRestaurantId = cartItems[0]?.restaurantId ?? restaurants[0].id;
      const primaryRestaurant =
        restaurants.find((r) => r.id === firstRestaurantId) ?? restaurants[0];

      const orderId = `CRV-${Math.floor(4830 + Math.random() * 5000)}`;
      const newOrder: Order = {
        id: orderId,
        restaurantId: primaryRestaurant.id,
        restaurantName: primaryRestaurant.name,
        restaurantImage: primaryRestaurant.imageUrl,
        restaurantAddress: primaryRestaurant.address,
        items: cartItems,
        subtotal: billSummary.subtotal,
        discount: billSummary.discount,
        deliveryFee: billSummary.deliveryFee,
        tax: billSummary.tax,
        total: billSummary.total,
        couponCode: appliedCoupon?.code,
        deliveryAddress: input.deliveryAddress,
        deliveryInstructions: input.deliveryInstructions,
        contactName: input.contactName,
        contactPhone: input.contactPhone,
        paymentLabel: input.paymentLabel,
        status: 'confirmed',
        createdAtLabel: 'Just now',
        estimatedMinutes: primaryRestaurant.deliveryMinutes,
        courierName: 'Jordan R.',
      };

      setOrders((current) => [newOrder, ...current]);
      setCartItems([]);
      setAppliedCoupon(null);
      return newOrder;
    },
    [cartItems, billSummary, appliedCoupon]
  );

  const advanceOrderStatus = useCallback((orderId: string) => {
    setOrders((current) =>
      current.map((order) => {
        if (order.id !== orderId) return order;
        const idx = ORDER_FLOW.indexOf(order.status);
        if (idx === -1 || idx >= ORDER_FLOW.length - 1) return order;
        return {
          ...order,
          status: ORDER_FLOW[idx + 1],
          estimatedMinutes: Math.max(order.estimatedMinutes - 6, 4),
        };
      })
    );
  }, []);

  const reorder = useCallback(
    (orderId: string) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;
      setCartItems(targetOrder.items.map((entry) => ({ ...entry })));
      setAppliedCoupon(null);
    },
    [orders]
  );

  const value = useMemo<CraveContextValue>(
    () => ({
      favorites,
      toggleFavorite,
      isFavorite,
      favoriteDishes,
      toggleFavoriteDish,
      isFavoriteDish,
      cartItems,
      totalCartCount,
      cartSubtotal,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      billSummary,
      addToCart,
      updateCartItemQuantity,
      updateMenuItemQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      addresses,
      selectedAddressId,
      selectedAddress,
      selectAddress,
      addAddress,
      deleteAddress,
      profile,
      updateProfile,
      notifications,
      updateNotifications,
      vegModeOnly,
      setVegModeOnly,
      orders,
      placeOrder,
      advanceOrderStatus,
      reorder,
    }),
    [
      favorites,
      toggleFavorite,
      isFavorite,
      favoriteDishes,
      toggleFavoriteDish,
      isFavoriteDish,
      cartItems,
      totalCartCount,
      cartSubtotal,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      billSummary,
      addToCart,
      updateCartItemQuantity,
      updateMenuItemQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      addresses,
      selectedAddressId,
      selectedAddress,
      selectAddress,
      addAddress,
      deleteAddress,
      profile,
      updateProfile,
      notifications,
      updateNotifications,
      vegModeOnly,
      orders,
      placeOrder,
      advanceOrderStatus,
      reorder,
    ]
  );

  return <CraveContext.Provider value={value}>{children}</CraveContext.Provider>;
}

export function useCrave() {
  const ctx = useContext(CraveContext);
  if (!ctx) {
    throw new Error('useCrave must be used within a CraveProvider');
  }
  return ctx;
}
