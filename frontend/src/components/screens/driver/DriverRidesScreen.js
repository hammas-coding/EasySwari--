import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "../../../hooks/useForm";
import { useToggle } from "../../../hooks/useToggle";
import { 
  colors, 
  spacing, 
  isSmallDevice, 
  responsiveFontSize,
  fonts,
  wp,
  hp,
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import DriverRideCard from "../../rides/DriverRideCard";
import { useTheme } from "../../context/ThemeContext";
import { rideAPI } from "../../../components/services/api";

const DriverRidesScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const [mainTab, setMainTab] = useState("upcoming"); // 'upcoming' or 'history'
  const [historyFilter, setHistoryFilter] = useState("All"); // For history tab filters
  const [isFilterVisible, toggleFilter] = useToggle(false);

  const { values, handleChange, resetForm } = useForm({
    sortBy: "recent",
  });

  const [searchQuery, setSearchQuery] = useState("");
  
  // Fetch upcoming rides via React Query
  const { 
    data: upcomingData, 
    isLoading: loadingUpcoming, 
    isRefetching: refreshingUpcoming,
    refetch: refetchUpcoming,
    error: upcomingError
  } = useQuery({
    queryKey: ['rides', 'upcoming'],
    queryFn: async () => {
      const response = await rideAPI.getUpcoming();
      return response.data.data || [];
    },
    enabled: mainTab === "upcoming"
  });

  // Fetch history rides via React Query
  const { 
    data: historyData, 
    isLoading: loadingHistory, 
    isRefetching: refreshingHistory,
    refetch: refetchHistory,
    error: historyError
  } = useQuery({
    queryKey: ['rides', 'history', historyFilter, values.sortBy, searchQuery],
    queryFn: async () => {
      const params = {
        status: historyFilter === "Pending" ? "active" : historyFilter,
        sortBy: values.sortBy,
        search: searchQuery,
      };
      const response = await rideAPI.getHistory(params);
      return response.data.data || [];
    },
    enabled: mainTab === "history"
  });

  const loading = mainTab === "upcoming" ? loadingUpcoming : loadingHistory;
  const refreshing = mainTab === "upcoming" ? refreshingUpcoming : refreshingHistory;
  const error = mainTab === "upcoming" ? (upcomingError?.message || null) : (historyError?.message || null);
  
  const upcomingRides = upcomingData || [];
  const historyRides = historyData || [];

  // Pull to refresh
  const onRefresh = () => {
    if (mainTab === "upcoming") {
      refetchUpcoming();
    } else {
      refetchHistory();
    }
  };

  // Helper function to get date category
  const getDateCategory = (date) => {
    const now = new Date();
    const rideDate = new Date(date);
    const diffTime = now - rideDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays <= 7) return "This Week";
    if (diffDays <= 30) return "This Month";
    return "Older";
  };

  // Group history rides by date
  const groupedHistoryRides = useMemo(() => {
    const groups = {
      "Today": [],
      "Yesterday": [],
      "This Week": [],
      "This Month": [],
      "Older": []
    };

    historyRides.forEach(ride => {
      const category = getDateCategory(ride.departureTime);
      groups[category].push(ride);
    });

    // Filter out empty groups
    return Object.entries(groups).filter(([_, rides]) => rides.length > 0);
  }, [historyRides]);

  // Transform API data to match card format
  const transformRideData = (ride) => ({
    id: ride._id,
    rideId: ride._id.slice(-6).toUpperCase(),
    pickup: ride.fromLocation.address,
    dropoff: ride.toLocation.address,
    date: ride.departureTime,
    fare: `PKR ${ride.basePrice}`,
    status: ride.status === "active" ? "Pending" : ride.status.charAt(0).toUpperCase() + ride.status.slice(1),
    type: ride.vehicle?.vehicleModel || "Standard",
    availableSeats: ride.availableSeats,
    totalSeats: ride.totalSeats,
  });

  const currentRides = mainTab === "upcoming" 
    ? upcomingRides.map(transformRideData)
    : historyRides.map(transformRideData);

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>My Rides</Text>
          <TouchableOpacity 
            style={[styles.filterButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            onPress={toggleFilter}
          >
            <Ionicons name="options-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* Main Tabs - Upcoming / History */}
        <View style={styles.mainTabsContainer}>
          <TouchableOpacity
            style={[
              styles.mainTab,
              { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" },
              mainTab === "upcoming" && { backgroundColor: theme.primary },
            ]}
            onPress={() => setMainTab("upcoming")}
          >
            <Ionicons 
              name="time-outline" 
              size={18} 
              color={mainTab === "upcoming" ? colors.white : theme.textSecondary} 
            />
            <Text style={[
              styles.mainTabText, 
              { color: mainTab === "upcoming" ? colors.white : theme.textSecondary }
            ]}>
              Upcoming
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.mainTab,
              { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" },
              mainTab === "history" && { backgroundColor: theme.primary },
            ]}
            onPress={() => setMainTab("history")}
          >
            <Ionicons 
              name="calendar-outline" 
              size={18} 
              color={mainTab === "history" ? colors.white : theme.textSecondary} 
            />
            <Text style={[
              styles.mainTabText, 
              { color: mainTab === "history" ? colors.white : theme.textSecondary }
            ]}>
              History
            </Text>
          </TouchableOpacity>
        </View>

        {/* History Sub-Filters (only show in history tab) */}
        {mainTab === "history" && (
          <View style={styles.tabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsScroll}
            >
              {["All", "Pending", "Completed", "Cancelled"].map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={[
                    styles.filterTab,
                    { borderColor: theme.border },
                    historyFilter === filter && [styles.filterTabActive, { backgroundColor: theme.primary, borderColor: theme.primary }]
                  ]}
                  onPress={() => setHistoryFilter(filter)}
                >
                  <Text style={[
                    styles.filterTabText,
                    { color: theme.textSecondary },
                    historyFilter === filter && [styles.filterTabTextActive, { color: colors.white }]
                  ]}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Search Bar (only in history) */}
        {mainTab === "history" && (
          <View style={styles.searchContainer}>
            <View style={[styles.searchWrapper, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
              <Ionicons name="search" size={20} color={theme.textSecondary} />
              <TextInput 
                style={[styles.searchInput, { color: theme.text }]}
                placeholder="Search by pickup, dropoff..."
                placeholderTextColor={theme.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                keyboardAppearance={isDarkMode ? "dark" : "light"}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Rides List */}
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
          {loading ? (
            /* Loading State */
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.primary} />
              <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                Loading rides...
              </Text>
            </View>
          ) : error ? (
            /* Error State */
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0, 0, 0, 0.02)" }]}>
                <Ionicons name="alert-circle-outline" size={48} color={theme.error} />
              </View>
              <Text style={[styles.emptyText, { color: theme.text }]}>Oops!</Text>
              <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>{error}</Text>
              <TouchableOpacity 
                style={[styles.retryButton, { backgroundColor: theme.primary }]}
                onPress={onRefresh}
              >
                <Text style={[styles.retryButtonText, { color: colors.white }]}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : mainTab === "upcoming" ? (
            /* Upcoming Rides */
            upcomingRides.length > 0 ? (
              upcomingRides.map(transformRideData).map((ride) => (
                <DriverRideCard 
                  key={ride.id} 
                  ride={ride} 
                  onPress={() => router.push({
                    pathname: "/(driver)/ride-details",
                    params: { id: ride.id }
                  })}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <View style={[styles.emptyIconContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0, 0, 0, 0.02)" }]}>
                  <Ionicons name="calendar-outline" size={48} color={theme.textSecondary} />
                </View>
                <Text style={[styles.emptyText, { color: theme.text }]}>No upcoming rides</Text>
                <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>Your scheduled rides will appear here</Text>
              </View>
            )
          ) : (
            /* History Rides with Date Grouping */
            groupedHistoryRides.length > 0 ? (
              groupedHistoryRides.map(([dateCategory, rides]) => (
                <View key={dateCategory}>
                  <Text style={[styles.dateHeader, { color: theme.text }]}>{dateCategory}</Text>
                  {rides.map(transformRideData).map((ride) => (
                    <DriverRideCard 
                      key={ride.id} 
                      ride={ride} 
                      onPress={() => router.push({
                        pathname: "/(driver)/ride-details",
                        params: { id: ride.id }
                      })}
                    />
                  ))}
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <View style={[styles.emptyIconContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0, 0, 0, 0.02)" }]}>
                  <Ionicons name="car-outline" size={48} color={theme.textSecondary} />
                </View>
                <Text style={[styles.emptyText, { color: theme.text }]}>No rides found</Text>
                <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>You haven't had any rides in this category.</Text>
              </View>
            )
          )}
        </ScrollView>

        {/* Floating Action Button - Create Ride */}
        <TouchableOpacity
          style={styles.fabContainer}
          onPress={() => router.push("/(driver)/create-ride")}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[theme.primary, theme.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <Ionicons name="add" size={30} color={colors.white} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Premium Bottom Sheet Filter Modal */}
        <Modal
          visible={isFilterVisible}
          transparent
          animationType="slide"
          onRequestClose={toggleFilter}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.overlayClose} 
              activeOpacity={1} 
              onPress={toggleFilter}
            />
            <BlurView
              intensity={95}
              tint={isDarkMode ? "dark" : "light"}
              style={[styles.modalContent, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            >
              <View style={[styles.modalIndicator, { backgroundColor: theme.border }]} />
              
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Sort & Filter</Text>
                <TouchableOpacity onPress={toggleFilter} style={styles.modalCloseBtn}>
                  <Ionicons name="close" size={20} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.filterOptionsContainer}>
                {[
                  { label: "Most Recent", value: "recent", icon: "time-outline", color: theme.primary },
                  { label: "Oldest First", value: "oldest", icon: "hourglass-outline", color: "#6366F1" },
                  { label: "Highest Fare", value: "price_high", icon: "trending-up-outline", color: theme.success },
                  { label: "Lowest Fare", value: "price_low", icon: "trending-down-outline", color: theme.secondary },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.modalItem,
                      values.sortBy === option.value && { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)" }
                    ]}
                    onPress={() => {
                      handleChange("sortBy", option.value);
                      setTimeout(toggleFilter, 200);
                    }}
                  >
                    <View style={[styles.modalIcon, { backgroundColor: `${option.color}15` }]}>
                      <Ionicons name={option.icon} size={22} color={option.color} />
                    </View>
                    <View style={styles.modalItemTextContent}>
                      <Text style={[
                        styles.modalItemTitle, 
                        { color: theme.text },
                        values.sortBy === option.value && { fontFamily: fonts.bold, color: theme.primary }
                      ]}>
                        {option.label}
                      </Text>
                      <Text style={[styles.modalItemSub, { color: theme.textSecondary }]}>
                        {option.value === 'recent' ? 'Latest rides shown first' : 
                         option.value === 'oldest' ? 'Order by original date' :
                         'Sort by total earned PKR'}
                      </Text>
                    </View>
                    {values.sortBy === option.value ? (
                      <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                    ) : (
                      <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity 
                style={[styles.modalCancelBtn, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }]}
                onPress={toggleFilter}
              >
                <Text style={[styles.modalCancelText, { color: theme.textSecondary }]}>Close</Text>
              </TouchableOpacity>
            </BlurView>
          </View>
        </Modal>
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
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(24),
    fontFamily: fonts.bold,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  mainTabsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: wp(6),
    marginBottom: spacing.md,
  },
  mainTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  mainTabText: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  tabsContainer: {
    paddingHorizontal: wp(6),
    marginBottom: spacing.md,
  },
  tabsScroll: {
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabActive: {},
  filterTabText: {
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  filterTabTextActive: {
    fontFamily: fonts.bold,
  },
  searchContainer: {
    paddingHorizontal: wp(6),
    marginBottom: spacing.md,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 120,
  },
  dateHeader: {
    fontSize: 16,
    fontFamily: fonts.bold,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(10),
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: fonts.regular,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(20),
  },
  loadingText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    marginTop: spacing.md,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: spacing.md,
  },
  retryButtonText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  fabContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 90,
    right: wp(6),
    zIndex: 1000,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    ...shadows.large,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  overlayClose: {
    flex: 1,
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    overflow: 'hidden',
    borderWidth: 1,
  },
  modalIndicator: {
    width: 40,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterOptionsContainer: {
    gap: 8,
    marginBottom: 20,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    gap: 15,
  },
  modalIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalItemTextContent: {
    flex: 1,
    gap: 2,
  },
  modalItemTitle: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  modalItemSub: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  modalCancelBtn: {
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 16,
  },
  modalCancelText: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
});

export default DriverRidesScreen;
