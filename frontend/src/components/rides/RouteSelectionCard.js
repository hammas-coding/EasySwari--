import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { fonts, spacing } from "../styles/globalStyles";
import { shadows } from '../../utils/shadows';
import { useTheme } from "../context/ThemeContext";
import LocationInputField from "../common/LocationInputField";

const RouteSelectionCard = ({
  fromLocation,
  toLocation,
  activeSearch,
  searchText,
  suggestions,
  isSearching,
  onSearchChange,
  onFocus,
  onSelectPlace,
  onClear,
  isLocating = false,
  onLocatePress,
}) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={[styles.locationCardShadow, { borderColor: theme.glassBorder }]}>
      <BlurView intensity={90} tint={isDarkMode ? "dark" : "light"} style={[styles.locationCard, { backgroundColor: theme.glassBg }]}>
        {/* From Location */}
        <LocationInputField
          placeholder="From Location"
          value={activeSearch === 'from' ? searchText : fromLocation.address}
          onChangeText={(text) => onSearchChange(text, 'from')}
          onFocus={() => onFocus('from')}
          iconName="location"
          iconColor={theme.primary}
          isLocating={isLocating}
          onLocatePress={onLocatePress}
          onClear={() => onClear('from')}
          showGpsLabel={fromLocation.address === "Current Location"}
        />

        <View style={[styles.inlineDivider, { backgroundColor: theme.border }]} />

        {/* To Location */}
        <LocationInputField
          placeholder="To Location"
          value={activeSearch === 'to' ? searchText : toLocation.address}
          onChangeText={(text) => onSearchChange(text, 'to')}
          onFocus={() => onFocus('to')}
          iconName="radio-button-on"
          iconColor={theme.secondary}
          onClear={() => onClear('to')}
        />

        {/* Suggestions List */}
        {activeSearch && suggestions && suggestions.length > 0 && (
          <View style={[styles.suggestionsWrapper, { borderTopColor: theme.border }]}>
            {suggestions.map((item) => (
              <TouchableOpacity
                key={item.place_id}
                style={[styles.suggestionItem, { borderBottomColor: theme.border }]}
                onPress={() => onSelectPlace(item)}
              >
                <Ionicons name="location-outline" size={18} color={theme.textSecondary} />
                <View style={styles.suggestionTextContainer}>
                  <Text style={[styles.suggestionMainText, { color: theme.text }]} numberOfLines={1}>
                    {item.display_name.split(',')[0]}
                  </Text>
                  <Text style={[styles.suggestionSubText, { color: theme.textSecondary }]} numberOfLines={1}>
                    {item.display_name}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  locationCardShadow: {
    borderRadius: 24,
    ...shadows.medium,
    marginBottom: spacing.md,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  locationCard: {
    padding: 16,
    borderRadius: 24,
    overflow: 'hidden',
  },
  inlineDivider: {
    height: 1,
    marginVertical: 12,
    marginLeft: 40,
  },
  suggestionsWrapper: {
    marginTop: 10,
    borderTopWidth: 1,
    paddingTop: 5,
    maxHeight: 250,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  suggestionTextContainer: {
    flex: 1,
  },
  suggestionMainText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  suggestionSubText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: 2,
    opacity: 0.8,
  },
});

export default RouteSelectionCard;
