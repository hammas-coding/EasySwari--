import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

// Import screens
import SplashScreen from "../screens/auth/SplashScreen";
import UserTypeScreen from "../screens/auth/UserTypeScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import OTPVerificationScreen from "../screens/auth/OTPVerificationScreen";
import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";
import ForgotPasswordOTPScreen from "../screens/auth/ForgotPasswordOTPScreen";
import ResetPasswordScreen from "../screens/auth/ResetPasswordScreen";
import PassengerMainScreen from "../screens/passenger/PassengerMainScreen";
import DriverMainScreen from "../screens/driver/DriverMainScreen";
import NotificationScreen from "../screens/driver/NotificationScreen";
import ChatScreen from "../screens/driver/ChatScreen";
import RideDetailsScreen from "../screens/driver/RideDetailsScreen";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { isAuthenticated, isInitializing, user } = useAuth();
  const { theme } = useTheme();

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={
        isAuthenticated
          ? user?.userType === "driver"
            ? "DriverMain"
            : "PassengerMain"
          : "Splash"
      }
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="UserType" component={UserTypeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />

      {/* Forgot Password Flow */}
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen
        name="ForgotPasswordOTP"
        component={ForgotPasswordOTPScreen}
      />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

      <Stack.Screen name="PassengerMain" component={PassengerMainScreen} />
      <Stack.Screen name="DriverMain" component={DriverMainScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="RideDetails" component={RideDetailsScreen} />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
});

export default AppNavigator;
