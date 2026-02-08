import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { colors, spacing } from "../styles/globalStyles";
import { useTheme } from "../context/ThemeContext";

const Button = ({
  title,
  onPress,
  style,
  textStyle,
  disabled = false,
  loading = false,
  variant = "primary",
}) => {
  const { theme } = useTheme();
  const buttonStyle = [
    styles.button,
    styles[variant],
    style,
    disabled && styles.disabled,
  ];

  const buttonTextStyle = [
    styles.buttonText,
    styles[`${variant}Text`],
    textStyle,
    disabled && styles.disabledText,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors.black : theme.primary}
        />
      ) : (
        <Text style={buttonTextStyle}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: spacing.sm,
    minHeight: 50,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  primaryText: {
    color: colors.black,
  },
  secondaryText: {
    color: colors.primary,
  },
  disabled: {
    backgroundColor: colors.lightGray,
    borderColor: colors.lightGray,
  },
  disabledText: {
    color: colors.gray,
  },
});

export default Button;
