import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CraveLogo } from '@/components/crave/crave-logo';
import { PrimaryButton } from '@/components/crave/primary-button';
import { TabScreenTransition } from '@/components/crave/tab-screen-transition';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { coupons, paymentOptions } from '@/data/restaurants';
import type { OrderStatus } from '@/types/restaurant';

const BENTO_COLORS = {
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
  surfaceContainer: '#EBEFE8',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  divider: 'rgba(190, 201, 191, 0.42)',
  inverseSurface: '#2D322D',
  inverseOnSurface: '#EEF2EB',
  inverseMuted: '#BEC9BF',
} as const;

const ORDER_STATUS_META: Record<
  OrderStatus,
  { segments: number; label: string }
> = {
  confirmed: { segments: 1, label: 'Order confirmed' },
  preparing: { segments: 2, label: 'Kitchen preparing' },
  picked_up: { segments: 2, label: 'Courier en route' },
  delivered: { segments: 3, label: 'Delivered' },
};

function RadialProgressRing({
  progress,
  size = 64,
  strokeWidth = 6,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const degrees = clamped * 360;
  const rightDeg = Math.min(degrees, 180) - 135;
  const leftDeg = Math.max(degrees - 180, 0) - 135;
  const half = size / 2;
  const innerSize = size - strokeWidth * 2;
  const percentText = `${Math.round(clamped * 100)}%`;

  return (
    <View style={[styles.ringWrap, { width: size, height: size }]}>
      <View
        style={[
          styles.ringTrack,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: strokeWidth,
          },
        ]}
      />
      <View style={[styles.ringHalfMaskRight, { left: half, width: half, height: size }]}>
        <View
          style={[
            styles.ringArcRight,
            {
              width: size,
              height: size,
              borderRadius: half,
              borderWidth: strokeWidth,
              transform: [{ rotate: `${rightDeg}deg` }],
            },
          ]}
        />
      </View>
      {degrees > 180 && (
        <View style={[styles.ringHalfMaskLeft, { width: half, height: size }]}>
          <View
            style={[
              styles.ringArcLeft,
              {
                width: size,
                height: size,
                borderRadius: half,
                borderWidth: strokeWidth,
                transform: [{ rotate: `${leftDeg}deg` }],
              },
            ]}
          />
        </View>
      )}
      <View
        style={[
          styles.ringCenter,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
          },
        ]}>
        <Text style={styles.ringPercent}>{percentText}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const {
    profile,
    updateProfile,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    orders,
    favorites,
    favoriteDishes,
    notifications,
    updateNotifications,
    vegModeOnly,
    setVegModeOnly,
    appliedCoupon,
    applyCoupon,
    cartItems,
  } = useCrave();

  const [activeSheet, setActiveSheet] = useState<
    'edit_profile' | 'addresses' | 'payments' | 'help' | 'about' | 'perks' | null
  >(null);
  const [selectedPaymentId, setSelectedPaymentId] = useState('apple_pay');
  const [couponToast, setCouponToast] = useState<string | null>(null);

  // Edit profile form state
  const [nameInput, setNameInput] = useState(profile.name);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [bioInput, setBioInput] = useState(profile.bio);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Add address form state
  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const tasteTags = useMemo(() => {
    const bio = profile.bio.toLowerCase();
    const tags: string[] = [];
    if (bio.includes('pizza') || bio.includes('sourdough')) tags.push('Sourdough Pizza');
    if (bio.includes('bowl') || bio.includes('grain')) tags.push('Grain Bowls');
    tags.push('Seasonal Craft');
    return tags.length >= 3 ? tags.slice(0, 3) : ['Sourdough Pizza', 'Grain Bowls', 'Seasonal Craft'];
  }, [profile.bio]);

  const activeOrder = useMemo(
    () => orders.find((order) => order.status !== 'delivered'),
    [orders]
  );

  const cravePoints = useMemo(() => orders.length * 140 + 180, [orders.length]);
  const nextRewardTarget = 800;
  const pointsProgress = Math.min(cravePoints / nextRewardTarget, 1);
  const pointsRemaining = Math.max(nextRewardTarget - cravePoints, 0);
  const savedCount = favorites.length + favoriteDishes.length;

  const selectedPaymentLabel = useMemo(() => {
    if (selectedPaymentId === 'apple_pay') return 'Apple Pay';
    return paymentOptions.find((option) => option.id === selectedPaymentId)?.label ?? 'Apple Pay';
  }, [selectedPaymentId]);

  function openEditProfile() {
    setNameInput(profile.name);
    setEmailInput(profile.email);
    setPhoneInput(profile.phone);
    setBioInput(profile.bio);
    setProfileError(null);
    setActiveSheet('edit_profile');
  }

  function handleSaveProfile() {
    if (!nameInput.trim() || !emailInput.trim()) {
      setProfileError('Name and email are required.');
      return;
    }
    updateProfile({
      name: nameInput.trim(),
      email: emailInput.trim(),
      phone: phoneInput.trim(),
      bio: bioInput.trim(),
    });
    setActiveSheet(null);
  }

  function handleAddAddress() {
    if (!newLabel.trim() || !newStreet.trim()) {
      setAddressError('Please fill in both label and street address.');
      return;
    }
    addAddress({
      label: newLabel.trim(),
      addressLine: newStreet.trim(),
    });
    setNewLabel('');
    setNewStreet('');
    setAddressError(null);
  }

  function handleClaimVoucher(code: string) {
    if (cartItems.length === 0) {
      setCouponToast(`Add dishes to your cart first, then tap ${code}.`);
      return;
    }
    const res = applyCoupon(code);
    setCouponToast(res.message);
  }

  const activeOrderMeta = activeOrder
    ? ORDER_STATUS_META[activeOrder.status]
    : ORDER_STATUS_META.preparing;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <View style={styles.page}>
            {/* Minimal Editorial Header */}
            <View style={styles.headerRow}>
              <View style={styles.headerTitleCol}>
                <Text style={styles.headerEyebrow}>CRAVE · BROOKLYN</Text>
                <Text style={styles.headerTitle}>Profile</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit profile"
                onPress={openEditProfile}
                style={({ pressed }) => [styles.editPillBtn, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
                  tintColor={BENTO_COLORS.primary}
                  size={16}
                />
                <Text style={styles.editPillText}>Edit</Text>
              </Pressable>
            </View>

            {/* Botanical Editorial Hero Card */}
            <Animated.View entering={FadeInDown.duration(280)} style={styles.heroCard}>
              <View pointerEvents="none" style={styles.heroRingOuter} />
              <View pointerEvents="none" style={styles.heroRingInner} />

              <View style={styles.heroIdentityRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Change profile photo or details"
                  onPress={openEditProfile}
                  style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarInitials}>{initials || 'CR'}</Text>
                  </View>
                  <View style={styles.avatarEditBadge}>
                    <SymbolView
                      name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                      tintColor={BENTO_COLORS.primary}
                      size={12}
                    />
                  </View>
                </Pressable>

                <View style={styles.heroCopy}>
                  <View style={styles.heroNameRow}>
                    <Text style={styles.heroName} numberOfLines={1}>
                      {profile.name}
                    </Text>
                    <View style={styles.goldBadge}>
                      <SymbolView
                        name={{
                          ios: 'rosette',
                          android: 'workspace_premium',
                          web: 'workspace_premium',
                        }}
                        tintColor={BENTO_COLORS.onSecondaryContainer}
                        size={13}
                      />
                      <Text style={styles.goldBadgeText}>Gold</Text>
                    </View>
                  </View>
                  <Text style={styles.heroEmail} numberOfLines={1}>
                    {profile.email}
                  </Text>
                </View>
              </View>

              <View style={styles.tasteRow}>
                {tasteTags.map((tag) => (
                  <View key={tag} style={styles.tastePill}>
                    <Text style={styles.tastePillText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>

            {/* High-Contrast Live Order Radar */}
            {activeOrder && (
              <Animated.View entering={FadeInDown.duration(280).delay(45)} style={styles.liveCard}>
                <View style={styles.liveHeaderRow}>
                  <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveBadgeText}>LIVE ORDER</Text>
                  </View>
                  <Text style={styles.liveEta}>~{activeOrder.estimatedMinutes} min</Text>
                </View>

                <View style={styles.liveMiddleRow}>
                  <View style={styles.liveIconTile}>
                    <SymbolView
                      name={{
                        ios: 'bicycle',
                        android: 'directions_bike',
                        web: 'directions_bike',
                      }}
                      tintColor={BENTO_COLORS.inversePrimary}
                      size={21}
                    />
                  </View>

                  <View style={styles.liveCopy}>
                    <Text style={styles.liveRestaurant} numberOfLines={1}>
                      {activeOrder.restaurantName}
                    </Text>
                    <Text style={styles.liveSub} numberOfLines={1}>
                      Order #{activeOrder.id} · {activeOrder.courierName}
                    </Text>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Track ${activeOrder.restaurantName} order`}
                    onPress={() =>
                      router.push({
                        pathname: '/order-tracking/[id]',
                        params: { id: activeOrder.id },
                      })
                    }
                    style={({ pressed }) => [styles.trackBtn, pressed && styles.pressed]}>
                    <Text style={styles.trackBtnText}>Track</Text>
                  </Pressable>
                </View>

                <View style={styles.liveProgressSection}>
                  <View style={styles.segmentTrack}>
                    {[1, 2, 3].map((step) => (
                      <View
                        key={step}
                        style={[
                          styles.segmentBar,
                          step <= activeOrderMeta.segments && styles.segmentBarActive,
                        ]}
                      />
                    ))}
                  </View>
                  <View style={styles.liveFooterRow}>
                    <Text style={styles.liveStatusLabel}>{activeOrderMeta.label}</Text>
                    <Text style={styles.liveCreatedLabel}>{activeOrder.createdAtLabel}</Text>
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Asymmetric Bento Grid: Rewards Ring + Quick Shortcuts */}
            <Animated.View entering={FadeInDown.duration(280).delay(80)} style={styles.bentoGrid}>
              {/* Left Bento: Radial Rewards Card */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Green Club rewards and vouchers"
                onPress={() => {
                  setCouponToast(null);
                  setActiveSheet('perks');
                }}
                style={({ pressed }) => [styles.bentoRewardsCard, pressed && styles.pressed]}>
                <View style={styles.bentoRewardsTop}>
                  <Text style={styles.bentoRewardsEyebrow}>GREEN CLUB</Text>
                  <SymbolView
                    name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
                    tintColor={BENTO_COLORS.primary}
                    size={19}
                  />
                </View>

                <View style={styles.bentoRingRow}>
                  <RadialProgressRing progress={pointsProgress} />
                  <View style={styles.bentoPointsCopy}>
                    <Text style={styles.bentoPointsValue}>{cravePoints} pts</Text>
                    <Text style={styles.bentoPointsGoal}>of {nextRewardTarget} goal</Text>
                  </View>
                </View>

                <Text style={styles.bentoRewardsHint}>
                  {pointsRemaining} pts to your next free meal
                </Text>
              </Pressable>

              {/* Right Bento: Stacked Vouchers & Saved */}
              <View style={styles.bentoRightCol}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View available vouchers"
                  onPress={() => {
                    setCouponToast(null);
                    setActiveSheet('perks');
                  }}
                  style={({ pressed }) => [styles.bentoVouchersCard, pressed && styles.pressed]}>
                  <View style={styles.bentoTileIcons}>
                    <SymbolView
                      name={{ ios: 'tag.fill', android: 'sell', web: 'sell' }}
                      tintColor={BENTO_COLORS.secondary}
                      size={19}
                    />
                    <SymbolView
                      name={{ ios: 'arrow.up.right', android: 'arrow_outward', web: 'arrow_outward' }}
                      tintColor={BENTO_COLORS.secondary}
                      size={16}
                    />
                  </View>
                  <View style={styles.bentoTileCopy}>
                    <Text style={styles.bentoVouchersTitle} numberOfLines={1}>
                      {coupons.length} Vouchers
                    </Text>
                    <Text style={styles.bentoVouchersSub} numberOfLines={1}>
                      {appliedCoupon ? `${appliedCoupon.code} applied` : 'Ready to apply'}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open saved favourites"
                  onPress={() => router.push('/favourites')}
                  style={({ pressed }) => [styles.bentoSavedCard, pressed && styles.pressed]}>
                  <View style={styles.bentoTileIcons}>
                    <SymbolView
                      name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
                      tintColor={BENTO_COLORS.primary}
                      size={19}
                    />
                    <SymbolView
                      name={{ ios: 'arrow.up.right', android: 'arrow_outward', web: 'arrow_outward' }}
                      tintColor={BENTO_COLORS.onSurfaceVariant}
                      size={16}
                    />
                  </View>
                  <View style={styles.bentoTileCopy}>
                    <Text style={styles.bentoSavedTitle} numberOfLines={1}>
                      {savedCount} Saved
                    </Text>
                    <Text style={styles.bentoSavedSub} numberOfLines={1}>
                      {orders.length} past orders
                    </Text>
                  </View>
                </Pressable>
              </View>
            </Animated.View>

            {/* Sustainability Impact Strip */}
            <Animated.View entering={FadeInDown.duration(280).delay(110)} style={styles.impactStrip}>
              <View style={styles.impactIconCircle}>
                <SymbolView
                  name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
                  tintColor={CraveColors.white}
                  size={18}
                />
              </View>
              <View style={styles.impactCopy}>
                <Text style={styles.impactTitle}>12 local kitchens supported</Text>
                <Text style={styles.impactSub}>4.2 kg CO₂ saved with bike couriers</Text>
              </View>
            </Animated.View>

            {/* Delivery & Preferences */}
            <Animated.View entering={FadeInDown.duration(280).delay(140)} style={styles.sectionBlock}>
              <Text style={styles.sectionLabel}>DELIVERY & PREFERENCES</Text>
              <View style={styles.cardList}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setActiveSheet('addresses')}
                  style={({ pressed }) => [styles.listRow, pressed && styles.rowPressed]}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxGreen]}>
                    <SymbolView
                      name={{ ios: 'location.fill', android: 'location_on', web: 'location_on' }}
                      tintColor={BENTO_COLORS.primary}
                      size={19}
                    />
                  </View>
                  <Text style={styles.rowTitleFlex}>Saved Addresses</Text>
                  <Text style={styles.rowValue} numberOfLines={1}>
                    {selectedAddress.label}
                  </Text>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    tintColor={BENTO_COLORS.onSurfaceVariant}
                    size={17}
                  />
                </Pressable>

                <View style={styles.listDivider} />

                <Pressable
                  accessibilityRole="button"
                  onPress={() => setActiveSheet('payments')}
                  style={({ pressed }) => [styles.listRow, pressed && styles.rowPressed]}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxGreen]}>
                    <SymbolView
                      name={{ ios: 'creditcard.fill', android: 'credit_card', web: 'credit_card' }}
                      tintColor={BENTO_COLORS.primary}
                      size={19}
                    />
                  </View>
                  <Text style={styles.rowTitleFlex}>Payment Methods</Text>
                  <Text style={styles.rowValue} numberOfLines={1}>
                    {selectedPaymentLabel}
                  </Text>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    tintColor={BENTO_COLORS.onSurfaceVariant}
                    size={17}
                  />
                </Pressable>

                <View style={styles.listDivider} />

                <View style={styles.listRow}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxGreen]}>
                    <SymbolView
                      name={{ ios: 'sparkles', android: 'spa', web: 'spa' }}
                      tintColor={BENTO_COLORS.primary}
                      size={19}
                    />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>Pure Veg Mode</Text>
                    <Text style={styles.rowSubtitle}>Show vegetarian kitchens only</Text>
                  </View>
                  <Switch
                    accessibilityLabel="Pure Veg Mode"
                    value={vegModeOnly}
                    onValueChange={setVegModeOnly}
                    trackColor={{ false: '#DFE4DD', true: BENTO_COLORS.primary }}
                    thumbColor={CraveColors.white}
                  />
                </View>

                <View style={styles.listDivider} />

                <View style={styles.listRow}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxNeutral]}>
                    <SymbolView
                      name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' }}
                      tintColor={BENTO_COLORS.onSurfaceVariant}
                      size={19}
                    />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>Order Alerts</Text>
                    <Text style={styles.rowSubtitle}>Kitchen & courier updates</Text>
                  </View>
                  <Switch
                    accessibilityLabel="Order Alerts"
                    value={notifications.orderUpdates}
                    onValueChange={(value) => updateNotifications({ orderUpdates: value })}
                    trackColor={{ false: '#DFE4DD', true: BENTO_COLORS.primary }}
                    thumbColor={CraveColors.white}
                  />
                </View>

                <View style={styles.listDivider} />

                <View style={styles.listRow}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxGreen]}>
                    <SymbolView
                      name={{ ios: 'tag.fill', android: 'local_offer', web: 'local_offer' }}
                      tintColor={BENTO_COLORS.primary}
                      size={19}
                    />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>Offers & Drops</Text>
                    <Text style={styles.rowSubtitle}>Weekly promos & new menus</Text>
                  </View>
                  <Switch
                    accessibilityLabel="Offers & Drops"
                    value={notifications.promosAndOffers}
                    onValueChange={(value) => updateNotifications({ promosAndOffers: value })}
                    trackColor={{ false: '#DFE4DD', true: BENTO_COLORS.primary }}
                    thumbColor={CraveColors.white}
                  />
                </View>
              </View>
            </Animated.View>

            {/* Support */}
            <Animated.View entering={FadeInDown.duration(280).delay(170)} style={styles.sectionBlock}>
              <Text style={styles.sectionLabel}>SUPPORT</Text>
              <View style={styles.cardList}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setActiveSheet('help')}
                  style={({ pressed }) => [styles.listRow, pressed && styles.rowPressed]}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxGreen]}>
                    <SymbolView
                      name={{ ios: 'questionmark.circle.fill', android: 'help', web: 'help' }}
                      tintColor={BENTO_COLORS.primary}
                      size={19}
                    />
                  </View>
                  <Text style={styles.rowTitleFlex}>Help & Support</Text>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    tintColor={BENTO_COLORS.onSurfaceVariant}
                    size={17}
                  />
                </Pressable>

                <View style={styles.listDivider} />

                <Pressable
                  accessibilityRole="button"
                  onPress={() => setActiveSheet('about')}
                  style={({ pressed }) => [styles.listRow, pressed && styles.rowPressed]}>
                  <View style={[styles.rowIconBox, styles.rowIconBoxNeutral]}>
                    <SymbolView
                      name={{ ios: 'info.circle.fill', android: 'info', web: 'info' }}
                      tintColor={BENTO_COLORS.onSurfaceVariant}
                      size={19}
                    />
                  </View>
                  <Text style={styles.rowTitleFlex}>About Crave</Text>
                  <Text style={styles.monoVersion}>v1.0.0</Text>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    tintColor={BENTO_COLORS.onSurfaceVariant}
                    size={17}
                  />
                </Pressable>
              </View>
            </Animated.View>
          </View>
        </ScrollView>

        {/* Bottom Sheets */}
        <Modal
          animationType="slide"
          transparent
          visible={activeSheet !== null}
          onRequestClose={() => setActiveSheet(null)}>
          <View style={styles.modalOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              onPress={() => setActiveSheet(null)}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) + 14 }]}>
              <View style={styles.sheetHandle} />

              {activeSheet === 'edit_profile' && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Edit Profile</Text>
                    <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        tintColor={CraveColors.ink}
                        size={19}
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.inputLabel}>Full name</Text>
                  <TextInput
                    value={nameInput}
                    onChangeText={setNameInput}
                    style={styles.input}
                    placeholder="Alex Morgan"
                    placeholderTextColor={CraveColors.muted}
                  />

                  <Text style={styles.inputLabel}>Email</Text>
                  <TextInput
                    value={emailInput}
                    onChangeText={setEmailInput}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                    placeholder="alex.morgan@crave.app"
                    placeholderTextColor={CraveColors.muted}
                  />

                  <Text style={styles.inputLabel}>Phone</Text>
                  <TextInput
                    value={phoneInput}
                    onChangeText={setPhoneInput}
                    keyboardType="phone-pad"
                    style={styles.input}
                    placeholder="+1 (555) 234-8910"
                    placeholderTextColor={CraveColors.muted}
                  />

                  <Text style={styles.inputLabel}>Food bio</Text>
                  <TextInput
                    value={bioInput}
                    onChangeText={setBioInput}
                    style={styles.input}
                    placeholder="Tell us what you love to eat"
                    placeholderTextColor={CraveColors.muted}
                  />

                  {profileError && <Text style={styles.errorText}>{profileError}</Text>}

                  <View style={styles.modalAction}>
                    <PrimaryButton label="Save Changes" onPress={handleSaveProfile} />
                  </View>
                </>
              )}

              {activeSheet === 'addresses' && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Saved Addresses</Text>
                    <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        tintColor={CraveColors.ink}
                        size={19}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.addressList}>
                    {addresses.map((addr) => {
                      const selected = addr.id === selectedAddress.id;
                      return (
                        <Pressable
                          key={addr.id}
                          onPress={() => selectAddress(addr.id)}
                          style={[styles.addrRow, selected && styles.addrRowSelected]}>
                          <View style={styles.addrCopy}>
                            <Text style={styles.addrLabel}>{addr.label}</Text>
                            <Text style={styles.addrLine}>{addr.addressLine}</Text>
                          </View>
                          {addresses.length > 1 && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Delete ${addr.label}`}
                              onPress={() => deleteAddress(addr.id)}
                              hitSlop={8}>
                              <SymbolView
                                name={{
                                  ios: 'trash',
                                  android: 'delete_outline',
                                  web: 'delete_outline',
                                }}
                                tintColor={CraveColors.muted}
                                size={17}
                              />
                            </Pressable>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={styles.inputLabel}>Add another address</Text>
                  <TextInput
                    value={newLabel}
                    onChangeText={setNewLabel}
                    placeholder="Label (e.g. Studio)"
                    placeholderTextColor={CraveColors.muted}
                    style={styles.input}
                  />
                  <TextInput
                    value={newStreet}
                    onChangeText={setNewStreet}
                    placeholder="Street address"
                    placeholderTextColor={CraveColors.muted}
                    style={[styles.input, { marginTop: 8 }]}
                  />
                  {addressError && <Text style={styles.errorText}>{addressError}</Text>}
                  <View style={styles.modalAction}>
                    <PrimaryButton label="Add Address" onPress={handleAddAddress} />
                  </View>
                </>
              )}

              {activeSheet === 'payments' && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Payment Methods</Text>
                    <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        tintColor={CraveColors.ink}
                        size={19}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.addressList}>
                    {paymentOptions.map((option) => {
                      const selected = option.id === selectedPaymentId;
                      return (
                        <Pressable
                          key={option.id}
                          accessibilityRole="button"
                          onPress={() => {
                            setSelectedPaymentId(option.id);
                            setActiveSheet(null);
                          }}
                          style={[styles.addrRow, selected && styles.addrRowSelected]}>
                          <View style={[styles.rowIconBox, styles.rowIconBoxGreen]}>
                            <SymbolView
                              name={{
                                ios: option.iosIcon,
                                android: option.androidIcon,
                                web: option.androidIcon,
                              }}
                              tintColor={BENTO_COLORS.primary}
                              size={18}
                            />
                          </View>
                          <View style={styles.addrCopy}>
                            <Text style={styles.addrLabel}>
                              {option.id === 'apple_pay' ? 'Apple Pay' : option.label}
                            </Text>
                            <Text style={styles.addrLine}>{option.subtitle}</Text>
                          </View>
                          {selected && (
                            <SymbolView
                              name={{
                                ios: 'checkmark.circle.fill',
                                android: 'check_circle',
                                web: 'check_circle',
                              }}
                              tintColor={BENTO_COLORS.primary}
                              size={19}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}

              {activeSheet === 'perks' && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Green Club & Vouchers</Text>
                    <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        tintColor={CraveColors.ink}
                        size={19}
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.perksIntro}>
                    You have {cravePoints} Crave Points ({pointsRemaining} pts to your next free
                    meal). Tap any voucher below to apply it to your cart.
                  </Text>

                  <View style={styles.voucherList}>
                    {coupons.map((coupon) => {
                      const isApplied = appliedCoupon?.code === coupon.code;
                      return (
                        <Pressable
                          key={coupon.code}
                          accessibilityRole="button"
                          onPress={() => handleClaimVoucher(coupon.code)}
                          style={[styles.voucherRow, isApplied && styles.voucherRowApplied]}>
                          <View style={styles.voucherCopy}>
                            <Text style={styles.voucherCode}>{coupon.code}</Text>
                            <Text style={styles.voucherTitle}>{coupon.title}</Text>
                            <Text style={styles.voucherDesc}>{coupon.description}</Text>
                          </View>
                          <Text style={styles.voucherStatus}>
                            {isApplied ? 'Applied' : 'Apply'}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {couponToast && <Text style={styles.toastText}>{couponToast}</Text>}

                  <View style={styles.modalAction}>
                    <PrimaryButton
                      label={cartItems.length > 0 ? 'Go to Cart' : 'Explore Kitchens'}
                      onPress={() => {
                        setActiveSheet(null);
                        if (cartItems.length > 0) {
                          router.push('/cart');
                        } else {
                          router.navigate('/explore');
                        }
                      }}
                    />
                  </View>
                </>
              )}

              {activeSheet === 'help' && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Help & Support</Text>
                    <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        tintColor={CraveColors.ink}
                        size={19}
                      />
                    </Pressable>
                  </View>
                  <View style={styles.infoBlock}>
                    <Text style={styles.faqQ}>How do I use promo codes?</Text>
                    <Text style={styles.faqA}>
                      Open Vouchers or your Cart to apply CRAVE30, GREEN5, or FREEDEL.
                    </Text>
                    <Text style={styles.faqQ}>How do I track an active order?</Text>
                    <Text style={styles.faqA}>
                      Tap Track on the Live Order card or open the Orders tab to follow progress.
                    </Text>
                    <Text style={styles.faqQ}>Need more assistance?</Text>
                    <Text style={styles.faqA}>support@crave.app · Available 24/7</Text>
                  </View>
                  <View style={styles.modalAction}>
                    <PrimaryButton label="Got it" onPress={() => setActiveSheet(null)} />
                  </View>
                </>
              )}

              {activeSheet === 'about' && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>About Crave</Text>
                    <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        tintColor={CraveColors.ink}
                        size={19}
                      />
                    </Pressable>
                  </View>
                  <View style={styles.infoBlock}>
                    <CraveLogo size={48} variant="badge" />
                    <Text style={styles.aboutBrand}>Crave Food Delivery · v1.0.0</Text>
                    <Text style={styles.faqA}>
                      Fresh food. Fast delivery. Good vibes. Designed with a clean botanical
                      neighbourhood food discovery experience using local sample kitchens.
                    </Text>
                  </View>
                  <View style={styles.modalAction}>
                    <PrimaryButton label="Close" onPress={() => setActiveSheet(null)} />
                  </View>
                </>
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
    backgroundColor: BENTO_COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 112,
  },
  page: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },

  /* Header */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: 2,
  },
  headerTitleCol: {
    gap: 1,
  },
  headerEyebrow: {
    color: BENTO_COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  headerTitle: {
    color: BENTO_COLORS.onSurface,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  editPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: BENTO_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: BENTO_COLORS.outlineBorder,
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  editPillText: {
    color: BENTO_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },

  /* Botanical Hero Card */
  heroCard: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: BENTO_COLORS.primary,
    padding: 20,
    gap: 16,
    shadowColor: '#003820',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  heroRingOuter: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  heroRingInner: {
    position: 'absolute',
    right: -8,
    top: -8,
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  heroIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarButton: {
    position: 'relative',
    width: 64,
    height: 64,
    flexShrink: 0,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: BENTO_COLORS.primaryContainer,
    borderWidth: 2,
    borderColor: BENTO_COLORS.inversePrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: CraveColors.white,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  avatarEditBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: BENTO_COLORS.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  heroNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroName: {
    color: CraveColors.white,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  goldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 999,
    backgroundColor: BENTO_COLORS.secondaryContainer,
  },
  goldBadgeText: {
    color: BENTO_COLORS.onSecondaryContainer,
    fontSize: 11,
    fontWeight: '700',
  },
  heroEmail: {
    color: BENTO_COLORS.onPrimaryContainer,
    fontSize: 12.5,
  },
  tasteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tastePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: BENTO_COLORS.primaryContainer,
  },
  tastePillText: {
    color: BENTO_COLORS.onPrimaryContainer,
    fontSize: 11,
    fontWeight: '600',
  },

  /* Live Order Radar */
  liveCard: {
    borderRadius: 24,
    backgroundColor: BENTO_COLORS.inverseSurface,
    padding: 16,
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  liveHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: BENTO_COLORS.primaryContainer,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: BENTO_COLORS.inversePrimary,
  },
  liveBadgeText: {
    color: BENTO_COLORS.onPrimaryContainer,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  liveEta: {
    color: BENTO_COLORS.inversePrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  liveMiddleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  liveIconTile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: BENTO_COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  liveCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  liveRestaurant: {
    color: BENTO_COLORS.inverseOnSurface,
    fontSize: 17.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  liveSub: {
    color: BENTO_COLORS.inverseMuted,
    fontSize: 12,
  },
  trackBtn: {
    minHeight: 40,
    paddingHorizontal: 17,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: BENTO_COLORS.inversePrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  trackBtnText: {
    color: BENTO_COLORS.onSurface,
    fontSize: 13.5,
    fontWeight: '700',
  },
  liveProgressSection: {
    gap: 5,
  },
  segmentTrack: {
    flexDirection: 'row',
    gap: 5,
  },
  segmentBar: {
    flex: 1,
    height: 5.5,
    borderRadius: 999,
    backgroundColor: BENTO_COLORS.onSurfaceVariant,
  },
  segmentBarActive: {
    backgroundColor: BENTO_COLORS.inversePrimary,
  },
  liveFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveStatusLabel: {
    color: BENTO_COLORS.inversePrimary,
    fontSize: 11,
    fontWeight: '600',
  },
  liveCreatedLabel: {
    color: BENTO_COLORS.inverseMuted,
    fontSize: 11.5,
  },

  /* Asymmetric Bento Grid */
  bentoGrid: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'stretch',
  },
  bentoRewardsCard: {
    flex: 7,
    borderRadius: 24,
    backgroundColor: BENTO_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: BENTO_COLORS.outlineBorder,
    padding: 16,
    justifyContent: 'space-between',
    gap: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  bentoRewardsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoRewardsEyebrow: {
    color: BENTO_COLORS.primary,
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  bentoRingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  bentoPointsCopy: {
    flex: 1,
    minWidth: 0,
  },
  bentoPointsValue: {
    color: BENTO_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  bentoPointsGoal: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  bentoRewardsHint: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 12,
    lineHeight: 16,
  },

  /* Radial Progress Ring */
  ringWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  ringTrack: {
    position: 'absolute',
    borderColor: BENTO_COLORS.primarySoft,
  },
  ringHalfMaskRight: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  ringHalfMaskLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  ringArcRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    borderTopColor: BENTO_COLORS.primary,
    borderRightColor: BENTO_COLORS.primary,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  ringArcLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: BENTO_COLORS.primary,
    borderLeftColor: BENTO_COLORS.primary,
  },
  ringCenter: {
    backgroundColor: BENTO_COLORS.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercent: {
    color: BENTO_COLORS.onSurface,
    fontSize: 12,
    fontWeight: '700',
  },

  /* Right Bento Stack */
  bentoRightCol: {
    flex: 5,
    gap: 12,
  },
  bentoVouchersCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: BENTO_COLORS.secondarySoft,
    borderWidth: 1,
    borderColor: 'rgba(253, 170, 59, 0.42)',
    padding: 13,
    justifyContent: 'space-between',
    gap: 8,
  },
  bentoSavedCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: BENTO_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: BENTO_COLORS.outlineBorder,
    padding: 13,
    justifyContent: 'space-between',
    gap: 8,
  },
  bentoTileIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoTileCopy: {
    gap: 1,
  },
  bentoVouchersTitle: {
    color: BENTO_COLORS.onSecondaryContainer,
    fontSize: 15,
    fontWeight: '700',
  },
  bentoVouchersSub: {
    color: BENTO_COLORS.secondary,
    fontSize: 11.5,
  },
  bentoSavedTitle: {
    color: BENTO_COLORS.onSurface,
    fontSize: 15,
    fontWeight: '700',
  },
  bentoSavedSub: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 11.5,
  },

  /* Impact Strip */
  impactStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    backgroundColor: 'rgba(193, 255, 212, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(0, 99, 58, 0.16)',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  impactIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BENTO_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  impactCopy: {
    flex: 1,
    gap: 1,
  },
  impactTitle: {
    color: BENTO_COLORS.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  impactSub: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 12,
  },

  /* Grouped Lists */
  sectionBlock: {
    gap: 10,
  },
  sectionLabel: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
    paddingHorizontal: 2,
  },
  cardList: {
    borderRadius: 24,
    backgroundColor: BENTO_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: BENTO_COLORS.outlineBorder,
    overflow: 'hidden',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  rowPressed: {
    backgroundColor: '#F0F5EE',
  },
  listDivider: {
    height: 1,
    backgroundColor: BENTO_COLORS.divider,
  },
  rowIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rowIconBoxGreen: {
    backgroundColor: BENTO_COLORS.primarySoft,
  },
  rowIconBoxNeutral: {
    backgroundColor: BENTO_COLORS.surfaceContainer,
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  rowTitle: {
    color: BENTO_COLORS.onSurface,
    fontSize: 15.5,
    fontWeight: '600',
  },
  rowTitleFlex: {
    flex: 1,
    color: BENTO_COLORS.onSurface,
    fontSize: 15.5,
    fontWeight: '600',
  },
  rowSubtitle: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  rowValue: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 13.5,
    maxWidth: 110,
  },
  monoVersion: {
    color: BENTO_COLORS.onSurfaceVariant,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  pressed: {
    opacity: 0.8,
  },

  /* Bottom Sheet Modals */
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
    maxHeight: '86%',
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
  inputLabel: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CraveColors.border,
    backgroundColor: '#F9FBF9',
    paddingHorizontal: 13,
    color: CraveColors.ink,
    fontSize: 14,
  },
  errorText: {
    marginTop: 8,
    color: CraveColors.nonVegRed,
    fontSize: 13,
    fontWeight: '600',
  },
  modalAction: {
    marginTop: 18,
  },
  addressList: {
    gap: 8,
    marginBottom: 6,
  },
  addrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CraveColors.border,
    backgroundColor: '#FAFBF9',
  },
  addrRowSelected: {
    borderColor: BENTO_COLORS.primary,
    backgroundColor: CraveColors.greenPale,
  },
  addrCopy: {
    flex: 1,
    gap: 2,
  },
  addrLabel: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  addrLine: {
    color: CraveColors.muted,
    fontSize: 12.5,
  },
  perksIntro: {
    color: CraveColors.inkSecondary,
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 12,
  },
  voucherList: {
    gap: 9,
  },
  voucherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CraveColors.border,
    backgroundColor: '#FAFBF9',
  },
  voucherRowApplied: {
    borderColor: BENTO_COLORS.primary,
    backgroundColor: CraveColors.greenPale,
  },
  voucherCopy: {
    flex: 1,
    gap: 2,
  },
  voucherCode: {
    color: BENTO_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  voucherTitle: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  voucherDesc: {
    color: CraveColors.muted,
    fontSize: 12,
  },
  voucherStatus: {
    color: BENTO_COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  toastText: {
    marginTop: 10,
    color: BENTO_COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  infoBlock: {
    gap: 8,
    paddingVertical: 6,
  },
  faqQ: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  faqA: {
    color: CraveColors.inkSecondary,
    fontSize: 13.5,
    lineHeight: 20,
  },
  aboutBrand: {
    color: CraveColors.ink,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 6,
  },
});
