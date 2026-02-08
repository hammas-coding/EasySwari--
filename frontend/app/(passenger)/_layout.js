import React from "react";
import { Stack } from "expo-router";

export default function PassengerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Tab bar only shows for these 4 screens */}
      <Stack.Screen name="(tabs)" />
      
      {/* Other screens that should hide the tab bar */}
      <Stack.Screen name="notifications" />
      <Stack.Screen name="ride-detail" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="change-password" />
      <Stack.Screen name="edit-profile" />
    </Stack>
  );
}
