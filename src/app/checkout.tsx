import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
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
import { PriceSummary } from '@/components/crave/price-summary';
import { PrimaryButton } from '@/components/crave/primary-button';
import { ScreenHeader } from '@/components/crave/screen-header';
import { CraveColors } from '@/constants/crave';
import { useCrave } from '@/context/crave-context';
import { paymentOptions } from '@/data/restaurants';
import type { PaymentMethodId } from '@/types/restaurant';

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
  const [formError, setFormError] = useState<string | null>(null);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newApt, setNewApt] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  if (cartItems.length === 0) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.page}>
          <ScreenHeader title="Checkout" fallbackRoute="/explore" />
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Nothing to check out"
              subtitle="Add dishes to your cart before proceeding to checkout."
              iosIcon="bag"
              androidIcon="shopping_cart"
              ctaLabel="Explore Restaurants"
              onCtaPress={() => router.navigate('/explore')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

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
      setFormError('Please enter a recipient name.');
      return;
    }
    if (contactPhone.trim().length < 7) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    setFormError(null);
    const chosenPayment = paymentOptions.find((p) => p.id === paymentId) ?? paymentOptions[0];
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
          <ScreenHeader title="Checkout" subtitle="Confirm delivery & payment" fallbackRoute="/explore" />

          <ScrollView
            style={styles.flex}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}>
            {/* Delivery Address Section */}
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Delivery address</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setAddressModalOpen(true)}>
                  <Text style={styles.addLink}>+ Add new</Text>
                </Pressable>
              </View>

              <View style={styles.optionsList}>
                {addresses.map((addr) => {
                  const selected = addr.id === selectedAddress.id;
                  return (
                    <Pressable
                      key={addr.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        selectAddress(addr.id);
                        setInstructions(addr.instructions ?? '');
                      }}
                      style={[styles.choiceRow, selected && styles.choiceRowSelected]}>
                      <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
                        <SymbolView
                          name={{ ios: 'location.fill', android: 'location_on', web: 'location_on' }}
                          tintColor={selected ? CraveColors.green : CraveColors.muted}
                          size={17}
                        />
                      </View>
                      <View style={styles.choiceCopy}>
                        <Text style={styles.choiceTitle}>{addr.label}</Text>
                        <Text style={styles.choiceSub}>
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

              <Text style={styles.inputLabel}>Delivery instructions</Text>
              <TextInput
                accessibilityLabel="Delivery instructions"
                placeholder="e.g. Leave at door, call on arrival"
                placeholderTextColor={CraveColors.muted}
                value={instructions}
                onChangeText={setInstructions}
                style={styles.input}
              />
            </View>

            {/* Contact Info Section */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Contact details</Text>

              <Text style={styles.inputLabel}>Recipient name</Text>
              <TextInput
                accessibilityLabel="Recipient name"
                placeholder="Your full name"
                placeholderTextColor={CraveColors.muted}
                value={contactName}
                onChangeText={(t) => {
                  setContactName(t);
                  setFormError(null);
                }}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Phone number</Text>
              <TextInput
                accessibilityLabel="Contact phone number"
                placeholder="+1 (555) 000-0000"
                placeholderTextColor={CraveColors.muted}
                keyboardType="phone-pad"
                value={contactPhone}
                onChangeText={(t) => {
                  setContactPhone(t);
                  setFormError(null);
                }}
                style={styles.input}
              />
            </View>

            {/* Simulated Payment Methods */}
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Payment method</Text>
                <Text style={styles.demoTag}>Simulated</Text>
              </View>

              <View style={styles.optionsList}>
                {paymentOptions.map((option) => {
                  const selected = option.id === paymentId;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setPaymentId(option.id)}
                      style={[styles.choiceRow, selected && styles.choiceRowSelected]}>
                      <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
                        <SymbolView
                          name={{
                            ios: option.iosIcon,
                            android: option.androidIcon,
                            web: option.androidIcon,
                          }}
                          tintColor={selected ? CraveColors.green : CraveColors.inkSecondary}
                          size={17}
                        />
                      </View>
                      <View style={styles.choiceCopy}>
                        <Text style={styles.choiceTitle}>{option.label}</Text>
                        <Text style={styles.choiceSub}>{option.subtitle}</Text>
                      </View>
                      <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <PriceSummary
              title={`Order summary (${cartItems.reduce((s, c) => s + c.quantity, 0)} items)`}
              subtotal={billSummary.subtotal}
              discount={billSummary.discount}
              couponCode={appliedCoupon?.code}
              deliveryFee={billSummary.deliveryFee}
              tax={billSummary.tax}
              total={billSummary.total}
            />

            {formError && <Text style={styles.errorText}>{formError}</Text>}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <PrimaryButton
              label={`Place Order · $${billSummary.total.toFixed(2)}`}
              iosIcon="checkmark.circle.fill"
              androidIcon="check_circle"
              onPress={handlePlaceOrder}
            />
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

            <Text style={styles.inputLabel}>Label (e.g. Studio, Gym)</Text>
            <TextInput
              placeholder="Home / Studio / Friend’s"
              placeholderTextColor={CraveColors.muted}
              value={newLabel}
              onChangeText={(t) => {
                setNewLabel(t);
                setAddressError(null);
              }}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Street address</Text>
            <TextInput
              placeholder="123 Greenpoint Ave, Brooklyn, NY"
              placeholderTextColor={CraveColors.muted}
              value={newStreet}
              onChangeText={(t) => {
                setNewStreet(t);
                setAddressError(null);
              }}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Apartment / Suite (optional)</Text>
            <TextInput
              placeholder="Apt 3C"
              placeholderTextColor={CraveColors.muted}
              value={newApt}
              onChangeText={setNewApt}
              style={styles.input}
            />

            {addressError && <Text style={styles.errorText}>{addressError}</Text>}

            <View style={styles.modalBtnWrap}>
              <PrimaryButton label="Save & Select Address" onPress={handleSaveNewAddress} />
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
    backgroundColor: CraveColors.background,
  },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 14,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: CraveColors.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  addLink: {
    color: CraveColors.green,
    fontSize: 13,
    fontWeight: '700',
  },
  demoTag: {
    color: CraveColors.green,
    fontSize: 10.5,
    fontWeight: '700',
    backgroundColor: CraveColors.greenPale,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  optionsList: {
    gap: 8,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 13,
    backgroundColor: CraveColors.background,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  choiceRowSelected: {
    backgroundColor: CraveColors.greenPale,
    borderColor: CraveColors.green,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.white,
  },
  iconBoxSelected: {
    backgroundColor: CraveColors.white,
  },
  choiceCopy: {
    flex: 1,
  },
  choiceTitle: {
    color: CraveColors.ink,
    fontSize: 13.5,
    fontWeight: '700',
  },
  choiceSub: {
    color: CraveColors.muted,
    fontSize: 11.5,
    marginTop: 2,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C5CEC8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: CraveColors.green,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: CraveColors.green,
  },
  inputLabel: {
    color: CraveColors.inkSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 6,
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
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 8,
  },
  footer: {
    paddingTop: 10,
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
    marginBottom: 6,
  },
  modalTitle: {
    color: CraveColors.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  modalBtnWrap: {
    marginTop: 18,
  },
});
