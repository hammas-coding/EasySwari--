import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rideAPI } from "../../../components/services/api";
import { useAlert } from "../../../context/AlertContext";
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

import PreferenceSwitch from "../../common/PreferenceSwitch";
import GradientButton from "../../common/GradientButton";

const RideDetailsScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  const { data: ride, isLoading, error } = useQuery({
    queryKey: ['ride', params.id],
    queryFn: async () => {
      const response = await rideAPI.getById(params.id);
      return response.data.data;
    },
    enabled: !!params.id,
    onSuccess: (data) => {
      setEditData({
        basePrice: data.basePrice.toString(),
        totalSeats: data.totalSeats.toString(),
        description: data.description || "",
        preferences: data.preferences || {},
      });
    }
  });

  // Effect to sync editData when ride data is loaded/refetched
  useEffect(() => {
    if (ride) {
      setEditData({
        basePrice: ride.basePrice.toString(),
        totalSeats: ride.totalSeats.toString(),
        description: ride.description || "",
        preferences: ride.preferences || {},
      });
    }
  }, [ride]);

  const updateMutation = useMutation({
    mutationFn: (data) => rideAPI.update(params.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ride', params.id] });
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      setIsEditing(false);
      showAlert({
        title: "Success",
        message: "Ride updated successfully",
        type: "success",
      });
    },
    onError: (error) => {
      showAlert({
        title: "Error",
        message: error.response?.data?.message || "Failed to update ride",
        type: "error",
      });
    }
  });

  const handleUpdate = () => {
    const data = {
      basePrice: parseInt(editData.basePrice),
      totalSeats: parseInt(editData.totalSeats),
      description: editData.description,
      preferences: editData.preferences,
    };
    updateMutation.mutate(data);
  };

  const cancelMutation = useMutation({
    mutationFn: () => rideAPI.cancel(params.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      showAlert({
        title: "Cancelled",
        message: "Ride has been cancelled successfully",
        type: "success",
        onConfirm: () => router.back()
      });
    },
    onError: (error) => {
      showAlert({
        title: "Error",
        message: error.response?.data?.message || "Failed to cancel ride",
        type: "error",
      });
    }
  });

  const handleCancel = () => {
    showAlert({
      title: "Cancel Ride?",
      message: "Are you sure you want to cancel this ride? This action cannot be undone.",
      type: "warning",
      onConfirm: () => cancelMutation.mutate(),
      showCancel: true
    });
  };

  const handleSupport = () => {
    const subject = encodeURIComponent(`Support Request: Ride #${ride._id.slice(-6).toUpperCase()}`);
    const body = encodeURIComponent(`Hi Support Team,\n\nI need help with my ride (ID: ${ride._id}).\n\nIssue Details: `);
    Linking.openURL(`mailto:support@easysawari.com?subject=${subject}&body=${body}`);
  };

  const handleReport = () => {
    showAlert({
      title: "Report Issue",
      message: "Our team will investigate this ride. Please describe the issue in our support chat.",
      type: "info",
      onConfirm: handleSupport
    });
  };

  const openMaps = () => {
    if (!ride) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      ride.toLocation.address
    )}`;
    Linking.openURL(url);
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error || !ride) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.error }}>Failed to load ride details</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: theme.primary }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusLabel = ride.status === 'active' ? 'Pending' : ride.status.charAt(0).toUpperCase() + ride.status.slice(1);
  const statusColor = ride.status === 'completed' ? theme.success : (ride.status === 'cancelled' ? theme.error : theme.primary);

  const callPassenger = () => {
    Linking.openURL(`tel:+923001234567`);
  };

  const DetailRow = ({ label, value, icon, iconColor }) => (
    <View style={styles.detailRow}>
      <View style={styles.detailLabelRow}>
        <View style={[styles.detailIconContainer, { backgroundColor: `${iconColor}15` }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <Text style={[styles.labelText, { color: theme.textSecondary }]}>{label}</Text>
      </View>
      <Text style={[styles.valueText, { color: theme.text }]}>{value}</Text>
    </View>
  );

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Ride Details</Text>
          <TouchableOpacity 
            style={[styles.moreButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Ionicons name={isEditing ? "close" : "create-outline"} size={20} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Status Banner */}
          <View style={styles.statusBannerShadow}>
            <LinearGradient
                colors={[statusColor, `${statusColor}88`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusBanner}
            >
                <Ionicons name={ride.status === 'completed' ? "checkmark-circle" : "time"} size={24} color={colors.white} />
                <View>
                <Text style={styles.statusBannerText}>{statusLabel}</Text>
                <Text style={styles.statusSubtext}>{ride.status === 'completed' ? 'Payment Received' : 'Ride is scheduled'}</Text>
                </View>
            </LinearGradient>
          </View>

          {/* Ride Info Card */}
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.cardHeader}>
                <View>
                    <Text style={[styles.rideIdLabel, { color: theme.textSecondary }]}>Ride ID</Text>
                    <Text style={[styles.rideIdValue, { color: theme.text }]}>{ride._id.slice(-6).toUpperCase()}</Text>
                </View>
                <Text style={[styles.dateTime, { color: theme.textSecondary }]}>
                    {new Date(ride.departureTime).toLocaleDateString()} • {new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                </View>

                <View style={[styles.divider, { backgroundColor: theme.border }]} />

                <View style={styles.routeContainer}>
                <View style={styles.routeTimeline}>
                    <View style={[styles.dot, { backgroundColor: theme.primary }]} />
                    <View style={[styles.line, { backgroundColor: theme.border }]} />
                    <View style={[styles.dot, { backgroundColor: theme.secondary }]} />
                </View>

                <View style={styles.routeDetails}>
                    <View style={styles.locationBlock}>
                    <Text style={[styles.locationLabel, { color: theme.textSecondary }]}>Pickup</Text>
                    <Text style={[styles.locationText, { color: theme.text }]}>{ride.fromLocation.address}</Text>
                    <Text style={[styles.cityText, { color: theme.textSecondary }]}>{ride.fromLocation.city}</Text>
                    </View>

                    <View style={styles.locationBlock}>
                    <Text style={[styles.locationLabel, { color: theme.textSecondary }]}>Dropoff</Text>
                    <Text style={[styles.locationText, { color: theme.text }]}>{ride.toLocation.address}</Text>
                    <Text style={[styles.cityText, { color: theme.textSecondary }]}>{ride.toLocation.city}</Text>
                    </View>
                </View>
                </View>

                <TouchableOpacity style={[styles.navigateBtn, { borderColor: theme.border }]} onPress={openMaps}>
                <BlurView
                    intensity={40}
                    tint={isDarkMode ? "dark" : "light"}
                    style={styles.navigateBtnInner}
                >
                    <MaterialCommunityIcons name="navigation-variant" size={20} color={theme.primary} />
                    <Text style={[styles.navigateBtnText, { color: theme.primary }]}>Open in Google Maps</Text>
                </BlurView>
                </TouchableOpacity>
            </BlurView>
          </View>

          {/* Passenger Information */}
          <View style={styles.sectionHeadingContainer}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Passenger Details</Text>
          </View>
          
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.passengerRow}>
                <View style={styles.avatarWrapperShadow}>
                    <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    style={styles.avatar}
                    >
                    <Text style={styles.avatarText}>P</Text>
                    </LinearGradient>
                </View>
                <View style={styles.passengerInfo}>
                    <Text style={[styles.passengerName, { color: theme.text }]}>Requested Ride</Text>
                    <View style={styles.ratingRow}>
                    <Ionicons name="people" size={14} color={theme.primary} />
                    <Text style={[styles.ratingText, { color: theme.textSecondary }]}>{ride.availableSeats} of {ride.totalSeats} seats available</Text>
                    </View>
                </View>
                </View>
            </BlurView>
          </View>

          {/* Fare Breakdown */}
          <View style={styles.sectionHeadingContainer}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Ride Pricing & Seats</Text>
          </View>

          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                {isEditing ? (
                  <View style={styles.editSection}>
                    <Text style={[styles.editLabel, { color: theme.textSecondary }]}>Price Per Seat (PKR)</Text>
                    <TextInput
                      style={[styles.editInput, { color: theme.text, borderColor: theme.border }]}
                      value={editData.basePrice}
                      onChangeText={(text) => setEditData({ ...editData, basePrice: text })}
                      keyboardType="numeric"
                    />
                    
                    <Text style={[styles.editLabel, { color: theme.textSecondary, marginTop: 12 }]}>Total Seats</Text>
                    <TextInput
                      style={[styles.editInput, { color: theme.text, borderColor: theme.border }]}
                      value={editData.totalSeats}
                      onChangeText={(text) => setEditData({ ...editData, totalSeats: text })}
                      keyboardType="numeric"
                    />

                    <Text style={[styles.editLabel, { color: theme.textSecondary, marginTop: 12 }]}>Ride Description</Text>
                    <TextInput
                      style={[styles.editInput, { color: theme.text, borderColor: theme.border, minHeight: 80 }]}
                      value={editData.description}
                      onChangeText={(text) => setEditData({ ...editData, description: text })}
                      multiline
                    />

                    <View style={styles.preferencesEdit}>
                      <PreferenceSwitch
                        label="Smoking Allowed"
                        icon="medical-outline"
                        value={editData.preferences?.smokingAllowed}
                        onValueChange={(val) => setEditData({
                          ...editData,
                          preferences: { ...editData.preferences, smokingAllowed: val }
                        })}
                      />
                      <PreferenceSwitch
                        label="Pets Allowed"
                        icon="paw-outline"
                        value={editData.preferences?.petsAllowed}
                        onValueChange={(val) => setEditData({
                          ...editData,
                          preferences: { ...editData.preferences, petsAllowed: val }
                        })}
                      />
                      <PreferenceSwitch
                        label="Music Allowed"
                        icon="musical-notes-outline"
                        value={editData.preferences?.musicAllowed}
                        onValueChange={(val) => setEditData({
                          ...editData,
                          preferences: { ...editData.preferences, musicAllowed: val }
                        })}
                      />
                    </View>
                  </View>
                ) : (
                  <>
                    <DetailRow
                      label="Base Price (per seat)"
                      value={`PKR ${ride.basePrice}`}
                      icon="cash-outline"
                      iconColor={theme.success}
                    />
                    <DetailRow
                      label="Available Seats"
                      value={`${ride.availableSeats} / ${ride.totalSeats}`}
                      icon="people-outline"
                      iconColor={theme.primary}
                    />
                    <DetailRow
                      label="Ride Type"
                      value={ride.rideType === 'city_to_city' ? 'City to City' : 'In City'}
                      icon="navigate-outline"
                      iconColor="#2196F3"
                    />

                    <View style={styles.preferenceRow}>
                      {ride.preferences?.smokingAllowed && (
                        <View style={[styles.prefBadge, { backgroundColor: `${theme.error}15` }]}>
                          <Ionicons name="medical-outline" size={12} color={theme.error} />
                          <Text style={[styles.prefText, { color: theme.error }]}>Smoking OK</Text>
                        </View>
                      )}
                      {ride.preferences?.petsAllowed && (
                        <View style={[styles.prefBadge, { backgroundColor: `${theme.primary}15` }]}>
                          <Ionicons name="paw-outline" size={12} color={theme.primary} />
                          <Text style={[styles.prefText, { color: theme.primary }]}>Pets OK</Text>
                        </View>
                      )}
                      {ride.preferences?.musicAllowed && (
                        <View style={[styles.prefBadge, { backgroundColor: `${theme.secondary}15` }]}>
                          <Ionicons name="musical-notes-outline" size={12} color={theme.secondary} />
                          <Text style={[styles.prefText, { color: theme.secondary }]}>Music OK</Text>
                        </View>
                      )}
                    </View>

                    {ride.description && (
                      <View style={styles.descriptionBox}>
                        <Text style={[styles.descriptionLabel, { color: theme.textSecondary }]}>Notes</Text>
                        <Text style={[styles.descriptionText, { color: theme.text }]}>{ride.description}</Text>
                      </View>
                    )}
                  </>
                )}

                <View style={[styles.totalDivider, { backgroundColor: theme.border }]} />

                <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: theme.text }]}>Estimated Revenue</Text>
                <Text style={[styles.totalAmount, { color: theme.primary }]}>PKR {parseInt(ride.basePrice) * parseInt(ride.totalSeats)}</Text>
                </View>
            </BlurView>
          </View>

          {isEditing && (
            <View style={styles.updateButtonContainer}>
              <TouchableOpacity 
                style={[styles.updateSaveButton, { backgroundColor: theme.primary }]}
                onPress={handleUpdate}
                disabled={updateMutation.isLoading}
              >
                {updateMutation.isLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.updateSaveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.footerActions}>
            <TouchableOpacity 
              style={[styles.supportBtn, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
              onPress={handleSupport}
            >
              <Ionicons name="help-circle-outline" size={20} color={theme.textSecondary} />
              <Text style={[styles.supportBtnText, { color: theme.textSecondary }]}>Support</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.reportBtn, { backgroundColor: isDarkMode ? "rgba(239, 68, 68, 0.15)" : "rgba(239, 68, 68, 0.05)", borderColor: isDarkMode ? "rgba(239, 68, 68, 0.2)" : "rgba(239, 68, 68, 0.1)" }]}
              onPress={handleReport}
            >
              <Ionicons name="flag-outline" size={20} color={theme.error} />
              <Text style={[styles.reportBtnText, { color: theme.error }]}>Report</Text>
            </TouchableOpacity>
          </View>

          {/* Cancel Ride Button - Only for active/started rides */}
          {!isEditing && (ride.status === 'active' || ride.status === 'started') && (
            <TouchableOpacity 
              style={[styles.cancelRideBtn, { borderColor: theme.error }]}
              onPress={handleCancel}
              disabled={cancelMutation.isLoading}
            >
              {cancelMutation.isLoading ? (
                <ActivityIndicator color={theme.error} />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={20} color={theme.error} />
                  <Text style={[styles.cancelRideBtnText, { color: theme.error }]}>Cancel This Ride</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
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
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  moreButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  scrollContent: {
    padding: wp(6),
    paddingBottom: 40,
  },
  statusBannerShadow: {
    borderRadius: 20,
    marginBottom: 20,
    ...shadows.medium,
    backgroundColor: 'transparent',
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    gap: 12,
  },
  statusBannerText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  statusSubtext: {
    fontSize: 12,
    fontFamily: fonts.regular,
    color: 'rgba(255,255,255,0.8)',
  },
  cardShadow: {
    borderRadius: 24,
    marginBottom: 20,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  card: {
    borderRadius: 24,
    padding: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  rideIdLabel: {
    fontSize: 10,
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
  },
  rideIdValue: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  dateTime: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  routeContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  routeTimeline: {
    alignItems: "center",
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
  routeDetails: {
    flex: 1,
    gap: 16,
  },
  locationBlock: {
    gap: 2,
  },
  locationLabel: {
    fontSize: 10,
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
  },
  locationText: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  navigateBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  navigateBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  navigateBtnText: {
    fontSize: 13,
    fontFamily: fonts.bold,
  },
  sectionHeadingContainer: {
    marginBottom: 12,
    marginLeft: 4,
  },
  sectionHeading: {
    fontSize: 13,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  passengerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrapperShadow: {
    width: 50,
    height: 50,
    borderRadius: 25,
    ...shadows.small,
    backgroundColor: 'transparent',
  },
  avatar: {
    flex: 1,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  passengerInfo: {
    flex: 1,
  },
  passengerName: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  detailLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  labelText: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  valueText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  totalDivider: {
    height: 1,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  totalAmount: {
    fontSize: 22,
    fontFamily: fonts.bold,
  },
  footerActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
  },
  supportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  supportBtnText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  reportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  reportBtnText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  cityText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    marginTop: -2,
  },
  preferenceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  prefBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  prefText: {
    fontSize: 11,
    fontFamily: fonts.bold,
  },
  preferencesEdit: {
    marginTop: 16,
    gap: 4,
  },
  editSection: {
    gap: 8,
  },
  editLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
    marginBottom: 4,
  },
  editInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  descriptionBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 12,
  },
  descriptionLabel: {
    fontSize: 10,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 13,
    fontFamily: fonts.regular,
    lineHeight: 18,
  },
  updateButtonContainer: {
    marginTop: 10,
    marginBottom: 20,
  },
  updateSaveButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.medium,
  },
  updateSaveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  cancelRideBtn: {
    marginTop: 16,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderStyle: 'dashed',
  },
  cancelRideBtnText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
});

export default RideDetailsScreen;
