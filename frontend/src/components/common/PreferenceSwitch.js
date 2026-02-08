import React from "react";
import { View, Text, StyleSheet, Switch, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "../styles/globalStyles";
import { useTheme } from "../../components/context/ThemeContext";

const PreferenceSwitch = ({ label, value, onValueChange, icon }) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={[styles.switchRow, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.border }]}>
      <View style={styles.switchLeft}>
        <Ionicons name={icon} size={20} color={theme.primary} />
        <Text style={[styles.switchLabel, { color: theme.text }]}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: theme.primary }}
        thumbColor={value ? colors.white : theme.textSecondary}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    minHeight: 64,
    borderRadius: 14,
    borderWidth: 1,
  },
  switchLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  switchLabel: {
    fontSize: 15,
    fontFamily: fonts.semibold,
    paddingTop: Platform.OS === 'android' ? 0 : 2,
  },
});

export default PreferenceSwitch;
