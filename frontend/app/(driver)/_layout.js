import React from "react";
import { Stack } from "expo-router";

export default function DriverLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* The (tabs) group contains our main 4 screens with the bottom tab bar */}
      <Stack.Screen name="(tabs)" />
      
      {/* These screens are outside the (tabs) group, so the tab bar will be hidden */}
      <Stack.Screen name="chat" />
      <Stack.Screen name="ride-details" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="reports" />
    </Stack>
  );
}
