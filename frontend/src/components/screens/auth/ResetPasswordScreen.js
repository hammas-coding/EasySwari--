import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useForm } from "../../../hooks/useForm";
import { useToggle } from "../../../hooks/useToggle";
import AuthContainer from "../../common/AuthContainer";
import AuthHeader from "../../common/AuthHeader";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import { colors, spacing, responsiveFontSize } from "../../styles/globalStyles";
import { useAlert } from "../../../context/AlertContext";

const ResetPasswordScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { email, otp } = params;
  const { resetPassword, isLoading } = useAuth();
  const { showAlert } = useAlert();
  
  const [focusedField, setFocusedField] = useState(null);
  const [showPassword, togglePassword] = useToggle(false);
  const [showConfirmPassword, toggleConfirmPassword] = useToggle(false);

  const { values, handleChange } = useForm({
    password: "",
    confirmPassword: "",
  });

  const validatePassword = () => {
    if (!values.password.trim()) {
      showAlert({ title: "Validation Error", message: "Please enter a new password", type: "error" });
      return false;
    }

    if (values.password.length < 6) {
      showAlert({ title: "Validation Error", message: "Password must be at least 6 characters", type: "error" });
      return false;
    }

    if (values.password !== values.confirmPassword) {
      showAlert({ title: "Validation Error", message: "Passwords do not match", type: "error" });
      return false;
    }

    return true;
  };

  const handleResetPassword = async () => {
    if (!validatePassword()) return;

    try {
      const result = await resetPassword(email, otp, values.password);

      if (result.success) {
        showAlert({
          title: "Success",
          message: "Your password has been reset successfully. Please login with your new password.",
          type: "success",
          confirmText: "Go to Login",
          onConfirm: () => {
            router.replace("/(auth)/user-type");
          }
        });
      }
    } catch (error) {
       showAlert({ title: "Error", message: "Failed to reset password. Please try again.", type: "error" });
    }
  };

  return (
    <AuthContainer onBack={() => router.back()}>
      <AuthHeader
        iconName="key-outline"
        title="Reset Password"
        subtitle="Create a new password for your account"
      />

      <View style={styles.form}>
        <GlassInput
          label="New Password"
          value={values.password}
          onChangeText={(val) => handleChange("password", val)}
          onFocus={() => setFocusedField("password")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter new password"
          iconName="lock-closed-outline"
          isFocused={focusedField === "password"}
          isPassword
          showPassword={showPassword}
          onTogglePassword={togglePassword}
          editable={!isLoading}
          required
        />

        <GlassInput
          label="Confirm Password"
          value={values.confirmPassword}
          onChangeText={(val) => handleChange("confirmPassword", val)}
          onFocus={() => setFocusedField("confirmPassword")}
          onBlur={() => setFocusedField(null)}
          placeholder="Confirm new password"
          iconName="lock-closed-outline"
          isFocused={focusedField === "confirmPassword"}
          isPassword
          showPassword={showConfirmPassword}
          onTogglePassword={toggleConfirmPassword}
          editable={!isLoading}
          required
        />

        <Text style={styles.infoText}>
          Password must be at least 6 characters long.
        </Text>

        <GradientButton
          title="Reset Password"
          onPress={handleResetPassword}
          disabled={isLoading}
          loading={isLoading}
          iconName="checkmark-circle"
          style={styles.button}
        />
      </View>
    </AuthContainer>
  );
};

const styles = StyleSheet.create({
  form: {
    flex: 1,
    marginTop: spacing.lg,
  },
  infoText: {
    fontSize: responsiveFontSize(13),
    color: colors.gray,
    textAlign: "center",
    marginBottom: spacing.xl,
    lineHeight: responsiveFontSize(18),
  },
  button: {
    marginTop: spacing.md,
  },
});

export default ResetPasswordScreen;
