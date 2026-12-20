import {
  AntDesign,
  Feather,
  FontAwesome,
  FontAwesome5,
  Foundation,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import * as Font from "expo-font";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack, useRootNavigationState, useRouter } from "expo-router";
import { useEffect, useRef } from "react";

import { usePushNotifications } from "../hooks/usePushNotifications";

import "./global.css";

const iconFonts = {
  ...Ionicons.font,
  ...MaterialCommunityIcons.font,
  ...MaterialIcons.font,
  ...Foundation.font,
  ...FontAwesome.font,
  ...FontAwesome5.font,
  ...Feather.font,
  ...AntDesign.font,
};

export default function RootLayout() {
  const router = useRouter();
  const navigationState = useRootNavigationState();

  const handledNotification = useRef<string | null>(null);

  // Preload vector icon fonts
  const [fontsLoaded, fontError] = useFonts(iconFonts);

  const { userId, notification, notificationResponse, isRegistered, error } =
    usePushNotifications();

  // Check native font registration
  useEffect(() => {
    console.log("Registered fonts:", Font.getLoadedFonts());

    Object.keys(iconFonts).forEach((family) => {
      console.log(`Font ${family}:`, Font.isLoaded(family));
    });
  }, []);

  // Font loading status
  useEffect(() => {
    if (fontsLoaded) {
      console.log("Vector icon fonts loaded successfully.");
      console.log("Available fonts:", Font.getLoadedFonts());
    }

    if (fontError) {
      console.error("Icon font loading error:", fontError);

      const missingFonts = Object.keys(iconFonts).filter(
        (family) => !Font.isLoaded(family),
      );

      console.log("Missing icon fonts:", missingFonts);
    }
  }, [fontsLoaded, fontError]);

  // Notification received
  useEffect(() => {
    if (notification) {
      console.log("Notification received:", notification.request.content.title);
    }
  }, [notification]);

  // Handle notification click
  useEffect(() => {
    if (!notificationResponse) return;
    if (!navigationState?.key) return;
    if (!userId) return;

    const request = notificationResponse.notification.request;

    if (handledNotification.current === request.identifier) {
      return;
    }

    handledNotification.current = request.identifier;

    const data = request.content.data;

    if (data?.type === "birthday") {
      router.replace("/(tabs)/Home");
    }

    Notifications.clearLastNotificationResponseAsync().catch(console.error);
  }, [notificationResponse, navigationState?.key, userId, router]);

  // Device registration status
  useEffect(() => {
    if (isRegistered) {
      console.log("Device registered successfully.");
    }
  }, [isRegistered]);

  // Notification errors
  useEffect(() => {
    if (error) {
      console.error("Notification error:", error);
    }
  }, [error]);

  // Wait for fonts before rendering screens
  // Continue rendering if font loading fails
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
