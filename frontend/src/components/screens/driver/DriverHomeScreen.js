import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { 
  colors, 
  spacing, 
  wp, 
  hp,
  isSmallDevice, 
  responsiveFontSize,
  fonts,
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import GradientButton from "../../common/GradientButton";
import { LineChart } from "react-native-chart-kit";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DriverHomeScreen = () => {
  const router = useRouter(); 
  const { user } = useAuth();
  const { theme, isDarkMode } = useTheme();
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => subscription?.remove();
  }, []);

  // Dummy earnings data
  const earningsData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        data: [350, 600, 450, 800, 650, 1000, 1200],
      },
    ],
  };

  const StatCard = ({ iconName, iconColor, title, value }) => (
    <View style={styles.statCardContainer}>
      <BlurView
        intensity={Platform.OS === "ios" ? 80 : 100}
        tint={isDarkMode ? "dark" : "light"}
        style={[styles.statCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
      >
        <View style={[styles.statIconBadge, { backgroundColor: `${iconColor}15` }]}>
          <Ionicons name={iconName} size={22} color={iconColor} />
        </View>
        <View style={styles.statInfo}>
          <Text style={[styles.statTitle, { color: theme.textSecondary }]}>{title}</Text>
          <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
        </View>
        
        {/* Subtle decorative gradient */}
        <LinearGradient
          colors={[`${iconColor}10`, "transparent"]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.cardDecoration}
        />
      </BlurView>
    </View>
  );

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
          {/* Header */}
          <View style={styles.header}>
            <View>
              <View style={styles.greetingRow}>
                <Text style={[styles.greeting, { color: theme.text }]}>Hello, {user?.fullName?.split(' ')[0] || "Hammas"}</Text>
                <View style={[styles.emojiContainer, { backgroundColor: isDarkMode ? "rgba(255, 215, 0, 0.1)" : "rgba(255, 215, 0, 0.2)" }]}>
                  <Text style={styles.handEmoji}>👋</Text>
                </View>
              </View>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Welcome back to your dashboard</Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => router.push("/notifications")}
            >
              <BlurView intensity={40} tint={isDarkMode ? "dark" : "light"} style={[styles.notifIconWrapper, { backgroundColor: theme.glassBg }]}>
                <Ionicons name="notifications-outline" size={24} color={theme.primary} />
                <View style={styles.notificationDot} />
              </BlurView>
            </TouchableOpacity>
          </View>

          {/* Quick Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statsRow}>
              <StatCard 
                iconName="wallet" 
                iconColor={theme.success} 
                title="Today's Earnings" 
                value="PKR 2,450" 
              />
              <StatCard 
                iconName="car-sport" 
                iconColor={theme.primary} 
                title="Total Rides" 
                value="12" 
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard 
                iconName="time" 
                iconColor={theme.secondary} 
                title="Active Hours" 
                value="6.5h" 
              />
              <StatCard 
                iconName="star" 
                iconColor="#FFAD33" 
                title="Rating" 
                value="4.9" 
              />
            </View>
          </View>




          {/* New Ride Request Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>New Ride Request</Text>
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Live</Text>
              </View>
            </View>

            <View style={styles.rideRequestCardShadow}>
              <BlurView
                intensity={Platform.OS === "ios" ? 80 : 100}
                tint={isDarkMode ? "dark" : "light"}
                style={[styles.rideRequestCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
              >
                {/* Top Bar with Price and Type */}
                <View style={styles.rideHeader}>
                  <View style={styles.passengerBrief}>
                    <View style={styles.avatarWrapper}>
                      <LinearGradient
                        colors={[theme.primary, theme.secondary]}
                        style={styles.avatarGradient}
                      >
                        <Text style={styles.avatarText}>UA</Text>
                      </LinearGradient>
                    </View>
                    <View>
                      <Text style={[styles.passengerName, { color: theme.text }]}>Uzama Ali</Text>
                      <View style={styles.ratingBrief}>
                        <Ionicons name="star" size={12} color="#FFAD33" />
                        <Text style={[styles.ratingText, { color: theme.textSecondary }]}>4.8 (24 rides)</Text>
                      </View>
                    </View>
                  </View>
                  <View style={[styles.priceTag, { backgroundColor: `${theme.primary}15`, borderColor: `${theme.primary}30` }]}>
                    <Text style={[styles.priceAmount, { color: theme.primary }]}>PKR 550</Text>
                  </View>
                </View>

                {/* Location Timeline */}
                <View style={styles.routeContainer}>
                  <View style={styles.routeTimeline}>
                    <View style={[styles.timelineDot, { backgroundColor: theme.primary }]} />
                    <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
                    <View style={[styles.timelineDot, { backgroundColor: theme.secondary }]} />
                  </View>
                  <View style={styles.routeDetails}>
                    <View style={styles.routePoint}>
                      <Text style={[styles.pointLabel, { color: theme.textSecondary }]}>Pickup</Text>
                      <Text style={[styles.pointText, { color: theme.text }]} numberOfLines={1}>DHA Phase 6, Block C</Text>
                    </View>
                    <View style={styles.routePoint}>
                      <Text style={[styles.pointLabel, { color: theme.textSecondary }]}>Dropoff</Text>
                      <Text style={[styles.pointText, { color: theme.text }]} numberOfLines={1}>Gulberg Main Boulevard</Text>
                    </View>
                  </View>
                </View>

                <View style={[styles.horizontalDivider, { backgroundColor: theme.border }]} />

                {/* Ride Info Details */}
                <View style={styles.rideInfoFooter}>
                  <View style={styles.infoItem}>
                    <Ionicons name="map-outline" size={16} color={theme.textSecondary} />
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Distance: </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>4.2 km</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Est. Time: </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>12 mins</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={[styles.declineButton, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(107, 114, 128, 0.08)" }]}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.declineButtonText, { color: theme.textSecondary }]}>Decline</Text>
                  </TouchableOpacity>
                  <GradientButton
                    title="Accept"
                    style={styles.acceptButton}
                    onPress={() => {}}
                    iconName="chevron-forward"
                  />
                </View>
              </BlurView>
            </View>
          </View>

          {/* Earnings Analytics */}
          <View style={[styles.section, { marginBottom: 20 }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Weekly Performance</Text>
              <TouchableOpacity 
                style={styles.viewMoreBtn}
                onPress={() => router.push("/(driver)/reports")}
              >
                <Text style={[styles.viewMoreText, { color: theme.primary }]}>View Full Report</Text>
                <Ionicons name="arrow-forward" size={14} color={theme.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.chartCardShadow}>
              <BlurView
                intensity={Platform.OS === "ios" ? 80 : 100}
                tint={isDarkMode ? "dark" : "light"}
                style={[styles.chartCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
              >
                <View style={styles.chartHeader}>
                  <View>
                    <Text style={[styles.chartPeriod, { color: theme.textSecondary }]}>Last 7 Days</Text>
                    <Text style={[styles.totalEarningsValue, { color: theme.text }]}>PKR 42,850</Text>
                  </View>
                  <View style={[styles.trendBadge, { backgroundColor: `${theme.success}15` }]}>
                    <Ionicons name="trending-up" size={16} color={theme.success} />
                    <Text style={[styles.trendText, { color: theme.success }]}>+12%</Text>
                  </View>
                </View>

                <View style={styles.chartContainer}>
                  <LineChart
                    data={earningsData}
                    width={SCREEN_WIDTH - wp(12) - 40}
                    height={180}
                    bezier
                    chartConfig={{
                      backgroundColor: "transparent",
                      backgroundGradientFrom: isDarkMode ? theme.glassBg : "rgba(255, 255, 255, 0)",
                      backgroundGradientTo: isDarkMode ? theme.glassBg : "rgba(255, 255, 255, 0)",
                      decimalPlaces: 0,
                      color: (opacity = 1) => isDarkMode ? `rgba(0, 217, 192, ${opacity})` : `rgba(0, 217, 192, ${opacity})`,
                      labelColor: (opacity = 1) => isDarkMode ? `rgba(255, 255, 255, ${opacity * 0.7})` : `rgba(107, 114, 128, ${opacity})`,
                      propsForDots: {
                        r: "5",
                        strokeWidth: "2",
                        stroke: theme.primary,
                      },
                      propsForBackgroundLines: {
                        strokeDasharray: "", // solid background lines
                        stroke: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                      },
                    }}
                    style={styles.chart}
                    withInnerLines={true}
                    withOuterLines={false}
                    withVerticalLines={false}
                    withHorizontalLines={true}
                  />
                </View>
              </BlurView>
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
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingTop: spacing.sm,
    paddingBottom: 120, // Tab bar space
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  greetingRow: {
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8,
  },
  greeting: {
    fontSize: responsiveFontSize(22),
    fontFamily: fonts.bold,
  },
  emojiContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  handEmoji: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: responsiveFontSize(13),
    fontFamily: fonts.regular,
    marginTop: 2,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    ...shadows.small,
  },
  notifIconWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationDot: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F43F5E",
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  statsGrid: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  statCardContainer: {
    flex: 1,
    borderRadius: 18,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  statCard: {
    padding: spacing.md,
    minHeight: 110,
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  statIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statInfo: {
    gap: 2,
  },
  statTitle: {
    fontSize: responsiveFontSize(11),
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
  },
  cardDecoration: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '40%',
    height: '60%',
    borderBottomLeftRadius: 100,
  },
  section: {
    marginTop: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F43F5E',
  },
  liveText: {
    fontSize: 10,
    fontFamily: fonts.semibold,
    color: '#F43F5E',
    textTransform: 'uppercase',
  },
  rideRequestCardShadow: {
    borderRadius: 24,
    ...shadows.large,
    backgroundColor: 'transparent',
  },
  rideRequestCard: {
    borderRadius: 24,
    padding: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  passengerBrief: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    padding: 2,
    backgroundColor: colors.white,
    ...shadows.small,
  },
  avatarGradient: {
    flex: 1,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  passengerName: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
  },
  ratingBrief: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  priceTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  priceAmount: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
  },
  routeContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: spacing.lg,
  },
  routeTimeline: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
    borderStyle: 'dashed',
    borderRadius: 1,
  },
  routeDetails: {
    flex: 1,
    gap: 16,
  },
  routePoint: {
    gap: 2,
  },
  pointLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
  },
  pointText: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  horizontalDivider: {
    height: 1,
    marginBottom: spacing.md,
  },
  rideInfoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  infoValue: {
    fontSize: 12,
    fontFamily: fonts.semibold,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  declineButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    height: 54,
  },
  declineButtonText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  acceptButton: {
    flex: 1,
  },
  chartCardShadow: {
    borderRadius: 24,
    ...shadows.medium,
    backgroundColor: 'transparent',
  },
  chartCard: {
    borderRadius: 24,
    padding: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  chartPeriod: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  totalEarningsValue: {
    fontSize: responsiveFontSize(24),
    fontFamily: fonts.bold,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendText: {
    fontSize: 12,
    fontFamily: fonts.bold,
  },
  chartContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  chart: {
    marginLeft: -wp(10),
  },
  viewMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewMoreText: {
    fontSize: 12,
    fontFamily: fonts.semibold,
  },
  trendValue: {
    fontSize: 12,
    fontFamily: fonts.semibold,
    marginLeft: 4,
  },

});

export default DriverHomeScreen;
