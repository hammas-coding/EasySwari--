import React from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { colors, spacing, responsiveFontSize, wp, hp } from "../styles/globalStyles";

const AuthContainer = ({ children, onBack, showBackButton = true }) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.backgroundGradient}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {showBackButton && onBack && (
              <TouchableOpacity style={styles.backButton} onPress={onBack}>
                <View style={[styles.backButtonContent, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                  <Ionicons name="arrow-back" size={18} color={theme.text} />
                  <Text style={[styles.backButtonText, { color: theme.textSecondary }]}>Back</Text>
                </View>
              </TouchableOpacity>
            )}
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  backgroundGradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: wp(6),
    paddingTop: hp(2),
  },
  backButton: {
    marginBottom: hp(2),
    alignSelf: 'flex-start',
  },
  backButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  backButtonText: {
    fontSize: responsiveFontSize(13),
    fontWeight: '500',
  },
});

export default AuthContainer;
