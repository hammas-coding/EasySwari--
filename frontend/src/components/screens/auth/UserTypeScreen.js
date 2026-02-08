import React, { useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Animated,
  Dimensions,
  Platform 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFadeIn, useSlideIn } from "../../../hooks/useAnimation";
import { useTheme } from "../../context/ThemeContext";
import GradientButton from "../../common/GradientButton";
import { 
  colors, 
  spacing, 
  responsiveFontSize,
  wp,
  hp,
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import { USER_TYPES } from "../../../utils/constants";
import UserTypeCard from "../../auth/UserTypeCard";

const { width } = Dimensions.get("window");

const UserTypeScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const [selectedType, setSelectedType] = useState(null);

  const fadeIn = useFadeIn(800);
  const slideIn = useSlideIn(30, 800);

  const handleContinue = () => {
    if (selectedType) {
      router.push({
        pathname: "/(auth)/login",
        params: { userType: selectedType }
      });
    }
  };

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.backgroundGradient}
    >
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[
            styles.container,
            { opacity: fadeIn, transform: [{ translateY: slideIn }] }
        ]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.headerIconContainer, { backgroundColor: `${theme.primary}20` }]}>
              <Ionicons name="car-sport" size={28} color={theme.primary} />
            </View>
            <Text style={[styles.mainTitle, { color: theme.text }]}>Welcome to EasySawari</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Choose how you want to continue</Text>
          </View>

          {/* Cards */}
          <View style={styles.cardsContainer}>
            <UserTypeCard
              type={USER_TYPES.PASSENGER}
              title="Passenger"
              subtitle="Book rides easily"
              iconName="person"
              gradientColors={[colors.gradientStart, colors.primary, colors.primaryDark]}
              isSelected={selectedType === USER_TYPES.PASSENGER}
              onPress={() => setSelectedType(USER_TYPES.PASSENGER)}
              cardStyle={{ width: width > 400 ? wp(42) : wp(88) }}
            />

            <UserTypeCard
              type={USER_TYPES.DRIVER}
              title="Driver"
              subtitle="Start earning today"
              iconName="car"
              gradientColors={[colors.secondary, colors.secondaryDark, "#4F46E5"]}
              isSelected={selectedType === USER_TYPES.DRIVER}
              onPress={() => setSelectedType(USER_TYPES.DRIVER)}
              cardStyle={{ width: width > 400 ? wp(42) : wp(88) }}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <GradientButton
              title="Continue"
              onPress={handleContinue}
              disabled={!selectedType}
              iconName="arrow-forward"
            />
          </View>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  backgroundGradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: wp(6),
    justifyContent: "space-between",
  },
  themeToggle: {
    position: 'absolute',
    top: hp(1),
    right: wp(6),
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    zIndex: 10,
    ...shadows.small,
  },
  header: {
    marginTop: hp(3),
    marginBottom: hp(2),
    alignItems: "center",
  },
  headerIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  mainTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: responsiveFontSize(13),
    textAlign: "center",
  },
  cardsContainer: {
    flexDirection: width > 400 ? "row" : "column",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: hp(2),
  },
  footer: {
    paddingBottom: Platform.OS === "ios" ? spacing.lg : spacing.xl,
    paddingTop: spacing.md,
  },
});

export default UserTypeScreen;
