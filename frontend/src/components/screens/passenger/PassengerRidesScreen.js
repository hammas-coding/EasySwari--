import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
  Modal,
  TextInput,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from "react-native-maps";
import { useMutation } from "@tanstack/react-query";
import { rideAPI } from "../../services/api";
import { useForm } from "../../../hooks/useForm";
import { useToggle } from "../../../hooks/useToggle";
import { useLocation } from "../../../hooks/useLocation";
import { useNominatim } from "../../../hooks/useNominatim";
import { useAlert } from "../../../context/AlertContext";
import LocationInputField from "../../common/LocationInputField";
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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const PassengerRidesScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const { address: currentAddr, location: currentCoords, getCurrentLocation, loading: isLocating } = useLocation();
  const { suggestions, isSearching, searchLocation, clearSuggestions } = useNominatim();
  
  const [isFilterVisible, toggleFilter] = useToggle(false);
  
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
  
  const { values, handleChange, resetForm } = useForm({
    sortBy: "price_low",
    minPrice: "",
    maxPrice: "",
    selectedTime: "Any",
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

  const searchRidesMutation = useMutation({
    mutationFn: (searchParams) => rideAPI.search(searchParams),
    onSuccess: (response) => {
      const rides = response.data?.data || [];
      setAvailableRides(rides);
      setIsSearchingRides(false);

      if (rides.length === 0) {
        showAlert({
          title: "No Rides Found",
          message: "No rides available within 100km radius. Try adjusting your locations or search later.",
          type: "info",
        });
      }
    },
    onError: (error) => {
      setIsSearchingRides(false);
      showAlert({
        title: "Search Failed",
        message: error.response?.data?.message || "Failed to search rides. Please try again.",
        type: "error",
      });
    }
  });

  const handleSearchRides = async () => {
    if (!pickup.coords || !dropoff.coords) {
      showAlert({
        title: "Missing Information",
        message: "Please select both pickup and dropoff locations",
        type: "error",
      });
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
      latitudeDelta: Math.max(latDelta, 0.1),
      longitudeDelta: Math.max(lngDelta, 0.1),
    });

    searchRidesMutation.mutate({
      fromLat: pickup.coords.latitude,
      fromLng: pickup.coords.longitude,
      toLat: dropoff.coords.latitude,
      toLng: dropoff.coords.longitude,
    });
  };

  const resetSelection = () => {
    setPickup({ address: "Current Location", coords: null });
    setDropoff({ address: "", coords: null });
    setShowRoutes(false);
    setAvailableRides([]);
    clearSuggestions();
  };

  const filteredRides = useMemo(() => {
    let result = [...availableRides];
    const { minPrice, maxPrice, selectedTime, sortBy } = values;

    if (minPrice) result = result.filter(r => r.basePrice >= parseInt(minPrice));
    if (maxPrice) result = result.filter(r => r.basePrice <= parseInt(maxPrice));

    if (selectedTime !== "Any") {
      result = result.filter(r => {
        const hour = new Date(r.departureTime).getHours();
        if (selectedTime === "Morning" && hour >= 6 && hour < 12) return true;
        if (selectedTime === "Afternoon" && hour >= 12 && hour < 17) return true;
        if (selectedTime === "Evening" && hour >= 17 && hour < 21) return true;
        if (selectedTime === "Night" && (hour >= 21 || hour < 6)) return true;
        return false;
      });
    }

    result.sort((a, b) => {
      if (sortBy === "price_low") return a.basePrice - b.basePrice;
      if (sortBy === "price_high") return b.basePrice - a.basePrice;
      if (sortBy === "seats_low") return a.availableSeats - b.availableSeats;
      if (sortBy === "seats_high") return b.availableSeats - a.availableSeats;
      return 0;
    });

    return result;
  }, [availableRides, values]);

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
    <LinearGradient colors={theme.screenGradient} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Find Rides</Text>
          <TouchableOpacity style={styles.filterButton} onPress={toggleFilter}>
            <Ionicons name="options-outline" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Analytics Dashboard */}
          <View style={styles.analyticsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Your Ride Stats</Text>
            
            {/* Stats Cards Row */}
            <View style={styles.statsRow}>
              <View style={[styles.statCardShadow, { flex: 1 }]}>
                <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.statCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                  <View style={[styles.statIconCircle, { backgroundColor: `${theme.primary}15` }]}>
                    <Ionicons name="car-sport" size={22} color={theme.primary} />
                  </View>
                  <Text style={[styles.statValue, { color: theme.text }]}>24</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Rides</Text>
                </BlurView>
              </View>

              <View style={[styles.statCardShadow, { flex: 1 }]}>
                <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.statCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                  <View style={[styles.statIconCircle, { backgroundColor: `${theme.secondary}15` }]}>
                    <Ionicons name="calendar" size={22} color={theme.secondary} />
                  </View>
                  <Text style={[styles.statValue, { color: theme.text }]}>8</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>This Month</Text>
                </BlurView>
              </View>
            </View>

            {/* Spending Card */}
            <View style={styles.spendingCardShadow}>
              <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.spendingCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <View style={styles.spendingHeader}>
                  <View>
                    <Text style={[styles.spendingLabel, { color: theme.textSecondary }]}>Total Spending</Text>
                    <Text style={[styles.spendingValue, { color: theme.text }]}>PKR 12,450</Text>
                  </View>
                  <View style={[styles.savingsChip, { backgroundColor: `${theme.success}15` }]}>
                    <Ionicons name="trending-down" size={16} color={theme.success} />
                    <Text style={[styles.savingsText, { color: theme.success }]}>PKR 3,200 saved</Text>
                  </View>
                </View>
                
                <View style={[styles.divider, { backgroundColor: theme.border, marginVertical: spacing.md }]} />
                
                <View>
                  <Text style={[styles.subsectionTitle, { color: theme.textSecondary }]}>Popular Routes</Text>
                  <View style={styles.routesList}>
                    <View style={styles.routeItem}>
                      <View style={styles.routeInfo}>
                        <Ionicons name="location" size={14} color={theme.primary} />
                        <Text style={[styles.routeText, { color: theme.text }]} numberOfLines={1}>Gulshan → DHA</Text>
                      </View>
                      <Text style={[styles.routeCount, { color: theme.textSecondary }]}>6 rides</Text>
                    </View>
                    <View style={styles.routeItem}>
                      <View style={styles.routeInfo}>
                        <Ionicons name="location" size={14} color={theme.primary} />
                        <Text style={[styles.routeText, { color: theme.text }]} numberOfLines={1}>Clifton → Saddar</Text>
                      </View>
                      <Text style={[styles.routeCount, { color: theme.textSecondary }]}>4 rides</Text>
                    </View>
                    <View style={styles.routeItem}>
                      <View style={styles.routeInfo}>
                        <Ionicons name="location" size={14} color={theme.primary} />
                        <Text style={[styles.routeText, { color: theme.text }]} numberOfLines={1}>PECHS → North Nazimabad</Text>
                      </View>
                      <Text style={[styles.routeCount, { color: theme.textSecondary }]}>3 rides</Text>
                    </View>
                  </View>
                </View>
              </BlurView>
            </View>
          </View>

          {/* Search Section Title */}
          <View style={styles.searchSectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Find New Rides</Text>
          </View>

          {/* Location Inputs */}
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

          {/* Search Button - Full Width */}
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
                <Ionicons name="search" size={20} color={theme.white} />
                <Text style={styles.searchButtonText}>
                  {showRoutes ? "Search Again" : "Search Rides"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
            
            {/* Change Route Link Below */}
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
                />
              )}
            </MapView>
          </View>

          {/* Ride Options List */}
          {showRoutes && (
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
          )}
        </ScrollView>

        {/* Filter Modal */}
        <Modal visible={isFilterVisible} animationType="slide" transparent={true} onRequestClose={toggleFilter}>
          <View style={styles.modalOverlay}>
            <BlurView intensity={95} tint={isDarkMode ? "dark" : "light"} style={[styles.modalContent, { backgroundColor: isDarkMode ? "rgba(30, 30, 30, 0.95)" : "rgba(255,255,255,0.95)" }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Filters & Sorting</Text>
                <TouchableOpacity onPress={toggleFilter}>
                  <Ionicons name="close" size={24} color={theme.text} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.filterSection}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>Sort By</Text>
                  <View style={styles.chipContainer}>
                    {[
                      { label: "Price: Low to High", value: "price_low" },
                      { label: "Price: High to Low", value: "price_high" },
                      { label: "Seats: Most Available", value: "seats_high" },
                      { label: "Seats: Least Available", value: "seats_low" },
                    ].map((opt) => (
                      <TouchableOpacity
                        key={opt.value}
                        style={[
                          styles.chip,
                          { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : theme.card, borderColor: theme.border },
                          values.sortBy === opt.value && [styles.activeChip, { backgroundColor: theme.primary, borderColor: theme.primary }],
                        ]}
                        onPress={() => handleChange("sortBy", opt.value)}
                      >
                        <Text style={[
                          styles.chipText,
                          { color: theme.textSecondary },
                          values.sortBy === opt.value && styles.activeChipText,
                        ]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.filterSection}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>Price Range (PKR)</Text>
                  <View style={styles.priceInputRow}>
                    <View style={[styles.priceInputWrapper, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : theme.card, borderColor: theme.border }]}>
                      <TextInput
                        style={[styles.priceInput, { color: theme.text }]}
                        placeholder="Min"
                        keyboardType="numeric"
                        value={values.minPrice}
                        onChangeText={(val) => handleChange("minPrice", val)}
                        placeholderTextColor={theme.textSecondary}
                        keyboardAppearance={isDarkMode ? "dark" : "light"}
                      />
                    </View>
                    <View style={[styles.priceSeparator, { backgroundColor: theme.textSecondary }]} />
                    <View style={[styles.priceInputWrapper, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : theme.card, borderColor: theme.border }]}>
                      <TextInput
                        style={[styles.priceInput, { color: theme.text }]}
                        placeholder="Max"
                        keyboardType="numeric"
                        value={values.maxPrice}
                        onChangeText={(val) => handleChange("maxPrice", val)}
                        placeholderTextColor={theme.textSecondary}
                        keyboardAppearance={isDarkMode ? "dark" : "light"}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.filterSection}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>Departure Time</Text>
                  <View style={styles.chipContainer}>
                    {["Any", "Morning", "Afternoon", "Evening", "Night"].map((time) => (
                      <TouchableOpacity
                        key={time}
                        style={[
                          styles.chip,
                          { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : theme.card, borderColor: theme.border },
                          values.selectedTime === time && [styles.activeChip, { backgroundColor: theme.primary, borderColor: theme.primary }],
                        ]}
                        onPress={() => handleChange("selectedTime", time)}
                      >
                        <Text style={[
                          styles.chipText,
                          { color: theme.textSecondary },
                          values.selectedTime === time && styles.activeChipText,
                        ]}>
                          {time}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </ScrollView>

              <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
                <TouchableOpacity style={styles.modalResetBtn} onPress={resetForm}>
                  <Text style={[styles.modalResetBtnText, { color: theme.textSecondary }]}>Reset All</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.applyBtnContainer} onPress={toggleFilter}>
                  <LinearGradient colors={[theme.primary, theme.secondary]} style={styles.applyBtn}>
                    <Text style={[styles.applyBtnText, { color: colors.white }]}>Apply Filters</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </BlurView>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(6),
    paddingVertical: 15,
  },
  headerTitle: { fontSize: 20, fontFamily: fonts.bold },
  filterButton: { padding: 4 },
  scrollContent: { paddingBottom: 100 },
  
  // Analytics Section
  analyticsSection: {
    paddingHorizontal: wp(6),
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: fonts.bold,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statCardShadow: {
    borderRadius: 20,
    ...shadows.card,
  },
  statCard: {
    padding: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    overflow: 'hidden',
  },
  statIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: 24,
    fontFamily: fonts.bold,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  spendingCardShadow: {
    borderRadius: 20,
    ...shadows.card,
  },
  spendingCard: {
    padding: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  spendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  spendingLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
    marginBottom: 4,
  },
  spendingValue: {
    fontSize: 22,
    fontFamily: fonts.bold,
  },
  savingsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  savingsText: {
    fontSize: 11,
    fontFamily: fonts.bold,
  },
  subsectionTitle: {
    fontSize: 13,
    fontFamily: fonts.semibold,
    marginBottom: spacing.sm,
  },
  routesList: {
    gap: spacing.sm,
  },
  routeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  routeText: {
    fontSize: 13,
    fontFamily: fonts.medium,
    flex: 1,
  },
  routeCount: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  
  // Search Section
  searchSectionHeader: {
    paddingHorizontal: wp(6),
    marginBottom: spacing.md,
  },
  locationCardShadow: {
    marginHorizontal: wp(6),
    marginBottom: spacing.md,
    borderRadius: 24,
    borderWidth: 1,
    ...shadows.card,
  },
  locationCard: {
    padding: spacing.lg,
    borderRadius: 24,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    marginVertical: spacing.md,
  },
  suggestionsList: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    maxHeight: 200,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  suggestionText: {
    flex: 1,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  searchSection: {
    marginHorizontal: wp(6),
    marginBottom: spacing.md,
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
    marginTop: spacing.sm,
    paddingVertical: 8,
  },
  changeRouteText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  mapPreviewContainer: {
    height: 200,
    marginHorizontal: wp(6),
    marginBottom: spacing.md,
    borderRadius: 20,
    overflow: 'hidden',
    ...shadows.medium,
  },
  mapExpanded: {
    height: 300,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ridesListContainer: {
    paddingHorizontal: wp(6),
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
    marginTop: 60,
    gap: 15,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    maxHeight: SCREEN_HEIGHT * 0.8,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  filterSection: {
    marginBottom: 25,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  activeChip: {
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  activeChipText: {
    color: colors.white,
    fontFamily: fonts.bold,
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  priceInputWrapper: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  priceInput: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  priceSeparator: {
    width: 10,
    height: 1,
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginTop: 10,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  modalResetBtn: {
    flex: 1,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalResetBtnText: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
  applyBtnContainer: {
    flex: 2,
    height: 54,
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.medium,
  },
  applyBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
});

export default PassengerRidesScreen;
