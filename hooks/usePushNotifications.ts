import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { supabase } from "../lib/supabase";

import {
  deactivatePushToken,
  getNotificationPreference,
  isPushSupported,
  registerForPushNotificationsAsync,
  savePushToken,
} from "../utills/pushNotifications";

export function usePushNotifications() {
  const [userId, setUserId] = useState<string | null>(null);

  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  const [notification, setNotification] =
    useState<Notifications.Notification | null>(null);

  const [notificationResponse, setNotificationResponse] =
    useState<Notifications.NotificationResponse | null>(null);

  const [isRegistered, setIsRegistered] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // ==========================================
  // 1. Monitor Supabase Authentication
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setUserId(session?.user.id ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ==========================================
  // 2. Register Push Notifications
  // ==========================================

  useEffect(() => {
    setIsRegistered(false);
    setExpoPushToken(null);
    setError(null);

    // Skip remote push registration in Expo Go and Web
    if (!isPushSupported) {
      console.log(
        "Remote push notifications skipped. Use a native APK or development build.",
      );

      return;
    }

    if (!userId) return;

    let mounted = true;
    let registering = false;

    async function initializeNotifications() {
      if (registering || !mounted || !userId) return;

      registering = true;

      try {
        setError(null);

        // Check saved notification preference
        const enabled = await getNotificationPreference();

        if (!mounted) return;

        // Notifications disabled by user
        if (!enabled) {
          await deactivatePushToken();

          if (mounted) {
            setExpoPushToken(null);
            setIsRegistered(false);
          }

          console.log("Birthday notifications disabled.");

          return;
        }

        // Request permission and generate token
        const token = await registerForPushNotificationsAsync();

        if (!mounted) return;

        // Permission denied or token unavailable
        if (!token) {
          await deactivatePushToken();

          if (mounted) {
            setExpoPushToken(null);
            setIsRegistered(false);
          }

          return;
        }

        // Recheck preference before saving
        const stillEnabled = await getNotificationPreference();

        if (!mounted || !stillEnabled) {
          return;
        }

        // Save token to Supabase
        await savePushToken(token, userId);

        if (!mounted) return;

        // Check if preference changed during registration
        const preferenceAfterRegistration = await getNotificationPreference();

        if (!mounted) return;

        if (!preferenceAfterRegistration) {
          await deactivatePushToken();

          if (mounted) {
            setExpoPushToken(null);
            setIsRegistered(false);
          }

          return;
        }

        if (mounted) {
          setExpoPushToken(token);
          setIsRegistered(true);

          console.log("Notification registration completed.");
        }
      } catch (err) {
        if (!mounted) return;

        const message =
          err instanceof Error
            ? err.message
            : typeof err === "object" && err !== null && "message" in err
              ? String(err.message)
              : "Push notification registration failed.";

        setError(message);
        setIsRegistered(false);
        setExpoPushToken(null);

        console.error("Notification error:", message);
      } finally {
        registering = false;
      }
    }

    // Register when user logs in
    initializeNotifications();

    // Recheck when app returns to foreground
    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          initializeNotifications();
        }
      },
    );

    // Handle native push token changes
    const tokenSubscription = Notifications.addPushTokenListener(() => {
      initializeNotifications();
    });

    // Cleanup
    return () => {
      mounted = false;

      appStateSubscription.remove();
      tokenSubscription.remove();
    };
  }, [userId]);

  // ==========================================
  // 3. Notification Listeners
  // ==========================================

  useEffect(() => {
    // Skip native notification listeners in Expo Go and Web
    if (!isPushSupported) return;

    let mounted = true;

    // Notification received while app is open
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (receivedNotification) => {
        if (!mounted) return;

        setNotification(receivedNotification);

        console.log(
          "Notification received:",
          receivedNotification.request.content.title,
        );
      },
    );

    // User clicks notification
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        if (!mounted) return;

        setNotificationResponse(response);

        console.log("Notification clicked.");
      });

    // Handle notification that opened a closed app
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (mounted && response) {
          setNotificationResponse(response);
        }
      })
      .catch((err) => {
        console.error("Notification response error:", err);
      });

    // Cleanup listeners
    return () => {
      mounted = false;

      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  // ==========================================
  // 4. Return Notification States
  // ==========================================

  return {
    userId,
    expoPushToken,
    notification,
    notificationResponse,
    isRegistered,
    error,
  };
}
