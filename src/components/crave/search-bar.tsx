import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { CraveColors } from '@/constants/crave';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  onFilterPress?: () => void;
  filterActive?: boolean;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  onFilterPress,
  filterActive = false,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.row}>
      <View style={[styles.searchBox, focused && styles.searchBoxFocused]}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          tintColor={focused || value.length > 0 ? CraveColors.green : CraveColors.muted}
          size={19}
        />
        <TextInput
          accessibilityLabel={accessibilityLabel}
          placeholder={placeholder}
          placeholderTextColor={CraveColors.muted}
          returnKeyType="search"
          autoCorrect={false}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {value.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => onChangeText('')}
            hitSlop={10}
            style={({ pressed }) => pressed && styles.pressed}>
            <SymbolView
              name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
              tintColor="#9BA59F"
              size={18}
            />
          </Pressable>
        )}
      </View>

      {onFilterPress && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter restaurants"
          onPress={onFilterPress}
          style={({ pressed }) => [
            styles.filterButton,
            filterActive && styles.filterButtonActive,
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            tintColor={filterActive ? CraveColors.white : CraveColors.green}
            size={20}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    height: 50,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    backgroundColor: CraveColors.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: CraveColors.border,
    shadowColor: '#1B3425',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  searchBoxFocused: {
    borderColor: CraveColors.green,
  },
  input: {
    flex: 1,
    color: CraveColors.ink,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CraveColors.greenPale,
  },
  filterButtonActive: {
    backgroundColor: CraveColors.green,
  },
  pressed: {
    opacity: 0.82,
  },
});
