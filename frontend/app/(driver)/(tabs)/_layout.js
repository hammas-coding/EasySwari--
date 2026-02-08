import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Platform, View, TouchableOpacity, Dimensions, Animated, Text } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { colors, wp, fonts } from "../../../src/components/styles/globalStyles";
import { shadows } from "../../../src/utils/shadows";

import { useTheme } from "../../../src/components/context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CustomLiquidTabBar = ({ state, descriptors, navigation }) => {
  const { theme, isDarkMode } = useTheme();
  const INTERNAL_PADDING = 4; 
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH - wp(8));
  const tabWidth = (containerWidth - (INTERNAL_PADDING * 2)) / state.routes.length;
  
  const translateX = useRef(new Animated.Value(INTERNAL_PADDING + state.index * tabWidth)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: INTERNAL_PADDING + (state.index * tabWidth),
      useNativeDriver: true,
      damping: 20,
      stiffness: 150,
      mass: 0.8,
    }).start();
  }, [state.index, tabWidth, containerWidth]);

  return (
    <View style={styles.tabBarWrapper}>
      <View 
        style={styles.tabBarContainer}
        onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      >
        <View style={styles.glassContent}>
          <BlurView
            intensity={Platform.OS === "ios" ? 60 : 45} 
            tint={isDarkMode ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={
              isDarkMode 
                ? (Platform.OS === 'ios' 
                    ? ["rgba(25, 25, 25, 0.75)", "rgba(15, 15, 15, 0.6)"] 
                    : ["rgba(30, 30, 30, 0.85)", "rgba(20, 20, 20, 0.75)"])
                : (Platform.OS === 'ios' 
                    ? ["rgba(255, 255, 255, 0.7)", "rgba(255, 255, 255, 0.5)"] 
                    : ["rgba(255, 255, 255, 0.85)", "rgba(255, 255, 255, 0.7)"])
            }
            style={StyleSheet.absoluteFill}
          />
          
          <Animated.View 
            style={[
              styles.activePillContainer, 
              { 
                width: tabWidth,
                transform: [{ translateX }] 
              }
            ]}
          >
            <View style={[styles.activePill, { shadowColor: theme.primary, shadowOpacity: isDarkMode ? 0.6 : 0.4 }]}>
              {/* Internal Glass Blur - Lowered intensity for less "milkiness" */}
              <BlurView
                intensity={Platform.OS === 'ios' ? 30 : 50}
                tint={isDarkMode ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
              />
              {/* More vibrant Theme Gradient (Higher Opacity) */}
              <LinearGradient
                colors={[theme.primary, theme.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, { opacity: 0.9 }]}
              />
              <View style={[styles.pillBorder, { borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.4)' }]} />
            </View>
          </Animated.View>

          <View style={styles.tabItemsContainer}>
            {state.routes.map((route, index) => {
              const isFocused = state.index === index;
              
              const onPress = () => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });

                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              let iconName = "";
              let label = "";
              if (route.name === "home") {
                iconName = isFocused ? "home" : "home-outline";
                label = "Home";
              } else if (route.name === "rides") {
                iconName = isFocused ? "car-sport" : "car-sport-outline";
                label = "Rides";
              } else if (route.name === "messages") {
                iconName = isFocused ? "chatbubbles" : "chatbubbles-outline";
                label = "Messages";
              } else if (route.name === "profile") {
                iconName = isFocused ? "person" : "person-outline";
                label = "Profile";
              }

              return (
                <TouchableOpacity
                  key={route.key}
                  onPress={onPress}
                  style={styles.tabItem}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={iconName} 
                    size={24} 
                    color={isFocused ? "#FFF" : isDarkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"} 
                  />
                  <Text 
                    style={{
                      fontSize: 11,
                      fontFamily: fonts.medium,
                      color: isFocused ? "#FFF" : isDarkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
                      marginTop: 0
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View style={[styles.borderOverlay, { borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.7)' }]} />
      </View>
    </View>
  );
};

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={props => <CustomLiquidTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="rides" />
      <Tabs.Screen name="messages" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 20 : 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
    backgroundColor: 'transparent',
  },
  tabBarContainer: {
    width: wp(95), 
    height: 70, // Increased for a bit more padding
    borderRadius: 35,
    backgroundColor: Platform.OS === 'android' ? 'rgba(255,255,255,0.05)' : 'transparent',
    ...shadows.medium,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    elevation: 8,
  },
  glassContent: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 35,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  borderOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 35,
    borderWidth: 1, // Reduced for a more elegant glass edge
    pointerEvents: 'none',
  },
  tabItemsContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 4, // Match INTERNAL_PADDING
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePillContainer: {
    position: 'absolute',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activePill: {
    width: '98%',
    height: 60, // Set to 60 for 5px vertical padding (70-60)/2
    borderRadius: 30,
    ...shadows.medium,
    elevation: 10,
    overflow: 'hidden',
  },
  pillBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 30,
    borderWidth: 1, // Match the main bar's subtle edge
  }
});
