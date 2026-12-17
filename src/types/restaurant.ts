export type RestaurantCategory = 'Pizza' | 'Burgers' | 'Indian' | 'Healthy' | 'Desserts';

export type MenuCategory = 'Mains' | 'Starters' | 'Sides' | 'Desserts' | 'Drinks';

export type CustomizationOption = {
  id: string;
  label: string;
  extraPrice: number;
};

export type CustomizationGroup = {
  title: string;
  options: CustomizationOption[];
};

export type AddonOption = {
  id: string;
  label: string;
  price: number;
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  isVeg: boolean;
  category: MenuCategory;
  imageUrl: string;
  isPopular?: boolean;
  isRecommended?: boolean;
  calories?: string;
  ingredients: string[];
  customizations: CustomizationGroup[];
  addons: AddonOption[];
};

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  category: RestaurantCategory;
  rating: number;
  reviewCount: number;
  deliveryMinutes: number;
  priceForTwo: number;
  freeDelivery: boolean;
  isPureVeg: boolean;
  offerBadge?: string;
  popularityScore: number;
  distanceKm: number;
  address: string;
  description: string;
  imageUrl: string;
  menu: MenuItem[];
};

export type RestaurantSort = 'recommended' | 'rating' | 'delivery';

export type DiscoveryFilter = 'All' | 'Top Rated' | 'Fast Delivery' | 'Pure Veg' | 'Offers';

export type DiscoverySort = 'popularity' | 'rating' | 'delivery' | 'cost_asc';

export type CartItem = {
  cartKey: string;
  restaurantId: string;
  restaurantName: string;
  item: MenuItem;
  selectedOption?: CustomizationOption;
  selectedAddons: AddonOption[];
  unitPrice: number;
  quantity: number;
};

export type Coupon = {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'flat' | 'free_delivery';
  value: number;
  maxDiscount?: number;
  minSubtotal: number;
};

export type SavedAddress = {
  id: string;
  label: string;
  addressLine: string;
  apartment?: string;
  instructions?: string;
};

export type PaymentMethodId = 'apple_pay' | 'card_4242' | 'instant_upi' | 'cod';

export type PaymentOption = {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  iosIcon: 'applelogo' | 'creditcard.fill' | 'bolt.fill' | 'banknote.fill';
  androidIcon: 'account_balance_wallet' | 'credit_card' | 'bolt' | 'payments';
};

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
  bio: string;
};

export type NotificationPrefs = {
  orderUpdates: boolean;
  promosAndOffers: boolean;
  newRestaurants: boolean;
};

export type OrderStatus = 'confirmed' | 'preparing' | 'picked_up' | 'delivered';

export type Order = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  restaurantAddress: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  couponCode?: string;
  deliveryAddress: SavedAddress;
  deliveryInstructions?: string;
  contactName: string;
  contactPhone: string;
  paymentLabel: string;
  status: OrderStatus;
  createdAtLabel: string;
  estimatedMinutes: number;
  courierName: string;
};
