import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";
import LoadingDots from "../../common/LoadingDots";
import { colors, spacing, globalStyles } from "../../styles/globalStyles";

const SplashScreen = ({ navigation }) => {
  const { isLoading, isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      setTimeout(() => {
        if (isAuthenticated && user) {
          // Navigate based on user type
          if (
            user.userType === "passenger" ||
            user.currentMode === "passenger"
          ) {
            navigation.replace("PassengerMain");
          } else {
            navigation.replace("DriverMain");
          }
        } else {
          navigation.replace("UserType");
        }
      }, 2000);
    }
  }, [isLoading, isAuthenticated, user, navigation]);

  return (
    <View style={[globalStyles.centerContainer, styles.container]}>
      <View style={styles.logoContainer}>
        <View style={styles.logoPlaceholder}>
          <Text style={styles.logoText}>🚗</Text>
        </View>
        <Text style={styles.title}>Easy Sawari</Text>
        <Text style={styles.subtitle}>Ride Easy. Share Easy.</Text>
      </View>

      <View style={styles.loadingContainer}>
        <LoadingDots />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: spacing.xxl,
  },
  logoPlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: colors.lightGray,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  logoText: {
    fontSize: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray,
  },
  loadingContainer: {
    position: "absolute",
    bottom: 100,
  },
});

export default SplashScreen;
