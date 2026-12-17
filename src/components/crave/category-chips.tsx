import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { CraveColors } from '@/constants/crave';

type PlatformSymbol = Exclude<SymbolViewProps['name'], string>;

export type ChipOption<T extends string> = {
  id: T;
  label: string;
  iosIcon?: NonNullable<PlatformSymbol['ios']>;
  androidIcon?: NonNullable<PlatformSymbol['android']>;
};

type CategoryChipsProps<T extends string> = {
  options: ChipOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  compact?: boolean;
};

export function CategoryChips<T extends string>({
  options,
  selected,
  onSelect,
  compact = false,
}: CategoryChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.list}>
      {options.map((option) => {
        const isSelected = option.id === selected;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.id)}
            style={({ pressed }) => [
              styles.chip,
              compact && styles.chipCompact,
              isSelected && styles.chipSelected,
              pressed && styles.pressed,
            ]}>
            {option.iosIcon && option.androidIcon && (
              <SymbolView
                name={{ ios: option.iosIcon, android: option.androidIcon, web: option.androidIcon }}
                tintColor={isSelected ? CraveColors.white : CraveColors.green}
                size={13}
              />
            )}
            <Text
              style={[
                styles.label,
                compact && styles.labelCompact,
                isSelected && styles.labelSelected,
              ]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 37,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
  },
  chipCompact: {
    minHeight: 32,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  chipSelected: {
    backgroundColor: CraveColors.green,
    borderColor: CraveColors.green,
  },
  label: {
    color: CraveColors.inkSecondary,
    fontSize: 12.5,
    fontWeight: '600',
  },
  labelCompact: {
    fontSize: 11.5,
  },
  labelSelected: {
    color: CraveColors.white,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
  },
});
