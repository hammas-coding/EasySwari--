import React from "react";
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, responsiveFontSize } from "../styles/globalStyles";
import { useTheme } from "../context/ThemeContext";

const GradientButton = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  iconName,
  style,
  gradientColors = [colors.gradientStart, colors.gradientEnd],
}) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.buttonDisabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={disabled ? [colors.lightGray, colors.mediumGray] : gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <>
            <Text style={[styles.text, disabled && styles.textDisabled]}>
              {title}
            </Text>
            {iconName && (
              <Ionicons
                name={iconName}
                size={20}
                color={disabled ? colors.gray : colors.white}
                style={styles.icon}
              />
            )}
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    overflow: "hidden",
    elevation: 4,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  buttonDisabled: {
    elevation: 0,
    shadowOpacity: 0,
  },
  gradient: {
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: 54,
  },
  text: {
    fontSize: responsiveFontSize(16),
    fontWeight: "bold",
    color: colors.white,
  },
  textDisabled: {
    color: colors.gray,
  },
  icon: {
    marginLeft: spacing.xs,
  },
});

export default GradientButton;
