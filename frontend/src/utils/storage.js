import AsyncStorage from "@react-native-async-storage/async-storage";

export const storage = {
    async setItem(key, value) {
        try {
            const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
            await AsyncStorage.setItem(key, stringValue);
            return true;
        } catch (e) {
            console.error(`Error saving ${key}:`, e);
            return false;
        }
    },

    async getItem(key) {
        try {
            const value = await AsyncStorage.getItem(key);
            if (value === null) return null;
            
            // Try to parse as JSON, if it fails, it's likely a raw string (like a token)
            try {
                return JSON.parse(value);
            } catch (e) {
                return value;
            }
        } catch (e) {
            console.error(`Error getting ${key}:`, e);
            return null;
        }
    },

    async removeItem(key) {
        try {
            await AsyncStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error(`Error removing ${key}:`, e);
            return false;
        }
    },

    async clear() {
        try {
            await AsyncStorage.clear();
            return true;
        } catch (e) {
            console.error(`Error clearing storage:`, e);
            return false;
        }
    }
};
