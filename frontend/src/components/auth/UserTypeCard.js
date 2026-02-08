import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform 
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { 
  colors, 
  spacing, 
  responsiveFontSize,
  hp,
} from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";

const UserTypeCard = ({ type, title, subtitle, iconName, gradientColors, isSelected, onPress, cardStyle }) => {
  const { theme, isDarkMode } = useTheme();
  const width = cardStyle?.width || (Platform.OS === 'web' ? '42%' : '88%');

  return (
    <TouchableOpacity
      style={[styles.card, { width }, isSelected && styles.selectedCard]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {isSelected ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradient}
        >
          <View style={styles.checkmarkContainer}>
            <Ionicons name="checkmark-circle" size={24} color={colors.white} />
          </View>
          
          <View style={[styles.iconContainer, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Ionicons name={iconName} size={32} color={colors.white} />
          </View>
          
          <Text style={[styles.cardTitle, styles.selectedCardTitle]}>
            {title}
          </Text>
          
          <Text style={[styles.cardSubtitle, styles.selectedCardSubtitle]}>
            {subtitle}
          </Text>
        </LinearGradient>
      ) : (
        <BlurView
          intensity={Platform.OS === "ios" ? 80 : 100}
          tint={isDarkMode ? "dark" : "light"}
          style={[styles.glassCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
        >
          <View style={[styles.glassOverlay, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)" }]} />
          
          <View style={[styles.iconContainer, { backgroundColor: `${theme.primary}15` }]}>
            <Ionicons name={iconName} size={32} color={theme.primary} />
          </View>
          
          <Text style={[styles.cardTitle, { color: theme.text }]}>{title}</Text>
          
          <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
        </BlurView>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
    ...shadows.card,
  },
  selectedCard: {
    ...shadows.large,
  },
  cardGradient: {
    padding: spacing.lg,
    alignItems: "center",
    minHeight: hp(18),
    justifyContent: "center",
    position: "relative",
  },
  glassCard: {
    padding: spacing.lg,
    alignItems: "center",
    minHeight: hp(18),
    justifyContent: "center",
    position: "relative",
    borderWidth: 1,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  cardTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  selectedCardTitle: {
    color: colors.white,
  },
  cardSubtitle: {
    fontSize: responsiveFontSize(12),
    textAlign: "center",
    lineHeight: responsiveFontSize(16),
  },
  selectedCardSubtitle: {
    color: "rgba(255, 255, 255, 0.95)",
  },
  checkmarkContainer: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
  },
});

export default UserTypeCard;
