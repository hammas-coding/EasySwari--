import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useForm } from "../../../hooks/useForm";
import { useToggle } from "../../../hooks/useToggle";
import AuthContainer from "../../common/AuthContainer";
import AuthHeader from "../../common/AuthHeader";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import GradientButton from "../../common/GradientButton";
import { colors, spacing, responsiveFontSize } from "../../styles/globalStyles";
import { useAlert } from "../../../context/AlertContext";

const LoginScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userType = params.userType || "passenger";
  const { login, isLoading, logout } = useAuth();
  const { theme } = useTheme();
  const { showAlert } = useAlert();
  
  const [showPassword, togglePassword] = useToggle(false);
  const [focusedField, setFocusedField] = useState(null);

  const { values, handleChange } = useForm({
    email: "",
    password: "",
  });

  const validateForm = () => {
    if (!values.email.trim()) {
      showAlert({ title: "Validation Error", message: "Please enter your email or phone number", type: "error" });
      return false;
    }

    if (!values.password.trim()) {
      showAlert({ title: "Validation Error", message: "Please enter your password", type: "error" });
      return false;
    }

    if (values.password.length < 6) {
      showAlert({ title: "Validation Error", message: "Password must be at least 6 characters", type: "error" });
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const result = await login(values.email.trim(), values.password);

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
      }
    } catch (error) {
      showAlert({ title: "Error", message: "An unexpected error occurred. Please try again.", type: "error" });
    }
  };

  const navigateToMainScreen = (userTypeToNavigate) => {
    if (userTypeToNavigate === "driver") {
      router.replace("/(driver)/(tabs)/home");
    } else {
      router.replace("/(passenger)/(tabs)/home");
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
          value={values.email}
          onChangeText={(val) => handleChange("email", val)}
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
          value={values.password}
          onChangeText={(val) => handleChange("password", val)}
          onFocus={() => setFocusedField("password")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your password"
          iconName="lock-closed-outline"
          isFocused={focusedField === "password"}
          isPassword
          showPassword={showPassword}
          onTogglePassword={togglePassword}
          editable={!isLoading}
        />

        <TouchableOpacity
          style={styles.forgotPassword}
          onPress={() => router.push("/(auth)/forgot-password")}
          disabled={isLoading}
        >
          <Text style={[styles.forgotPasswordText, { color: theme.primary }]}>Forgot Password?</Text>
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
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => router.push({
              pathname: "/(auth)/register",
              params: { userType }
            })}
            disabled={isLoading}
          >
            <Text style={[styles.signUpText, { color: theme.primary }]}>Sign Up</Text>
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
  },
  signUpText: {
    fontSize: responsiveFontSize(13),
    fontWeight: "700",
  },
});

export default LoginScreen;
