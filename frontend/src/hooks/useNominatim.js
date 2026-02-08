import { useState, useCallback } from 'react';
import axios from 'axios';

export const useNominatim = () => {
    const [suggestions, setSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState(null);

    const searchLocation = useCallback(async (query) => {
        if (!query || query.length < 3) {
            setSuggestions([]);
            return;
        }

        setIsSearching(true);
        setError(null);
        try {
            const response = await axios.get(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=pk`,
                { 
                    headers: { 'User-Agent': 'EasySawari-App' },
                    timeout: 5000 
                }
            );
            setSuggestions(response.data);
            setIsSearching(false);
            return response.data;
        } catch (err) {
            console.error("Search error:", err);
            setError(err.message);
            setIsSearching(false);
            return [];
        }
    }, []);

    const clearSuggestions = useCallback(() => {
        setSuggestions([]);
    }, []);

    return {
        suggestions,
        isSearching,
        error,
        searchLocation,
        clearSuggestions
    };
};
