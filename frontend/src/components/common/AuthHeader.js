import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { colors, spacing, responsiveFontSize } from "../styles/globalStyles";

const AuthHeader = ({ iconName, title, subtitle }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.header}>
      {iconName && (
        <View style={[styles.iconContainer, { backgroundColor: `${theme.primary}20` }]}>
          <Ionicons name={iconName} size={32} color={theme.primary} />
        </View>
      )}
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {subtitle && <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: responsiveFontSize(28),
    fontWeight: "bold",
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  subtitle: {
    fontSize: responsiveFontSize(14),
    textAlign: "center",
  },
});

export default AuthHeader;
