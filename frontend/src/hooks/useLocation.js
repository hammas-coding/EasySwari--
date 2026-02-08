import { useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

export const useLocation = () => {
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getCurrentLocation = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                const msg = 'Permission to access location was denied';
                setError(msg);
                Alert.alert('Permission Denied', 'Allow location access to use this feature.');
                setLoading(false);
                return null;
            }

            let loc = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = loc.coords;
            const coords = { latitude, longitude };
            setLocation(coords);

            let formattedAddress = "Unknown Location";
            let city = "";

            // Reverse Geocode
            try {
                const addressResponse = await Location.reverseGeocodeAsync(coords);
                if (addressResponse && addressResponse.length > 0) {
                    const addr = addressResponse[0];
                    city = addr.city || addr.subregion || addr.region || "";
                    formattedAddress = `${addr.name || ''} ${addr.street || ''}, ${city}`.replace(/\s+/g, ' ').trim();
                    setAddress(formattedAddress);
                }
            } catch (geocodeError) {
                console.log("Geocode error", geocodeError);
                setAddress("Location coordinates found");
            }

            setLoading(false);
            return { coords, address: formattedAddress, city: city };
        } catch (err) {
            console.error("Location error:", err);
            setError(err.message);
            setLoading(false);
            return null;
        }
    }, [address]);

    const reverseGeocode = useCallback(async (latitude, longitude) => {
        setIsLoading(true);
        try {
            const addressResponse = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (addressResponse && addressResponse.length > 0) {
                const addr = addressResponse[0];
                const formattedAddress = `${addr.name || ''} ${addr.street || ''}, ${addr.city || ''}`.replace(/\s+/g, ' ').trim();
                setAddress(formattedAddress);
                setLoading(false);
                return formattedAddress;
            }
        } catch (err) {
            console.log("Geocoding error", err);
            setLoading(false);
            return null;
        }
    }, []);

    return {
        location,
        address,
        loading,
        error,
        getCurrentLocation,
        reverseGeocode
    };
};
