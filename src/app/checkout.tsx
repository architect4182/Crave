import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/crave/empty-state';
import { PrimaryButton } from '@/components/crave/primary-button';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { paymentOptions } from '@/data/restaurants';
import type { PaymentMethodId } from '@/types/restaurant';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

const CHECKOUT_COLORS = {
  primary: '#00633A',
  primarySoft: '#C1FFD4',
  background: '#F6FBF4',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F0F5EE',
  onSurface: '#181D19',
  onSurfaceVariant: '#3F4941',
  outlineBorder: 'rgba(190, 201, 191, 0.65)',
  divider: 'rgba(190, 201, 191, 0.42)',
} as const;

function getAddressIcon(label: string): {
  ios: NonNullable<PlatformSymbol['ios']>;
  android: NonNullable<PlatformSymbol['android']>;
} {
  const lower = label.trim().toLowerCase();
  if (lower.includes('home')) return { ios: 'house.fill', android: 'home' };
  if (lower.includes('work') || lower.includes('office')) {
    return { ios: 'briefcase.fill', android: 'work' };
  }
  return { ios: 'location.fill', android: 'location_on' };
}

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const {
    cartItems,
    billSummary,
    appliedCoupon,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    profile,
    placeOrder,
  } = useCrave();

  const [contactName, setContactName] = useState(profile.name);
  const [contactPhone, setContactPhone] = useState(profile.phone);
  const [instructions, setInstructions] = useState(selectedAddress.instructions ?? '');
  const [paymentId, setPaymentId] = useState<PaymentMethodId>('apple_pay');
  const [contactExpanded, setContactExpanded] = useState(false);
  const [paymentExpanded, setPaymentExpanded] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newApt, setNewApt] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate('/cart');
  }

  if (cartItems.length === 0) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.page}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to Cart"
                onPress={handleBack}
                style={({ pressed }) => [styles.backCircleBtn, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                  tintColor={CHECKOUT_COLORS.onSurface}
                  size={20}
                />
              </Pressable>
              <Text style={styles.headerTitle}>Checkout</Text>
            </View>
          </View>
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Nothing to check out"
              subtitle="Add dishes to your cart before proceeding to checkout."
              iosIcon="bag"
              androidIcon="shopping_bag"
              ctaLabel="Explore Restaurants"
              onCtaPress={() => router.navigate('/explore')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const chosenPayment = paymentOptions.find((p) => p.id === paymentId) ?? paymentOptions[0];
  const totalItemsCount = cartItems.reduce((sum, entry) => sum + entry.quantity, 0);

  function handleSaveNewAddress() {
    if (!newLabel.trim() || !newStreet.trim()) {
      setAddressError('Please enter both an address label and street address.');
      return;
    }
    const created = addAddress({
      label: newLabel.trim(),
      addressLine: newStreet.trim(),
      apartment: newApt.trim() || undefined,
    });
    setInstructions(created.instructions ?? '');
    setNewLabel('');
    setNewStreet('');
    setNewApt('');
    setAddressError(null);
    setAddressModalOpen(false);
  }

  function handlePlaceOrder() {
    if (!contactName.trim()) {
      setContactExpanded(true);
      setFormError('Please enter a recipient name.');
      return;
    }
    if (contactPhone.trim().length < 7) {
      setContactExpanded(true);
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    setFormError(null);
    const order = placeOrder({
      deliveryAddress: selectedAddress,
      deliveryInstructions: instructions.trim() || undefined,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      paymentLabel: chosenPayment.label,
    });
    router.replace({ pathname: '/order-confirmation/[id]', params: { id: order.id } });
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.page}>
          {/* Contextual Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to Cart"
                onPress={handleBack}
                style={({ pressed }) => [styles.backCircleBtn, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                  tintColor={CHECKOUT_COLORS.onSurface}
                  size={20}
                />
              </Pressable>
              <View style={styles.headerCopy}>
                <Text style={styles.headerTitle}>Checkout</Text>
                <Text style={styles.headerSubtitle}>Confirm delivery & payment</Text>
              </View>
            </View>

            <View style={styles.etaPill}>
              <Text style={styles.etaPillText}>15–20 min</Text>
            </View>
          </View>

          <ScrollView
            style={styles.flex}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}>
            {/* Delivery Address Card */}
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Delivery address</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setAddressModalOpen(true)}
                  hitSlop={6}>
                  <Text style={styles.addLink}>+ Add new</Text>
                </Pressable>
              </View>

              <View style={styles.optionsList}>
                {addresses.map((addr) => {
                  const selected = addr.id === selectedAddress.id;
                  const addrIcon = getAddressIcon(addr.label);
                  return (
                    <Pressable
                      key={addr.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        selectAddress(addr.id);
                        setInstructions(addr.instructions ?? '');
                      }}
                      style={({ pressed }) => [
                        styles.choiceRow,
                        selected && styles.choiceRowSelected,
                        pressed && styles.pressed,
                      ]}>
                      <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
                        <SymbolView
                          name={{
                            ios: addrIcon.ios,
                            android: addrIcon.android,
                            web: addrIcon.android,
                          }}
                          tintColor={
                            selected
                              ? CHECKOUT_COLORS.primary
                              : CHECKOUT_COLORS.onSurfaceVariant
                          }
                          size={18}
                        />
                      </View>
                      <View style={styles.choiceCopy}>
                        <Text style={styles.choiceTitle}>{addr.label}</Text>
                        <Text style={styles.choiceSub} numberOfLines={2}>
                          {addr.addressLine}
                          {addr.apartment ? ` · ${addr.apartment}` : ''}
                        </Text>
                      </View>
                      <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Delivery instructions</Text>
                <TextInput
                  accessibilityLabel="Delivery instructions"
                  placeholder="Leave with concierge or ring #4B"
                  placeholderTextColor={CHECKOUT_COLORS.onSurfaceVariant}
                  value={instructions}
                  onChangeText={setInstructions}
                  style={styles.input}
                />
              </View>
            </View>

            {/* Contact Details (Minimized with Expand Option) */}
            <View style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: contactExpanded }}
                onPress={() => setContactExpanded((prev) => !prev)}
                style={({ pressed }) => [styles.toggleHeaderBtn, pressed && styles.pressed]}>
                <View style={styles.toggleLeft}>
                  <View style={styles.iconBox}>
                    <SymbolView
                      name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                      tintColor={CHECKOUT_COLORS.primary}
                      size={18}
                    />
                  </View>
                  <View style={styles.toggleCopy}>
                    <Text style={styles.sectionTitle}>Contact details</Text>
                    <Text style={styles.summarySub} numberOfLines={1}>
                      {contactName.trim() || 'Recipient'}
                      {contactPhone.trim() ? ` · ${contactPhone.trim()}` : ''}
                    </Text>
                  </View>
                </View>

                <View style={styles.toggleChip}>
                  <Text style={styles.toggleChipText}>
                    {contactExpanded ? 'Done' : 'Edit'}
                  </Text>
                  <SymbolView
                    name={{
                      ios: contactExpanded ? 'chevron.up' : 'chevron.down',
                      android: contactExpanded ? 'expand_less' : 'expand_more',
                      web: contactExpanded ? 'expand_less' : 'expand_more',
                    }}
                    tintColor={CHECKOUT_COLORS.primary}
                    size={17}
                  />
                </View>
              </Pressable>

              {contactExpanded && (
                <View style={styles.expandedPanel}>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabelSecondary}>Recipient name</Text>
                    <TextInput
                      accessibilityLabel="Recipient name"
                      placeholder="Your full name"
                      placeholderTextColor={CHECKOUT_COLORS.onSurfaceVariant}
                      value={contactName}
                      onChangeText={(text) => {
                        setContactName(text);
                        setFormError(null);
                      }}
                      style={styles.input}
                    />
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabelSecondary}>Phone number</Text>
                    <TextInput
                      accessibilityLabel="Phone number"
                      placeholder="+1 (555) 000-0000"
                      placeholderTextColor={CHECKOUT_COLORS.onSurfaceVariant}
                      keyboardType="phone-pad"
                      value={contactPhone}
                      onChangeText={(text) => {
                        setContactPhone(text);
                        setFormError(null);
                      }}
                      style={styles.input}
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Payment Method (Minimized with Expand Option) */}
            <View style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: paymentExpanded }}
                onPress={() => setPaymentExpanded((prev) => !prev)}
                style={({ pressed }) => [styles.toggleHeaderBtn, pressed && styles.pressed]}>
                <View style={styles.toggleLeft}>
                  <View style={styles.iconBox}>
                    <SymbolView
                      name={{
                        ios: chosenPayment.iosIcon,
                        android: chosenPayment.androidIcon,
                        web: chosenPayment.androidIcon,
                      }}
                      tintColor={CHECKOUT_COLORS.primary}
                      size={18}
                    />
                  </View>
                  <View style={styles.toggleCopy}>
                    <Text style={styles.sectionTitle}>Payment method</Text>
                    <Text style={styles.summarySub} numberOfLines={1}>
                      {chosenPayment.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.toggleChip}>
                  <Text style={styles.toggleChipText}>
                    {paymentExpanded ? 'Done' : 'Change'}
                  </Text>
                  <SymbolView
                    name={{
                      ios: paymentExpanded ? 'chevron.up' : 'chevron.down',
                      android: paymentExpanded ? 'expand_less' : 'expand_more',
                      web: paymentExpanded ? 'expand_less' : 'expand_more',
                    }}
                    tintColor={CHECKOUT_COLORS.primary}
                    size={17}
                  />
                </View>
              </Pressable>

              {paymentExpanded && (
                <View style={styles.expandedPanel}>
                  <View style={styles.optionsList}>
                    {paymentOptions.map((option) => {
                      const selected = option.id === paymentId;
                      return (
                        <Pressable
                          key={option.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          onPress={() => setPaymentId(option.id)}
                          style={({ pressed }) => [
                            styles.choiceRow,
                            selected && styles.choiceRowSelected,
                            pressed && styles.pressed,
                          ]}>
                          <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
                            <SymbolView
                              name={{
                                ios: option.iosIcon,
                                android: option.androidIcon,
                                web: option.androidIcon,
                              }}
                              tintColor={
                                selected
                                  ? CHECKOUT_COLORS.primary
                                  : CHECKOUT_COLORS.onSurfaceVariant
                              }
                              size={18}
                            />
                          </View>
                          <View style={styles.choiceCopy}>
                            <Text style={styles.choiceTitle}>{option.label}</Text>
                            <Text style={styles.choiceSub} numberOfLines={1}>
                              {option.subtitle}
                            </Text>
                          </View>
                          <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                            {selected && <View style={styles.radioInner} />}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>

            {/* Order Summary */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Order summary ({totalItemsCount} items)</Text>

              <View style={styles.billRows}>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Item subtotal</Text>
                  <Text style={styles.billValue}>${billSummary.subtotal.toFixed(2)}</Text>
                </View>

                {billSummary.discount > 0 && (
                  <View style={styles.billRow}>
                    <Text style={styles.billDiscountLabel}>
                      Promo{appliedCoupon ? ` (${appliedCoupon.code})` : ''}
                    </Text>
                    <Text style={styles.billDiscountValue}>
                      -${billSummary.discount.toFixed(2)}
                    </Text>
                  </View>
                )}

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Delivery fee</Text>
                  <Text
                    style={
                      billSummary.deliveryFee === 0 ? styles.billFreeValue : styles.billValue
                    }>
                    {billSummary.deliveryFee === 0
                      ? 'FREE'
                      : `$${billSummary.deliveryFee.toFixed(2)}`}
                  </Text>
                </View>

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Taxes & service fee</Text>
                  <Text style={styles.billValue}>${billSummary.tax.toFixed(2)}</Text>
                </View>

                <View style={styles.billTotalRow}>
                  <Text style={styles.billTotalLabel}>Total to pay</Text>
                  <Text style={styles.billTotalValue}>${billSummary.total.toFixed(2)}</Text>
                </View>
              </View>
            </View>

            {formError && <Text style={styles.errorText}>{formError}</Text>}
          </ScrollView>
        </View>

        {/* Sticky Frosted Bottom Place Order Bar */}
        <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.footerInner}>
            <Pressable
              accessibilityRole="button"
              onPress={handlePlaceOrder}
              style={({ pressed }) => [styles.placeOrderBtn, pressed && styles.pressed]}>
              <Text style={styles.placeOrderText}>
                Place Order · ${billSummary.total.toFixed(2)}
              </Text>
              <SymbolView
                name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                tintColor={CraveColors.white}
                size={18}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Add New Address Modal */}
      <Modal
        animationType="slide"
        transparent
        visible={addressModalOpen}
        onRequestClose={() => setAddressModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close add address modal"
            onPress={() => setAddressModalOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 20) + 14 }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add new address</Text>
              <Pressable onPress={() => setAddressModalOpen(false)} hitSlop={8}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  tintColor={CraveColors.ink}
                  size={19}
                />
              </Pressable>
            </View>

            <Text style={styles.modalInputLabel}>Label (e.g. Studio, Gym)</Text>
            <TextInput
              placeholder="Home / Studio / Friend’s"
              placeholderTextColor={CraveColors.muted}
              value={newLabel}
              onChangeText={(text) => {
                setNewLabel(text);
                setAddressError(null);
              }}
              style={styles.input}
            />

            <Text style={styles.modalInputLabel}>Street address</Text>
            <TextInput
              placeholder="125 Mercer Street, New York"
              placeholderTextColor={CraveColors.muted}
              value={newStreet}
              onChangeText={(text) => {
                setNewStreet(text);
                setAddressError(null);
              }}
              style={styles.input}
            />

            <Text style={styles.modalInputLabel}>Apartment / Suite (optional)</Text>
            <TextInput
              placeholder="Apt 4B"
              placeholderTextColor={CraveColors.muted}
              value={newApt}
              onChangeText={setNewApt}
              style={styles.input}
            />

            {addressError && <Text style={styles.errorText}>{addressError}</Text>}

            <View style={styles.modalAction}>
              <PrimaryButton label="Save Address" onPress={handleSaveNewAddress} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: CHECKOUT_COLORS.background,
  },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },

  /* Header */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 14,
    paddingBottom: 14,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CHECKOUT_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CHECKOUT_COLORS.outlineBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#181D19',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
    flexShrink: 0,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    color: CHECKOUT_COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 1,
  },
  etaPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: CHECKOUT_COLORS.primarySoft,
    flexShrink: 0,
  },
  etaPillText: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  scrollContent: {
    gap: 16,
    paddingBottom: 28,
  },

  /* Cards */
  card: {
    borderRadius: 24,
    backgroundColor: CHECKOUT_COLORS.surfaceLowest,
    borderWidth: 1,
    borderColor: CHECKOUT_COLORS.outlineBorder,
    padding: 16,
    gap: 14,
    shadowColor: '#181D19',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.1,
  },
  addLink: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  optionsList: {
    gap: 8,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CHECKOUT_COLORS.outlineBorder,
    backgroundColor: CHECKOUT_COLORS.surfaceLowest,
  },
  choiceRowSelected: {
    borderWidth: 2,
    borderColor: CHECKOUT_COLORS.primary,
    backgroundColor: 'rgba(193, 255, 212, 0.28)',
    padding: 11,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: CHECKOUT_COLORS.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconBoxSelected: {
    backgroundColor: CHECKOUT_COLORS.surfaceLowest,
  },
  choiceCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  choiceTitle: {
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  choiceSub: {
    color: CHECKOUT_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#6F7A70',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioOuterSelected: {
    borderColor: CHECKOUT_COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: CHECKOUT_COLORS.primary,
  },

  /* Collapsible Contact & Payment Sections */
  toggleHeaderBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  summarySub: {
    color: CHECKOUT_COLORS.onSurfaceVariant,
    fontSize: 12,
  },
  toggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: CHECKOUT_COLORS.surfaceLow,
    flexShrink: 0,
  },
  toggleChipText: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  expandedPanel: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: CHECKOUT_COLORS.divider,
    gap: 12,
  },

  /* Inputs */
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 12.5,
    fontWeight: '700',
  },
  fieldLabelSecondary: {
    color: CHECKOUT_COLORS.onSurfaceVariant,
    fontSize: 12.5,
    fontWeight: '600',
  },
  input: {
    height: 44,
    paddingVertical: 0,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: CHECKOUT_COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: CHECKOUT_COLORS.outlineBorder,
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, unknown>) : {}),
  },
  errorText: {
    color: '#BA1A1A',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },

  /* Bill Summary */
  billRows: {
    gap: 8,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billLabel: {
    color: CHECKOUT_COLORS.onSurfaceVariant,
    fontSize: 14,
  },
  billValue: {
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 14,
  },
  billDiscountLabel: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  billDiscountValue: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  billFreeValue: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  billTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: CHECKOUT_COLORS.divider,
  },
  billTotalLabel: {
    color: CHECKOUT_COLORS.onSurface,
    fontSize: 18,
    fontWeight: '800',
  },
  billTotalValue: {
    color: CHECKOUT_COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
  },

  /* Sticky Footer */
  footerBar: {
    borderTopWidth: 1,
    borderTopColor: CHECKOUT_COLORS.outlineBorder,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: '#181D19',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 6,
  },
  footerInner: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  placeOrderBtn: {
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: CHECKOUT_COLORS.primary,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#003820',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  placeOrderText: {
    color: CraveColors.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },

  /* Add Address Modal */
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
  modalInputLabel: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 5,
  },
  modalAction: {
    marginTop: 18,
  },
});
