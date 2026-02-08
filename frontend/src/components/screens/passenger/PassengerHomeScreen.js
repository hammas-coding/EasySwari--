import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useLocation } from "../../../hooks/useLocation";
import { useNominatim } from "../../../hooks/useNominatim";
import { 
  colors, 
  spacing, 
  wp, 
  hp, 
  responsiveFontSize, 
  fonts,
  darkMapStyle,
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import { useTheme } from "../../context/ThemeContext";
import { useAlert } from "../../../context/AlertContext";
import LocationInputField from "../../common/LocationInputField";
import { useMutation } from "@tanstack/react-query";
import { rideAPI } from "../../services/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const PassengerHomeScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const { address: currentAddr, location: currentCoords, getCurrentLocation, loading: isLocating } = useLocation();
  const { suggestions, isSearching, searchLocation, clearSuggestions } = useNominatim();

  const [selectedBookingType, setSelectedBookingType] = useState("All Booking");
  const [selectedTravelType, setSelectedTravelType] = useState("All Travel");
  const bookingTypes = ["All Booking", "Single Ride", "Seat Sharing"];
  const travelTypes = ["All Travel", "In City", "City to City"];
  
  // Location States
  const [pickup, setPickup] = useState({ address: "Current Location", coords: null });
  const [dropoff, setDropoff] = useState({ address: "", coords: null });
  const [region, setRegion] = useState({
    latitude: 33.6844,
    longitude: 73.0479,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  // Search State
  const [activeSearch, setActiveSearch] = useState(null); 
  const [inputText, setInputText] = useState("");

  // Ride Flow States
  const [showRoutes, setShowRoutes] = useState(false);
  const [availableRides, setAvailableRides] = useState([]);
  const [isSearchingRides, setIsSearchingRides] = useState(false);

  // Search rides mutation
  const searchRidesMutation = useMutation({
    mutationFn: (searchParams) => rideAPI.search(searchParams),
    onSuccess: (response) => {
      const rides = response.data?.data || [];
      setAvailableRides(rides);
      setIsSearchingRides(false);
      
      if (rides.length === 0) {
        showAlert({ 
          title: "No Rides Found", 
          message: "No available rides found for this route. Try adjusting your locations.", 
          type: "info" 
        });
      }
    },
    onError: (error) => {
      setIsSearchingRides(false);
      showAlert({ 
        title: "Search Failed", 
        message: error.response?.data?.message || "Failed to search rides. Please try again.", 
        type: "error" 
      });
    }
  });

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (currentCoords) {
        setRegion(prev => ({
            ...prev,
            latitude: currentCoords.latitude,
            longitude: currentCoords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
        }));
        setPickup({
            address: currentAddr || "Current Location",
            coords: currentCoords
        });
    }
  }, [currentCoords, currentAddr]);

  const handleSearch = async (text, type) => {
    setInputText(text);
    setActiveSearch(type);
    await searchLocation(text);
  };

  const handleSelectLocation = (place) => {
    Keyboard.dismiss();
    const coords = {
      latitude: parseFloat(place.lat),
      longitude: parseFloat(place.lon)
    };

    if (activeSearch === 'pickup') {
      setPickup({ address: place.display_name, coords });
    } else {
      setDropoff({ address: place.display_name, coords });
    }

    clearSuggestions();
    setActiveSearch(null);
    setInputText("");
    
    setRegion({
      ...coords,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleSearchRides = async () => {
    if (!pickup.coords || !dropoff.coords) {
      showAlert({ title: "Missing Information", message: "Please select both pickup and dropoff locations.", type: "warning" });
      return;
    }

    setShowRoutes(true);
    setIsSearchingRides(true);

    const midLat = (pickup.coords.latitude + dropoff.coords.latitude) / 2;
    const midLng = (pickup.coords.longitude + dropoff.coords.longitude) / 2;
    const latDelta = Math.abs(pickup.coords.latitude - dropoff.coords.latitude) * 2;
    const lngDelta = Math.abs(pickup.coords.longitude - dropoff.coords.longitude) * 2;

    setRegion({
      latitude: midLat,
      longitude: midLng,
      latitudeDelta: Math.max(latDelta, 0.05),
      longitudeDelta: Math.max(lngDelta, 0.05),
    });

    searchRidesMutation.mutate({
      fromLat: pickup.coords.latitude,
      fromLng: pickup.coords.longitude,
      toLat: dropoff.coords.latitude,
      toLng: dropoff.coords.longitude,
    });
  };

  const resetSelection = () => {
    setShowRoutes(false);
    setAvailableRides([]);
    setDropoff({ address: "", coords: null });
    clearSuggestions();
  };

  const filteredRides = useMemo(() => {
    let result = [...availableRides];

    // Filter by Booking Type
    if (selectedBookingType !== "All Booking") {
      result = result.filter(ride => {
        if (selectedBookingType === "Single Ride") return ride.bookingType === "single";
        if (selectedBookingType === "Seat Sharing") return ride.bookingType === "pooling";
        return true;
      });
    }

    // Filter by Travel Type
    if (selectedTravelType !== "All Travel") {
      result = result.filter(ride => {
        if (selectedTravelType === "In City") return ride.travelType === "in_city";
        if (selectedTravelType === "City to City") return ride.travelType === "city_to_city";
        return true;
      });
    }

    return result;
  }, [availableRides, selectedBookingType, selectedTravelType]);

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
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <View style={styles.greetingRow}>
                <Text style={[styles.greeting, { color: theme.text }]}>👋 Hey {user?.fullName?.split(' ')[0] || "Huzaifa"}</Text>
              </View>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Plan your next ride with ease</Text>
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

          {/* Mini Analytics Card */}
          <View style={[styles.miniAnalyticsCard, { borderColor: theme.glassBorder }]}>
            <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.miniAnalyticsBlur, { backgroundColor: theme.glassBg }]}>
              <View style={styles.miniStatItem}>
                <View style={[styles.miniStatIcon, { backgroundColor: `${theme.primary}15` }]}>
                  <Ionicons name="car-sport" size={18} color={theme.primary} />
                </View>
                <View style={styles.miniStatContent}>
                  <Text style={[styles.miniStatValue, { color: theme.text }]}>12</Text>
                  <Text style={[styles.miniStatLabel, { color: theme.textSecondary }]}>Total Rides</Text>
                </View>
              </View>
              
              <View style={[styles.miniStatDivider, { backgroundColor: theme.border }]} />
              
              <View style={styles.miniStatItem}>
                <View style={[styles.miniStatIcon, { backgroundColor: `${theme.success}15` }]}>
                  <Ionicons name="wallet" size={18} color={theme.success} />
                </View>
                <View style={styles.miniStatContent}>
                  <Text style={[styles.miniStatValue, { color: theme.text }]}>PKR 3,200</Text>
                  <Text style={[styles.miniStatLabel, { color: theme.textSecondary }]}>Money Saved</Text>
                </View>
              </View>
            </BlurView>
          </View>

          {/* Inputs Section */}
          <View style={[styles.locationCardShadow, { borderColor: theme.glassBorder }]}>
            <BlurView intensity={90} tint={isDarkMode ? "dark" : "light"} style={[styles.locationCard, { backgroundColor: theme.glassBg }]}>
              <LocationInputField
                placeholder="Current Location"
                value={activeSearch === 'pickup' ? inputText : pickup.address}
                onChangeText={(text) => handleSearch(text, 'pickup')}
                onFocus={() => {
                  setActiveSearch('pickup'); 
                  setInputText(pickup.address === "Current Location" ? "" : pickup.address);
                }}
                iconName="location"
                iconColor={theme.primary}
                isLocating={isLocating}
                onLocatePress={() => getCurrentLocation()}
                onClear={() => setPickup({address: "Current Location", coords: null})}
                showGpsLabel={pickup.address === "Current Location"}
              />

              <View style={[styles.divider, { backgroundColor: theme.border }]} />

              <LocationInputField
                placeholder="Enter destination"
                value={activeSearch === 'dropoff' ? inputText : dropoff.address}
                onChangeText={(text) => handleSearch(text, 'dropoff')}
                onFocus={() => {
                  setActiveSearch('dropoff'); 
                  setInputText(dropoff.address);
                }}
                iconName="radio-button-on"
                iconColor={theme.secondary}
                onClear={() => setDropoff({address: "", coords: null})}
              />

              {activeSearch && suggestions && suggestions.length > 0 && (
                  <View style={[styles.suggestionsList, { borderTopColor: theme.border }]}>
                      {suggestions.map((item) => (
                          <TouchableOpacity 
                             key={item.place_id} 
                             style={styles.suggestionItem}
                             onPress={() => handleSelectLocation(item)}
                          >
                             <Ionicons name="location-outline" size={16} color={theme.textSecondary} />
                             <Text style={[styles.suggestionText, { color: theme.text }]} numberOfLines={1}>{item.display_name}</Text>
                          </TouchableOpacity>
                      ))}
                  </View>
              )}
            </BlurView>
          </View>

          {/* Search Button Section */}
          <View style={styles.searchSection}>
            <TouchableOpacity 
              style={styles.searchButtonContainer} 
              activeOpacity={0.8} 
              onPress={handleSearchRides}
            >
              <LinearGradient
                colors={[theme.primary, theme.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.searchButton}
              >
                {isSearchingRides ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="search" size={20} color={theme.white} />
                    <Text style={styles.searchButtonText}>
                      {showRoutes ? "Search Again" : "Search Rides"}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
            
            {showRoutes && (
              <TouchableOpacity style={styles.changeRouteBtn} onPress={resetSelection}>
                <Text style={[styles.changeRouteText, { color: theme.primary }]}>Change Route</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Map Preview */}
          <View style={[styles.mapPreviewContainer, showRoutes && styles.mapExpanded]}>
             <MapView
                provider={PROVIDER_DEFAULT}
                style={styles.map}
                region={region}
                scrollEnabled={true}
                zoomEnabled={true}
                customMapStyle={isDarkMode ? darkMapStyle : []}
             >
                {pickup.coords && (
                    <Marker coordinate={pickup.coords} title="Pickup">
                        <View style={styles.markerContainer}>
                            <Ionicons name="location" size={30} color={theme.primary} />
                        </View>
                    </Marker>
                )}
                {dropoff.coords && (
                    <Marker coordinate={dropoff.coords} title="Dropoff">
                        <View style={styles.markerContainer}>
                            <Ionicons name="location" size={30} color={theme.secondary} />
                        </View>
                    </Marker>
                )}
                
                {showRoutes && pickup.coords && dropoff.coords && (
                    <Polyline
                        coordinates={[pickup.coords, dropoff.coords]}
                        strokeColor={theme.primary}
                        strokeWidth={3}
                        lineDashPattern={[1]}
                    />
                )}
             </MapView>
          </View>

          {/* Tabs and Ride Options List */}
          {showRoutes && (
            <>
              {/* Filter Section - Replaced single tabs with two rows */}
              <View style={styles.filterSection}>
                {/* Travel Type Select */}
                <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>Travel Scope</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterTabsRow}>
                  {travelTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.filterTab,
                        { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : theme.card, borderColor: theme.border },
                        selectedTravelType === type && [styles.activeFilterTab, { backgroundColor: theme.primary, borderColor: theme.primary }],
                      ]}
                      onPress={() => setSelectedTravelType(type)}
                    >
                      <Text
                        style={[
                          styles.filterTabText,
                          { color: theme.textSecondary },
                          selectedTravelType === type && styles.activeFilterTabText,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Booking Type Select */}
                <Text style={[styles.filterLabel, { color: theme.textSecondary, marginTop: 12 }]}>Booking Option</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterTabsRow}>
                  {bookingTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.filterTab,
                        { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : theme.card, borderColor: theme.border },
                        selectedBookingType === type && [styles.activeFilterTab, { backgroundColor: theme.primary, borderColor: theme.primary }],
                      ]}
                      onPress={() => setSelectedBookingType(type)}
                    >
                      <Text
                        style={[
                          styles.filterTabText,
                          { color: theme.textSecondary },
                          selectedBookingType === type && styles.activeFilterTabText,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.ridesListContainer}>
                <Text style={[styles.ridesTitle, { color: theme.text }]}>Available Rides ({filteredRides.length})</Text>
                
                {isSearchingRides ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.primary} />
                    <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                      Searching for rides...
                    </Text>
                  </View>
                ) : filteredRides.length > 0 ? (
                  filteredRides.map((ride) => (
                    <TouchableOpacity 
                      key={ride._id} 
                      style={styles.rideCardContainer}
                      onPress={() => router.push({ pathname: "/(passenger)/ride-detail", params: { id: ride._id } })}
                      activeOpacity={0.9}
                    >
                      <BlurView 
                        intensity={Platform.OS === "ios" ? 80 : 100} 
                        tint={isDarkMode ? "dark" : "light"} 
                        style={[styles.rideCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                      >
                        <View style={styles.cardHeader}>
                          <View style={styles.rideIdentifier}>
                            <View style={[styles.vehicleBadge, { backgroundColor: `${theme.primary}15` }]}>
                              <Ionicons name="car-sport" size={12} color={theme.primary} />
                              <Text style={[styles.vehicleText, { color: theme.primary }]}>
                                {ride.vehicle?.vehicleModel || "Vehicle"}
                              </Text>
                            </View>
                            <Text style={[styles.vehicleNumber, { color: theme.textSecondary }]}>
                              {ride.vehicle?.vehicleNumberPlate || "N/A"}
                            </Text>
                          </View>
                          <View style={[styles.statusBadge, { backgroundColor: `${theme.success}15` }]}>
                            <View style={[styles.statusDot, { backgroundColor: theme.success }]} />
                            <Text style={[styles.statusText, { color: theme.success }]}>Active</Text>
                          </View>
                        </View>

                        <View style={styles.routeContainer}>
                          <View style={styles.timeline}>
                            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
                            <View style={[styles.line, { backgroundColor: theme.border }]} />
                            <View style={[styles.dot, { backgroundColor: theme.secondary }]} />
                          </View>
                          <View style={styles.locations}>
                            <Text style={[styles.locationText, { color: theme.text }]} numberOfLines={1}>
                              {ride.fromLocation?.address || "Pickup Location"}
                            </Text>
                            <Text style={[styles.locationText, { color: theme.text }]} numberOfLines={1}>
                              {ride.toLocation?.address || "Dropoff Location"}
                            </Text>
                          </View>
                        </View>

                        <View style={[styles.cardDivider, { backgroundColor: theme.border }]} />

                        <View style={styles.cardFooter}>
                          <View style={styles.footerLeft}>
                            <View style={styles.dateContainer}>
                              <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
                              <Text style={[styles.dateText, { color: theme.textSecondary }]}>
                                {formatDate(ride.departureTime)}
                              </Text>
                            </View>
                            <View style={styles.seatsContainer}>
                              <Ionicons name="people-outline" size={14} color={theme.primary} />
                              <Text style={[styles.seatsText, { color: theme.textSecondary }]}>
                                {ride.availableSeats}/{ride.totalSeats} available
                              </Text>
                            </View>
                            <View style={styles.driverContainer}>
                              <Ionicons name="person-outline" size={14} color={theme.textSecondary} />
                              <Text style={[styles.driverText, { color: theme.textSecondary }]}>
                                {ride.driver?.fullName || "Driver"}
                              </Text>
                            </View>
                          </View>
                          <Text style={[styles.fareText, { color: theme.text }]}>
                            PKR {ride.basePrice}
                          </Text>
                        </View>
                      </BlurView>
                    </TouchableOpacity>
                  ))
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="car-outline" size={48} color={theme.textSecondary} />
                    <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                      No rides found
                    </Text>
                  </View>
                )}
              </View>
            </>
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
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 120,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: {
    fontSize: responsiveFontSize(20),
    fontFamily: fonts.bold,
  },
  subtitle: {
    fontSize: responsiveFontSize(13),
    fontFamily: fonts.regular,
    marginTop: 2,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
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
  miniAnalyticsCard: {
    marginBottom: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    ...shadows.card,
  },
  miniAnalyticsBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 20,
    overflow: 'hidden',
  },
  miniStatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  miniStatIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniStatContent: {
    flex: 1,
  },
  miniStatValue: {
    fontSize: 16,
    fontFamily: fonts.bold,
    marginBottom: 2,
  },
  miniStatLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  miniStatDivider: {
    width: 1,
    height: 40,
    marginHorizontal: spacing.md,
  },
  locationCardShadow: {
    borderRadius: 24,
    ...shadows.medium,
    marginBottom: 20,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  locationCard: {
    padding: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    marginVertical: 15,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  suggestionsList: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  suggestionText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    flex: 1,
  },
  searchSection: {
    marginBottom: 20,
  },
  searchButtonContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.medium,
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  searchButtonText: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  changeRouteBtn: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 8,
  },
  changeRouteText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  mapPreviewContainer: {
    height: 180,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    ...shadows.medium,
  },
  mapExpanded: {
    height: 250,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rideTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 20,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 12,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  filterTabsRow: {
    gap: 10,
    paddingBottom: 4,
  },
  filterTab: {
    paddingHorizontal: 20,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  activeFilterTab: {
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 12,
    fontFamily: fonts.semibold,
  },
  activeFilterTabText: {
    color: colors.white,
    fontFamily: fonts.bold,
  },
  rideTypeTab: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  activeRideTypeTab: {
    borderWidth: 1,
  },
  rideTypeText: {
    fontSize: 11,
    fontFamily: fonts.semibold,
  },
  activeRideTypeText: {
    color: colors.white,
    fontFamily: fonts.bold,
  },
  ridesListContainer: {
    paddingBottom: 20,
  },
  ridesTitle: {
    fontSize: 18,
    fontFamily: fonts.bold,
    marginBottom: 15,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  rideCardContainer: {
    marginBottom: spacing.md,
    borderRadius: 24,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  rideCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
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
  vehicleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  vehicleText: {
    fontSize: 10,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
  },
  vehicleNumber: {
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
  cardDivider: {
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
  driverContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  driverText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  fareText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    gap: 15,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    textAlign: 'center',
  },
});

export default PassengerHomeScreen;
