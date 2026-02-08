import React, { useRef, useState } from "react";
import { View, TextInput, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { useTheme } from "../context/ThemeContext";
import { colors, spacing, responsiveFontSize } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";

const OTPInput = ({ length = 6, onComplete, editable = true }) => {
  const [otp, setOtp] = useState(Array(length).fill(""));
  const inputs = useRef([]);
  const { theme, isDarkMode } = useTheme();

  const handleChange = (text, index) => {
    // Only allow numbers
    if (text && !/^\d+$/.test(text)) return;

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next input
    if (text && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    // Call onComplete when all fields are filled
    if (newOtp.every((digit) => digit !== "")) {
      onComplete(newOtp.join(""));
    }
  };

  const handleKeyPress = (e, index) => {
    // Handle backspace
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {otp.map((digit, index) => (
        <BlurView
          key={index}
          intensity={Platform.OS === "ios" ? 60 : 80}
          tint={isDarkMode ? "dark" : "light"}
          style={[
            styles.inputWrapper,
            { backgroundColor: theme.glassBg, borderColor: theme.glassBorder },
            digit && [styles.inputWrapperFilled, { borderColor: theme.primary }],
          ]}
        >
          <View style={[styles.glassOverlay, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)" }]} />
          <TextInput
            ref={(ref) => (inputs.current[index] = ref)}
            style={[styles.input, { color: theme.text }]}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
            editable={editable}
            placeholderTextColor={theme.textSecondary}
            keyboardAppearance={isDarkMode ? "dark" : "light"}
          />
        </BlurView>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: spacing.lg,
  },
  inputWrapper: {
    width: 50,
    height: 56,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    ...shadows.input,
  },
  inputWrapperFilled: {
    borderWidth: 2,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  input: {
    fontSize: responsiveFontSize(20),
    fontWeight: "bold",
    textAlign: "center",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
});

export default OTPInput;
