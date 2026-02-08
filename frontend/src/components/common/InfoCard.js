import React from "react";
import { Text, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { fonts } from "../styles/globalStyles";
import { useTheme } from "../context/ThemeContext";

const InfoCard = ({ title, children, style }) => {
  const { theme, isDarkMode } = useTheme();
  
  return (
    <BlurView 
      intensity={Platform.OS === 'ios' ? 60 : 100} 
      tint={isDarkMode ? "dark" : "light"} 
      style={[
        styles.sectionCard, 
        { 
          backgroundColor: theme.glassBg, 
          borderColor: theme.glassBorder 
        },
        style
      ]}
    >
      <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
      {children}
    </BlurView>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 15,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fonts.bold,
    marginBottom: 15,
  },
});

export default InfoCard;
