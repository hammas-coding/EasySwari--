import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAlert } from "../../../context/AlertContext";
import { useForm } from "../../../hooks/useForm";
import { userAPI } from "../../services/api";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import { 
  colors, 
  spacing, 
  wp, 
  fonts, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";

const EditProfileScreen = () => {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  
  const { values, handleChange } = useForm({
    fullName: user?.fullName || "",
    phoneNumber: user?.phoneNumber || "",
  });

  // Mutation for updating profile
  const updateMutation = useMutation({
    mutationFn: (data) => userAPI.updateProfile(data),
    onSuccess: async (response) => {
      if (response.data.success) {
        await updateUser(response.data.data);
        queryClient.invalidateQueries({ queryKey: ['auth', 'user'] });
        
        showAlert({
          title: "Success",
          message: "Profile updated successfully",
          type: "success",
          onConfirm: () => router.back()
        });
      }
    },
    onError: (error) => {
      const message = error.response?.data?.message || "Failed to update profile";
      showAlert({
        title: "Error",
        message: message,
        type: "error"
      });
    }
  });

  const handleUpdateProfile = async () => {
    if (!values.fullName.trim() || !values.phoneNumber.trim()) {
      showAlert({
        title: "Error",
        message: "Please fill in all fields",
        type: "error"
      });
      return;
    }

    updateMutation.mutate(values);
  };

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()} 
            style={[styles.backButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
          >
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Personal Information</Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.formCardShadow}>
                <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"} 
                    style={[styles.formCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Full Name</Text>
                    <GlassInput
                        placeholder="Enter your full name"
                        value={values.fullName}
                        onChangeText={(text) => handleChange("fullName", text)}
                        iconName="person-outline"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Phone Number</Text>
                    <GlassInput
                        placeholder="Enter your phone number"
                        value={values.phoneNumber}
                        onChangeText={(text) => handleChange("phoneNumber", text)}
                        iconName="call-outline"
                        keyboardType="phone-pad"
                    />
                </View>

                <View style={styles.infoNote}>
                    <Ionicons name="information-circle-outline" size={16} color={theme.textSecondary} />
                    <Text style={[styles.noteText, { color: theme.textSecondary }]}>Email address cannot be changed for security reasons.</Text>
                </View>

                <View style={styles.buttonContainer}>
                    <GradientButton
                        title="Save Changes"
                        onPress={handleUpdateProfile}
                        loading={updateMutation.isLoading}
                        disabled={updateMutation.isLoading}
                    />
                </View>
                </BlurView>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingTop: 10,
    paddingBottom: 40,
  },
  formCardShadow: {
    borderRadius: 28,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  formCard: {
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontFamily: fonts.bold,
    marginBottom: 8,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
    paddingHorizontal: 4,
  },
  noteText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    flex: 1,
  },
  buttonContainer: {
    marginTop: 30,
  }
});

export default EditProfileScreen;
