import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
  Dimensions,
  Image,
  ActivityIndicator,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useRouter } from "expo-router";
import { useAlert } from "../../../context/AlertContext";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { userAPI } from "../../services/api";
import { useImagePicker } from "../../../hooks/useImagePicker";
import { useToggle } from "../../../hooks/useToggle";
import { uploadToCloudinary } from "../../../utils/cloudinaryUpload";
import { 
  colors, 
  spacing, 
  wp, 
  hp, 
  responsiveFontSize, 
  fonts 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import InfoCard from "../../common/InfoCard";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const PassengerProfileScreen = () => {
  const { user, logout, updateUser } = useAuth();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const { showAlert } = useAlert();
  const router = useRouter();
  const { pickImage } = useImagePicker();
  
  const [isDriverMode, toggleDriverMode] = useToggle(false);
  const [isUploading, setIsUploading] = useState(false);

  // Dark Mode Animation State
  const spinValue = useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(spinValue, {
      toValue: isDarkMode ? 1 : 0,
      duration: 300,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [isDarkMode]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });
  
  useEffect(() => {
    fetchLatestProfile();
  }, []);

  const fetchLatestProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      if (response.data.success) {
        updateUser(response.data.data);
      }
    } catch (error) {
      console.error("Failed to refresh profile:", error);
    }
  };

  const handleEditLocation = (location) => {
    router.push({
      pathname: "/add-location",
      params: { id: location._id }
    });
  };

  const handleAddNewLocation = () => {
    router.push("/add-location");
  };

  const handleDeleteLocation = async (locationId) => {
    showAlert({
      title: "Delete Location",
      message: "Are you sure you want to delete this saved location?",
      type: "warning",
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
           const response = await userAPI.deleteSavedLocation(locationId);
           if (response.data.success) {
             updateUser({ ...user, savedLocations: response.data.data });
           }
        } catch (error) {
           console.error("Delete location error:", error);
           showAlert({ title: "Error", message: "Failed to delete location", type: "error" });
        }
      },
      onCancel: () => {},
    });
  };

  const navigateToChangePassword = () => {
    router.push("/(passenger)/change-password");
  };

  const navigateToEditProfile = () => {
    router.push("/(passenger)/edit-profile");
  };

  const handlePickImage = async () => {
    const uri = await pickImage({ aspect: [1, 1], quality: 0.8 });
    if (uri) {
      handleUploadImage(uri);
    }
  };

  const handleUploadImage = async (uri) => {
    try {
      setIsUploading(true);
      const imageUrl = await uploadToCloudinary(uri, "profile_photos");
      
      const response = await userAPI.updateProfile({ profilePhoto: imageUrl });

      if (response.data.success) {
        await updateUser(response.data.data);
        showAlert({ title: "Success", message: "Profile picture updated successfully!", type: "success" });
      }
    } catch (error) {
      console.error("Upload error:", error);
      showAlert({ title: "Error", message: "Failed to update profile picture. Please try again.", type: "error" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogout = () => {
    showAlert({
      title: "Logout",
      message: "Are you sure you want to logout?",
      type: "warning",
      confirmText: "Logout",
      cancelText: "Cancel",
      showCloseButton: true,
      onConfirm: () => {
        logout();
        router.replace("/(auth)/user-type");
      },
      onCancel: () => {},
    });
  };

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
            <TouchableOpacity 
              style={styles.settingsBtn}
              onPress={toggleTheme}
            >
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <Ionicons 
                    name={isDarkMode ? "moon" : "sunny"} 
                    size={24} 
                    color={theme.icon} 
                  />
              </Animated.View>
            </TouchableOpacity>
          </View>

          <BlurView 
            intensity={Platform.OS === "ios" ? 80 : 100} 
            tint={isDarkMode ? "dark" : "light"} 
            style={[styles.headerCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder, marginHorizontal: wp(6), marginTop: spacing.md, borderRadius: 24, padding: 20, overflow: 'hidden' }]}
          >
            <View style={styles.avatarWrapper}>
              <View style={[styles.avatarContainer, { backgroundColor: theme.card }]}>
                <LinearGradient
                  colors={[theme.primary, theme.secondary]}
                  style={styles.avatar}
                >
                  {user?.profilePhoto ? (
                    <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
                  ) : (
                    <Text style={styles.avatarText}>
                      {user?.fullName?.charAt(0).toUpperCase() || "H"}
                    </Text>
                  )}
                </LinearGradient>
              </View>

              <TouchableOpacity 
                style={[styles.cameraBtn, { backgroundColor: theme.card, borderColor: theme.glassBorder }]} 
                onPress={handlePickImage}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <Ionicons name="camera" size={18} color={theme.primary} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={[styles.userName, { color: theme.text }]}>{user?.fullName || "Huzaifa Noor"}</Text>
            <Text style={[styles.memberSince, { color: theme.textSecondary }]}>Member since 2023</Text>
          </BlurView>

          <BlurView intensity={80} tint={isDarkMode ? "dark" : "light"} style={[styles.modeToggleCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
             <Text style={[styles.modeLabel, { color: theme.text }]}>Driver Mode</Text>
             <Switch
                value={isDriverMode}
                onValueChange={toggleDriverMode}
                trackColor={{ false: isDarkMode ? "#334155" : "#CBD5E1", true: theme.primary }}
                thumbColor={theme.white}
                ios_backgroundColor={isDarkMode ? "#334155" : "#CBD5E1"}
             />
          </BlurView>

          {/* Contact Information */}
          <InfoCard title="Contact Information">
             <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Phone Number</Text>
                <View style={styles.infoValueContainer}>
                   <Text style={[styles.infoValue, { color: theme.text }]}>{user?.phoneNumber || "+1234567890"}</Text>
                </View>
             </View>
             <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Email</Text>
                <View style={styles.infoValueContainer}>
                   <Text style={[styles.infoValue, { color: theme.text }]}>{user?.email || "huzaifa@example.com"}</Text>
                </View>
             </View>
             <View style={[styles.verifiedBadge, { backgroundColor: theme.success }]}>
                <Ionicons name="checkmark-circle" size={14} color={theme.white} />
                <Text style={styles.verifiedText}>Verified</Text>
             </View>
          </InfoCard>

          {/* Saved Locations */}
          <InfoCard title="Saved Locations">
             {user?.savedLocations && user.savedLocations.length > 0 ? (
               user.savedLocations.map((loc, index) => (
                 <View key={index} style={[styles.savedLocationWrapper, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(248, 250, 252, 0.8)" }]}>
                   <TouchableOpacity 
                      style={styles.locationItemContent}
                      onPress={() => handleEditLocation(loc)}
                   >
                      <Ionicons 
                        name={loc.name.toLowerCase().includes('home') ? "home" : loc.name.toLowerCase().includes('work') ? "briefcase" : "location"} 
                        size={18} 
                        color={theme.icon} 
                      />
                      <View style={{flex: 1}}>
                        <Text style={[styles.locationText, { color: theme.text }]}>{loc.name}</Text>
                        <Text style={[styles.addressText, { color: theme.textSecondary }]} numberOfLines={1}>{loc.address}</Text>
                      </View>
                   </TouchableOpacity>
                   
                   <TouchableOpacity 
                      style={styles.deleteLocationBtn}
                      onPress={() => handleDeleteLocation(loc._id)}
                   >
                      <Ionicons name="trash-outline" size={18} color={theme.error} />
                   </TouchableOpacity>
                 </View>
               ))
             ) : (
                <Text style={[styles.noLocationsText, { color: theme.textSecondary }]}>No saved locations yet.</Text>
             )}
             
             <TouchableOpacity style={[styles.locationItem, styles.addLocation, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.03)" : "rgba(248, 250, 252, 0.4)", borderColor: theme.border }]} onPress={handleAddNewLocation}>
                <Ionicons name="add" size={20} color={theme.icon} />
                <Text style={[styles.locationText, { color: theme.text }]}>Add New Location</Text>
             </TouchableOpacity>
          </InfoCard>

          {/* Rewards & Loyalty */}
          <InfoCard title="Rewards & Loyalty">
             <Text style={[styles.pointsText, { color: theme.text }]}>1200 pts • Gold Member</Text>
             <View style={[styles.progressBg, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.1)" : "#E2E8F0" }]}>
                <LinearGradient
                   colors={[theme.primary, theme.secondary]}
                   start={{ x: 0, y: 0 }}
                   end={{ x: 1, y: 0 }}
                   style={[styles.progressFill, { width: '70%' }]}
                />
             </View>
          </InfoCard>

          {/* Travel Stats */}
          <InfoCard title="Travel Stats">
             <View style={styles.statLine}>
                <Text style={[styles.statText, { color: theme.textSecondary }]}>Total Rides: <Text style={[styles.statVal, { color: theme.text }]}>50</Text></Text>
             </View>
             <View style={styles.statLine}>
                <Text style={[styles.statText, { color: theme.textSecondary }]}>Distance Traveled: <Text style={[styles.statVal, { color: theme.text }]}>1200 km</Text></Text>
             </View>
             <View style={styles.statLine}>
                <Text style={[styles.statText, { color: theme.textSecondary }]}>CO₂ Saved: <Text style={[styles.statVal, { color: theme.text }]}>300 kg (Eco rides)</Text></Text>
             </View>
          </InfoCard>

          {/* Action Buttons */}
          <View style={styles.actionSection}>
              <TouchableOpacity activeOpacity={0.8} style={styles.mainBtnContainer} onPress={navigateToEditProfile}>
                <LinearGradient
                  colors={[colors.primary, colors.secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.mainBtn}
                >
                  <Text style={styles.mainBtnText}>Edit Profile</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.outlineBtn, { backgroundColor: theme.card, borderColor: theme.border }]} 
                onPress={navigateToChangePassword}
              >
                  <Text style={[styles.outlineBtnText, { color: theme.text }]}>Change Password</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.logoutLink} onPress={handleLogout}>
                  <Text style={styles.logoutLinkText}>Logout</Text>
              </TouchableOpacity>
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
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 120,
  },
  header: {
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: fonts.bold,
  },
  settingsBtn: {
    padding: 8,
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  avatarWrapper: {
    position: 'relative',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    ...shadows.small,
  },
  avatarContainer: {
    borderRadius: 54,
    padding: 4,
    ...shadows.medium,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  userName: {
    fontSize: 22,
    fontFamily: fonts.bold,
    marginTop: 15,
  },
  memberSince: {
    fontSize: 13,
    fontFamily: fonts.regular,
    marginTop: 4,
  },
  modeToggleCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    marginVertical: 15,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modeLabel: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  infoValueContainer: {
    flex: 1,
    marginLeft: 20,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: fonts.semibold,
    textAlign: 'right',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 4,
    gap: 6,
  },
  verifiedText: {
    fontSize: 11,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  savedLocationWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    marginBottom: 8,
    paddingRight: 10,
  },
  locationItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  locationText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  addressText: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: 2,
  },
  deleteLocationBtn: {
    padding: 8,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
    gap: 12,
  },
  addLocation: {
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  pointsText: {
    fontSize: 15,
    fontFamily: fonts.bold,
    marginBottom: 10,
  },
  progressBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  statLine: {
    marginBottom: 8,
  },
  statText: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  statVal: {
    fontFamily: fonts.bold,
  },
  actionSection: {
    gap: 12,
    marginTop: 10,
  },
  mainBtnContainer: {
    borderRadius: 16,
    ...shadows.medium,
  },
  mainBtn: {
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainBtnText: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  outlineBtn: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outlineBtnText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  logoutLink: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  logoutLinkText: {
    fontSize: 15,
    fontFamily: fonts.bold,
    color: colors.error,
  },
  noLocationsText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    textAlign: 'center',
    marginVertical: 10,
    fontStyle: 'italic',
  }
});

export default PassengerProfileScreen;
