import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useImagePicker } from "../../../hooks/useImagePicker";
import AuthContainer from "../../common/AuthContainer";
import AuthHeader from "../../common/AuthHeader";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import MediaUpload from "../../common/MediaUpload";
import { colors, spacing, responsiveFontSize } from "../../styles/globalStyles";
import { uploadToCloudinary } from "../../../utils/cloudinaryUpload";
import { CLOUDINARY_CONFIG } from "../../../config/cloudinary";
import { useAlert } from "../../../context/AlertContext";

const RegisterScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userType = params.userType || "passenger";
  const { sendOTP, isLoading } = useAuth();
  const { theme } = useTheme();
  const { showAlert } = useAlert();
  const { pickImage: pickPhoto } = useImagePicker();

  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    password: "",
    confirmPassword: "",
    vehicleModel: "",
    vehicleNumberPlate: "",
  });

  const [mediaFiles, setMediaFiles] = useState({
    profilePhoto: null,
    cnicFront: null,
    cnicBack: null,
  });

  // Track which media is currently uploading
  const [uploadingMedia, setUploadingMedia] = useState({
    profilePhoto: false,
    cnicFront: false,
    cnicBack: false,
  });

  const [focusedField, setFocusedField] = useState(null);
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
  });

  const handlePickMedia = async (mediaType) => {
    // 1:1 for Profile Photo, undefined (free crop) for CNIC/Documents
    const aspect = mediaType === 'profilePhoto' ? [1, 1] : undefined;
    
    const uri = await pickPhoto({ 
        quality: 0.8,
        allowsEditing: true, // This enables cropping
        aspect // Only passed if defined
    });
    
    if (uri) {
      // Set uploading state for this specific media
      setUploadingMedia((prev) => ({ ...prev, [mediaType]: true }));
      
      try {
        // Determine folder based on media type
        const folder = mediaType === 'profilePhoto' 
          ? CLOUDINARY_CONFIG.folders.profilePhotos 
          : CLOUDINARY_CONFIG.folders.cnicImages;
        
        // Upload immediately
        const cloudinaryUrl = await uploadToCloudinary(uri, folder);
        
        // Store the uploaded URL
        setMediaFiles((prev) => ({ ...prev, [mediaType]: { uri: cloudinaryUrl, uploaded: true } }));
      } catch (error) {
        showAlert({ title: "Upload Error", message: `Failed to upload ${mediaType}. Please try again.`, type: "error" });
        // Store local URI as fallback
        setMediaFiles((prev) => ({ ...prev, [mediaType]: { uri, uploaded: false } }));
      } finally {
        setUploadingMedia((prev) => ({ ...prev, [mediaType]: false }));
      }
    }
  };

  const removeImage = (mediaType) => {
    setMediaFiles((prev) => ({ ...prev, [mediaType]: null }));
  };

  const validateForm = () => {
    const requiredFields = ["fullName", "phoneNumber", "email", "password"];
    if (userType === "driver") {
      requiredFields.push("vehicleModel", "vehicleNumberPlate");
    }

    for (let field of requiredFields) {
      if (!formData[field]) {
        showAlert({ title: "Error", message: "Please fill in all required fields", type: "error" });
        return false;
      }
    }

    if (formData.password !== formData.confirmPassword) {
      showAlert({ title: "Error", message: "Passwords do not match", type: "error" });
      return false;
    }

    if (formData.password.length < 6) {
      showAlert({ title: "Error", message: "Password must be at least 6 characters", type: "error" });
      return false;
    }

    if (userType === "driver" && (!mediaFiles.cnicFront || !mediaFiles.cnicBack)) {
      showAlert({ title: "Error", message: "Please upload both front and back of CNIC", type: "error" });
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    // Check if any media is still uploading
    if (Object.values(uploadingMedia).some(Boolean)) {
      showAlert({ title: "Please Wait", message: "Images are still uploading. Please wait.", type: "warning" });
      return;
    }

    // Check if driver documents are uploaded
    if (userType === "driver") {
      if (!mediaFiles.cnicFront?.uploaded || !mediaFiles.cnicBack?.uploaded) {
        showAlert({ title: "Error", message: "Please wait for CNIC images to finish uploading.", type: "error" });
        return;
      }
    }

    try {
      const userData = {
        fullName: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        userType,
      };

      if (userType === "driver") {
        userData.vehicleModel = formData.vehicleModel;
        userData.vehicleNumberPlate = formData.vehicleNumberPlate;
        userData.mediaFiles = {
          cnicFront: { uri: mediaFiles.cnicFront.uri },
          cnicBack: { uri: mediaFiles.cnicBack.uri },
        };

        if (mediaFiles.profilePhoto?.uploaded) {
          userData.profilePhoto = { uri: mediaFiles.profilePhoto.uri };
        }
      } else if (mediaFiles.profilePhoto?.uploaded) {
        userData.profilePhoto = { uri: mediaFiles.profilePhoto.uri };
      }

      const result = await sendOTP(formData.email, userData);

      if (result.success) {
        showAlert({
          title: "Success",
          message: "OTP sent to your email. Please check your inbox.",
          type: "success",
          confirmText: "OK",
          onConfirm: () => {
             router.push({
               pathname: "/(auth)/otp-verification",
               params: { 
                 userData: JSON.stringify(userData),
                 email: formData.email 
               }
             });
          }
        });
      } else {
        showAlert({ title: "Registration Failed", message: result.message || "Failed to send OTP", type: "error" });
      }
    } catch (error) {
      showAlert({ title: "Error", message: error.message || "Registration failed. Please try again.", type: "error" });
    }
  };

  return (
    <AuthContainer onBack={() => router.back()}>
      <AuthHeader
        iconName={userType === "driver" ? "car" : "person"}
        title="Create Account"
        subtitle={`Register as ${userType === "passenger" ? "Passenger" : "Driver"}`}
      />

      <View style={styles.form}>
        <GlassInput
          label="Full Name"
          value={formData.fullName}
          onChangeText={(value) => setFormData({ ...formData, fullName: value })}
          onFocus={() => setFocusedField("fullName")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your full name"
          iconName="person-outline"
          isFocused={focusedField === "fullName"}
          autoCapitalize="words"
          required
        />

        <GlassInput
          label="Phone Number"
          value={formData.phoneNumber}
          onChangeText={(value) => setFormData({ ...formData, phoneNumber: value })}
          onFocus={() => setFocusedField("phoneNumber")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your phone number"
          iconName="call-outline"
          isFocused={focusedField === "phoneNumber"}
          keyboardType="phone-pad"
          required
        />

        <GlassInput
          label="Email Address"
          value={formData.email}
          onChangeText={(value) => setFormData({ ...formData, email: value })}
          onFocus={() => setFocusedField("email")}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter your email"
          iconName="mail-outline"
          isFocused={focusedField === "email"}
          keyboardType="email-address"
          autoCapitalize="none"
          required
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
          showPassword={showPassword.password}
          onTogglePassword={() =>
            setShowPassword({ ...showPassword, password: !showPassword.password })
          }
          required
        />

        <GlassInput
          label="Confirm Password"
          value={formData.confirmPassword}
          onChangeText={(value) => setFormData({ ...formData, confirmPassword: value })}
          onFocus={() => setFocusedField("confirmPassword")}
          onBlur={() => setFocusedField(null)}
          placeholder="Confirm your password"
          iconName="lock-closed-outline"
          isFocused={focusedField === "confirmPassword"}
          isPassword
          showPassword={showPassword.confirmPassword}
          onTogglePassword={() =>
            setShowPassword({
              ...showPassword,
              confirmPassword: !showPassword.confirmPassword,
            })
          }
          required
        />

        {userType === "driver" && (
          <>
            <GlassInput
              label="Vehicle Model"
              value={formData.vehicleModel}
              onChangeText={(value) => setFormData({ ...formData, vehicleModel: value })}
              onFocus={() => setFocusedField("vehicleModel")}
              onBlur={() => setFocusedField(null)}
              placeholder="Enter vehicle model"
              iconName="car-outline"
              isFocused={focusedField === "vehicleModel"}
              required
            />

            <GlassInput
              label="License Plate Number"
              value={formData.vehicleNumberPlate}
              onChangeText={(value) =>
                setFormData({ ...formData, vehicleNumberPlate: value })
              }
              onFocus={() => setFocusedField("vehicleNumberPlate")}
              onBlur={() => setFocusedField(null)}
              placeholder="Enter license plate number"
              iconName="document-text-outline"
              isFocused={focusedField === "vehicleNumberPlate"}
              autoCapitalize="characters"
              required
            />

            <MediaUpload
              mediaType="cnicFront"
              title="CNIC Front Photo"
              isRequired
              media={mediaFiles.cnicFront}
              onPress={() => handlePickMedia("cnicFront")}
              onRemove={() => removeImage("cnicFront")}
              disabled={uploadingMedia.cnicFront}
            />

            <MediaUpload
              mediaType="cnicBack"
              title="CNIC Back Photo"
              isRequired
              media={mediaFiles.cnicBack}
              onPress={() => handlePickMedia("cnicBack")}
              onRemove={() => removeImage("cnicBack")}
              disabled={uploadingMedia.cnicBack}
            />
          </>
        )}

        <MediaUpload
          mediaType="profilePhoto"
          title="Profile Photo"
          media={mediaFiles.profilePhoto}
          onPress={() => handlePickMedia("profilePhoto")}
          onRemove={() => removeImage("profilePhoto")}
          disabled={uploadingMedia.profilePhoto}
        />



        <GradientButton
          title={
            userType === "passenger"
              ? "Register as Passenger"
              : "Register as Driver"
          }
          onPress={handleRegister}
          disabled={isLoading || Object.values(uploadingMedia).some(Boolean)}
          loading={isLoading}
          iconName="arrow-forward"
          style={styles.registerButton}
        />

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>Already have an account? </Text>
          <TouchableOpacity
            onPress={() => router.push({
              pathname: "/(auth)/login",
              params: { userType }
            })}
            disabled={Object.values(uploadingMedia).some(Boolean)}
          >
            <Text style={[styles.linkText, { color: theme.primary }]}>Login</Text>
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
  uploadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: spacing.lg,
  },
  uploadingText: {
    marginLeft: spacing.sm,
    fontSize: responsiveFontSize(13),
  },
  registerButton: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  footerText: {
    fontSize: responsiveFontSize(13),
  },
  linkText: {
    fontSize: responsiveFontSize(13),
    fontWeight: "700",
  },
});

export default RegisterScreen;
