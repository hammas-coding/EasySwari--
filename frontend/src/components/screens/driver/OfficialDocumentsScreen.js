import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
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
import { useImagePicker } from "../../../hooks/useImagePicker";
import { userAPI } from "../../services/api";
import GradientButton from "../../common/GradientButton";
import { 
  colors, 
  spacing, 
  wp, 
  fonts, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";

const OfficialDocumentsScreen = () => {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const queryClient = useQueryClient();
  const { pickImage: pickPhoto } = useImagePicker();
  const [isLoading, setIsLoading] = useState(false);
  
  const [images, setImages] = useState({
    cnicFrontImage: user?.cnicFrontImage || null,
    cnicBackImage: user?.cnicBackImage || null,
    drivingLicenseImage: user?.drivingLicenseImage || null,
  });

  const handlePickImage = async (field) => {
    const base64 = await pickPhoto({ aspect: [4, 3], quality: 0.5, base64: true });
    if (base64) {
        setImages(prev => ({ ...prev, [field]: base64 }));
    }
  };

  const updateDocsMutation = useMutation({
    mutationFn: (data) => userAPI.updateOfficialDocuments(data),
    onSuccess: async (response) => {
      if (response.data.success) {
        const updatedUser = { 
            ...user, 
            ...response.data.data 
        };
        await updateUser(updatedUser);
        queryClient.invalidateQueries({ queryKey: ['auth', 'user'] });
        
        showAlert({
          title: "Success",
          message: "Documents updated successfully",
          type: "success",
          onConfirm: () => router.back()
        });
      }
    },
    onError: (error) => {
      console.error("Update documents error:", error.response?.data || error.message);
      showAlert({
        title: "Error",
        message: error.response?.data?.message || "Failed to update documents",
        type: "error"
      });
    }
  });

  const handleUpdateDocuments = async () => {
    updateDocsMutation.mutate(images);
  };

  const DocumentUploadCard = ({ title, field, currentImage }) => (
    <View style={styles.documentContainer}>
        <Text style={[styles.documentTitle, { color: theme.textSecondary }]}>{title}</Text>
        <View style={styles.uploadBoxShadow}>
            <TouchableOpacity onPress={() => handlePickImage(field)} style={[styles.uploadBox, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.glassBorder }]}>
                {currentImage ? (
                    <Image source={{ uri: currentImage }} style={styles.documentImage} />
                ) : (
                    <View style={styles.placeholderContent}>
                        <Ionicons name="cloud-upload-outline" size={32} color={theme.primary} />
                        <Text style={[styles.uploadText, { color: theme.textSecondary }]}>Tap to Upload</Text>
                    </View>
                )}
                {currentImage && (
                    <View style={[styles.editBadge, { backgroundColor: theme.primary }]}>
                        <Ionicons name="pencil" size={14} color={colors.white} />
                    </View>
                )}
            </TouchableOpacity>
        </View>
    </View>
  );

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Official Documents</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.contentCardShadow}>
                <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.contentCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                    <DocumentUploadCard 
                        title="CNIC (Front)" 
                        field="cnicFrontImage" 
                        currentImage={images.cnicFrontImage} 
                    />
                    
                    <View style={[styles.divider, { backgroundColor: theme.border }]} />
                    
                    <DocumentUploadCard 
                        title="CNIC (Back)" 
                        field="cnicBackImage" 
                        currentImage={images.cnicBackImage} 
                    />

                    <View style={[styles.divider, { backgroundColor: theme.border }]} />

                    <DocumentUploadCard 
                        title="Driving License" 
                        field="drivingLicenseImage" 
                        currentImage={images.drivingLicenseImage} 
                    />

                    <View style={styles.buttonContainer}>
                        <GradientButton
                            title="Save Documents"
                            onPress={handleUpdateDocuments}
                            loading={updateDocsMutation.isLoading}
                            disabled={updateDocsMutation.isLoading}
                        />
                    </View>
                </BlurView>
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
    paddingBottom: 40,
    paddingTop: 10,
  },
  contentCardShadow: {
    borderRadius: 28,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  contentCard: {
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  documentContainer: {
    marginBottom: 5,
  },
  documentTitle: {
    fontSize: 12,
    fontFamily: fonts.bold,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  uploadBoxShadow: {
    height: 160,
    borderRadius: 16,
    ...shadows.small,
    backgroundColor: 'transparent',
  },
  uploadBox: {
    height: 160,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  documentImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderContent: {
    alignItems: 'center',
    gap: 8,
  },
  uploadText: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  editBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    padding: 8,
    borderRadius: 20,
    ...shadows.small,
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  buttonContainer: {
    marginTop: 10,
  }
});

export default OfficialDocumentsScreen;
