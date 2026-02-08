import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, fonts } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const DriverRideCard = ({ ride, onPress }) => {
  const { theme, isDarkMode } = useTheme();
  const isCompleted = ride.status === "Completed";
  const isPending = ride.status === "Pending";
  const statusColor = isCompleted ? theme.success : isPending ? theme.primary : theme.error;

  // Format date for display
  const formatDate = (date) => {
    const d = new Date(date);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[d.getMonth()];
    const day = d.getDate();
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    
    return `${month} ${day}, ${year} • ${hours}:${minutes} ${ampm}`;
  };

  return (
    <TouchableOpacity 
      style={styles.cardContainer}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <BlurView
        intensity={Platform.OS === "ios" ? 80 : 100}
        tint={isDarkMode ? "dark" : "light"}
        style={[
          styles.rideCard, 
          { 
            backgroundColor: theme.glassBg, 
            borderColor: theme.glassBorder,
          }
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.rideIdentifier}>
            <View style={[styles.typeBadge, { backgroundColor: ride.type === 'Premium' ? `${theme.secondary}15` : `${theme.primary}15` }]}>
              <Ionicons 
                name={ride.type === 'Premium' ? "star" : "car"} 
                size={12} 
                color={ride.type === 'Premium' ? theme.secondary : theme.primary} 
              />
              <Text style={[styles.typeText, { color: ride.type === 'Premium' ? theme.secondary : theme.primary }]}>{ride.type}</Text>
            </View>
            <Text style={[styles.rideId, { color: theme.textSecondary }]}>{ride.rideId}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15` }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{ride.status}</Text>
          </View>
        </View>

        <View style={styles.routeContainer}>
          <View style={styles.timeline}>
            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <View style={[styles.line, { backgroundColor: theme.border }]} />
            <View style={[styles.dot, { backgroundColor: theme.secondary }]} />
          </View>
          <View style={styles.locations}>
            <Text style={[styles.locationText, { color: theme.text }]} numberOfLines={1}>{ride.pickup}</Text>
            <Text style={[styles.locationText, { color: theme.text }]} numberOfLines={1}>{ride.dropoff}</Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <View style={styles.dateContainer}>
              <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
              <Text style={[styles.dateText, { color: theme.textSecondary }]}>{formatDate(ride.date)}</Text>
            </View>
            <View style={styles.seatsContainer}>
              <Ionicons name="people-outline" size={14} color={theme.primary} />
              <Text style={[styles.seatsText, { color: theme.textSecondary }]}>
                {ride.availableSeats}/{ride.totalSeats} available
              </Text>
            </View>
          </View>
          <Text style={[styles.fareText, { color: theme.text }]}>{ride.fare}</Text>
        </View>
      </BlurView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: spacing.md,
    borderRadius: 24,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  rideCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden', // Essential for BlurView to clip its content
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  rideIdentifier: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 10,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
  },
  rideId: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontFamily: fonts.bold,
  },
  routeContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: spacing.lg,
  },
  timeline: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  locations: {
    flex: 1,
    gap: 12,
  },
  locationText: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  divider: {
    height: 1,
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  footerLeft: {
    gap: 4,
  },
  seatsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  seatsText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  fareText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
});

export default DriverRideCard;
