import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  Switch,
  Image,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useAlert } from "../../../context/AlertContext";
import { 
  colors, 
  spacing, 
  fonts, 
  wp, 
  hp, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import ProfileOption from "../../common/ProfileOption";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DriverProfileScreen = () => {
  const router = useRouter(); 
  const { user, logout } = useAuth();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const { showAlert } = useAlert();
  const [isPassengerMode, setIsPassengerMode] = React.useState(false);

  // Dark Mode Animation State
  const spinValue = React.useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;

  React.useEffect(() => {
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

  const handleLogout = () => {
    showAlert({
      title: "Logout",
      message: "Are you sure you want to logout?",
      type: "warning",
      confirmText: "Logout",
      cancelText: "Cancel",
      showCloseButton: true,
      onConfirm: async () => {
        await logout();
        router.replace("/(auth)/user-type");
      }
    });
  };



  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Title */}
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

          {/* Profile Card */}
          <View style={styles.profileSection}>
            <BlurView
              intensity={Platform.OS === "ios" ? 80 : 100}
              tint={isDarkMode ? "dark" : "light"}
              style={[styles.profileCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            >
              <View style={styles.profileInfoRow}>
                <View style={styles.avatarWrapper}>
                  <LinearGradient
                    colors={[colors.primary, colors.secondary]}
                    style={styles.avatarGradient}
                  >
                    <Text style={styles.avatarText}>
                      {user?.fullName?.charAt(0).toUpperCase() || "H"}
                    </Text>
                  </LinearGradient>
                  <TouchableOpacity style={styles.editAvatarBtn}>
                    <Ionicons name="camera" size={14} color={colors.white} />
                  </TouchableOpacity>
                </View>
                <View style={styles.nameContent}>
                  <Text style={[styles.userName, { color: theme.text }]}>{user?.fullName || "Hammas Rashid"}</Text>
                  <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user?.email || "hammas.coding@gmail.com"}</Text>
                  <View style={styles.verificationBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={theme.primary} />
                    <Text style={[styles.verificationText, { color: theme.primary }]}>Verified Driver</Text>
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={[styles.statsGrid, { borderTopColor: theme.border }]}>
                <View style={styles.statBox}>
                  <Text style={[styles.statValue, { color: theme.text }]}>{user?.driverStats?.totalRatings || 124}</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Ratings</Text>
                </View>
                <View style={[styles.statBox, styles.statDivider, { borderColor: theme.border }]}>
                  <Text style={[styles.statValue, { color: theme.text }]}>{user?.driverStats?.completedRides || 245}</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Trips</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={[styles.statValue, { color: theme.text }]}>{user?.driverStats?.yearsExperience || 2}y</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Exp</Text>
                </View>
              </View>
            {/* </BlurView> */}
            </BlurView>
          </View>

          {/* Passenger Mode Switch */}
          <View style={styles.section}>
            <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.actionCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
              <View style={styles.actionRow}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Passenger Mode</Text>
                <Switch
                  trackColor={{ false: isDarkMode ? "#334155" : "#E2E8F0", true: theme.primary }}
                  thumbColor={theme.white}
                  ios_backgroundColor={isDarkMode ? "#334155" : "#E2E8F0"}
                  onValueChange={setIsPassengerMode}
                  value={isPassengerMode}
                />
              </View>
            </BlurView>
          </View>

          {/* Earnings Card */}
          <View style={styles.section}>
            <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.actionCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
               <View style={styles.earningsContent}>
                  <View>
                      <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>Total Earnings This Week</Text>
                      <Text style={[styles.earningsAmount, { color: theme.text }]}>$450</Text>
                      <Text style={[styles.earningsSub, { color: theme.textSecondary }]}>22 rides completed 🚕</Text>
                  </View>
                  <TouchableOpacity style={[styles.withdrawBtn, { backgroundColor: theme.primary }]}>
                      <Text style={[styles.withdrawText, { color: theme.background }]}>Withdraw</Text>
                  </TouchableOpacity>
               </View>
            </BlurView>
          </View>

          {/* Car Details Card */}
          <View style={styles.section}>
             <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Car Details</Text>
             <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.carCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.carRow}>
                   <View style={[styles.carImagePlaceholder, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F1F5F9" }]}>
                      {user?.vehicleImage ? (
                        <Image source={{ uri: user.vehicleImage }} style={{ width: 80, height: 80, borderRadius: 12 }} />
                      ) : (
                        <Text style={[styles.placeholderText, { color: theme.textSecondary }]}>No Image</Text>
                      )}
                   </View>
                   <View style={styles.carInfo}>
                      <Text style={[styles.carText, { color: theme.text }]}><Text style={[styles.carLabel, { color: theme.text }]}>Model:</Text> {user?.vehicleModel || "Not Set"}</Text>
                      <Text style={[styles.carText, { color: theme.text }]}><Text style={[styles.carLabel, { color: theme.text }]}>Plate:</Text> {user?.vehicleNumberPlate || "Not Set"}</Text>
                      <Text style={[styles.carText, { color: theme.text }]}><Text style={[styles.carLabel, { color: theme.text }]}>Color:</Text> {user?.vehicleColor || "Not Set"}</Text>
                   </View>
                </View>
             </BlurView>
          </View>

          {/* Account Settings Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Account Settings</Text>
            <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.optionsCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
              <ProfileOption
                icon="person-outline"
                iconBg={theme.primary}
                title="Personal Information"
                onPress={() => router.push("/(driver)/edit-profile")}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="car-outline"
                iconBg={theme.secondary}
                title="Vehicle Management"
                onPress={() => router.push("/(driver)/vehicle-management")}
                value={`${user?.vehicleModel || "Add Vehicle"}`}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="document-text-outline"
                iconBg={theme.primary}
                title="Official Documents"
                onPress={() => router.push("/(driver)/official-documents")}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="wallet-outline"
                iconBg={theme.success}
                title="Payment Methods"
                onPress={() => {}}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="time-outline"
                iconBg="#8B5CF6"
                title="Driving History"
                onPress={() => {}}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="chatbubble-ellipses-outline"
                iconBg="#EC4899"
                title="Passenger Feedbacks"
                onPress={() => {}}
              />
            </BlurView>
          </View>

          {/* Preferences Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Preferences</Text>
            <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.optionsCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
              <ProfileOption
                icon="notifications-outline"
                iconBg="#F59E0B"
                title="Notifications"
                onPress={() => router.push("/notifications")}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="shield-checkmark-outline"
                iconBg="#6366F1"
                title="Security & Privacy"
                onPress={() => {}}
              />
              <View style={[styles.innerDivider, { backgroundColor: theme.border }]} />
              <ProfileOption
                icon="help-circle-outline"
                iconBg="#64748B"
                title="Help & Support"
                onPress={() => {}}
              />
            </BlurView>
          </View>

          {/* Logout Button */}
          <TouchableOpacity 
            style={[styles.logoutBtn, { borderColor: isDarkMode ? "rgba(239, 68, 68, 0.4)" : "rgba(239, 68, 68, 0.2)" }]} 
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <BlurView intensity={20} tint={isDarkMode ? "dark" : "light"} style={styles.logoutInner}>
              <Ionicons name="log-out-outline" size={20} color={theme.error} />
              <Text style={[styles.logoutText, { color: theme.error }]}>Sign Out</Text>
            </BlurView>
          </TouchableOpacity>

          <Text style={[styles.versionText, { color: theme.textSecondary }]}>Version 1.0.4 (Build 102)</Text>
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
    paddingHorizontal: wp(6),
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(22),
    fontFamily: fonts.bold,
  },
  settingsBtn: {
    padding: 8,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  profileSection: {
    paddingHorizontal: wp(6),
    marginTop: spacing.md,
  },
  profileCard: {
    borderRadius: 24,
    padding: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    ...shadows.large,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  profileInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    padding: 3,
    backgroundColor: colors.white,
    ...shadows.medium,
  },
  avatarGradient: {
    flex: 1,
    borderRadius: 37,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  nameContent: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
  },
  userEmail: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  verificationText: {
    fontSize: 11,
    fontFamily: fonts.semibold,
    color: colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    marginVertical: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(107, 114, 128, 0.1)',
  },
  statValue: {
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
  },
  section: {
    marginTop: spacing.xl,
    paddingHorizontal: wp(6),
  },
  sectionHeading: {
    fontSize: 14,
    fontFamily: fonts.bold,
    marginBottom: spacing.md,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  optionsCard: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
  },
  innerDivider: {
    height: 1,
    backgroundColor: 'rgba(107, 114, 128, 0.05)',
    marginHorizontal: spacing.md,
  },
  logoutBtn: {
    marginTop: spacing.xl,
    marginHorizontal: wp(6),
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  logoutText: {
    fontSize: 15,
    fontFamily: fonts.bold,
    color: colors.error,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: spacing.xl,
  },
  actionCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    padding: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  cardLabel: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  earningsContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  earningsAmount: {
    fontSize: 28,
    fontFamily: fonts.bold,
    marginTop: 4,
  },
  earningsSub: {
    fontSize: 12,
    fontFamily: fonts.medium,
    marginTop: 4,
  },
  withdrawBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    ...shadows.small,
  },
  withdrawText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  carCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    padding: 16,
  },
  carRow: {
    flexDirection: 'row',
    gap: 16,
  },
  carImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 12,
    color: colors.gray,
  },
  carInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  carText: {
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  carLabel: {
    fontFamily: fonts.bold,
  },
});

export default DriverProfileScreen;
