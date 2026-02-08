import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "../styles/globalStyles";

const RideInfoCard = ({ msg }) => (
  <View style={styles.rideInfoCardContainer}>
    <BlurView intensity={80} tint="light" style={styles.rideInfoCard}>
      <View style={styles.rideInfoHeader}>
        <Ionicons name="location" size={16} color={colors.primary} />
        <Text style={styles.rideInfoTitle}>{msg.pickup}</Text>
      </View>
      <View style={styles.rideInfoHeader}>
        <Ionicons name="flag" size={16} color={colors.secondary} />
        <Text style={styles.rideInfoTitle}>{msg.dropoff}</Text>
      </View>
      <View style={styles.estimatedFareRow}>
        <Text style={styles.estimatedLabel}>Estimated Fare</Text>
        <Text style={styles.estimatedAmount}>{msg.estimatedFare}</Text>
      </View>
    </BlurView>
  </View>
);

const styles = StyleSheet.create({
  rideInfoCardContainer: {
    marginVertical: 10,
    alignItems: 'center',
    width: '100%',
  },
  rideInfoCard: {
    padding: 15,
    borderRadius: 20,
    width: '90%',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    gap: 10,
  },
  rideInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rideInfoTitle: {
    fontSize: 14,
    fontFamily: fonts.semibold,
    color: colors.black,
  },
  estimatedFareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 10,
  },
  estimatedLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: colors.gray,
  },
  estimatedAmount: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.primary,
  },
});

export default RideInfoCard;
