import AsyncStorage from "@react-native-async-storage/async-storage";
import { isRunningInExpoGo } from "expo";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { NOTIFICATION_CONFIG } from "../constants/notificationConfig";
import { supabase } from "../lib/supabase";

// ==========================================
// 1. Check Push Notification Support
// ==========================================

export const isExpoGo = isRunningInExpoGo();

export const isPushSupported = Platform.OS !== "web" && !isExpoGo;

console.log("Is Expo Go:", isExpoGo);
console.log("Is Push Supported:", isPushSupported);

// ==========================================
// 2. Foreground Notification Handler
// ==========================================

if (isPushSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// ==========================================
// 3. Create Android Notification Channel
// ==========================================

export async function createNotificationChannel() {
  if (!isPushSupported || Platform.OS !== "android") {
    return;
  }

  await Notifications.setNotificationChannelAsync(
    NOTIFICATION_CONFIG.channelId,
    {
      name: NOTIFICATION_CONFIG.channelName,
      description: NOTIFICATION_CONFIG.channelDescription,
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: NOTIFICATION_CONFIG.color,
      sound: "default",
      enableVibrate: true,
      showBadge: true,
    },
  );
}

// ==========================================
// 4. Register Expo Push Notifications
// ==========================================

export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  // Skip unsupported environments
  if (!isPushSupported) {
    console.log(
      "Remote push notifications require a native APK or development build.",
    );

    return null;
  }

  // Check physical device
  if (!Device.isDevice) {
    console.log("Use a physical device for push notifications.");

    return null;
  }

  // Create Android notification channel
  await createNotificationChannel();

  // Check existing notification permission
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  // Request notification permission
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  // Permission denied
  if (finalStatus !== "granted") {
    console.log("Notification permission denied.");

    return null;
  }

  // Get EAS project ID
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId ??
    NOTIFICATION_CONFIG.projectId;

  if (!projectId) {
    throw new Error("EAS project ID is missing.");
  }

  // Generate Expo push token
  const { data: token } = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  console.log("Expo push token generated successfully.");

  return token;
}

// ==========================================
// 5. Save Push Token in Supabase
// ==========================================

export async function savePushToken(token: string, userId: string) {
  if (!isPushSupported) {
    throw new Error("Push token registration requires a native build.");
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session || session.user.id !== userId) {
    throw new Error("Invalid authenticated session.");
  }

  const previousToken = await AsyncStorage.getItem(
    NOTIFICATION_CONFIG.tokenStorageKey,
  );

  // Deactivate old token if it has changed
  if (previousToken && previousToken !== token) {
    const { error: oldTokenError } = await supabase
      .from("push_tokens")
      .update({
        active: false,
        updated_at: new Date().toISOString(),
      })
      .eq("expo_push_token", previousToken)
      .eq("user_id", userId);

    if (oldTokenError) {
      throw oldTokenError;
    }
  }

  // Insert or update push token
  const { error } = await supabase.from("push_tokens").upsert(
    {
      user_id: userId,
      expo_push_token: token,
      device_name: Device.deviceName ?? Device.modelName ?? "Unknown Device",
      platform: Platform.OS,
      active: true,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "expo_push_token",
    },
  );

  if (error) {
    console.error("Push token save error:", error.message);

    throw error;
  }

  // Save token locally
  await AsyncStorage.setItem(NOTIFICATION_CONFIG.tokenStorageKey, token);

  console.log("Push token saved successfully.");

  return true;
}

// ==========================================
// 6. Deactivate Push Token
// ==========================================

export async function deactivatePushToken() {
  if (!isPushSupported) return;

  const token = await AsyncStorage.getItem(NOTIFICATION_CONFIG.tokenStorageKey);

  if (!token) return;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("No authenticated session.");
  }

  const { error } = await supabase
    .from("push_tokens")
    .update({
      active: false,
      updated_at: new Date().toISOString(),
    })
    .eq("expo_push_token", token)
    .eq("user_id", session.user.id);

  if (error) {
    console.error("Token deactivation error:", error.message);

    throw error;
  }

  await AsyncStorage.removeItem(NOTIFICATION_CONFIG.tokenStorageKey);

  console.log("Push token deactivated.");
}

// ==========================================
// 7. Get Notification Preference
// ==========================================

export async function getNotificationPreference() {
  const value = await AsyncStorage.getItem(
    NOTIFICATION_CONFIG.preferenceStorageKey,
  );

  return value !== "false";
}

// ==========================================
// 8. Enable or Disable Notifications
// ==========================================

export async function setNotificationPreference(enabled: boolean) {
  // Prevent unsupported registration in Expo Go
  if (!isPushSupported) {
    throw new Error(
      "Birthday notifications can only be enabled or disabled using the installed native app.",
    );
  }

  // Disable notifications
  if (!enabled) {
    await AsyncStorage.setItem(
      NOTIFICATION_CONFIG.preferenceStorageKey,
      "false",
    );

    await deactivatePushToken();

    console.log("Birthday notifications disabled.");

    return;
  }

  // Check authenticated session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("Please login again.");
  }

  // Register for notifications
  const token = await registerForPushNotificationsAsync();

  if (!token) {
    throw new Error("Please enable notification permission in Settings.");
  }

  // Save push token
  await savePushToken(token, session.user.id);

  // Save enabled preference
  await AsyncStorage.setItem(NOTIFICATION_CONFIG.preferenceStorageKey, "true");

  console.log("Birthday notifications enabled.");
}
