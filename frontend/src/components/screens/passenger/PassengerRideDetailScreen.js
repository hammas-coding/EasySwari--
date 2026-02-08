import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rideAPI, bookingAPI } from "../../services/api";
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
import GradientButton from "../../common/GradientButton";

const PassengerRideDetailScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const queryClient = useQueryClient();
  const [numSeats, setNumSeats] = React.useState(1);

  const { data: ride, isLoading, error } = useQuery({
    queryKey: ['ride', params.id],
    queryFn: async () => {
      const response = await rideAPI.getById(params.id);
      return response.data.data;
    },
    enabled: !!params.id,
  });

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

  const openMaps = () => {
    if (!ride) return;
    const origin = `${ride.fromLocation.coordinates[1]},${ride.fromLocation.coordinates[0]}`;
    const destination = `${ride.toLocation.coordinates[1]},${ride.toLocation.coordinates[0]}`;
    const url = Platform.select({
      ios: `maps://app?saddr=${origin}&daddr=${destination}`,
      android: `google.navigation:q=${destination}&mode=d`,
    });
    Linking.openURL(url);
  };

  const callDriver = () => {
    if (ride?.driver?.phoneNumber) {
      Linking.openURL(`tel:${ride.driver.phoneNumber}`);
    }
  };

  const bookMutation = useMutation({
    mutationFn: (data) => bookingAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ride', params.id] });
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      showAlert({
        title: "Success",
        message: "Ride booked successfully! You can view it in your bookings.",
        type: "success",
      });
      router.push("/(passenger)/(tabs)/rides");
    },
    onError: (error) => {
      showAlert({
        title: "Booking Failed",
        message: error.response?.data?.message || "Failed to book ride",
        type: "error",
      });
    }
  });

  const handleBookRide = () => {
    if (ride.availableSeats < numSeats) {
        return showAlert({
            title: "Unavailable",
            message: "Not enough seats available",
            type: "error"
        });
    }

    showAlert({
      title: "Confirm Booking",
      message: `Are you sure you want to book ${numSeats} seat${numSeats > 1 ? 's' : ''} for PKR ${ride.basePrice * numSeats}?`,
      type: "info",
      onConfirm: () => {
        bookMutation.mutate({
          rideId: ride._id,
          numSeats: numSeats,
        });
      }
    });
  };

  if (isLoading) {
    return (
      <LinearGradient colors={theme.screenGradient} style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Loading ride details...
            </Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (error || !ride) {
    return (
      <LinearGradient colors={theme.screenGradient} style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={64} color={theme.error} />
            <Text style={[styles.errorText, { color: theme.text }]}>
              Failed to load ride details
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[styles.backText, { color: theme.primary }]}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.screenGradient} style={styles.container}>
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
            style={[styles.chatButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
            onPress={() => router.push({ pathname: "/(passenger)/chat", params: { name: ride.driver?.fullName } })}
          >
            <Ionicons name="chatbubbles-outline" size={24} color={theme.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Status Banner */}
          <View style={styles.statusBannerShadow}>
            <LinearGradient
                colors={[theme.success, `${theme.success}88`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusBanner}
            >
                <Ionicons name="checkmark-circle" size={24} color={colors.white} />
                <View>
                  <Text style={styles.statusBannerText}>Available</Text>
                  <Text style={styles.statusSubtext}>{ride.availableSeats} seats available</Text>
                </View>
            </LinearGradient>
          </View>

          {/* Route Card */}
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.cardHeader}>
                  <View>
                      <Text style={[styles.rideIdLabel, { color: theme.textSecondary }]}>Ride ID</Text>
                      <Text style={[styles.rideIdValue, { color: theme.text }]}>{ride._id.slice(-6).toUpperCase()}</Text>
                  </View>
                  <View style={styles.headerRight}>
                    <View style={[styles.typeBadge, { backgroundColor: `${theme.primary}15`, borderColor: `${theme.primary}30` }]}>
                      <Text style={[styles.typeBadgeText, { color: theme.primary }]}>
                        {ride.travelType === 'city_to_city' ? 'City to City' : 'In City'}
                      </Text>
                    </View>
                    <View style={[styles.typeBadge, { backgroundColor: `${theme.secondary}15`, borderColor: `${theme.secondary}30`, marginLeft: 8 }]}>
                      <Text style={[styles.typeBadgeText, { color: theme.secondary }]}>
                        {ride.bookingType === 'single' ? 'Full Ride' : 'Seat Sharing'}
                      </Text>
                    </View>
                  </View>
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
                        {ride.fromLocation.city && (
                          <Text style={[styles.cityText, { color: theme.textSecondary }]}>{ride.fromLocation.city}</Text>
                        )}
                      </View>

                      <View style={styles.locationBlock}>
                        <Text style={[styles.locationLabel, { color: theme.textSecondary }]}>Dropoff</Text>
                        <Text style={[styles.locationText, { color: theme.text }]}>{ride.toLocation.address}</Text>
                        {ride.toLocation.city && (
                          <Text style={[styles.cityText, { color: theme.textSecondary }]}>{ride.toLocation.city}</Text>
                        )}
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

          {/* Driver Information */}
          <View style={styles.sectionHeadingContainer}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Driver Details</Text>
          </View>
          
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.driverRow}>
                  <View style={styles.avatarWrapperShadow}>
                      <LinearGradient
                        colors={[theme.primary, theme.secondary]}
                        style={styles.avatar}
                      >
                        {ride.driver?.profilePicture ? (
                          <Image source={{ uri: ride.driver.profilePicture }} style={styles.avatarImage} />
                        ) : (
                          <Text style={styles.avatarText}>{ride.driver?.fullName?.charAt(0) || "D"}</Text>
                        )}
                      </LinearGradient>
                  </View>
                  <View style={styles.driverInfo}>
                      <Text style={[styles.driverName, { color: theme.text }]}>{ride.driver?.fullName || "Driver"}</Text>
                      <View style={styles.ratingRow}>
                        <Ionicons name="star" size={14} color={colors.warning} />
                        <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
                          {ride.driver?.rating || "5.0"} rating
                        </Text>
                      </View>
                  </View>
                  <TouchableOpacity 
                    style={[styles.callButton, { backgroundColor: `${theme.primary}15` }]}
                    onPress={callDriver}
                  >
                      <Ionicons name="call" size={20} color={theme.primary} />
                  </TouchableOpacity>
                </View>
            </BlurView>
          </View>

          {/* Vehicle Information */}
          <View style={styles.sectionHeadingContainer}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Vehicle Details</Text>
          </View>
          
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                {ride.vehicle?.vehiclePhotos && ride.vehicle.vehiclePhotos.length > 0 && (
                  <>
                    <Image 
                      source={{ uri: ride.vehicle.vehiclePhotos[0] }} 
                      style={styles.vehicleImage}
                      resizeMode="cover"
                    />
                    <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.md }]} />
                  </>
                )}
                
                <View style={styles.infoRow}>
                  <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}15` }]}>
                    <Ionicons name="car-sport" size={18} color={theme.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Model</Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>{ride.vehicle?.vehicleModel || "N/A"}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}15` }]}>
                    <MaterialCommunityIcons name="card-text" size={18} color={theme.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Number Plate</Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>{ride.vehicle?.vehicleNumberPlate || "N/A"}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}15` }]}>
                    <Ionicons name="color-palette" size={18} color={theme.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Color</Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>{ride.vehicle?.vehicleColor || "N/A"}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}15` }]}>
                    <Ionicons name="calendar" size={18} color={theme.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Year</Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>{ride.vehicle?.vehicleYear || "N/A"}</Text>
                  </View>
                </View>
            </BlurView>
          </View>

          {/* Ride Information */}
          <View style={styles.sectionHeadingContainer}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Ride Information</Text>
          </View>
          
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.infoRow}>
                  <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}15` }]}>
                    <Ionicons name="people" size={18} color={theme.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Available Seats</Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>{ride.availableSeats} / {ride.totalSeats}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <View style={[styles.iconCircle, { backgroundColor: `${theme.success}15` }]}>
                    <Ionicons name="cash" size={18} color={theme.success} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Price per Seat</Text>
                    <Text style={[styles.priceValue, { color: theme.success }]}>PKR {ride.basePrice}</Text>
                  </View>
                </View>

                {ride.description && (
                  <>
                    <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.md }]} />
                    <View>
                      <Text style={[styles.infoLabel, { color: theme.textSecondary, marginBottom: 8 }]}>Description</Text>
                      <Text style={[styles.descriptionText, { color: theme.text }]}>{ride.description}</Text>
                    </View>
                  </>
                )}
            </BlurView>
          </View>


          {/* Preferences */}
          {ride.preferences && (
            <>
              <View style={styles.sectionHeadingContainer}>
                <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Ride Preferences</Text>
              </View>
              
              <View style={styles.cardShadow}>
                <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                    <View style={styles.preferencesList}>
                      {/* Smoking */}
                      <View style={styles.preferenceRow}>
                        <View style={styles.preferenceLeft}>
                          <View style={[styles.preferenceIconCircle, { backgroundColor: ride.preferences.smokingAllowed ? `${theme.success}15` : `${theme.error}15` }]}>
                            <Ionicons 
                              name={ride.preferences.smokingAllowed ? "checkmark-circle" : "ban"} 
                              size={22} 
                              color={ride.preferences.smokingAllowed ? theme.success : theme.error} 
                            />
                          </View>
                          <View>
                            <Text style={[styles.preferenceLabel, { color: theme.text }]}>Smoking</Text>
                            <Text style={[styles.preferenceStatus, { color: ride.preferences.smokingAllowed ? theme.success : theme.error }]}>
                              {ride.preferences.smokingAllowed ? "Allowed" : "Not Allowed"}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.sm }]} />

                      {/* Pets */}
                      <View style={styles.preferenceRow}>
                        <View style={styles.preferenceLeft}>
                          <View style={[styles.preferenceIconCircle, { backgroundColor: ride.preferences.petsAllowed ? `${theme.success}15` : `${theme.error}15` }]}>
                            <Ionicons 
                              name={ride.preferences.petsAllowed ? "checkmark-circle" : "ban"} 
                              size={22} 
                              color={ride.preferences.petsAllowed ? theme.success : theme.error} 
                            />
                          </View>
                          <View>
                            <Text style={[styles.preferenceLabel, { color: theme.text }]}>Pets</Text>
                            <Text style={[styles.preferenceStatus, { color: ride.preferences.petsAllowed ? theme.success : theme.error }]}>
                              {ride.preferences.petsAllowed ? "Allowed" : "Not Allowed"}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.sm }]} />

                      {/* Music */}
                      <View style={styles.preferenceRow}>
                        <View style={styles.preferenceLeft}>
                          <View style={[styles.preferenceIconCircle, { backgroundColor: ride.preferences.musicAllowed ? `${theme.success}15` : `${theme.error}15` }]}>
                            <Ionicons 
                              name={ride.preferences.musicAllowed ? "checkmark-circle" : "ban"} 
                              size={22} 
                              color={ride.preferences.musicAllowed ? theme.success : theme.error} 
                            />
                          </View>
                          <View>
                            <Text style={[styles.preferenceLabel, { color: theme.text }]}>Music</Text>
                            <Text style={[styles.preferenceStatus, { color: ride.preferences.musicAllowed ? theme.success : theme.error }]}>
                              {ride.preferences.musicAllowed ? "Allowed" : "Not Allowed"}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.sm }]} />

                      {/* AC */}
                      <View style={styles.preferenceRow}>
                        <View style={styles.preferenceLeft}>
                          <View style={[styles.preferenceIconCircle, { backgroundColor: ride.preferences.acAvailable ? `${theme.success}15` : `${theme.error}15` }]}>
                            <Ionicons 
                              name={ride.preferences.acAvailable ? "thermometer-outline" : "snow-outline"} 
                              size={22} 
                              color={ride.preferences.acAvailable ? theme.success : theme.error} 
                            />
                          </View>
                          <View>
                            <Text style={[styles.preferenceLabel, { color: theme.text }]}>Air Conditioning</Text>
                            <Text style={[styles.preferenceStatus, { color: ride.preferences.acAvailable ? theme.success : theme.error }]}>
                              {ride.preferences.acAvailable ? "Available" : "Not Available"}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.sm }]} />

                      {/* Luggage */}
                      <View style={styles.preferenceRow}>
                        <View style={styles.preferenceLeft}>
                          <View style={[styles.preferenceIconCircle, { backgroundColor: ride.preferences.luggageAllowed ? `${theme.success}15` : `${theme.error}15` }]}>
                            <Ionicons 
                              name={ride.preferences.luggageAllowed ? "briefcase-outline" : "ban"} 
                              size={22} 
                              color={ride.preferences.luggageAllowed ? theme.success : theme.error} 
                            />
                          </View>
                          <View>
                            <Text style={[styles.preferenceLabel, { color: theme.text }]}>Luggage Space</Text>
                            <Text style={[styles.preferenceStatus, { color: ride.preferences.luggageAllowed ? theme.success : theme.error }]}>
                              {ride.preferences.luggageAllowed ? "Allowed" : "Not Allowed"}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                </BlurView>
              </View>
            </>
          )}


          {/* Booking Section */}
          <View style={styles.sectionHeadingContainer}>
            <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>Select Seats</Text>
          </View>
          
          <View style={styles.cardShadow}>
            <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.card, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.seatsSelectionRow}>
                  <Text style={[styles.seatsLabel, { color: theme.text }]}>Number of Seats</Text>
                  <View style={styles.seatsController}>
                    <TouchableOpacity 
                      style={[styles.seatBtn, { backgroundColor: theme.border }]} 
                      onPress={() => setNumSeats(Math.max(1, numSeats - 1))}
                    >
                      <Ionicons name="remove" size={20} color={theme.text} />
                    </TouchableOpacity>
                    <Text style={[styles.seatsCount, { color: theme.text }]}>{numSeats}</Text>
                    <TouchableOpacity 
                      style={[styles.seatBtn, { backgroundColor: theme.border }]} 
                      onPress={() => setNumSeats(Math.min(ride.availableSeats, numSeats + 1))}
                    >
                      <Ionicons name="add" size={20} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.md }]} />
                
                <View style={styles.totalPriceRow}>
                  <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Total Price</Text>
                  <Text style={[styles.totalValue, { color: theme.primary }]}>PKR {ride.basePrice * numSeats}</Text>
                </View>
            </BlurView>
          </View>

          {/* Book Button */}
          <View style={styles.bookButtonContainer}>
            <GradientButton
              title={bookMutation.isPending ? "Booking..." : "Confirm & Book Ride"}
              onPress={handleBookRide}
              loading={bookMutation.isPending}
              icon="checkmark-circle"
            />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(6),
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.medium,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp(10),
  },
  errorText: {
    marginTop: spacing.lg,
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.semibold,
    textAlign: "center",
  },
  backText: {
    marginTop: spacing.md,
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.semibold,
  },
  statusBannerShadow: {
    borderRadius: 16,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: spacing.lg,
    borderRadius: 16,
  },
  statusBannerText: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
    color: colors.white,
  },
  statusSubtext: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.medium,
    color: colors.white,
    opacity: 0.9,
  },
  cardShadow: {
    borderRadius: 24,
    marginBottom: spacing.lg,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  card: {
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  rideIdLabel: {
    fontSize: responsiveFontSize(11),
    fontFamily: fonts.medium,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  rideIdValue: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
  },
  dateTime: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.medium,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  typeBadgeText: {
    fontSize: responsiveFontSize(10),
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    marginVertical: spacing.md,
  },
  routeContainer: {
    flexDirection: "row",
    gap: 16,
    marginBottom: spacing.md,
  },
  routeTimeline: {
    alignItems: "center",
    paddingVertical: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 6,
  },
  routeDetails: {
    flex: 1,
    gap: 16,
  },
  locationBlock: {
    gap: 4,
  },
  locationLabel: {
    fontSize: responsiveFontSize(11),
    fontFamily: fonts.semibold,
    textTransform: "uppercase",
  },
  locationText: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.semibold,
  },
  cityText: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.regular,
  },
  navigateBtn: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  navigateBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  navigateBtnText: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.semibold,
  },
  sectionHeadingContainer: {
    marginBottom: spacing.sm,
  },
  sectionHeading: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.bold,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  driverRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarWrapperShadow: {
    borderRadius: 30,
    ...shadows.small,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarText: {
    fontSize: responsiveFontSize(24),
    fontFamily: fonts.bold,
    color: colors.white,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.medium,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  vehicleImage: {
    width: "100%",
    height: 200,
    borderRadius: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: responsiveFontSize(11),
    fontFamily: fonts.medium,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.semibold,
  },
  priceValue: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
  },
  descriptionText: {
    fontSize: responsiveFontSize(13),
    fontFamily: fonts.regular,
    lineHeight: 20,
  },
  preferencesList: {
    gap: 0,
  },
  preferenceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  preferenceLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  preferenceIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  preferenceLabel: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.semibold,
    marginBottom: 2,
  },
  preferenceStatus: {
    fontSize: responsiveFontSize(12),
    fontFamily: fonts.medium,
  },
  bookButtonContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  seatsSelectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seatsLabel: {
    fontSize: responsiveFontSize(15),
    fontFamily: fonts.semibold,
  },
  seatsController: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  seatBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seatsCount: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
    minWidth: 20,
    textAlign: 'center',
  },
  totalPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: responsiveFontSize(14),
    fontFamily: fonts.medium,
  },
  totalValue: {
    fontSize: responsiveFontSize(20),
    fontFamily: fonts.bold,
  },
});

export default PassengerRideDetailScreen;
