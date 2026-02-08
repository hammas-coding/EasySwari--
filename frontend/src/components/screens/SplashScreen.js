import React, { useEffect } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useFadeIn, useScaleIn } from "../../hooks/useAnimation";
import { colors, spacing, responsiveFontSize } from "../../styles/globalStyles";

const SplashScreen = ({ navigation }) => {
  const fadeAnim = useFadeIn(1000);
  const scaleAnim = useScaleIn(0.3, 1000);

  useEffect(() => {
    // Navigate to UserType screen after 2.5 seconds
    const timer = setTimeout(() => {
      navigation.replace("UserType");
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.primary, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="car-sport" size={80} color={colors.white} />
        </View>
        <Text style={styles.appName}>EasySawari</Text>
        <Text style={styles.tagline}>Your Ride, Your Way</Text>
      </Animated.View>

      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <Text style={styles.version}>Version 1.0.0</Text>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  appName: {
    fontSize: responsiveFontSize(36),
    fontWeight: "bold",
    color: colors.white,
    marginBottom: spacing.sm,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: responsiveFontSize(14),
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
  },
  footer: {
    position: "absolute",
    bottom: spacing.xl,
  },
  version: {
    fontSize: responsiveFontSize(12),
    color: "rgba(255, 255, 255, 0.7)",
  },
});

export default SplashScreen;
