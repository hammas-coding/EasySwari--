import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useCountdown } from "../../../hooks/useCountdown";
import AuthContainer from "../../common/AuthContainer";
import AuthHeader from "../../common/AuthHeader";
import OTPInput from "../../common/OTPInput";
import GradientButton from "../../common/GradientButton";
import { colors, spacing, responsiveFontSize } from "../../styles/globalStyles";
import { useAlert } from "../../../context/AlertContext";

const OTPVerificationScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { email } = params;
  const userData = params.userData ? JSON.parse(params.userData) : null;
  const { verifyOTP, sendOTP, isLoading } = useAuth();
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);
  const { showAlert } = useAlert();

  const { seconds, isActive, start, reset, formattedTime } = useCountdown(60);

  useEffect(() => {
    start();
  }, []);

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      return showAlert({ title: "Invalid OTP", message: "Please enter the complete 6-digit code", type: "error" });
    }

    try {
      const result = await verifyOTP(email, otp, userData);

      if (result.success) {
        showAlert({
          title: "Success! 🎉",
          message: "Your account has been created successfully.",
          type: "success",
          confirmText: "Continue",
          onConfirm: () => {
             router.replace({
                pathname: "/(auth)/login",
                params: { userType: userData?.userType }
              });
          }
        });
      }
    } catch (error) {
       showAlert({ title: "Error", message: "Invalid OTP. Please try again.", type: "error" });
    }
  };

  const handleResendOTP = async () => {
    if (isActive) return;

    setResending(true);
    try {
      const result = await sendOTP(email, userData);

      if (result.success) {
        showAlert({ title: "Success", message: "A new verification code has been sent to your email.", type: "success" });
        reset(60);
      }
    } catch (error) {
       showAlert({ title: "Error", message: "Failed to resend OTP. Please try again.", type: "error" });
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthContainer onBack={() => router.back()}>
      <AuthHeader
        iconName="shield-checkmark-outline"
        title="Verify Your Email"
        subtitle={`Enter the 6-digit code sent to\n${email}`}
      />

      <View style={styles.form}>
        <OTPInput
          length={6}
          onComplete={setOtp}
          editable={!isLoading}
        />

        <Text style={styles.infoText}>
          We've sent a verification code to your email. Please enter it above to complete your registration.
        </Text>

        <GradientButton
          title="Verify & Create Account"
          onPress={handleVerifyOTP}
          disabled={isLoading || otp.length !== 6}
          loading={isLoading}
          iconName="checkmark-circle"
          style={styles.button}
        />

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <TouchableOpacity
            onPress={handleResendOTP}
            disabled={resending || isLoading || isActive}
          >
            <Text style={[
                styles.resendLink, 
                (resending || isLoading || isActive) && styles.resendLinkDisabled
            ]}>
              {resending ? "Sending..." : isActive ? `Resend in ${formattedTime}` : "Resend Now"}
            </Text>
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: spacing.md,
  },
  button: {
    marginTop: spacing.md,
  },
  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.lg,
  },
  resendText: {
    fontSize: responsiveFontSize(13),
    color: colors.gray,
  },
  resendLink: {
    fontSize: responsiveFontSize(13),
    color: colors.primary,
    fontWeight: "700",
  },
  resendLinkDisabled: {
    color: colors.mediumGray,
  },
});

export default OTPVerificationScreen;
