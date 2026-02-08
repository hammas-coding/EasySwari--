import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { fonts } from "../styles/globalStyles";
import { shadows } from '../../utils/shadows';
import { useTheme } from "../../components/context/ThemeContext";
import { formatDateTime } from "../../utils/formatters";

const DateTimeButton = ({ label, value, onPress, icon, iconColor }) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.dateButton, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.border }]}
      onPress={onPress}
    >
      <View style={styles.dateIconWrapper}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.dateTextContainer}>
        <Text style={[styles.dateLabel, { color: theme.textSecondary }]}>{label}</Text>
        <Text style={[styles.dateValue, { color: theme.text }]}>
          {formatDateTime(value)}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.border} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
    // minHeight: 74,
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    ...shadows.small,
  },
  dateIconWrapper: {
    width: 33,
    height: 33,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  dateTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  dateLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    lineHeight: 14,
  },
  dateValue: {
    fontSize: 15,
    fontFamily: fonts.semibold,
    marginTop: 2,
    lineHeight: 20,
  },
});

export default DateTimeButton;
