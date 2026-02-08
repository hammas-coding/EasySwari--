import React from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, responsiveFontSize } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const GlassInput = ({
  label,
  value,
  onChangeText,
  onFocus,
  onBlur,
  placeholder,
  iconName,
  isFocused,
  isPassword,
  showPassword,
  onTogglePassword,
  editable = true,
  keyboardType,
  autoCapitalize,
  autoCorrect = false,
  required = false,
  ...props
}) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          {label} {required && <Text style={styles.required}>*</Text>}
        </Text>
      )}
      <BlurView
        intensity={Platform.OS === "ios" ? 60 : 80}
        tint={isDarkMode ? "dark" : "light"}
        style={[
          styles.inputWrapper, 
          { backgroundColor: theme.glassBg, borderColor: theme.glassBorder },
          isFocused && [styles.inputWrapperFocused, { borderColor: theme.primary }]
        ]}
      >
        <View style={[styles.glassOverlay, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)" }]} />
        {iconName && (
          <Ionicons
            name={iconName}
            size={20}
            color={isFocused ? theme.primary : theme.textSecondary}
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={[styles.input, { color: theme.text }, isPassword && styles.passwordInput]}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          secureTextEntry={isPassword && !showPassword}
          placeholderTextColor={theme.textSecondary}
          keyboardAppearance={isDarkMode ? "dark" : "light"}
          editable={editable}
          {...props}
        />
        {isPassword && (
          <TouchableOpacity style={styles.eyeIcon} onPress={onTogglePassword}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        )}
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: responsiveFontSize(13),
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  required: {
    color: colors.error,
    fontSize: responsiveFontSize(13),
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    minHeight: 56,
    ...shadows.input,
  },
  inputWrapperFocused: {
    borderWidth: 2,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  inputIcon: {
    marginLeft: spacing.md,
    zIndex: 1,
  },
  input: {
    flex: 1,
    fontSize: responsiveFontSize(14),
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    zIndex: 1,
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: "absolute",
    right: spacing.md,
    padding: 4,
    zIndex: 2,
  },
});

export default GlassInput;
