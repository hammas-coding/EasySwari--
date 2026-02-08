import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { 
  colors, 
  spacing, 
  fonts, 
  wp, 
  hp, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import { useTheme } from "../../context/ThemeContext";

const NotificationScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");

  // Dummy notifications data
  const notifications = [
    {
      id: 1,
      type: "Rides",
      title: "New Ride Request",
      message: "Uzama Ali requested a ride from DHA 6 to Gulberg III",
      time: "2 mins ago",
      read: false,
      icon: "car-outline",
      iconBg: theme.primary,
    },
    {
      id: 2,
      type: "Rides",
      title: "Ride Completed",
      message: "You successfully completed ride to Union Bazar. Fare: PKR 500",
      time: "15 mins ago",
      read: false,
      icon: "checkmark-circle-outline",
      iconBg: theme.success,
    },
    {
      id: 3,
      type: "Payments",
      title: "Payment Received",
      message: "PKR 1,200 has been credited to your account",
      time: "1 hour ago",
      read: true,
      icon: "wallet-outline",
      iconBg: "#4F46E5",
    },
    {
      id: 4,
      type: "System",
      title: "System Update",
      message: "New features are now available. Get the latest version!",
      time: "1 day ago",
      read: true,
      icon: "information-circle-outline",
      iconBg: "#9333EA",
    },
  ];

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  }, []);

  const NotificationCard = ({ notification }) => (
    <View style={styles.cardShadow}>
      <TouchableOpacity activeOpacity={0.8}>
        <BlurView
          intensity={Platform.OS === "ios" ? 80 : 100}
          tint={isDarkMode ? "dark" : "light"}
          style={[styles.notificationCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }, !notification.read && { backgroundColor: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.9)" }]}
        >
          <View style={[styles.iconContainer, { backgroundColor: `${notification.iconBg}15` }]}>
            <Ionicons name={notification.icon} size={22} color={notification.iconBg} />
          </View>

          <View style={styles.notificationContent}>
            <View style={styles.notificationHeader}>
              <Text style={[styles.notificationTitle, { color: theme.text }]}>{notification.title}</Text>
              {!notification.read && <View style={[styles.unreadDot, { backgroundColor: theme.primary }]} />}
            </View>
            <Text style={[styles.notificationMessage, { color: theme.textSecondary }]}>{notification.message}</Text>
            <Text style={[styles.notificationTime, { color: theme.textSecondary }]}>{notification.time}</Text>
          </View>
        </BlurView>
      </TouchableOpacity>
    </View>
  );

  const filteredNotifications = activeFilter === "All" 
    ? notifications 
    : notifications.filter(n => n.type === activeFilter);

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Notifications</Text>
          <TouchableOpacity style={styles.markAllButton}>
            <Text style={[styles.markAllText, { color: theme.primary }]}>Mark all read</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {["All", "Rides", "Payments", "System"].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }, activeFilter === tab && styles.activeTab]}
                onPress={() => setActiveFilter(tab)}
              >
                {activeFilter === tab && (
                  <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <Text style={[styles.tabText, { color: theme.textSecondary }, activeFilter === tab && styles.activeTabText]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* List */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[theme.primary]}
              tintColor={theme.primary}
            />
          }
        >
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((n) => (
              <NotificationCard key={n.id} notification={n} />
            ))
          ) : (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0, 0, 0, 0.02)" }]}>
                <Ionicons name="notifications-off-outline" size={48} color={theme.textSecondary} />
              </View>
              <Text style={[styles.emptyText, { color: theme.text }]}>Nothing here</Text>
              <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>You're all caught up!</Text>
            </View>
          )}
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
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: responsiveFontSize(22),
    fontFamily: fonts.bold,
  },
  markAllText: {
    fontSize: 12,
    fontFamily: fonts.bold,
  },
  tabsContainer: {
    marginBottom: spacing.md,
  },
  tabsScroll: {
    paddingHorizontal: wp(6),
    gap: 8,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
  },
  activeTab: {
    borderWidth: 0,
    ...shadows.small,
  },
  tabText: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  activeTabText: {
    color: colors.white,
    fontFamily: fonts.bold,
  },
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 40,
  },
  cardShadow: {
    marginBottom: spacing.sm,
    borderRadius: 20,
    ...shadows.small,
    backgroundColor: 'transparent',
  },
  notificationCard: {
    flexDirection: "row",
    padding: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notificationMessage: {
    fontSize: 13,
    fontFamily: fonts.regular,
    lineHeight: 18,
    marginBottom: 6,
  },
  notificationTime: {
    fontSize: 11,
    fontFamily: fonts.regular,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: hp(15),
    gap: spacing.md,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: fonts.regular,
  },
});

export default NotificationScreen;
