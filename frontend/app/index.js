import React, { useEffect } from "react";
import { View, Text, StyleSheet, Animated, Dimensions, ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { useAuth } from "../src/components/context/AuthContext";
import { colors, spacing, responsiveFontSize, fonts } from "../src/components/styles/globalStyles";

const { width, height } = Dimensions.get("window");

const SplashScreen = () => {
  const router = useRouter();
  const { isAuthenticated, user, isInitializing } = useAuth();
  
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.3)).current;
  const textSlideAnim = React.useRef(new Animated.Value(20)).current;
  const textFadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered Animation Sequence
    Animated.sequence([
      // 1. Logo Pop In
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      // 2. Text Slide Up
      Animated.parallel([
        Animated.timing(textFadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(textSlideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    if (!isInitializing) {
      const timer = setTimeout(() => {
        if (isAuthenticated) {
          if (user?.userType === 'driver') {
            router.replace('/(driver)/(tabs)/home');
          } else {
             router.replace('/(passenger)/(tabs)/home'); 
          }
        } else {
          router.replace('/(auth)/user-type');
        }
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [isInitializing, isAuthenticated, user]);

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[colors.primaryDark, colors.secondaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative Background Circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />

      {/* Glassmorphism Content Card */}
      <Animated.View
        style={[
          styles.contentContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <BlurView intensity={30} tint="light" style={styles.glassCard}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={[colors.white, "rgba(255,255,255,0.5)"]}
              style={styles.iconGradient}
            >
              <Ionicons name="car-sport" size={64} color={colors.secondary} />
            </LinearGradient>
          </View>
          
          <Animated.View 
            style={{ 
              opacity: textFadeAnim, 
              transform: [{ translateY: textSlideAnim }],
              alignItems: 'center' 
            }}
          >
            <Text style={styles.appName}>EasySawari</Text>
            <Text style={styles.tagline}>Your Ride, Your Way</Text>
          </Animated.View>
        </BlurView>
      </Animated.View>

      {/* Footer */}
      <Animated.View style={[styles.footer, { opacity: textFadeAnim }]}>
        <Text style={styles.version}>v1.0.0 • Secure & Fast</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.primaryDark,
  },
  // Decorative Circles
  circle: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.2,
  },
  circle1: {
    width: width * 0.8,
    height: width * 0.8,
    backgroundColor: colors.primaryLight,
    top: -width * 0.2,
    right: -width * 0.2,
  },
  circle2: {
    width: width * 1.2,
    height: width * 1.2,
    backgroundColor: colors.secondary,
    bottom: -width * 0.4,
    left: -width * 0.4,
  },
  circle3: {
    width: width * 0.4,
    height: width * 0.4,
    backgroundColor: colors.white,
    top: height * 0.2,
    left: -width * 0.1,
    opacity: 0.1,
  },
  
  contentContainer: {
    alignItems: "center",
    width: width * 0.85,
  },
  glassCard: {
    paddingVertical: 50,
    paddingHorizontal: 30,
    borderRadius: 32,
    alignItems: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    overflow: "hidden",
  },
  
  // Logo Styles
  iconContainer: {
    marginBottom: spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  iconGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
  },
  
  // Text Styles
  appName: {
    fontSize: responsiveFontSize(32),
    fontFamily: fonts.bold,
    color: colors.white,
    marginBottom: spacing.xs,
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.medium,
    color: "rgba(255, 255, 255, 0.9)",
    letterSpacing: 1,
  },
  
  // Footer
  footer: {
    position: "absolute",
    bottom: spacing.xxl,
  },
  version: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.regular,
    color: "rgba(255, 255, 255, 0.6)",
    letterSpacing: 2,
  },
});

export default SplashScreen;
