import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const PassengerRideCard = ({ item, onPress }) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={styles.rideCardShadow}>
      <BlurView 
        intensity={Platform.OS === "ios" ? 80 : 100} 
        tint={isDarkMode ? "dark" : "light"} 
        style={[
          styles.rideCard, 
          { 
            backgroundColor: theme.glassBg,
            borderColor: theme.glassBorder 
          }
        ]}
      >
        <View style={styles.cardHeader}>
          <LinearGradient colors={[theme.primary, theme.secondary]} style={styles.avatar}>
            <Text style={styles.avatarText}>{item.avatar}</Text>
          </LinearGradient>
          <View style={styles.driverInfo}>
            <Text style={[styles.driverName, { color: theme.text }]}>{item.driverName}</Text>
            <View style={[styles.ratingContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.8)" }]}>
              <Ionicons name="star" size={14} color="#FFAD33" />
              <Text style={[styles.ratingText, { color: theme.text }]}>{item.rating}</Text>
            </View>
          </View>
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Ionicons name="car" size={16} color={theme.primary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>{item.carModel} • {item.plateNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="navigate" size={16} color={theme.secondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>{item.from} → {item.to}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>Departure: {item.departureTime}</Text>
          </View>
        </View>

        <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
          <View style={styles.footerInfo}>
             <View style={[styles.seatsBadge, { backgroundColor: isDarkMode ? "rgba(0, 217, 192, 0.2)" : "rgba(0, 217, 192, 0.1)" }]}>
                <Ionicons name="people" size={12} color={theme.primary} />
                <Text style={[styles.seatsText, { color: theme.primary }]}>Seats: {item.seatsAvailable}</Text>
             </View>
             <Text style={[styles.priceText, { color: theme.text }]}>PKR {item.price}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.bookBtnContainer}
            onPress={onPress}
          >
            <LinearGradient
              colors={[theme.primary, theme.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bookBtn}
            >
              <Text style={styles.bookBtnText}>Book</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  rideCardShadow: {
    borderRadius: 24,
    marginBottom: 16,
    ...shadows.medium,
    backgroundColor: 'transparent',
  },
  rideCard: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  driverInfo: {
    marginLeft: 12,
    flex: 1,
  },
  driverName: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: fonts.bold,
    marginLeft: 4,
  },
  detailsContainer: {
    gap: 8,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  seatsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 6,
  },
  seatsText: {
    fontSize: 12,
    fontFamily: fonts.bold,
  },
  priceText: {
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  bookBtnContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.small,
  },
  bookBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  bookBtnText: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.white,
  },
});

export default PassengerRideCard;
