import React from "react";
import { View, Text, TextInput, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { colors, spacing, responsiveFontSize, fonts } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const GlassTextArea = ({
  label,
  value,
  onChangeText,
  onFocus,
  onBlur,
  placeholder,
  isFocused,
  editable = true,
  required = false,
  numberOfLines = 4,
  maxLength,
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
        <TextInput
          style={[styles.textArea, { color: theme.text }]}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholderTextColor={theme.textSecondary}
          keyboardAppearance={isDarkMode ? "dark" : "light"}
          editable={editable}
          multiline
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          textAlignVertical="top"
          {...props}
        />
        {maxLength && (
          <Text style={[styles.charCount, { color: theme.textSecondary }]}>
            {value?.length || 0}/{maxLength}
          </Text>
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
    fontFamily: fonts.semibold,
    marginBottom: spacing.sm,
  },
  required: {
    color: colors.error,
    fontSize: responsiveFontSize(13),
  },
  inputWrapper: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    minHeight: 120,
    ...shadows.input,
  },
  inputWrapperFocused: {
    borderWidth: 2,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  textArea: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.regular,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingTop: spacing.md,
    zIndex: 1,
    minHeight: 100,
  },
  charCount: {
    position: "absolute",
    bottom: 8,
    right: 12,
    fontSize: 11,
    fontFamily: fonts.medium,
    zIndex: 2,
  },
});

export default GlassTextArea;
