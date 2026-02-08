import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useForm } from "../../../hooks/useForm";
import AuthContainer from "../../common/AuthContainer";
import AuthHeader from "../../common/AuthHeader";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import { colors, spacing, responsiveFontSize } from "../../styles/globalStyles";
import { useAlert } from "../../../context/AlertContext";

const ForgotPasswordScreen = () => {
  const router = useRouter();
  const { forgotPassword, isLoading } = useAuth();
  const { showAlert } = useAlert();
  const [focusedField, setFocusedField] = useState(null);

  const { values, handleChange } = useForm({
    email: "",
  });

  const validateEmail = () => {
    if (!values.email.trim()) {
      showAlert({ title: "Validation Error", message: "Please enter your email address", type: "error" });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(values.email)) {
      showAlert({ title: "Validation Error", message: "Please enter a valid email address", type: "error" });
      return false;
    }

    return true;
  };

  const handleSendOTP = async () => {
    if (!validateEmail()) return;

    try {
      const result = await forgotPassword(values.email.trim());

      if (result.success) {
        showAlert({
          title: "OTP Sent",
          message: "A verification code has been sent to your email.",
          type: "success",
          confirmText: "OK",
          onConfirm: () => {
             router.push({ pathname: "/(auth)/forgot-password-otp", params: { email: values.email.trim() } });
          }
        });
      }
    } catch (error) {
      showAlert({ title: "Error", message: "Failed to send OTP. Please try again.", type: "error" });
    }
  };

  return (
    <AuthContainer onBack={() => router.back()}>
      <AuthHeader
        iconName="lock-closed-outline"
        title="Forgot Password?"
        subtitle="Enter your email to receive a verification code"
      />

      <View style={styles.form}>
        <GlassInput
          label="Email Address"
          value={values.email}
          onChangeText={(val) => handleChange("email", val)}
          onFocus={() => setFocusedField("email")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your email"
          iconName="mail-outline"
          isFocused={focusedField === "email"}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
          required
        />

        <Text style={styles.infoText}>
          We'll send you a verification code to reset your password.
        </Text>

        <GradientButton
          title="Send Verification Code"
          onPress={handleSendOTP}
          disabled={isLoading}
          loading={isLoading}
          iconName="arrow-forward"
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

export default ForgotPasswordScreen;
