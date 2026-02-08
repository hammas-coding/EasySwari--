import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ScrollView,
  Platform,
  Dimensions,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { 
  colors, 
  spacing, 
  wp, 
  hp, 
  responsiveFontSize, 
  fonts 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const PassengerMainScreen = () => {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showAlert } = useAlert();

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
      },
      onCancel: () => {}, // Pass empty function to trigger Cancel button display
    });
  };

  const ActionCard = ({ icon, title, subtitle, color, onPress }) => (
    <TouchableOpacity 
      style={styles.actionCardContainer} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <BlurView intensity={80} tint="light" style={styles.actionCard}>
        <View style={styles.glassOverlay} />
        <View style={[styles.actionIconContainer, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={26} color={color} />
        </View>
        <View style={styles.actionTextContainer}>
          <Text style={styles.actionTitle}>{title}</Text>
          <Text style={styles.actionSubtitle}>{subtitle}</Text>
        </View>
        <View style={styles.actionArrowContainer}>
          <Ionicons name="chevron-forward" size={20} color={colors.mediumGray} />
        </View>
      </BlurView>
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={[colors.white, "#F8FAFC", "#EEF2FF"]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Good Morning,</Text>
              <Text style={styles.userName}>{user?.fullName || "Huzaifa"}</Text>
            </View>
            <TouchableOpacity 
              style={styles.notificationButton}
              onPress={() => router.push("/(tabs)/profile")}
            >
              <View style={styles.avatarMiniContainer}>
                {user?.profilePhoto ? (
                  <Image source={{ uri: user.profilePhoto }} style={styles.avatarMini} />
                ) : (
                  <LinearGradient
                    colors={[colors.primary, colors.secondary]}
                    style={styles.avatarMini}
                  >
                    <Text style={styles.avatarMiniText}>
                      {user?.fullName?.charAt(0).toUpperCase() || "H"}
                    </Text>
                  </LinearGradient>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Main Booking Card */}
          <View style={styles.bookingCardContainer}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bookingCard}
            >
              <View style={styles.bookingContent}>
                <View>
                  <Text style={styles.bookingTitle}>Where to go?</Text>
                  <Text style={styles.bookingSubtitle}>Book a ride in seconds</Text>
                </View>
                <TouchableOpacity style={styles.bookingBtn}>
                  <Text style={styles.bookingBtnText}>Start Now</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.carIllustration}>
                 <Ionicons name="car-sport" size={100} color="rgba(255,255,255,0.2)" />
              </View>
            </LinearGradient>
          </View>

          {/* Quick Actions Grid */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <ActionCard 
              icon="navigate-circle" 
              title="Find a Ride" 
              subtitle="Quickest way to reach home" 
              color={colors.primary}
              onPress={() => {}}
            />
            <ActionCard 
              icon="time" 
              title="Recent Trips" 
              subtitle="Check your previous bookings" 
              color={colors.secondary}
              onPress={() => {}}
            />
            <ActionCard 
              icon="card" 
              title="Payment" 
              subtitle="Manage your wallet & cards" 
              color={colors.success}
              onPress={() => {}}
            />
          </View>

          {/* Logout Section */}
          <TouchableOpacity 
            style={styles.logoutBtn}
            onPress={handleLogout}
          >
            <BlurView intensity={60} tint="light" style={styles.logoutInner}>
              <Ionicons name="log-out-outline" size={22} color={colors.error} />
              <Text style={styles.logoutText}>Logout Account</Text>
            </BlurView>
          </TouchableOpacity>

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
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.medium,
    color: colors.gray,
  },
  userName: {
    fontSize: responsiveFontSize(24),
    fontFamily: fonts.bold,
    color: colors.black,
    marginTop: -2,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    ...shadows.small,
  },
  avatarMiniContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    ...shadows.small,
  },
  avatarMini: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarMiniText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  bookingCardContainer: {
    borderRadius: 28,
    overflow: 'hidden',
    ...shadows.large,
    marginBottom: spacing.xl,
  },
  bookingCard: {
    padding: 24,
    height: 160,
    justifyContent: 'center',
  },
  bookingContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  bookingTitle: {
    fontSize: responsiveFontSize(22),
    fontFamily: fonts.bold,
    color: colors.white,
  },
  bookingSubtitle: {
    fontSize: responsiveFontSize(13),
    fontFamily: fonts.regular,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  bookingBtn: {
    backgroundColor: colors.white,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bookingBtnText: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  carIllustration: {
    position: 'absolute',
    right: -20,
    bottom: -10,
    opacity: 0.5,
  },
  section: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
    color: colors.black,
    marginBottom: 4,
  },
  actionCardContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    ...shadows.card,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  actionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  actionTitle: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.black,
  },
  actionSubtitle: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: colors.gray,
    marginTop: 1,
  },
  actionArrowContainer: {
    padding: 4,
  },
  logoutBtn: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  logoutText: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.error,
  },
});

export default PassengerMainScreen;
