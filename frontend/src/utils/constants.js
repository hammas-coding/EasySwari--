// API Configuration
// For Expo Go on physical device, replace 'localhost' with your computer's IP address (192.168.1.8)
// For emulator/simulator, use 'localhost' or '10.0.2.2' (Android emulator)
export const API_BASE_URL = "http://192.168.1.9:5000/api";

// User Types
export const USER_TYPES = {
  PASSENGER: "passenger",
  DRIVER: "driver",
};

// AsyncStorage Keys
export const STORAGE_KEYS = {
  TOKEN: "@auth_token",
  USER: "@user_data",
  THEME: "@theme_mode",
};

// Ride Constants
export const TRAVEL_TYPES = {
  CITY_TO_CITY: "city_to_city",
  IN_CITY: "in_city",
};

export const BOOKING_TYPES = {
  SINGLE: "single",
  POOLING: "pooling",
};

export const DEFAULT_REGION = {
  latitude: 33.6844,
  longitude: 73.0479,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

// Screen Navigation Names
export const SCREEN_NAMES = {
  SPLASH: "Splash",
  USER_TYPE: "UserType",
  LOGIN: "Login",
  REGISTER: "Register",
  OTP_VERIFICATION: "OTPVerification",
  PASSENGER_MAIN: "PassengerMain",
  DRIVER_MAIN: "DriverMain",
};

// Log API URL for debugging
console.log("🌐 API Base URL:", API_BASE_URL);
