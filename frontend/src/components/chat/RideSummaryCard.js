import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const RideSummaryCard = ({ 
  isRideActive, 
  pickupLocation, 
  dropoffLocation, 
  fare, 
  onViewFull, 
  onCancelRide 
}) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={styles.summaryContainer}>
      <BlurView 
        intensity={Platform.OS === "ios" ? 80 : 100} 
        tint={isDarkMode ? "dark" : "light"} 
        style={[styles.summaryCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
      >
        <View style={styles.summaryContent}>
          <View style={[styles.placeholderImage, { backgroundColor: isDarkMode ? "rgba(0, 217, 192, 0.15)" : "rgba(0, 217, 192, 0.1)" }]}>
            <Ionicons name="map" size={30} color={isRideActive ? theme.primary : theme.textSecondary} />
          </View>
          <View style={styles.summaryTextGroup}>
            <View style={styles.summaryRow}>
              <Ionicons name="location" size={14} color={isRideActive ? theme.primary : theme.textSecondary} />
              <Text style={[styles.summaryText, { color: theme.text }, !isRideActive && [styles.cancelledText, { color: theme.textSecondary }]]} numberOfLines={1}>
                Pickup: {pickupLocation}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Ionicons name="navigate" size={14} color={isRideActive ? theme.secondary : theme.textSecondary} />
              <Text style={[styles.summaryText, { color: theme.text }, !isRideActive && [styles.cancelledText, { color: theme.textSecondary }]]} numberOfLines={1}>
                Drop: {dropoffLocation}
              </Text>
            </View>
            <Text style={[styles.fareText, { color: theme.textSecondary }]}>Estimated Fare: <Text style={[styles.fareVal, { color: theme.primary }]}>PKR {fare}</Text></Text>
          </View>
        </View>
        
        {isRideActive ? (
          <View style={styles.summaryActions}>
            <TouchableOpacity 
              style={[styles.viewBtn, { backgroundColor: theme.primary }]}
              onPress={onViewFull}
            >
              <Text style={styles.viewBtnText}>View Full</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.cancelBtn, { backgroundColor: isDarkMode ? "rgba(239, 68, 68, 0.15)" : "rgba(239, 68, 68, 0.1)", borderColor: isDarkMode ? "rgba(239, 68, 68, 0.2)" : "rgba(239, 68, 68, 0.2)" }]}
              onPress={onCancelRide}
            >
              <Text style={[styles.cancelBtnText, { color: theme.error }]}>Cancel Ride</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.cancelledBadge, { backgroundColor: isDarkMode ? "rgba(239, 68, 68, 0.15)" : "rgba(239, 68, 68, 0.08)", borderColor: isDarkMode ? "rgba(239, 68, 68, 0.25)" : "rgba(239, 68, 68, 0.15)" }]}>
            <Ionicons name="close-circle" size={16} color={theme.error} />
            <Text style={[styles.cancelledBadgeText, { color: theme.error }]}>Ride Cancelled</Text>
          </View>
        )}
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  summaryContainer: {
    marginBottom: 20,
    ...shadows.small,
  },
  summaryCard: {
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryTextGroup: {
    flex: 1,
    marginLeft: 15,
    gap: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  summaryText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    flex: 1,
  },
  fareText: {
    fontSize: 12,
    fontFamily: fonts.bold,
  },
  fareVal: {
    // color handled by theme
  },
  summaryActions: {
    flexDirection: 'row',
    marginTop: 15,
    gap: 10,
  },
  viewBtn: {
    flex: 1.5,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.small,
  },
  viewBtnText: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  cancelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelBtnText: {
    fontSize: 13,
    fontFamily: fonts.bold,
  },
  cancelledText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  cancelledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 15,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelledBadgeText: {
    fontSize: 14,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default RideSummaryCard;
