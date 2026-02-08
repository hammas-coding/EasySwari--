import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { userAPI } from "../../services/api";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import { 
  colors, 
  spacing, 
  wp, 
  hp, 
  responsiveFontSize, 
  fonts 
} from "../../styles/globalStyles";

const ChangePasswordScreen = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const handleChangePassword = async () => {
    if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert("Error", "New passwords do not match");
      return;
    }

    if (formData.newPassword.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    try {
      setIsLoading(true);
      const response = await userAPI.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      if (response.data.success) {
        Alert.alert("Success", "Password changed successfully", [
          { text: "OK", onPress: () => router.back() }
        ]);
      }
    } catch (error) {
      const message = error.response?.data?.message || "Failed to change password";
      Alert.alert("Error", message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.white, "#F8FAFC", "#EEF2FF"]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.black} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Change Password</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <Text style={styles.label}>Current Password</Text>
            <GlassInput
              placeholder="Enter current password"
              value={formData.currentPassword}
              onChangeText={(text) => setFormData({ ...formData, currentPassword: text })}
              isPassword
              showPassword={showPassword.current}
              onTogglePassword={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
              iconName="lock-closed-outline"
            />

            <View style={styles.spacer} />

            <Text style={styles.label}>New Password</Text>
            <GlassInput
              placeholder="Enter new password"
              value={formData.newPassword}
              onChangeText={(text) => setFormData({ ...formData, newPassword: text })}
              isPassword
              showPassword={showPassword.new}
              onTogglePassword={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
              iconName="key-outline"
            />

            <View style={styles.spacer} />

            <Text style={styles.label}>Confirm New Password</Text>
            <GlassInput
              placeholder="Confirm new password"
              value={formData.confirmPassword}
              onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
              isPassword
              showPassword={showPassword.confirm}
              onTogglePassword={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
              iconName="checkmark-circle-outline"
            />

            <View style={styles.buttonWrapper}>
              <GradientButton
                title="Update Password"
                onPress={handleChangePassword}
                loading={isLoading}
                disabled={isLoading}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(6),
    paddingVertical: 15,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.black,
  },
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingTop: 20,
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.black,
    marginBottom: 8,
    marginLeft: 4,
  },
  spacer: {
    height: 20,
  },
  buttonWrapper: {
    marginTop: 40,
  }
});

export default ChangePasswordScreen;
