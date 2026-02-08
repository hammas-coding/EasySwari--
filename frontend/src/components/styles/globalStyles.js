import { StyleSheet, Dimensions, PixelRatio } from "react-native";

const { width, height } = Dimensions.get("window");

// Screen size breakpoints
export const SCREEN_BREAKPOINTS = {
  small: 320,   // Small phones
  medium: 375,  // iPhone SE, standard phones
  large: 414,   // Larger phones
  tablet: 768,  // Tablets
};

// Detect device type
export const isSmallDevice = width < SCREEN_BREAKPOINTS.medium;
export const isMediumDevice = width >= SCREEN_BREAKPOINTS.medium && width < SCREEN_BREAKPOINTS.large;
export const isLargeDevice = width >= SCREEN_BREAKPOINTS.large && width < SCREEN_BREAKPOINTS.tablet;
export const isTablet = width >= SCREEN_BREAKPOINTS.tablet;

// Responsive font size function
export const responsiveFontSize = (size) => {
  const scale = width / SCREEN_BREAKPOINTS.medium;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Responsive spacing function
export const responsiveSpacing = (size) => {
  if (isSmallDevice) return size * 0.85;
  if (isMediumDevice) return size;
  if (isLargeDevice) return size * 1.1;
  return size * 1.2; // tablet
};

// Responsive width percentage
export const wp = (percentage) => {
  return (width * percentage) / 100;
};

// Responsive height percentage
export const hp = (percentage) => {
  return (height * percentage) / 100;
};

export const colors = {
  // Modern Teal/Blue Theme - Works great for light & dark modes
  primary: "#00D9C0", // Vibrant Teal
  primaryDark: "#00B8A3",
  primaryLight: "#33E3D0",
  
  // Secondary accent
  secondary: "#6C63FF", // Modern Purple
  secondaryDark: "#5A52E0",
  secondaryLight: "#8B84FF",
  
  // Neutral colors
  white: "#FFFFFF",
  black: "#000000",
  
  // Grays for light mode
  gray: "#6B7280",
  lightGray: "#F3F4F6",
  darkGray: "#374151",
  mediumGray: "#9CA3AF",
  
  // Dark mode colors
  darkBg: "#121212",
  darkCard: "#1E1E1E",
  darkText: "#F9FAFB",
  darkBorder: "rgba(255, 255, 255, 0.1)",
  
  // UI colors
  border: "#E5E7EB",
  background: "#FFFFFF",
  backgroundSecondary: "#F9FAFB",
  
  // Status colors
  success: "#10B981",
  error: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",
  
  // Gradient colors
  gradientStart: "#00D9C0",
  gradientEnd: "#6C63FF",
};

export const lightTheme = {
  ...colors,
  text: colors.black,
  textSecondary: colors.gray,
  background: colors.white,
  backgroundSecondary: "#F9FAFB",
  card: colors.white,
  border: "#E5E7EB",
  icon: colors.black,
  tabBar: colors.white,
  glassBg: "rgba(255, 255, 255, 0.7)",
  glassBorder: "rgba(255, 255, 255, 0.8)",
  shadow: "#000000",
  screenGradient: [colors.white, "#F8FAFC", "#EEF2FF"],
};

export const darkTheme = {
  ...colors,
  text: colors.white,
  textSecondary: colors.mediumGray,
  background: colors.darkBg,
  backgroundSecondary: "#1E1E1E",
  card: colors.darkCard,
  border: colors.darkBorder,
  icon: colors.white,
  tabBar: colors.darkCard,
  glassBg: "rgba(30, 30, 30, 0.7)",
  glassBorder: "rgba(255, 255, 255, 0.1)",
  shadow: "#000000",
  screenGradient: ["#121212", "#1A1A1A", "#0F172A"],
};

export const fonts = {
  light: "Poppins_300Light",
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semibold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
};

export const darkMapStyle = [
  {
    "elementType": "geometry",
    "stylers": [{ "color": "#242f3e" }]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#746855" }]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [{ "color": "#242f3e" }]
  },
  {
    "featureType": "administrative.locality",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#d59563" }]
  },
  {
    "featureType": "poi",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#d59563" }]
  },
  {
    "featureType": "poi.park",
    "elementType": "geometry",
    "stylers": [{ "color": "#263c3f" }]
  },
  {
    "featureType": "poi.park",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#6b9a76" }]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [{ "color": "#38414e" }]
  },
  {
    "featureType": "road",
    "elementType": "geometry.stroke",
    "stylers": [{ "color": "#212a37" }]
  },
  {
    "featureType": "road",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#9ca5b3" }]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry",
    "stylers": [{ "color": "#746855" }]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry.stroke",
    "stylers": [{ "color": "#1f2835" }]
  },
  {
    "featureType": "road.highway",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#f3d19c" }]
  },
  {
    "featureType": "transit",
    "elementType": "geometry",
    "stylers": [{ "color": "#2f3948" }]
  },
  {
    "featureType": "transit.station",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#d59563" }]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [{ "color": "#17263c" }]
  },
  {
    "featureType": "water",
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#515c6d" }]
  },
  {
    "featureType": "water",
    "elementType": "labels.text.stroke",
    "stylers": [{ "color": "#17263c" }]
  }
];

export const spacing = {
  xs: responsiveSpacing(4),
  sm: responsiveSpacing(8),
  md: responsiveSpacing(16),
  lg: responsiveSpacing(24),
  xl: responsiveSpacing(32),
  xxl: responsiveSpacing(48),
};

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  screenPadding: {
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    fontFamily: fonts.bold,
    color: colors.black,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.gray,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: spacing.sm,
  },
  buttonText: {
    color: colors.black,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: fonts.semibold,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    fontFamily: fonts.regular,
    marginVertical: spacing.sm,
    backgroundColor: colors.white,
  },
});

export const screenWidth = width;
export const screenHeight = height;
