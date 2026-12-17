import { StyleSheet, Text, View } from 'react-native';

import { CraveColors } from '@/constants/crave';

type PriceSummaryProps = {
  title?: string;
  subtotal: number;
  discount?: number;
  couponCode?: string;
  deliveryFee: number;
  tax: number;
  total: number;
};

export function PriceSummary({
  title = 'Bill summary',
  subtotal,
  discount = 0,
  couponCode,
  deliveryFee,
  tax,
  total,
}: PriceSummaryProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Item subtotal</Text>
        <Text style={styles.value}>${subtotal.toFixed(2)}</Text>
      </View>

      {discount > 0 && (
        <View style={styles.row}>
          <Text style={styles.discountLabel}>
            Coupon discount{couponCode ? ` (${couponCode})` : ''}
          </Text>
          <Text style={styles.discountValue}>-${discount.toFixed(2)}</Text>
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.label}>Delivery fee</Text>
        <Text style={[styles.value, deliveryFee === 0 && styles.freeText]}>
          {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Taxes & service fee</Text>
        <Text style={styles.value}>${tax.toFixed(2)}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.totalLabel}>Total to pay</Text>
        <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CraveColors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: CraveColors.border,
    gap: 10,
  },
  title: {
    color: CraveColors.ink,
    fontSize: 15.5,
    fontWeight: '800',
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: CraveColors.inkSecondary,
    fontSize: 13,
  },
  value: {
    color: CraveColors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  discountLabel: {
    color: CraveColors.green,
    fontSize: 13,
    fontWeight: '600',
  },
  discountValue: {
    color: CraveColors.green,
    fontSize: 13,
    fontWeight: '800',
  },
  freeText: {
    color: CraveColors.green,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#EFF3F0',
    marginVertical: 2,
  },
  totalLabel: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  totalValue: {
    color: CraveColors.green,
    fontSize: 17.5,
    fontWeight: '800',
  },
});
