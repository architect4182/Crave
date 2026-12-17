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
import { coupons } from '@/data/restaurants';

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
    'edit_profile' | 'addresses' | 'help' | 'about' | 'perks' | null
  >(null);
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
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const activeOrder = useMemo(
    () => orders.find((o) => o.status !== 'delivered'),
    [orders]
  );

  const cravePoints = useMemo(() => orders.length * 140 + 180, [orders.length]);
  const nextRewardTarget = 800;
  const pointsProgress = Math.min(cravePoints / nextRewardTarget, 1);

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

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <TabScreenTransition>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.page}>
          {/* iOS Large Title Bar */}
          <View style={styles.largeTitleRow}>
            <Text style={styles.largeTitle}>Profile</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit profile"
              onPress={openEditProfile}
              style={({ pressed }) => [styles.topEditLink, pressed && styles.pressed]}>
              <Text style={styles.topEditText}>Edit</Text>
            </Pressable>
          </View>

          {/* Apple Account Style Centered Identity */}
          <Animated.View entering={FadeInDown.duration(280)} style={styles.accountHero}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit profile photo and details"
              onPress={openEditProfile}
              style={({ pressed }) => [styles.avatarWrap, pressed && styles.pressed]}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{initials || 'CR'}</Text>
              </View>
              <View style={styles.cameraPill}>
                <SymbolView
                  name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                  tintColor={CraveColors.ink}
                  size={11}
                />
              </View>
            </Pressable>

            <Text style={styles.accountName}>{profile.name}</Text>
            <Text style={styles.accountMeta}>
              {profile.email} · {profile.phone}
            </Text>
            {profile.bio ? (
              <Text style={styles.accountBio} numberOfLines={2}>
                {profile.bio}
              </Text>
            ) : null}
          </Animated.View>

          {/* iOS Live Activity Style Active Order Card */}
          {activeOrder && (
            <Animated.View entering={FadeInDown.duration(280).delay(40)}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/order-tracking/[id]',
                    params: { id: activeOrder.id },
                  })
                }
                style={({ pressed }) => [styles.liveActivityCard, pressed && styles.pressed]}>
                <View style={styles.liveActivityTop}>
                  <View style={styles.liveBadge}>
                    <View style={styles.livePulseDot} />
                    <Text style={styles.liveBadgeText}>LIVE ORDER</Text>
                  </View>
                  <Text style={styles.liveEta}>~{activeOrder.estimatedMinutes} min</Text>
                </View>

                <View style={styles.liveActivityMid}>
                  <View style={styles.liveIconCircle}>
                    <SymbolView
                      name={{ ios: 'bicycle', android: 'local_shipping', web: 'local_shipping' }}
                      tintColor={CraveColors.green}
                      size={18}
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
                  <View style={styles.liveTrackPill}>
                    <Text style={styles.liveTrackText}>Track</Text>
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          )}

          {/* Section 1: Crave Green Club & Activity (iOS Inset Grouped) */}
          <Animated.View entering={FadeInDown.duration(280).delay(70)} style={styles.groupWrap}>
            <Text style={styles.groupHeader}>CRAVE REWARDS & ACTIVITY</Text>
            <View style={styles.insetGroup}>
              {/* Rewards Summary Row */}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setCouponToast(null);
                  setActiveSheet('perks');
                }}
                style={({ pressed }) => [styles.rewardsRow, pressed && styles.rowPressed]}>
                <View style={styles.rewardsTop}>
                  <View style={[styles.iosIconTile, { backgroundColor: CraveColors.green }]}>
                    <SymbolView
                      name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
                      tintColor={CraveColors.white}
                      size={16}
                    />
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle}>Crave Green Club</Text>
                    <Text style={styles.rowSubtitle}>
                      {cravePoints} / {nextRewardTarget} pts to next free meal
                    </Text>
                  </View>
                  <View style={styles.goldPill}>
                    <Text style={styles.goldPillText}>Gold</Text>
                  </View>
                </View>
                <View style={styles.iosProgressTrack}>
                  <View
                    style={[styles.iosProgressFill, { width: `${pointsProgress * 100}%` }]}
                  />
                </View>
              </Pressable>

              <View style={styles.insetDivider} />

              {/* Vouchers */}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setCouponToast(null);
                  setActiveSheet('perks');
                }}
                style={({ pressed }) => [styles.groupedRow, pressed && styles.rowPressed]}>
                <View style={[styles.iosIconTile, { backgroundColor: '#2D9D68' }]}>
                  <SymbolView
                    name={{ ios: 'tag.fill', android: 'local_offer', web: 'local_offer' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <Text style={styles.rowTitleFlex}>Vouchers & Perks</Text>
                <Text style={styles.rowValue}>
                  {appliedCoupon ? appliedCoupon.code : `${coupons.length} available`}
                </Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tintColor="#C2C9C4"
                  size={14}
                />
              </Pressable>

              <View style={styles.insetDivider} />

              {/* My Orders */}
              <Pressable
                accessibilityRole="button"
                onPress={() => router.navigate('/orders')}
                style={({ pressed }) => [styles.groupedRow, pressed && styles.rowPressed]}>
                <View style={[styles.iosIconTile, { backgroundColor: '#D49527' }]}>
                  <SymbolView
                    name={{ ios: 'bag.fill', android: 'receipt_long', web: 'receipt_long' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <Text style={styles.rowTitleFlex}>My Orders</Text>
                <Text style={styles.rowValue}>{orders.length}</Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tintColor="#C2C9C4"
                  size={14}
                />
              </Pressable>

              <View style={styles.insetDivider} />

              {/* Favourites */}
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/favourites')}
                style={({ pressed }) => [styles.groupedRow, pressed && styles.rowPressed]}>
                <View style={[styles.iosIconTile, { backgroundColor: '#218C5A' }]}>
                  <SymbolView
                    name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <Text style={styles.rowTitleFlex}>Favourites</Text>
                <Text style={styles.rowValue}>
                  {favorites.length + favoriteDishes.length} saved
                </Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tintColor="#C2C9C4"
                  size={14}
                />
              </Pressable>
            </View>
          </Animated.View>

          {/* Section 2: Delivery & Preferences (iOS Inset Grouped) */}
          <Animated.View entering={FadeInDown.duration(280).delay(110)} style={styles.groupWrap}>
            <Text style={styles.groupHeader}>DELIVERY & PREFERENCES</Text>
            <View style={styles.insetGroup}>
              {/* Saved Addresses */}
              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveSheet('addresses')}
                style={({ pressed }) => [styles.groupedRow, pressed && styles.rowPressed]}>
                <View style={[styles.iosIconTile, { backgroundColor: '#1E824C' }]}>
                  <SymbolView
                    name={{ ios: 'location.fill', android: 'location_on', web: 'location_on' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <Text style={styles.rowTitleFlex}>Saved Addresses</Text>
                <Text style={styles.rowValue} numberOfLines={1}>
                  {selectedAddress.label}
                </Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tintColor="#C2C9C4"
                  size={14}
                />
              </Pressable>

              <View style={styles.insetDivider} />

              {/* Pure Veg Mode */}
              <View style={styles.groupedRow}>
                <View style={[styles.iosIconTile, { backgroundColor: '#34A874' }]}>
                  <SymbolView
                    name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>Pure Veg Mode</Text>
                  <Text style={styles.rowSubtitle}>Show vegetarian kitchens only</Text>
                </View>
                <Switch
                  accessibilityLabel="Toggle Pure Veg mode"
                  value={vegModeOnly}
                  onValueChange={setVegModeOnly}
                  trackColor={{ false: '#DFE4E0', true: CraveColors.green }}
                  thumbColor={CraveColors.white}
                />
              </View>

              <View style={styles.insetDivider} />

              {/* Order Status Alerts */}
              <View style={styles.groupedRow}>
                <View style={[styles.iosIconTile, { backgroundColor: '#4F5E54' }]}>
                  <SymbolView
                    name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>Order Alerts</Text>
                  <Text style={styles.rowSubtitle}>Kitchen & courier updates</Text>
                </View>
                <Switch
                  accessibilityLabel="Toggle order status alerts"
                  value={notifications.orderUpdates}
                  onValueChange={(value) => updateNotifications({ orderUpdates: value })}
                  trackColor={{ false: '#DFE4E0', true: CraveColors.green }}
                  thumbColor={CraveColors.white}
                />
              </View>

              <View style={styles.insetDivider} />

              {/* Offers & Kitchen Drops */}
              <View style={styles.groupedRow}>
                <View style={[styles.iosIconTile, { backgroundColor: '#2B7A57' }]}>
                  <SymbolView
                    name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>Offers & Drops</Text>
                  <Text style={styles.rowSubtitle}>Weekly promos & new menus</Text>
                </View>
                <Switch
                  accessibilityLabel="Toggle promo notifications"
                  value={notifications.promosAndOffers}
                  onValueChange={(value) => updateNotifications({ promosAndOffers: value })}
                  trackColor={{ false: '#DFE4E0', true: CraveColors.green }}
                  thumbColor={CraveColors.white}
                />
              </View>
            </View>
          </Animated.View>

          {/* Section 3: Support (iOS Inset Grouped) */}
          <Animated.View entering={FadeInDown.duration(280).delay(150)} style={styles.groupWrap}>
            <Text style={styles.groupHeader}>SUPPORT</Text>
            <View style={styles.insetGroup}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveSheet('help')}
                style={({ pressed }) => [styles.groupedRow, pressed && styles.rowPressed]}>
                <View style={[styles.iosIconTile, { backgroundColor: '#218C5A' }]}>
                  <SymbolView
                    name={{ ios: 'questionmark.circle.fill', android: 'help', web: 'help' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <Text style={styles.rowTitleFlex}>Help & Support</Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tintColor="#C2C9C4"
                  size={14}
                />
              </Pressable>

              <View style={styles.insetDivider} />

              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveSheet('about')}
                style={({ pressed }) => [styles.groupedRow, pressed && styles.rowPressed]}>
                <View style={[styles.iosIconTile, { backgroundColor: '#7A857E' }]}>
                  <SymbolView
                    name={{ ios: 'info.circle.fill', android: 'info', web: 'info' }}
                    tintColor={CraveColors.white}
                    size={15}
                  />
                </View>
                <Text style={styles.rowTitleFlex}>About Crave</Text>
                <Text style={styles.rowValue}>v1.0.0</Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tintColor="#C2C9C4"
                  size={14}
                />
              </Pressable>
            </View>
          </Animated.View>

          <Text style={styles.footerTagline}>Fresh food. Fast delivery. Good vibes.</Text>
        </View>
      </ScrollView>

      {/* Modals */}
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
                  placeholder="alex@crave.app"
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

            {activeSheet === 'perks' && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Vouchers & Perks</Text>
                  <Pressable onPress={() => setActiveSheet(null)} hitSlop={8}>
                    <SymbolView
                      name={{ ios: 'xmark', android: 'close', web: 'close' }}
                      tintColor={CraveColors.ink}
                      size={19}
                    />
                  </Pressable>
                </View>

                <Text style={styles.perksIntro}>
                  You have {cravePoints} Crave Points. Tap any voucher below to apply it to your
                  active cart.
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
                    Open Vouchers & Perks or your Cart to apply CRAVE30, GREEN5, or FREEDEL.
                  </Text>
                  <Text style={styles.faqQ}>How do I track an active order?</Text>
                  <Text style={styles.faqA}>
                    Tap the Live Order card or open the Orders tab to follow delivery progress.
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
                    Fresh food. Fast delivery. Good vibes. Designed with a clean green-and-white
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
    backgroundColor: CraveColors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 6,
    paddingBottom: 32,
  },
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 18,
    gap: 20,
  },
  largeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  largeTitle: {
    color: CraveColors.ink,
    fontSize: 33,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  topEditLink: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: CraveColors.greenPale,
  },
  topEditText: {
    color: CraveColors.green,
    fontSize: 13.5,
    fontWeight: '700',
  },
  accountHero: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: CraveColors.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#153A26',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  avatarInitials: {
    color: CraveColors.white,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cameraPill: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#17251C',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  accountName: {
    color: CraveColors.ink,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  accountMeta: {
    color: CraveColors.muted,
    fontSize: 13,
    marginTop: 3,
  },
  accountBio: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 300,
    lineHeight: 18,
  },
  liveActivityCard: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
    shadowColor: '#1B3425',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    gap: 10,
  },
  liveActivityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: CraveColors.greenPale,
  },
  livePulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: CraveColors.green,
  },
  liveBadgeText: {
    color: CraveColors.greenDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  liveEta: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '800',
  },
  liveActivityMid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  liveIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: CraveColors.greenPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveCopy: {
    flex: 1,
    minWidth: 0,
  },
  liveRestaurant: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  liveSub: {
    color: CraveColors.muted,
    fontSize: 12,
    marginTop: 1,
  },
  liveTrackPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: CraveColors.green,
  },
  liveTrackText: {
    color: CraveColors.white,
    fontSize: 12.5,
    fontWeight: '800',
  },
  groupWrap: {
    gap: 7,
  },
  groupHeader: {
    color: '#6E7A72',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    paddingHorizontal: 14,
  },
  insetGroup: {
    backgroundColor: CraveColors.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E1E7E2',
  },
  rewardsRow: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  rewardsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  goldPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: CraveColors.greenPale,
  },
  goldPillText: {
    color: CraveColors.greenDark,
    fontSize: 11,
    fontWeight: '800',
  },
  iosProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: CraveColors.greenPale,
    marginLeft: 42,
    overflow: 'hidden',
  },
  iosProgressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: CraveColors.green,
  },
  groupedRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  rowPressed: {
    backgroundColor: '#F3F6F4',
  },
  iosIconTile: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  rowTitleFlex: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  rowSubtitle: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 1,
  },
  rowValue: {
    color: CraveColors.muted,
    fontSize: 14,
    fontWeight: '500',
    maxWidth: 110,
  },
  insetDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E6ECE7',
    marginLeft: 56,
  },
  footerTagline: {
    color: '#9AA39C',
    textAlign: 'center',
    fontSize: 11.5,
    marginTop: -4,
  },
  pressed: {
    opacity: 0.78,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: CraveColors.overlay,
  },
  modalSheet: {
    backgroundColor: CraveColors.white,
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
    marginBottom: 10,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 19,
    fontWeight: '800',
  },
  inputLabel: {
    color: CraveColors.inkSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 11,
    marginBottom: 5,
  },
  input: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 13,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
    color: CraveColors.ink,
    fontSize: 13.5,
  },
  errorText: {
    color: CraveColors.nonVegRed,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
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
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  addrRowSelected: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.green,
  },
  addrCopy: {
    flex: 1,
  },
  addrLabel: {
    color: CraveColors.ink,
    fontSize: 13.5,
    fontWeight: '700',
  },
  addrLine: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 2,
  },
  perksIntro: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  voucherList: {
    gap: 9,
  },
  voucherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
    borderStyle: 'dashed',
  },
  voucherRowApplied: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.green,
    borderStyle: 'solid',
  },
  voucherCopy: {
    flex: 1,
  },
  voucherCode: {
    color: CraveColors.greenDark,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  voucherTitle: {
    color: CraveColors.ink,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  voucherDesc: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 1,
  },
  voucherStatus: {
    color: CraveColors.green,
    fontSize: 12.5,
    fontWeight: '800',
  },
  toastText: {
    color: CraveColors.greenDark,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 10,
  },
  infoBlock: {
    gap: 8,
    paddingVertical: 4,
  },
  aboutBrand: {
    color: CraveColors.green,
    fontSize: 15.5,
    fontWeight: '800',
  },
  faqQ: {
    color: CraveColors.ink,
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 4,
  },
  faqA: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
});
