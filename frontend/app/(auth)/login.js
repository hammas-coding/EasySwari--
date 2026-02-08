import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../src/components/context/AuthContext";
import { useAlert } from "../../src/context/AlertContext";
import AuthContainer from "../../src/components/common/AuthContainer";
import AuthHeader from "../../src/components/common/AuthHeader";
import GlassInput from "../../src/components/common/GlassInput";
import GradientButton from "../../src/components/common/GradientButton";
import { colors, spacing, responsiveFontSize } from "../../src/components/styles/globalStyles";

const LoginScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userType = params.userType || "passenger"; // Default to passenger if not param
  const { login, isLoading, logout } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [focusedField, setFocusedField] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    if (!formData.email.trim()) {
      showAlert({ title: "Validation Error", message: "Please enter your email or phone number", type: "error" });
      return false;
    }

    if (!formData.password.trim()) {
      showAlert({ title: "Validation Error", message: "Please enter your password", type: "error" });
      return false;
    }

    if (formData.password.length < 6) {
      showAlert({ title: "Validation Error", message: "Password must be at least 6 characters", type: "error" });
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const result = await login(formData.email.trim(), formData.password);

      if (result.success) {
        const loggedInUserType = result.user?.userType || result.user?.currentMode;

        if (loggedInUserType !== userType) {
          await logout();

          const correctType = loggedInUserType === "driver" ? "Driver" : "Passenger";
          const selectedType = userType === "driver" ? "Driver" : "Passenger";



          showAlert({
            title: "Wrong Account Type",
            message: `This account is registered as ${correctType}.\n\nYou selected ${selectedType} login.\n\nPlease go back and select "${correctType}" to continue.`,
            type: "warning",
            confirmText: `Go to ${correctType} Login`,
            cancelText: "Cancel",
            onConfirm: () => router.replace({ pathname: "/(auth)/login", params: { userType: loggedInUserType } }),
            onCancel: () => router.back(),
          });
          return;
        }

        showAlert({
          title: "Welcome Back! 👋",
          message: `Logged in as ${loggedInUserType === "driver" ? "Driver" : "Passenger"}`,
          type: "success",
          confirmText: "Continue",
          onConfirm: () => navigateToMainScreen(loggedInUserType),
        });
      } else {
        showAlert({ title: "Login Failed", message: result.message || "Invalid credentials", type: "error" });
      }
    } catch (error) {
      showAlert({ title: "Error", message: "An unexpected error occurred. Please try again.", type: "error" });
    }
  };

  const navigateToMainScreen = (userTypeToNavigate) => {
    // In Expo Router, replace acts like reset if we replace to a new layout group
    if (userTypeToNavigate === "driver") {
      router.replace("/(driver)/home");
    } else {
      router.replace("/(passenger)/home");
    }
  };

  return (
    <AuthContainer onBack={() => router.back()}>
      <AuthHeader
        iconName={userType === "driver" ? "car" : "person"}
        title="Welcome Back"
        subtitle={`Login as ${userType === "passenger" ? "Passenger" : "Driver"}`}
      />

      <View style={styles.form}>
        <GlassInput
          label="Email or Phone Number"
          value={formData.email}
          onChangeText={(value) => setFormData({ ...formData, email: value })}
          onFocus={() => setFocusedField("email")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your email or phone"
          iconName="mail-outline"
          isFocused={focusedField === "email"}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />

        <GlassInput
          label="Password"
          value={formData.password}
          onChangeText={(value) => setFormData({ ...formData, password: value })}
          onFocus={() => setFocusedField("password")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your password"
          iconName="lock-closed-outline"
          isFocused={focusedField === "password"}
          isPassword
          showPassword={showPassword}
          onTogglePassword={() => setShowPassword(!showPassword)}
          editable={!isLoading}
        />

        <TouchableOpacity
          style={styles.forgotPassword}
          onPress={() => router.push("/(auth)/forgot-password")}
          disabled={isLoading}
        >
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>

        <GradientButton
          title={isLoading ? "Logging in..." : "Login"}
          onPress={handleLogin}
          disabled={isLoading}
          loading={isLoading}
          iconName="arrow-forward"
          style={styles.loginButton}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => router.push({ pathname: "/(auth)/register", params: { userType } })}
            disabled={isLoading}
          >
            <Text style={styles.signUpText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </AuthContainer>
  );
};

const styles = StyleSheet.create({
  form: {
    flex: 1,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: spacing.xl,
    marginTop: -spacing.sm,
  },
  forgotPasswordText: {
    color: colors.primary,
    fontSize: responsiveFontSize(13),
    fontWeight: "600",
  },
  loginButton: {
    marginBottom: spacing.lg,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.md,
  },
  footerText: {
    fontSize: responsiveFontSize(13),
    color: colors.gray,
  },
  signUpText: {
    fontSize: responsiveFontSize(13),
    color: colors.primary,
    fontWeight: "700",
  },
});

export default LoginScreen;
