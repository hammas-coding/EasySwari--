import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { fonts } from "../styles/globalStyles";
import { useTheme } from "../context/ThemeContext";

const ProfileOption = ({ icon, iconBg, title, onPress, value }) => {
  const { theme } = useTheme();
  
  return (
    <TouchableOpacity 
      style={styles.optionItem} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.optionIconContainer, { backgroundColor: `${iconBg}15` }]}>
        <Ionicons name={icon} size={22} color={iconBg} />
      </View>
      <View style={styles.optionTextContent}>
        <Text style={[styles.optionTitle, { color: theme.text }]}>{title}</Text>
        {value && <Text style={[styles.optionValue, { color: theme.textSecondary }]}>{value}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  optionIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTextContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  optionValue: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: 1,
  },
});

export default ProfileOption;
