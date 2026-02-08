import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Platform,
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Animated,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";
import { useRouter, useLocalSearchParams } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useAlert } from "../../../context/AlertContext";
import { useLocation } from "../../../hooks/useLocation";
import { useNominatim } from "../../../hooks/useNominatim";
import { userAPI } from "../../services/api";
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
import GradientButton from "../../common/GradientButton";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const AddLocationScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user, updateUser } = useAuth();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const mapRef = useRef(null);
  const { address, getCurrentLocation, reverseGeocode, loading: isReverseGeocoding } = useLocation();
  const { suggestions, isSearching, searchLocation, clearSuggestions } = useNominatim();
  
  const [locationName, setLocationName] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("");
  const [region, setRegion] = useState({
    latitude: 33.6844, 
    longitude: 73.0479,
    latitudeDelta: 0.0122,
    longitudeDelta: 0.00421,
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [currentCoordinates, setCurrentCoordinates] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Pin Animation
  const pinTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (params.id && user?.savedLocations) {
        const loc = user.savedLocations.find(l => l._id === params.id);
        if (loc) {
            setLocationName(loc.name);
            setSelectedAddress(loc.address);
            const editRegion = {
                latitude: loc.latitude,
                longitude: loc.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            };
            setRegion(editRegion);
            setCurrentCoordinates({
                latitude: loc.latitude,
                longitude: loc.longitude
            });
            setTimeout(() => {
                mapRef.current?.animateToRegion(editRegion, 1000);
            }, 500);
        }
    } else {
        initializeLocation();
    }
  }, [params.id]);

  useEffect(() => {
    if (address) {
        setSelectedAddress(address);
    }
  }, [address]);

  const initializeLocation = async () => {
    const result = await getCurrentLocation();
    if (result && result.coords) {
        const newRegion = {
            ...result.coords,
            latitudeDelta: 0.0122,
            longitudeDelta: 0.00421,
        };
        setRegion(newRegion);
        setCurrentCoordinates(result.coords);
        setTimeout(() => {
            mapRef.current?.animateToRegion(newRegion, 1000);
        }, 500);
    }
  };

  const handleSearch = async (text) => {
    setSearchQuery(text);
    await searchLocation(text);
  };

  const handleSelectPlace = (place) => {
    Keyboard.dismiss();
    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);
    
    const newRegion = {
      latitude: lat,
      longitude: lon,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    };
    
    setRegion(newRegion);
    setCurrentCoordinates({ latitude: lat, longitude: lon });
    setSelectedAddress(place.display_name);
    setSearchQuery("");
    clearSuggestions();
    mapRef.current?.animateToRegion(newRegion, 1000);
  };

  const handleMapPress = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setCurrentCoordinates({ latitude, longitude });
    
    // Animate Pin
    Animated.sequence([
      Animated.timing(pinTranslateY, {
        toValue: -15,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(pinTranslateY, {
        toValue: 0,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    reverseGeocode(latitude, longitude);
  };

  const centerOnCurrentLocation = async () => {
    const result = await getCurrentLocation();
    if (result && result.coords) {
        const newRegion = {
            ...result.coords,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
        };
        setRegion(newRegion);
        setCurrentCoordinates(result.coords);
        mapRef.current?.animateToRegion(newRegion, 1000);
    }
  };

  const handleSave = async () => {
    if (!locationName.trim()) {
      return showAlert({ title: "Error", message: "Please enter a name for this location", type: "error" });
    }
    if (!currentCoordinates) {
      return showAlert({ title: "Error", message: "Please select a location on the map", type: "error" });
    }

    try {
      setIsSaving(true);
      const payload = {
        name: locationName,
        address: selectedAddress || "Custom Location",
        latitude: currentCoordinates.latitude,
        longitude: currentCoordinates.longitude
      };
      
      let response;
      if (params.id) {
        response = await userAPI.updateSavedLocation(params.id, payload);
      } else {
        response = await userAPI.addSavedLocation(payload);
      }
      
      if (response.data.success) {
        updateUser({ ...user, savedLocations: response.data.data });
        router.back();
      }
    } catch (error) {
      showAlert({ title: "Error", message: "Failed to save location", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={region}
        onPress={handleMapPress}
        provider={PROVIDER_DEFAULT}
        customMapStyle={isDarkMode ? darkMapStyle : []}
        showsUserLocation={true}
        showsMyLocationButton={false}
        mapPadding={{ top: 120, bottom: 300, left: 20, right: 20 }}
      >
        {currentCoordinates && (
          <Marker 
            coordinate={currentCoordinates}
            onDragEnd={(e) => handleMapPress(e)}
            draggable
          >
            <Animated.View style={[styles.advancedMarker, { transform: [{ translateY: pinTranslateY }] }]}>
                <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    style={styles.markerGradient}
                >
                    <View style={styles.innerMarkerCircle}>
                       <MaterialCommunityIcons name="pin" size={20} color={colors.white} />
                    </View>
                </LinearGradient>
                <View style={[styles.markerStem, { borderTopColor: theme.secondary }]} />
                <View style={styles.markerShadow} />
            </Animated.View>
          </Marker>
        )}
      </MapView>

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        {/* Header Overlay */}
        <View style={styles.headerOverlay} pointerEvents="box-none">
            <View style={styles.topRow} pointerEvents="box-none">
                <TouchableOpacity 
                    onPress={() => router.back()} 
                    style={[styles.backBtn, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                    <Ionicons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <BlurView intensity={80} tint={isDarkMode ? "dark" : "light"} style={[styles.titleCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                    <Text style={[styles.screenTitle, { color: theme.text }]}>{params.id ? "Edit Location" : "Add Location"}</Text>
                </BlurView>
                <TouchableOpacity 
                    onPress={centerOnCurrentLocation} 
                    style={[styles.backBtn, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                    <Ionicons name="locate" size={24} color={theme.primary} />
                </TouchableOpacity>
            </View>

            {/* Premium Search Bar */}
            <View style={styles.searchWrapperShadow}>
                <BlurView intensity={90} tint={isDarkMode ? "dark" : "light"} style={[styles.searchBar, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                    <Ionicons name="search" size={20} color={theme.primary} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.text }]}
                        placeholder="Search for a location..."
                        value={searchQuery}
                        onChangeText={handleSearch}
                        placeholderTextColor={theme.textSecondary}
                        keyboardAppearance={isDarkMode ? "dark" : "light"}
                    />
                    {isSearching && <ActivityIndicator size="small" color={theme.primary} />}
                    {searchQuery.length > 0 && !isSearching && (
                        <TouchableOpacity onPress={() => {setSearchQuery(''); clearSuggestions();}}>
                            <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
                        </TouchableOpacity>
                    )}
                </BlurView>
            </View>

            {/* Improved Search Results */}
            {suggestions && suggestions.length > 0 && (
                <View style={[styles.resultsWrapperShadow]}>
                    <BlurView intensity={100} tint={isDarkMode ? "dark" : "light"} style={[styles.resultsContainer, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                        <FlatList
                            data={suggestions}
                            keyExtractor={(item) => item.place_id.toString()}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingVertical: 8 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity 
                                    style={[styles.resultItem, { borderBottomColor: theme.border }]}
                                    onPress={() => handleSelectPlace(item)}
                                >
                                    <View style={[styles.resultIconBg, { backgroundColor: `${theme.primary}15` }]}>
                                        <Ionicons name="location-sharp" size={18} color={theme.primary} />
                                    </View>
                                    <View style={styles.resultTextContainer}>
                                        <Text style={[styles.resultTitle, { color: theme.text }]} numberOfLines={1}>{item.display_name.split(',')[0]}</Text>
                                        <Text style={[styles.resultSubtitle, { color: theme.textSecondary }]} numberOfLines={1}>{item.display_name}</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={16} color={theme.border} />
                                </TouchableOpacity>
                            )}
                        />
                    </BlurView>
                </View>
            )}
        </View>

        {/* Bottom Form Card */}
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardView}
            pointerEvents="box-none"
        >
            <View style={styles.spacer} pointerEvents="none" />
            <View style={styles.bottomCardWrapper}>
                <View style={styles.bottomCardShadow}>
                    <BlurView intensity={Platform.OS === "ios" ? 95 : 100} tint={isDarkMode ? "dark" : "light"} style={[styles.bottomCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                        <View style={[styles.cardIndicator, { backgroundColor: theme.border }]} />
                        
                        <View style={styles.addressInfo}>
                            <View style={styles.labelRow}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Address Details</Text>
                                {isReverseGeocoding && <ActivityIndicator size="small" color={theme.primary} />}
                            </View>
                            <View style={[styles.addressBox, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.border }]}>
                                <View style={[styles.addrIconBg]}>
                                    <Ionicons name="map" size={20} color={theme.primary} />
                                </View>
                                <Text style={[styles.addressText, { color: theme.text }]} numberOfLines={2}>
                                    {selectedAddress || "Pin a location on map..."}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: theme.textSecondary }]}>Give it a name</Text>
                            <View style={[styles.nameInputWrapper, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "#F8FAFC", borderColor: theme.border }]}>
                                <View style={[styles.addrIconBg]}>
                                    <Ionicons name="bookmark" size={18} color={theme.secondary} />
                                </View>
                                <TextInput
                                    style={[styles.nameInput, { color: theme.text }]}
                                    placeholder="e.g. My Awesome Home, Work Office"
                                    value={locationName}
                                    onChangeText={setLocationName}
                                    placeholderTextColor={theme.textSecondary}
                                    keyboardAppearance={isDarkMode ? "dark" : "light"}
                                />
                            </View>
                        </View>

                        <TouchableOpacity activeOpacity={0.8} style={styles.saveBtnShadow}>
                            <GradientButton
                                title={params.id ? "Update Location" : "Save This Location"}
                                onPress={handleSave}
                                loading={isSaving}
                            />
                        </TouchableOpacity>
                    </BlurView>
                </View>
            </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  headerOverlay: {
    paddingHorizontal: wp(6),
    paddingTop: 10,
    zIndex: 10,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    ...shadows.medium,
  },
  titleCard: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    ...shadows.medium,
    overflow: 'hidden',
  },
  screenTitle: {
    fontSize: 15,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  searchWrapperShadow: {
    borderRadius: 18,
    ...shadows.large,
    backgroundColor: 'transparent',
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    height: 60,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    overflow: 'hidden',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.semibold,
  },
  resultsWrapperShadow: {
    marginTop: 10,
    borderRadius: 20,
    ...shadows.large,
    backgroundColor: 'transparent',
    maxHeight: 280,
  },
  resultsContainer: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    gap: 15,
  },
  resultIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultTextContainer: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
  resultSubtitle: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: 2,
    opacity: 0.8,
  },
  advancedMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    padding: 3,
    ...shadows.medium,
    borderWidth: 2,
    borderColor: colors.white,
  },
  innerMarkerCircle: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerStem: {
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 12,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: -2,
    ...shadows.small,
  },
  markerShadow: {
    width: 20,
    height: 6,
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 10,
    marginTop: 4,
    transform: [{ scaleX: 2 }],
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  spacer: {
    flex: 1,
  },
  bottomCardWrapper: {
    width: '100%',
  },
  bottomCardShadow: {
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    ...shadows.large,
    backgroundColor: 'transparent',
  },
  bottomCard: {
    padding: 24,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  cardIndicator: {
    width: 45,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 25,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  addressInfo: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontFamily: fonts.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  addressBox: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 15,
    alignItems: 'center',
  },
  addrIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressText: {
    fontSize: 15,
    fontFamily: fonts.semibold,
    lineHeight: 22,
    flex: 1,
  },
  inputGroup: {
    marginBottom: 30,
  },
  nameInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 60,
    borderRadius: 18,
    borderWidth: 1,
    gap: 5,
  },
  nameInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  saveBtnShadow: {
    ...shadows.medium,
  }
});

export default AddLocationScreen;
