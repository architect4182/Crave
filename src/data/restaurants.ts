import type {
  AddonOption,
  CartItem,
  Coupon,
  CustomizationGroup,
  Order,
  PaymentOption,
  Restaurant,
  SavedAddress,
  UserProfile,
} from '@/types/restaurant';

const pizzaCrusts: CustomizationGroup[] = [
  {
    title: 'Choose Crust & Size',
    options: [
      { id: 'classic-12', label: '12" Wood-Fired Sourdough', extraPrice: 0 },
      { id: 'thin-14', label: '14" Crispy Thin Crust', extraPrice: 3 },
      { id: 'gf-12', label: '12" Gluten-Free Crust', extraPrice: 4 },
    ],
  },
];

const pizzaAddons: AddonOption[] = [
  { id: 'extra-burrata', label: 'Fresh Burrata', price: 3.5 },
  { id: 'hot-honey', label: 'Calabrian Hot Honey Drizzle', price: 2 },
  { id: 'garlic-dip', label: 'Roasted Garlic Aioli Dip', price: 1.5 },
];

const bowlBase: CustomizationGroup[] = [
  {
    title: 'Select Base',
    options: [
      { id: 'quinoa-greens', label: 'Warm Quinoa & Baby Greens', extraPrice: 0 },
      { id: 'forbidden-rice', label: 'Organic Black Rice', extraPrice: 1.5 },
      { id: 'cauli-rice', label: 'Herbed Cauliflower Rice', extraPrice: 2 },
    ],
  },
];

const bowlAddons: AddonOption[] = [
  { id: 'extra-avo', label: 'Extra Hass Avocado', price: 2.5 },
  { id: 'crispy-tofu', label: 'Sesame Crispy Tofu', price: 3 },
  { id: 'herb-tahini', label: 'Extra Lemon Herb Tahini', price: 1 },
];

const burgerStyle: CustomizationGroup[] = [
  {
    title: 'Patty Preparation',
    options: [
      { id: 'double-smash', label: 'Standard Double Sear', extraPrice: 0 },
      { id: 'triple-smash', label: 'Extra Patty Upgrade', extraPrice: 4 },
      { id: 'lettuce-wrap', label: 'Crisp Butter Lettuce Wrap', extraPrice: 0 },
    ],
  },
];

const burgerAddons: AddonOption[] = [
  { id: 'aged-cheddar', label: 'Extra Aged Cheddar', price: 1.5 },
  { id: 'truffle-sauce', label: 'Black Truffle Mayo', price: 2 },
  { id: 'crispy-onions', label: 'Crispy Shallot Rings', price: 1.5 },
];

const spiceLevel: CustomizationGroup[] = [
  {
    title: 'Spice Level',
    options: [
      { id: 'mild', label: 'Mild & Aromatic', extraPrice: 0 },
      { id: 'medium', label: 'Chef Medium Heat', extraPrice: 0 },
      { id: 'fiery', label: 'Extra Spicy', extraPrice: 0 },
    ],
  },
];

const indianAddons: AddonOption[] = [
  { id: 'extra-raita', label: 'Mint Cucumber Raita', price: 2 },
  { id: 'mango-chutney', label: 'Sweet Mango Chutney', price: 1.5 },
  { id: 'papadum', label: 'Crisp Pepper Papadum', price: 2 },
];

const dessertPortion: CustomizationGroup[] = [
  {
    title: 'Portion Size',
    options: [
      { id: 'regular', label: 'Regular Serving', extraPrice: 0 },
      { id: 'shareable', label: 'Shareable Double Pack', extraPrice: 5 },
    ],
  },
];

const dessertAddons: AddonOption[] = [
  { id: 'waffle-chips', label: 'Crisp Waffle Cone Chips', price: 1.5 },
  { id: 'hot-fudge', label: 'Warm Dark Chocolate Fudge', price: 2 },
];

export const restaurants: Restaurant[] = [
  {
    id: 'marlow-pizza',
    name: 'Marlow & Sons',
    cuisine: 'Wood-fired pizza · Italian',
    category: 'Pizza',
    rating: 4.9,
    reviewCount: 640,
    deliveryMinutes: 20,
    priceForTwo: 32,
    freeDelivery: true,
    isPureVeg: false,
    offerBadge: '30% OFF up to $10',
    popularityScore: 98,
    distanceKm: 1.2,
    address: '81 Berry Street, Brooklyn',
    description:
      '72-hour fermented sourdough crusts blistered in a hardwood oven with San Marzano tomatoes and hand-pulled mozzarella.',
    imageUrl:
      'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'marlow-margherita',
        restaurantId: 'marlow-pizza',
        name: 'Classic Margherita DOP',
        description:
          'Crushed San Marzano tomatoes, fior di latte, fresh basil, and cold-pressed olive oil on blistered sourdough.',
        price: 16,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '680 kcal',
        ingredients: ['Sourdough', 'San Marzano Tomato', 'Fior di Latte', 'Sweet Basil', 'Olive Oil'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
      {
        id: 'marlow-diavola',
        restaurantId: 'marlow-pizza',
        name: 'Hot Honey Diavola',
        description:
          'Crispy cup-and-char pepperoni, smoked provolone, crushed chili flakes, and wildflower hot honey.',
        price: 19,
        isVeg: false,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '790 kcal',
        ingredients: ['Sourdough', 'Pepperoni', 'Smoked Provolone', 'Calabrian Chili', 'Wildflower Honey'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
      {
        id: 'marlow-truffle',
        restaurantId: 'marlow-pizza',
        name: 'Wild Mushroom & Burrata',
        description:
          'Roasted cremini & oyster mushrooms, thyme cream, creamy burrata, and cracked black pepper.',
        price: 20,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=720&q=85',
        calories: '720 kcal',
        ingredients: ['Cremini Mushrooms', 'Thyme Cream', 'Burrata', 'Black Pepper', 'Parsley'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
      {
        id: 'marlow-knots',
        restaurantId: 'marlow-pizza',
        name: 'Rosemary Garlic Knots',
        description:
          'Warm wood-fired sourdough knots brushed with roasted garlic herb butter and slow-simmered marinara.',
        price: 8,
        isVeg: true,
        category: 'Sides',
        imageUrl:
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=720&q=85',
        calories: '340 kcal',
        ingredients: ['Sourdough', 'Roasted Garlic', 'Rosemary', 'Cultured Butter', 'Marinara'],
        customizations: [],
        addons: pizzaAddons.slice(2),
      },
    ],
  },
  {
    id: 'greenhouse-kitchen',
    name: 'Greenhouse Kitchen',
    cuisine: 'Seasonal bowls · Healthy',
    category: 'Healthy',
    rating: 4.9,
    reviewCount: 520,
    deliveryMinutes: 18,
    priceForTwo: 29,
    freeDelivery: true,
    isPureVeg: true,
    offerBadge: '20% OFF on bowls',
    popularityScore: 96,
    distanceKm: 0.9,
    address: '118 Bedford Avenue, Brooklyn',
    description:
      'Plant-forward seasonal grain bowls, farm-fresh salads, and cold-pressed dressings crafted daily from local produce.',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'gh-avocado-bowl',
        restaurantId: 'greenhouse-kitchen',
        name: 'Green Goddess Harvest Bowl',
        description:
          'Warm tricolor quinoa, charred broccolini, Hass avocado, crispy spiced chickpeas, and herb tahini.',
        price: 15,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '510 kcal',
        ingredients: ['Tricolor Quinoa', 'Hass Avocado', 'Charred Broccolini', 'Chickpeas', 'Herb Tahini'],
        customizations: bowlBase,
        addons: bowlAddons,
      },
      {
        id: 'gh-miso-tofu',
        restaurantId: 'greenhouse-kitchen',
        name: 'Crispy Sesame Tofu Bowl',
        description:
          'Forbidden black rice, pickled ginger, shelled edamame, Persian cucumber, and ginger-miso glaze.',
        price: 16,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '540 kcal',
        ingredients: ['Organic Tofu', 'Black Rice', 'Edamame', 'Pickled Ginger', 'White Miso'],
        customizations: bowlBase,
        addons: bowlAddons,
      },
      {
        id: 'gh-matcha-chia',
        restaurantId: 'greenhouse-kitchen',
        name: 'Coconut Matcha Chia Cup',
        description:
          'Ceremonial Uji matcha layered with organic chia pudding, toasted pistachios, and fresh berries.',
        price: 9,
        isVeg: true,
        category: 'Desserts',
        imageUrl:
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=720&q=85',
        calories: '290 kcal',
        ingredients: ['Ceremonial Matcha', 'Chia Seeds', 'Coconut Milk', 'Pistachios', 'Blueberries'],
        customizations: [],
        addons: [],
      },
    ],
  },
  {
    id: 'little-burger',
    name: 'Little Burger Club',
    cuisine: 'Smash burgers · American',
    category: 'Burgers',
    rating: 4.8,
    reviewCount: 490,
    deliveryMinutes: 25,
    priceForTwo: 26,
    freeDelivery: false,
    isPureVeg: false,
    offerBadge: 'Flat $5 OFF',
    popularityScore: 93,
    distanceKm: 1.7,
    address: '204 Wythe Avenue, Brooklyn',
    description:
      'Lacy-edged dry-aged smash burgers seared to order on toasted potato buns with house pickles and crinkle fries.',
    imageUrl:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'lbc-double-smash',
        restaurantId: 'little-burger',
        name: 'Double Club Smash',
        description:
          'Two crispy-edged beef patties, melted aged cheddar, caramelized onions, dill pickles, and club sauce.',
        price: 14,
        isVeg: false,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '760 kcal',
        ingredients: ['Dry-Aged Beef', 'Potato Bun', 'Aged Cheddar', 'Caramelized Onions', 'Club Sauce'],
        customizations: burgerStyle,
        addons: burgerAddons,
      },
      {
        id: 'lbc-crispy-shroom',
        restaurantId: 'little-burger',
        name: 'Crispy Portobello Burger',
        description:
          'Herb-crusted portobello cap, melted gruyere, black truffle aioli, and crisp butter lettuce.',
        price: 13,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=720&q=85',
        calories: '610 kcal',
        ingredients: ['Portobello Mushroom', 'Gruyere Cheese', 'Truffle Aioli', 'Butter Lettuce'],
        customizations: burgerStyle.map((g) => ({
          ...g,
          options: g.options.filter((o) => o.id !== 'triple-smash'),
        })),
        addons: burgerAddons,
      },
      {
        id: 'lbc-fries',
        restaurantId: 'little-burger',
        name: 'Rosemary Crinkle Fries',
        description:
          'Golden crisp crinkle-cut fries tossed in flaky sea salt and rosemary parmesan dust.',
        price: 6,
        isVeg: true,
        category: 'Sides',
        imageUrl:
          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '390 kcal',
        ingredients: ['Idaho Potatoes', 'Fresh Rosemary', 'Parmesan', 'Sea Salt'],
        customizations: [],
        addons: burgerAddons.slice(1, 2),
      },
    ],
  },
  {
    id: 'herb-and-hearth',
    name: 'Herb & Hearth',
    cuisine: 'Artisanal salads · Cold-pressed',
    category: 'Healthy',
    rating: 4.9,
    reviewCount: 385,
    deliveryMinutes: 15,
    priceForTwo: 22,
    freeDelivery: true,
    isPureVeg: true,
    offerBadge: '25% OFF + Free Delivery',
    popularityScore: 91,
    distanceKm: 0.6,
    address: '44 Kent Avenue, Brooklyn',
    description:
      'Bright, chef-composed vegetarian salads, roasted root medleys, and organic cold-pressed elixirs delivered ultra-fast.',
    imageUrl:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'hh-mediterranean',
        restaurantId: 'herb-and-hearth',
        name: 'Mediterranean Crunch Salad',
        description:
          'Baby Tuscan kale, roasted sweet potato, whipped feta, ruby pomegranate, and lemon oregano dressing.',
        price: 13,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '460 kcal',
        ingredients: ['Tuscan Kale', 'Sweet Potato', 'Greek Feta', 'Pomegranate', 'Lemon Oregano'],
        customizations: bowlBase,
        addons: bowlAddons,
      },
      {
        id: 'hh-green-elixir',
        restaurantId: 'herb-and-hearth',
        name: 'Cucumber Mint Green Juice',
        description:
          'Cold-pressed English cucumber, crisp green apple, baby kale, ginger root, and fresh garden mint.',
        price: 7,
        isVeg: true,
        category: 'Drinks',
        imageUrl:
          'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=720&q=85',
        calories: '120 kcal',
        ingredients: ['Cucumber', 'Green Apple', 'Kale', 'Fresh Ginger', 'Garden Mint'],
        customizations: [],
        addons: [],
      },
      {
        id: 'hh-warm-farro',
        restaurantId: 'herb-and-hearth',
        name: 'Roasted Cauliflower & Farro',
        description:
          'Turmeric-spiced cauliflower florets, toasted almonds, golden raisins, and cool herb yogurt.',
        price: 14,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=720&q=85',
        calories: '490 kcal',
        ingredients: ['Heirloom Farro', 'Cauliflower', 'Toasted Almonds', 'Golden Raisins', 'Herb Yogurt'],
        customizations: bowlBase,
        addons: bowlAddons,
      },
    ],
  },
  {
    id: 'saffron-table',
    name: 'The Saffron Table',
    cuisine: 'Modern Indian · Curry',
    category: 'Indian',
    rating: 4.7,
    reviewCount: 410,
    deliveryMinutes: 30,
    priceForTwo: 38,
    freeDelivery: true,
    isPureVeg: false,
    offerBadge: '15% OFF above $25',
    popularityScore: 88,
    distanceKm: 2.3,
    address: '305 Grand Street, Brooklyn',
    description:
      'Slow-simmered regional Indian curries, charcoal tandoor plates, and blistered garlic naan made with whole roasted spices.',
    imageUrl:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'st-butter-chicken',
        restaurantId: 'saffron-table',
        name: 'Smoked Makhani Chicken',
        description:
          'Tandoor-charred chicken thighs simmered in velvety heirloom tomato, fenugreek, and Kashmiri chili gravy.',
        price: 19,
        isVeg: false,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '690 kcal',
        ingredients: ['Free-Range Chicken', 'Heirloom Tomato', 'Kasuri Methi', 'Cultured Butter', 'Cardamom'],
        customizations: spiceLevel,
        addons: indianAddons,
      },
      {
        id: 'st-paneer-tikka',
        restaurantId: 'saffron-table',
        name: 'Charred Paneer Tikka Masala',
        description:
          'Artisanal cottage cheese cubes roasted in clay tandoor and simmered with bell peppers and warm spices.',
        price: 17,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '610 kcal',
        ingredients: ['Fresh Paneer', 'Bell Peppers', 'Ginger Garlic', 'Garam Masala', 'Cream'],
        customizations: spiceLevel,
        addons: indianAddons,
      },
      {
        id: 'st-garlic-naan',
        restaurantId: 'saffron-table',
        name: 'Roasted Garlic & Herb Naan',
        description:
          'Hand-stretched clay oven flatbread brushed with roasted garlic butter and fresh cilantro.',
        price: 5,
        isVeg: true,
        category: 'Sides',
        imageUrl:
          'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=720&q=85',
        calories: '260 kcal',
        ingredients: ['Wheat Flour', 'Roasted Garlic', 'Cilantro', 'Cultured Butter'],
        customizations: [],
        addons: indianAddons.slice(0, 2),
      },
    ],
  },
  {
    id: 'bombay-botanical',
    name: 'Bombay Botanical',
    cuisine: 'Pure veg South Indian · Dosas',
    category: 'Indian',
    rating: 4.8,
    reviewCount: 340,
    deliveryMinutes: 24,
    priceForTwo: 20,
    freeDelivery: true,
    isPureVeg: true,
    offerBadge: '20% OFF up to $8',
    popularityScore: 87,
    distanceKm: 1.5,
    address: '92 Driggs Avenue, Brooklyn',
    description:
      '100% vegetarian South Indian kitchen serving crisp fermented dosas, fluffy idlis, and aromatic coconut chutneys.',
    imageUrl:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'bb-masala-dosa',
        restaurantId: 'bombay-botanical',
        name: 'Mysore Ghee Masala Dosa',
        description:
          'Golden rice-lentil crepe lined with roasted red chili chutney and spiced potato-onion masala.',
        price: 12,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '470 kcal',
        ingredients: ['Fermented Rice Batter', 'Urad Dal', 'Spiced Potato', 'Curry Leaves', 'Coconut Chutney'],
        customizations: spiceLevel,
        addons: indianAddons,
      },
      {
        id: 'bb-mini-idli',
        restaurantId: 'bombay-botanical',
        name: 'Podi Butter Mini Idlis',
        description:
          'Steamed rice cakes tossed in house-ground spiced lentil podi powder and served with hot lentil sambar.',
        price: 10,
        isVeg: true,
        category: 'Starters',
        imageUrl:
          'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=720&q=85',
        calories: '360 kcal',
        ingredients: ['Steamed Rice Cakes', 'Gunpowder Podi', 'Ghee', 'Tamarind Sambar'],
        customizations: spiceLevel,
        addons: [],
      },
      {
        id: 'bb-filter-coffee',
        restaurantId: 'bombay-botanical',
        name: 'Madras Filter Kaapi',
        description:
          'Slow-dripped Malabar chicory coffee roast frothed high with creamy steamed milk.',
        price: 5,
        isVeg: true,
        category: 'Drinks',
        imageUrl:
          'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=720&q=85',
        calories: '110 kcal',
        ingredients: ['Malabar Coffee', 'Chicory', 'Whole Milk', 'Raw Cane Sugar'],
        customizations: [],
        addons: [],
      },
    ],
  },
  {
    id: 'sunday-scoops',
    name: 'Sunday Scoops',
    cuisine: 'Gelato · Cakes · Sweet treats',
    category: 'Desserts',
    rating: 4.8,
    reviewCount: 455,
    deliveryMinutes: 22,
    priceForTwo: 18,
    freeDelivery: false,
    isPureVeg: true,
    popularityScore: 85,
    distanceKm: 1.4,
    address: '59 Havemeyer Street, Brooklyn',
    description:
      'Small-batch Italian gelato, warm Basque cheesecake slices, and waffle cones churned fresh every morning.',
    imageUrl:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'ss-pistachio',
        restaurantId: 'sunday-scoops',
        name: 'Roasted Bronte Pistachio Pint',
        description:
          'Silky Sicilian pistachio gelato folded with crushed roasted pistachios and flaky sea salt.',
        price: 11,
        isVeg: true,
        category: 'Desserts',
        imageUrl:
          'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        isRecommended: true,
        calories: '520 kcal',
        ingredients: ['Bronte Pistachios', 'Organic Cream', 'Cane Sugar', 'Sea Salt'],
        customizations: dessertPortion,
        addons: dessertAddons,
      },
      {
        id: 'ss-tiramisu',
        restaurantId: 'sunday-scoops',
        name: 'Espresso Mascarpone Cup',
        description:
          'Layered ladyfingers soaked in cold-brew espresso, whipped mascarpone mousse, and Valrhona cocoa.',
        price: 9,
        isVeg: true,
        category: 'Desserts',
        imageUrl:
          'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=720&q=85',
        calories: '380 kcal',
        ingredients: ['Mascarpone', 'Cold-Brew Espresso', 'Ladyfingers', 'Valrhona Cocoa'],
        customizations: dessertPortion,
        addons: dessertAddons,
      },
      {
        id: 'ss-cookie',
        restaurantId: 'sunday-scoops',
        name: 'Brown Butter Choc Chip Cookie',
        description:
          'Thick bakery cookie with browned butter, 70% dark chocolate chunks, and Maldon sea salt.',
        price: 5,
        isVeg: true,
        category: 'Desserts',
        imageUrl:
          'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=720&q=85',
        calories: '310 kcal',
        ingredients: ['Brown Butter', '70% Dark Chocolate', 'Vanilla Bean', 'Maldon Salt'],
        customizations: [],
        addons: dessertAddons,
      },
    ],
  },
  {
    id: 'brioche-and-patty',
    name: 'Brioche & Patty',
    cuisine: 'Gourmet burgers · Truffle fries',
    category: 'Burgers',
    rating: 4.7,
    reviewCount: 275,
    deliveryMinutes: 21,
    priceForTwo: 30,
    freeDelivery: false,
    isPureVeg: false,
    offerBadge: 'Buy 1 Get 1',
    popularityScore: 82,
    distanceKm: 1.9,
    address: '150 Metropolitan Ave, Brooklyn',
    description:
      'House-baked butter brioche buns stacked with prime chuck patties, aged gruyere, and crispy shallots.',
    imageUrl:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'bp-gruyere',
        restaurantId: 'brioche-and-patty',
        name: 'Truffle Gruyere Burger',
        description:
          'Prime chuck patty, cave-aged gruyere, roasted garlic truffle aioli, and peppery arugula on warm brioche.',
        price: 16,
        isVeg: false,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '780 kcal',
        ingredients: ['Prime Chuck', 'Butter Brioche', 'Cave-Aged Gruyere', 'Truffle Aioli', 'Arugula'],
        customizations: burgerStyle,
        addons: burgerAddons,
      },
      {
        id: 'bp-halloumi',
        restaurantId: 'brioche-and-patty',
        name: 'Hot Honey Halloumi Stack',
        description:
          'Char-grilled Cypriot halloumi, crisp cabbage slaw, pickled jalapeños, and spicy honey glaze.',
        price: 14,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=720&q=85',
        calories: '620 kcal',
        ingredients: ['Cypriot Halloumi', 'Brioche Bun', 'Cabbage Slaw', 'Hot Honey'],
        customizations: [],
        addons: burgerAddons,
      },
    ],
  },
  {
    id: 'corner-pizzeria',
    name: 'Corner Pizzeria',
    cuisine: 'Classic pizza · Italian',
    category: 'Pizza',
    rating: 4.6,
    reviewCount: 295,
    deliveryMinutes: 28,
    priceForTwo: 24,
    freeDelivery: false,
    isPureVeg: false,
    popularityScore: 79,
    distanceKm: 2.1,
    address: '12 Lorimer Street, Brooklyn',
    description:
      'Neighborhood New York slices and crisp whole pies baked on seasoned stone decks until golden and bubbling.',
    imageUrl:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'cp-ny-cheese',
        restaurantId: 'corner-pizzeria',
        name: '16" Classic NY Cheese Pie',
        description:
          'Foldable stone-deck crust, bright crushed tomato sauce, aged mozzarella, and dried Sicilian oregano.',
        price: 18,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '840 kcal',
        ingredients: ['Stone-Deck Dough', 'Crushed Tomato', 'Aged Mozzarella', 'Oregano'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
      {
        id: 'cp-white-pie',
        restaurantId: 'corner-pizzeria',
        name: 'Spinach & Ricotta White Pie',
        description:
          'Whipped lemon ricotta, baby spinach, sweet roasted garlic, and grated pecorino romano.',
        price: 20,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=720&q=85',
        calories: '810 kcal',
        ingredients: ['Lemon Ricotta', 'Baby Spinach', 'Roasted Garlic', 'Pecorino Romano'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
    ],
  },
  {
    id: 'bleecker-crust',
    name: 'Bleecker Street Crust',
    cuisine: 'Neapolitan pizza · Truffle pies',
    category: 'Pizza',
    rating: 4.5,
    reviewCount: 210,
    deliveryMinutes: 32,
    priceForTwo: 34,
    freeDelivery: true,
    isPureVeg: true,
    popularityScore: 74,
    distanceKm: 2.6,
    address: '68 Union Avenue, Brooklyn',
    description:
      'All-vegetarian Neapolitan pizzeria celebrating heirloom tomatoes, artisanal cheeses, and charred seasonal vegetables.',
    imageUrl:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85',
    menu: [
      {
        id: 'bc-pesto-burrata',
        restaurantId: 'bleecker-crust',
        name: 'Basil Pesto & Burrata Pie',
        description:
          'Nut-free sweet basil pesto, cool stracciatella, blistered cherry tomatoes, and bright lemon zest.',
        price: 19,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=720&q=85',
        isPopular: true,
        calories: '710 kcal',
        ingredients: ['Basil Pesto', 'Stracciatella', 'Cherry Tomatoes', 'Lemon Zest'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
      {
        id: 'bc-artichoke',
        restaurantId: 'bleecker-crust',
        name: 'Charred Artichoke & Olive',
        description:
          'Marinated Roman artichokes, Castelvetrano green olives, smoked provolone, and fresh thyme.',
        price: 18,
        isVeg: true,
        category: 'Mains',
        imageUrl:
          'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=720&q=85',
        calories: '670 kcal',
        ingredients: ['Roman Artichokes', 'Castelvetrano Olives', 'Provolone', 'Fresh Thyme'],
        customizations: pizzaCrusts,
        addons: pizzaAddons,
      },
    ],
  },
];

export const coupons: Coupon[] = [
  {
    code: 'CRAVE30',
    title: '30% OFF up to $12',
    description: 'Valid on orders $15 and above',
    type: 'percent',
    value: 30,
    maxDiscount: 12,
    minSubtotal: 15,
  },
  {
    code: 'GREEN5',
    title: 'Flat $5 OFF',
    description: 'Valid on orders $20 and above',
    type: 'flat',
    value: 5,
    minSubtotal: 20,
  },
  {
    code: 'FREEDEL',
    title: 'Free Delivery',
    description: 'Zero delivery fee on any order',
    type: 'free_delivery',
    value: 0,
    minSubtotal: 0,
  },
];

export const initialAddresses: SavedAddress[] = [
  {
    id: 'addr-home',
    label: 'Home',
    addressLine: '21 King Street, Brooklyn, NY',
    apartment: 'Apt 4B',
    instructions: 'Leave with concierge or ring #4B',
  },
  {
    id: 'addr-work',
    label: 'Work',
    addressLine: '410 Lafayette Street, Manhattan, NY',
    apartment: 'Floor 6, Suite 602',
    instructions: 'Call on arrival at lobby desk',
  },
  {
    id: 'addr-partner',
    label: 'Partner’s place',
    addressLine: '8 Wythe Avenue, Brooklyn, NY',
    apartment: 'Unit 2A',
    instructions: 'Leave at front porch',
  },
];

export const paymentOptions: PaymentOption[] = [
  {
    id: 'apple_pay',
    label: 'Crave Express Wallet',
    subtitle: 'Instant one-tap checkout · $142.00 balance',
    iosIcon: 'applelogo',
    androidIcon: 'account_balance_wallet',
  },
  {
    id: 'card_4242',
    label: 'Visa •••• 4242',
    subtitle: 'Personal card · Expires 09/28',
    iosIcon: 'creditcard.fill',
    androidIcon: 'credit_card',
  },
  {
    id: 'instant_upi',
    label: 'Instant Bank Pay',
    subtitle: 'Zero-fee direct transfer',
    iosIcon: 'bolt.fill',
    androidIcon: 'bolt',
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    subtitle: 'Pay with cash or tap at doorstep',
    iosIcon: 'banknote.fill',
    androidIcon: 'payments',
  },
];

export const initialProfile: UserProfile = {
  name: 'Alex Morgan',
  email: 'alex.morgan@crave.app',
  phone: '+1 (555) 234-8910',
  bio: 'Sourdough pizza & seasonal grain bowl enthusiast in Brooklyn.',
};

export const initialCartItems: CartItem[] = [
  {
    cartKey: 'marlow-pizza::marlow-margherita::classic-12::',
    restaurantId: 'marlow-pizza',
    restaurantName: 'Marlow & Sons',
    item: restaurants[0].menu[0],
    selectedOption: restaurants[0].menu[0].customizations[0].options[0],
    selectedAddons: [],
    unitPrice: restaurants[0].menu[0].price,
    quantity: 1,
  },
  {
    cartKey: 'greenhouse-kitchen::gh-avocado-bowl::quinoa-greens::',
    restaurantId: 'greenhouse-kitchen',
    restaurantName: 'Greenhouse Kitchen',
    item: restaurants[1].menu[0],
    selectedOption: restaurants[1].menu[0].customizations[0].options[0],
    selectedAddons: [],
    unitPrice: restaurants[1].menu[0].price,
    quantity: 1,
  },
];

export const initialOrders: Order[] = [
  {
    id: 'CRV-4821',
    restaurantId: 'herb-and-hearth',
    restaurantName: 'Herb & Hearth',
    restaurantImage: restaurants[3].imageUrl,
    restaurantAddress: restaurants[3].address,
    items: [
      {
        cartKey: 'herb-and-hearth::hh-mediterranean::quinoa-greens::',
        restaurantId: 'herb-and-hearth',
        restaurantName: 'Herb & Hearth',
        item: restaurants[3].menu[0],
        selectedOption: restaurants[3].menu[0].customizations[0].options[0],
        selectedAddons: [],
        unitPrice: 13,
        quantity: 1,
      },
      {
        cartKey: 'herb-and-hearth::hh-green-elixir::default::',
        restaurantId: 'herb-and-hearth',
        restaurantName: 'Herb & Hearth',
        item: restaurants[3].menu[1],
        selectedAddons: [],
        unitPrice: 7,
        quantity: 1,
      },
    ],
    subtotal: 20,
    discount: 0,
    deliveryFee: 0,
    tax: 1.0,
    total: 21.0,
    deliveryAddress: initialAddresses[0],
    deliveryInstructions: 'Leave with concierge',
    contactName: initialProfile.name,
    contactPhone: initialProfile.phone,
    paymentLabel: 'Crave Express Wallet',
    status: 'preparing',
    createdAtLabel: 'Today · 12:40 PM',
    estimatedMinutes: 14,
    courierName: 'Jordan R.',
  },
  {
    id: 'CRV-4769',
    restaurantId: 'marlow-pizza',
    restaurantName: 'Marlow & Sons',
    restaurantImage: restaurants[0].imageUrl,
    restaurantAddress: restaurants[0].address,
    items: [
      {
        cartKey: 'marlow-pizza::marlow-diavola::classic-12::',
        restaurantId: 'marlow-pizza',
        restaurantName: 'Marlow & Sons',
        item: restaurants[0].menu[1],
        selectedOption: restaurants[0].menu[1].customizations[0].options[0],
        selectedAddons: [],
        unitPrice: 19,
        quantity: 1,
      },
      {
        cartKey: 'marlow-pizza::marlow-knots::default::',
        restaurantId: 'marlow-pizza',
        restaurantName: 'Marlow & Sons',
        item: restaurants[0].menu[3],
        selectedAddons: [],
        unitPrice: 8,
        quantity: 1,
      },
    ],
    subtotal: 27,
    discount: 5,
    deliveryFee: 0,
    tax: 1.1,
    total: 23.1,
    couponCode: 'GREEN5',
    deliveryAddress: initialAddresses[0],
    contactName: initialProfile.name,
    contactPhone: initialProfile.phone,
    paymentLabel: 'Visa •••• 4242',
    status: 'delivered',
    createdAtLabel: 'Yesterday · 7:15 PM',
    estimatedMinutes: 20,
    courierName: 'Maya T.',
  },
  {
    id: 'CRV-4702',
    restaurantId: 'sunday-scoops',
    restaurantName: 'Sunday Scoops',
    restaurantImage: restaurants[6].imageUrl,
    restaurantAddress: restaurants[6].address,
    items: [
      {
        cartKey: 'sunday-scoops::ss-pistachio::regular::',
        restaurantId: 'sunday-scoops',
        restaurantName: 'Sunday Scoops',
        item: restaurants[6].menu[0],
        selectedOption: restaurants[6].menu[0].customizations[0].options[0],
        selectedAddons: [],
        unitPrice: 11,
        quantity: 2,
      },
    ],
    subtotal: 22,
    discount: 0,
    deliveryFee: 2.99,
    tax: 1.1,
    total: 26.09,
    deliveryAddress: initialAddresses[1],
    contactName: initialProfile.name,
    contactPhone: initialProfile.phone,
    paymentLabel: 'Crave Express Wallet',
    status: 'delivered',
    createdAtLabel: 'Dec 12 · 8:50 PM',
    estimatedMinutes: 22,
    courierName: 'Samir K.',
  },
];

export const allMenuItems = restaurants.flatMap((restaurant) =>
  restaurant.menu.map((item) => ({ item, restaurant }))
);
