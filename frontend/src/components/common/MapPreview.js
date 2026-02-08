import React from "react";
import { View, StyleSheet } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { Ionicons } from "@expo/vector-icons";
import { darkMapStyle } from "../styles/globalStyles";
import { shadows } from '../../utils/shadows';
import { useTheme } from "../context/ThemeContext";

const MapPreview = ({ 
  region, 
  fromLocation, 
  toLocation, 
  height = 200, 
  style 
}) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={[styles.mapPreviewContainer, { height }, style]}>
      <MapView
        provider={PROVIDER_DEFAULT}
        style={styles.map}
        region={region}
        scrollEnabled={true}
        zoomEnabled={true}
        customMapStyle={isDarkMode ? darkMapStyle : []}
      >
        {fromLocation?.latitude && (
          <Marker coordinate={{ latitude: fromLocation.latitude, longitude: fromLocation.longitude }} title="Pickup">
            <View style={styles.markerContainer}>
              <Ionicons name="location" size={30} color={theme.primary} />
            </View>
          </Marker>
        )}
        {toLocation?.latitude && (
          <Marker coordinate={{ latitude: toLocation.latitude, longitude: toLocation.longitude }} title="Dropoff">
            <View style={styles.markerContainer}>
              <Ionicons name="location" size={30} color={theme.secondary} />
            </View>
          </Marker>
        )}
        
        {fromLocation?.latitude && toLocation?.latitude && (
          <Polyline
            coordinates={[
              { latitude: fromLocation.latitude, longitude: fromLocation.longitude },
              { latitude: toLocation.latitude, longitude: toLocation.longitude }
            ]}
            strokeColor={theme.primary}
            strokeWidth={3}
            lineDashPattern={[1]}
          />
        )}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  mapPreviewContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    ...shadows.small,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    backgroundColor: '#fff',
    marginBottom: 25,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    padding: 5,
  },
});

export default MapPreview;
