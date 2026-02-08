import React from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { fonts } from "../styles/globalStyles";
import { useTheme } from "../context/ThemeContext";

const LocationInputField = ({
  placeholder,
  value,
  onChangeText,
  onFocus,
  iconName,
  iconColor,
  isLocating = false,
  onLocatePress,
  onClear,
  showGpsLabel = false,
}) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={styles.inputWrapper}>
      <View style={styles.iconContainer}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>
      <View style={styles.inputContent}>
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          placeholderTextColor={theme.textSecondary}
          keyboardAppearance={isDarkMode ? "dark" : "light"}
        />
        {showGpsLabel && (
          <Text style={[styles.detectingText, { color: theme.primary }]}>
            {isLocating ? "Detecting location..." : "Using GPS"}
          </Text>
        )}
      </View>
      
      {value && value !== "Current Location" ? (
        <TouchableOpacity onPress={onClear}>
          <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
        </TouchableOpacity>
      ) : onLocatePress ? (
        <TouchableOpacity onPress={onLocatePress} disabled={isLocating}>
          {isLocating ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : (
            <Ionicons name="locate" size={18} color={theme.primary} />
          )}
        </TouchableOpacity>
      ) : value === "Current Location" ? (
         <TouchableOpacity onPress={onClear}>
            <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
         </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 32,
    alignItems: 'center',
  },
  inputContent: {
    flex: 1,
    marginLeft: 8,
  },
  input: {
    fontSize: 15,
    fontFamily: fonts.medium,
    padding: 0,
    height: 30,
  },
  detectingText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: 2,
  },
});

export default LocationInputField;
