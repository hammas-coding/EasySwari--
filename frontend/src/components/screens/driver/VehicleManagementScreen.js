import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAlert } from "../../../context/AlertContext";
import { vehicleAPI } from "../../services/api";
import GlassInput from "../../common/GlassInput";
import GradientButton from "../../common/GradientButton";
import * as ImagePicker from 'expo-image-picker';
import { 
  colors, 
  spacing, 
  wp, 
  fonts, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";

const VehicleManagementScreen = () => {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const queryClient = useQueryClient();
  const [vehicleId, setVehicleId] = useState(null);

  const [formData, setFormData] = useState({
    vehicleModel: user?.vehicleModel || "",
    vehicleNumberPlate: user?.vehicleNumberPlate || "",
    vehicleColor: user?.vehicleColor || "",
    vehicleImage: user?.vehicleImage || null,
    vehicleYear: "",
    totalSeats: "4",
    vehicleType: "car",
  });

  // Fetch vehicle data via React Query
  const { isLoading } = useQuery({
    queryKey: ['vehicle', 'my-vehicle'],
    queryFn: async () => {
      const response = await vehicleAPI.getOrCreate();
      if (response.data?.success && response.data?.data) {
        const vehicle = response.data.data;
        setVehicleId(vehicle._id);
        setFormData({
          vehicleModel: vehicle.vehicleModel || user?.vehicleModel || "",
          vehicleNumberPlate: vehicle.vehicleNumberPlate || user?.vehicleNumberPlate || "",
          vehicleColor: vehicle.vehicleColor || user?.vehicleColor || "",
          vehicleImage: vehicle.vehiclePhotos?.[0] || user?.vehicleImage || null,
          vehicleYear: vehicle.vehicleYear?.toString() || "",
          totalSeats: vehicle.totalSeats?.toString() || "4",
          vehicleType: vehicle.vehicleType || "car",
        });
        return vehicle;
      }
      return null;
    },
    staleTime: 1000 * 60 * 10, // Cache for 10 minutes
  });

  // Update vehicle via mutation
  const updateMutation = useMutation({
    mutationFn: async (updateData) => {
      return vehicleId
        ? await vehicleAPI.update(vehicleId, updateData)
        : await vehicleAPI.create(updateData);
    },
    onSuccess: async (response) => {
      if (response.data.success) {
        // Invalidate and refetch
        queryClient.invalidateQueries({ queryKey: ['vehicle', 'my-vehicle'] });
        
        // Update local user context
        const updatedUser = {
            ...user,
            vehicleModel: formData.vehicleModel,
            vehicleNumberPlate: formData.vehicleNumberPlate,
            vehicleColor: formData.vehicleColor,
            vehicleImage: formData.vehicleImage
        };
        await updateUser(updatedUser);

        showAlert({
          title: "Success",
          message: "Vehicle details updated successfully",
          type: "success",
          onConfirm: () => router.back()
        });
      }
    },
    onError: (error) => {
      console.error("Update vehicle error:", error.response?.data || error.message);
      showAlert({
        title: "Error",
        message: error.response?.data?.message || "Failed to update vehicle details",
        type: "error"
      });
    }
  });

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
        setFormData({ ...formData, vehicleImage: `data:image/jpeg;base64,${result.assets[0].base64}` });
    }
  };

  const handleUpdateVehicle = async () => {
    if (!formData.vehicleModel || !formData.vehicleNumberPlate) {
      return showAlert({
        title: "Error",
        message: "Model and Number Plate are required",
        type: "error"
      });
    }

    const updateData = {
      vehicleModel: formData.vehicleModel,
      vehicleNumberPlate: formData.vehicleNumberPlate,
      vehicleColor: formData.vehicleColor,
      vehicleYear: parseInt(formData.vehicleYear) || undefined,
      totalSeats: parseInt(formData.totalSeats) || 4,
      vehicleType: formData.vehicleType,
      vehiclePhotos: formData.vehicleImage ? [formData.vehicleImage] : [],
    };

    updateMutation.mutate(updateData);
  };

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
          <Text style={[styles.headerTitle, { color: theme.text }]}>Vehicle Management</Text>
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
            <View style={styles.imageSection}>
                <View style={styles.imageCardShadow}>
                    <TouchableOpacity onPress={pickImage} style={[styles.imageContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F1F5F9", borderColor: theme.glassBorder }]}>
                        {formData.vehicleImage ? (
                            <Image source={{ uri: formData.vehicleImage }} style={styles.vehicleImage} />
                        ) : (
                            <View style={styles.placeholderImage}>
                                <Ionicons name="camera-outline" size={40} color={theme.textSecondary} />
                                <Text style={[styles.addPhotoText, { color: theme.textSecondary }]}>Add Vehicle Photo</Text>
                            </View>
                        )}
                        <View style={[styles.editIconBadge, { backgroundColor: theme.primary }]}>
                            <Ionicons name="pencil" size={16} color={colors.white} />
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.formCardShadow}>
                <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"} 
                    style={[styles.formCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Vehicle Model</Text>
                    <GlassInput
                    placeholder="e.g. Toyota Corolla"
                    value={formData.vehicleModel}
                    onChangeText={(text) => setFormData({ ...formData, vehicleModel: text })}
                    iconName="car-outline"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Number Plate</Text>
                    <GlassInput
                    placeholder="e.g. ABC-123"
                    value={formData.vehicleNumberPlate}
                    onChangeText={(text) => setFormData({ ...formData, vehicleNumberPlate: text })}
                    iconName="id-card-outline"
                    autoCapitalize="characters"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Vehicle Color</Text>
                    <GlassInput
                    placeholder="e.g. White"
                    value={formData.vehicleColor}
                    onChangeText={(text) => setFormData({ ...formData, vehicleColor: text })}
                    iconName="color-palette-outline"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Vehicle Year</Text>
                    <GlassInput
                    placeholder="e.g. 2022"
                    value={formData.vehicleYear}
                    onChangeText={(text) => setFormData({ ...formData, vehicleYear: text })}
                    iconName="calendar-outline"
                    keyboardType="numeric"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Total Seats</Text>
                    <GlassInput
                    placeholder="e.g. 4"
                    value={formData.totalSeats}
                    onChangeText={(text) => setFormData({ ...formData, totalSeats: text })}
                    iconName="people-outline"
                    keyboardType="numeric"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.textSecondary }]}>Vehicle Type</Text>
                    <View style={styles.typeSelector}>
                        {['car', 'bike', 'van', 'suv'].map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[
                                    styles.typeButton,
                                    { borderColor: theme.border },
                                    formData.vehicleType === type && { backgroundColor: theme.primary, borderColor: theme.primary }
                                ]}
                                onPress={() => setFormData({ ...formData, vehicleType: type })}
                            >
                                <Ionicons 
                                    name={
                                        type === 'car' ? 'car' : 
                                        type === 'bike' ? 'bicycle' : 
                                        type === 'van' ? 'bus' : 'car-sport'
                                    } 
                                    size={20} 
                                    color={formData.vehicleType === type ? colors.white : theme.text} 
                                />
                                <Text style={[
                                    styles.typeText, 
                                    { color: formData.vehicleType === type ? colors.white : theme.text }
                                ]}>
                                    {type.toUpperCase()}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.buttonContainer}>
                    <GradientButton
                    title="Save Vehicle Details"
                    onPress={handleUpdateVehicle}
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
    paddingBottom: 40,
  },
  imageSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  imageCardShadow: {
    width: wp(80),
    height: wp(50),
    borderRadius: 24,
    ...shadows.medium,
    backgroundColor: 'transparent',
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    alignItems: 'center',
    gap: 8,
  },
  addPhotoText: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    padding: 10,
    borderRadius: 20,
    ...shadows.small,
  },
  formCardShadow: {
    borderRadius: 28,
    ...shadows.card,
    marginTop: 10,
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
  buttonContainer: {
    marginTop: 10,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  typeText: {
    fontSize: 12,
    fontFamily: fonts.bold,
  }
});

export default VehicleManagementScreen;
