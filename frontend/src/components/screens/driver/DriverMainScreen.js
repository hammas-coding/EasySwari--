import React from "react";
import { StyleSheet, Platform, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { colors, spacing } from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";

// Import tab screens
import DriverHomeScreen from "./DriverHomeScreen";
import DriverRidesScreen from "./DriverRidesScreen";
import MessagesScreen from "./MessagesScreen";
import DriverProfileScreen from "./DriverProfileScreen";

const Tab = createBottomTabNavigator();

const LiquidGlassBackground = () => (
  <View style={styles.glassContainer}>
    {/* Main Blur Layer */}
    <BlurView
      intensity={Platform.OS === "ios" ? 90 : 100}
      tint={Platform.OS === "ios" ? "light" : "default"}
      style={StyleSheet.absoluteFill}
    />
    
    {/* Liquid Reflection Gradient Overlay */}
    <LinearGradient
      colors={[
        "rgba(255, 255, 255, 0.4)", // Top reflection (stronger)
        "rgba(255, 255, 255, 0.1)", // Middle
        "rgba(255, 255, 255, 0.05)" // Bottom (fading out)
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={StyleSheet.absoluteFill}
    />

    {/* Subtle Border Gradient for 3D effect */}
    <View style={styles.borderOverlay} />
  </View>
);

const DriverMainScreen = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "My Rides") {
            iconName = focused ? "car-sport" : "car-sport-outline";
          } else if (route.name === "Messages") {
            iconName = focused ? "chatbubbles" : "chatbubbles-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }

          return (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Ionicons 
                name={iconName} 
                size={26} 
                color={focused ? colors.primary : "rgba(100, 100, 100, 0.6)"} 
              />
              {focused && (
                 <LinearGradient
                    colors={[colors.primary, colors.secondary || "#007AFF"]}
                    style={styles.activeDot}
                 />
              )}
            </View>
          );
        },
        tabBarShowLabel: false,
        tabBarBackground: () => <LiquidGlassBackground />,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
      })}
    >
      <Tab.Screen name="Home" component={DriverHomeScreen} />
      <Tab.Screen name="My Rides" component={DriverRidesScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Profile" component={DriverProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 24,
    left: 20,
    right: 20,
    height: 70, // Slightly taller for premium feel
    borderRadius: 35,
    borderTopWidth: 0,
    elevation: 0,
    backgroundColor: 'transparent',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  glassContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 35,
    overflow: 'hidden',
    backgroundColor: Platform.OS === "android" ? "rgba(255,255,255,0.9)" : "transparent",
  },
  borderOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 35,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.6)",
    zIndex: 10,
  },
  tabBarItem: {
    height: 70,
    paddingTop: 10,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    width: 50,
  },
  activeIconContainer: {
    transform: [{ scale: 1.1 }], // Subtle pop effect
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 6,
  }
});

export default DriverMainScreen;
