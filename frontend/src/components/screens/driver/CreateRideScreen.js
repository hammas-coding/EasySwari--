import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";

// Context & Hooks
import { useTheme } from "../../context/ThemeContext";
import { useAlert } from "../../../context/AlertContext";
import { useAuth } from "../../context/AuthContext";
import { useNominatim } from "../../../hooks/useNominatim";
import { useLocation } from "../../../hooks/useLocation";

// Components
import GradientButton from "../../common/GradientButton";
import GlassInput from "../../common/GlassInput";
import GlassTextArea from "../../common/GlassTextArea";
import GlassDateTimePicker from "../../common/GlassDateTimePicker";
import PreferenceSwitch from "../../common/PreferenceSwitch";
import DateTimeButton from "../../common/DateTimeButton";
import MapPreview from "../../common/MapPreview";
import LocationInputField from "../../common/LocationInputField";

// Styles & Utils
import {
  colors,
  spacing,
  wp,
  fonts,
  responsiveFontSize,
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import { TRAVEL_TYPES, BOOKING_TYPES, DEFAULT_REGION } from "../../../utils/constants";

const CreateRideScreen = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuth();
  
  const { address: currentAddr, location: currentCoords, getCurrentLocation, loading: isLocating } = useLocation();
  const { suggestions, isSearching, searchLocation, clearSuggestions } = useNominatim();

  // Form State
  const [fromLocation, setFromLocation] = useState({
    address: "",
    city: "",
    latitude: null,
    longitude: null,
  });
  
  const [toLocation, setToLocation] = useState({
    address: "",
    city: "",
    latitude: null,
    longitude: null,
  });

  const [activeSearch, setActiveSearch] = useState(null); // 'from' or 'to'
  const [searchText, setSearchText] = useState("");
  const [region, setRegion] = useState(DEFAULT_REGION);

  const [travelType, setTravelType] = useState(TRAVEL_TYPES.CITY_TO_CITY);
  const [bookingType, setBookingType] = useState(BOOKING_TYPES.POOLING);
  const [totalSeats, setTotalSeats] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [description, setDescription] = useState("");
  const [allowBargaining, setAllowBargaining] = useState(true);

  // Preferences
  const [smokingAllowed, setSmokingAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [musicAllowed, setMusicAllowed] = useState(true);
  const [acAvailable, setAcAvailable] = useState(true);
  const [luggageAllowed, setLuggageAllowed] = useState(true);

  // Date/Time
  const [departureTime, setDepartureTime] = useState(new Date());
  const [estimatedArrivalTime, setEstimatedArrivalTime] = useState(new Date());
  const [showDeparturePicker, setShowDeparturePicker] = useState(false);
  const [showArrivalPicker, setShowArrivalPicker] = useState(false);

  const [isCreating, setIsCreating] = useState(false);

  // Get current location on mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  // Update region when coords are found
  useEffect(() => {
    if (currentCoords) {
      setRegion({
        ...currentCoords,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  }, [currentCoords]);

  const handleGetCurrentLocation = async () => {
    const result = await getCurrentLocation();
    if (result && result.coords) {
      setFromLocation({
        address: result.address || "Current Location",
        city: result.city || "",
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
      });
      
      setRegion({
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  };

  const handleCreateRide = async () => {
    if (!fromLocation.latitude || !toLocation.latitude) {
      return showAlert({
        title: "Missing Information",
        message: "Please select both pickup and dropoff locations",
        type: "warning",
      });
    }

    const isPooling = bookingType === BOOKING_TYPES.POOLING;
    if ((isPooling && !totalSeats) || !basePrice) {
      return showAlert({
        title: "Missing Information",
        message: isPooling ? "Please enter total seats and price per seat" : "Please enter travel price",
        type: "warning",
      });
    }

    // Check if user has vehicle data in profile
    if (!user?.vehicleModel) {
      return showAlert({
        title: "No Vehicle Found",
        message: "Please add your vehicle details in your profile before creating a ride",
        type: "warning",
      });
    }

    setIsCreating(true);
    
    try {
      const { rideAPI, vehicleAPI } = require("../../services/api");
      
      // First, get or create vehicle from user data
      const vehicleResponse = await vehicleAPI.getOrCreate();
      
      if (!vehicleResponse.data?.success || !vehicleResponse.data?.data) {
        throw new Error("Failed to get vehicle information");
      }

      const rideData = {
        vehicle: vehicleResponse.data.data._id,
        fromLocation: {
          type: "Point",
          coordinates: [fromLocation.longitude, fromLocation.latitude],
          address: fromLocation.address,
          city: fromLocation.city,
        },
        toLocation: {
          type: "Point",
          coordinates: [toLocation.longitude, toLocation.latitude],
          address: toLocation.address,
          city: toLocation.city,
        },
        travelType,
        bookingType,
        totalSeats: isPooling ? parseInt(totalSeats) : 1,
        basePrice: parseFloat(basePrice),
        departureTime,
        estimatedArrivalTime,
        description,
        allowBargaining,
        preferences: {
          smokingAllowed,
          petsAllowed,
          musicAllowed,
          acAvailable,
          luggageAllowed,
        },
      };

      
      const response = await rideAPI.create(rideData);
      
      if (response.data?.success) {
        showAlert({
          title: "Success",
          message: "Ride created successfully!",
          type: "success",
        });
        
        // Invalidate the rides cache so the new ride shows up immediately
        queryClient.invalidateQueries({ queryKey: ['rides'] });
        
        // Reset form
        setFromLocation({ address: "", city: "", latitude: null, longitude: null });
        setToLocation({ address: "", city: "", latitude: null, longitude: null });
        setTotalSeats("");
        setBasePrice("");
        setDescription("");
        setDepartureTime(new Date());
        setEstimatedArrivalTime(new Date());
        
        // Navigate to rides tab to see the created ride
        setTimeout(() => {
          router.push("/(driver)/(tabs)/rides");
        }, 1000);
      }
    } catch (error) {
      console.error("Error creating ride:", error);
      showAlert({
        title: "Error",
        message: error.response?.data?.message || error.message || "Failed to create ride. Please try again.",
        type: "error",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleSearchChange = (text, type) => {
    setSearchText(text);
    setActiveSearch(type);
    searchLocation(text);
  };

  const handleSelectPlace = (place) => {
    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);
    const address = place.display_name;
    
    // Extract city (heuristic)
    const addressParts = address.split(",");
    const city = addressParts.length > 2 ? addressParts[addressParts.length - 3].trim() : (addressParts[0] || "");

    const locationData = { address, city, latitude: lat, longitude: lon };

    if (activeSearch === "from") {
      setFromLocation(locationData);
    } else {
      setToLocation(locationData);
    }

    clearSuggestions();
    setActiveSearch(null);
    setSearchText("");
    Keyboard.dismiss();

    setRegion({
      latitude: lat,
      longitude: lon,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    });
  };

  const handleClearLocation = (type) => {
    if (activeSearch === type) {
      setSearchText("");
      clearSuggestions();
    } else {
      const emptyLoc = { address: "", city: "", latitude: null, longitude: null };
      if (type === "from") setFromLocation(emptyLoc);
      else setToLocation(emptyLoc);
    }
  };

  return (
    <LinearGradient colors={theme.screenGradient} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.push("/(driver)/(tabs)/home")}
            style={[styles.iconButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
          >
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Create New Ride</Text>
          <View
          >
            {/* <Ionicons name="time-outline" size={24} color={theme.text} /> */}
          </View>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Travel Type Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Travel Scope</Text>
              <View style={styles.rideTypeContainer}>
                {[
                  { label: "City to City", value: TRAVEL_TYPES.CITY_TO_CITY, icon: "car-sport" },
                  { label: "In City", value: TRAVEL_TYPES.IN_CITY, icon: "car" },
                ].map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.rideTypeCard,
                      { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.border },
                      travelType === type.value && { backgroundColor: theme.primary, borderColor: theme.primary },
                    ]}
                    onPress={() => setTravelType(type.value)}
                  >
                    <Ionicons
                      name={type.icon}
                      size={24}
                      color={travelType === type.value ? colors.white : theme.text}
                    />
                    <Text
                      style={[
                        styles.rideTypeText,
                        { color: theme.text },
                        travelType === type.value && { color: colors.white, fontFamily: fonts.bold },
                      ]}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Booking Type Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Booking Type</Text>
              <View style={styles.rideTypeContainer}>
                {[
                  { label: "Seat Sharing", value: BOOKING_TYPES.POOLING, icon: "people" },
                  { label: "Full Ride (Single)", value: BOOKING_TYPES.SINGLE, icon: "person" },
                ].map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.rideTypeCard,
                      { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.border },
                      bookingType === type.value && { backgroundColor: theme.primary, borderColor: theme.primary },
                    ]}
                    onPress={() => setBookingType(type.value)}
                  >
                    <Ionicons
                      name={type.icon}
                      size={24}
                      color={bookingType === type.value ? colors.white : theme.text}
                    />
                    <Text
                      style={[
                        styles.rideTypeText,
                        { color: theme.text },
                        bookingType === type.value && { color: colors.white, fontFamily: fonts.bold },
                      ]}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Route Information */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Route Information</Text>
              <View style={[styles.locationCardShadow, { borderColor: theme.glassBorder }]}>
                <BlurView intensity={90} tint={isDarkMode ? "dark" : "light"} style={[styles.locationCard, { backgroundColor: theme.glassBg }]}>
                  <LocationInputField
                    placeholder="From Location"
                    value={activeSearch === 'from' ? searchText : fromLocation.address}
                    onChangeText={(text) => handleSearchChange(text, 'from')}
                    onFocus={() => {
                        setActiveSearch('from');
                        setSearchText(fromLocation.address === "Current Location" ? "" : fromLocation.address);
                    }}
                    iconName="location"
                    iconColor={theme.primary}
                    isLocating={isLocating}
                    onLocatePress={handleGetCurrentLocation}
                    onClear={() => handleClearLocation('from')}
                    showGpsLabel={fromLocation.address === "Current Location"}
                  />

                  <View style={[styles.divider, { backgroundColor: theme.border }]} />

                  <LocationInputField
                    placeholder="To Location"
                    value={activeSearch === 'to' ? searchText : toLocation.address}
                    onChangeText={(text) => handleSearchChange(text, 'to')}
                    onFocus={() => {
                        setActiveSearch('to');
                        setSearchText(toLocation.address);
                    }}
                    iconName="radio-button-on"
                    iconColor={theme.secondary}
                    onClear={() => handleClearLocation('to')}
                  />

                  {/* Suggestions List */}
                  {activeSearch && suggestions && suggestions.length > 0 && (
                      <View style={[styles.suggestionsList, { borderTopColor: theme.border }]}>
                          {suggestions.map((item) => (
                              <TouchableOpacity 
                                 key={item.place_id} 
                                 style={styles.suggestionItem}
                                 onPress={() => handleSelectPlace(item)}
                              >
                                 <Ionicons name="location-outline" size={16} color={theme.textSecondary} />
                                 <Text style={[styles.suggestionText, { color: theme.text }]} numberOfLines={1}>{item.display_name}</Text>
                              </TouchableOpacity>
                          ))}
                      </View>
                  )}
                </BlurView>
              </View>
            </View>

            {/* Map Preview */}
            <MapPreview
              region={region}
              fromLocation={fromLocation}
              toLocation={toLocation}
            />

            {/* Seats & Pricing */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Seats & Pricing</Text>
              <View style={styles.row}>
                {bookingType === BOOKING_TYPES.POOLING ? (
                  <>
                    <View style={{ flex: 1 }}>
                      <GlassInput
                        label="Total Seats"
                        value={totalSeats}
                        onChangeText={setTotalSeats}
                        placeholder="4"
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <GlassInput
                        label="Price per Seat"
                        value={basePrice}
                        onChangeText={setBasePrice}
                        placeholder="500"
                        keyboardType="numeric"
                      />
                    </View>
                  </>
                ) : (
                  <View style={{ flex: 1 }}>
                    <GlassInput
                      label="Total Ride Price"
                      value={basePrice}
                      onChangeText={setBasePrice}
                      placeholder="1500"
                      keyboardType="numeric"
                    />
                  </View>
                )}
              </View>
            </View>

            {/* Timing */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Schedule</Text>
              <DateTimeButton
                label="Departure"
                value={departureTime}
                onPress={() => setShowDeparturePicker(true)}
                icon="calendar-outline"
                iconColor={theme.primary}
              />
              <View style={{ height: spacing.md }} />
              <DateTimeButton
                label="Arrival"
                value={estimatedArrivalTime}
                onPress={() => setShowArrivalPicker(true)}
                icon="time-outline"
                iconColor={theme.secondary}
              />

              <GlassDateTimePicker
                visible={showDeparturePicker}
                onClose={() => setShowDeparturePicker(false)}
                value={departureTime}
                onChange={(date) => setDepartureTime(date)}
                mode="datetime"
                title="Select Departure Time"
              />

              <GlassDateTimePicker
                visible={showArrivalPicker}
                onClose={() => setShowArrivalPicker(false)}
                value={estimatedArrivalTime}
                onChange={(date) => setEstimatedArrivalTime(date)}
                mode="datetime"
                title="Select Arrival Time"
              />
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Description (Optional)</Text>
              <GlassTextArea
                label="Additional Details"
                value={description}
                onChangeText={setDescription}
                placeholder="Add any special notes about this ride..."
                numberOfLines={4}
                maxLength={200}
              />
            </View>

            {/* Preferences */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Ride Preferences</Text>
              <View style={styles.preferencesContainer}>
                <PreferenceSwitch
                  label="Allow Bargaining"
                  value={allowBargaining}
                  onValueChange={setAllowBargaining}
                  icon="cash-outline"
                />
                <PreferenceSwitch
                  label="Smoking Allowed"
                  value={smokingAllowed}
                  onValueChange={setSmokingAllowed}
                  icon="cloud-outline"
                />
                <PreferenceSwitch
                  label="Pets Allowed"
                  value={petsAllowed}
                  onValueChange={setPetsAllowed}
                  icon="paw-outline"
                />
                <PreferenceSwitch
                  label="Music Allowed"
                  value={musicAllowed}
                  onValueChange={setMusicAllowed}
                  icon="musical-notes-outline"
                />
                <PreferenceSwitch
                  label="AC Available"
                  value={acAvailable}
                  onValueChange={setAcAvailable}
                  icon="thermometer-outline"
                />
                <PreferenceSwitch
                  label="Luggage Allowed"
                  value={luggageAllowed}
                  onValueChange={setLuggageAllowed}
                  icon="briefcase-outline"
                />
              </View>
            </View>

            {/* Create Button */}
            <View style={styles.buttonContainer}>
              <GradientButton
                title="Create Ride"
                onPress={handleCreateRide}
                loading={isCreating}
                iconName="checkmark-circle"
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: wp(6),
    paddingVertical: spacing.md,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    ...shadows.small,
  },
  headerTitle: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 100,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: responsiveFontSize(16),
    fontFamily: fonts.bold,
    marginBottom: spacing.md,
  },
  rideTypeContainer: {
    flexDirection: "row",
    gap: spacing.md,
  },
  rideTypeCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
    ...shadows.small,
  },
  rideTypeText: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
  },
  preferencesContainer: {
    gap: spacing.sm,
  },
  buttonContainer: {
    marginTop: spacing.md,
    ...shadows.medium,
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
});

export default CreateRideScreen;
