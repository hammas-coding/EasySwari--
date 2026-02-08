import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

export const useImagePicker = () => {
    const [isPicking, setIsPicking] = useState(false);

    const pickImage = useCallback(async (options = {}) => {
        const { allowsEditing = true, aspect, quality = 0.7, base64 = false } = options;
        
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission Denied", "We need permission to access your gallery.");
            return null;
        }

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'Images',
                allowsEditing,
                ...(aspect && { aspect }), // Only include aspect if provided
                quality,
                base64,
            });

            setIsPicking(false);
            if (!result.canceled) {
                if (base64 && result.assets[0].base64) {
                    return `data:image/jpeg;base64,${result.assets[0].base64}`;
                }
                return result.assets[0].uri;
            }
            return null;
        } catch (error) {
            console.error("Image picker error:", error);
            setIsPicking(false);
            return null;
        }
    }, []);

    const pickMedia = useCallback(async (options = {}) => {
        const { allowsEditing = true, quality = 0.7 } = options;
        
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission Denied", "We need permission to access your gallery.");
            return null;
        }

        setIsPicking(true);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'All',
                allowsEditing,
                quality,
            });

            setIsPicking(false);
            if (!result.canceled) {
                return {
                    uri: result.assets[0].uri,
                    type: result.assets[0].type
                };
            }
            return null;
        } catch (error) {
            console.error("Media picker error:", error);
            setIsPicking(false);
            return null;
        }
    }, []);

    return {
        isPicking,
        pickImage,
        pickMedia
    };
};
