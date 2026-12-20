import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors, CURRENT_USER } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

import {
  deactivatePushToken,
  getNotificationPreference,
  setNotificationPreference,
} from "../../utills/pushNotifications";

export default function ProfileScreen() {
  const router = useRouter();

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const [notificationLoading, setNotificationLoading] = useState(true);

  const [logoutLoading, setLogoutLoading] = useState(false);

  // Load saved notification preference
  useEffect(() => {
    let mounted = true;

    const loadPreference = async () => {
      try {
        const enabled = await getNotificationPreference();

        if (mounted) {
          setNotificationsEnabled(enabled);
        }
      } catch (error) {
        console.error("Preference load error:", error);
      } finally {
        if (mounted) {
          setNotificationLoading(false);
        }
      }
    };

    loadPreference();

    return () => {
      mounted = false;
    };
  }, []);

  // Enable or disable birthday notifications
  const handleNotificationToggle = async (enabled: boolean) => {
    if (notificationLoading || logoutLoading) return;

    setNotificationLoading(true);

    try {
      await setNotificationPreference(enabled);

      setNotificationsEnabled(enabled);

      console.log(`Birthday notifications ${enabled ? "enabled" : "disabled"}`);
    } catch (error) {
      console.error("Notification toggle error:", error);

      // Restore saved preference
      try {
        const savedPreference = await getNotificationPreference();

        setNotificationsEnabled(savedPreference);
      } catch (storageError) {
        console.error("Preference restore error:", storageError);
      }

      Alert.alert(
        "Notification Error",
        "Unable to update notifications. Please check your internet connection and notification permissions.",
      );
    } finally {
      setNotificationLoading(false);
    }
  };

  // Logout from Supabase and deactivate push token
  const handleLogout = () => {
    if (logoutLoading || notificationLoading) return;

    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          setLogoutLoading(true);

          try {
            // Deactivate birthday notifications
            await deactivatePushToken();

            // Clear Supabase authentication session
            const { error } = await supabase.auth.signOut({
              scope: "local",
            });

            if (error) throw error;

            // Navigate to login screen
            router.replace("/auth/Signin");
          } catch (error) {
            console.error("Logout error:", error);

            Alert.alert("Logout Failed", "Unable to logout. Please try again.");
          } finally {
            setLogoutLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, gap: 10 }}
      className="flex-1 px-6 py-8"
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: Colors.background }}
    >
      {/* Profile Avatar */}
      <View className="items-center mb-4">
        <View className="w-44 h-44 rounded-full p-1 bg-[#5636E9]/20 items-center justify-center shadow-lg border-2 border-[#5636E9]/40">
          <Image
            source={CURRENT_USER.avatarUrl}
            className="w-full h-full rounded-full"
          />
        </View>
      </View>

      {/* User Name & Role */}
      <View className="items-center mb-3 gap-3">
        <Text className="text-3xl font-black text-[#17143A]">
          {CURRENT_USER.name}
        </Text>

        <Text className="text-lg font-medium text-[#77748F]">
          {CURRENT_USER.role}
        </Text>

        {/* Google Account Tag Badge */}
        <View className="flex-row items-center bg-[#E6F9F0] px-8 py-2 rounded-full border border-[#00C853]/20 gap-2">
          <FontAwesome name="google" size={12} color="#00C853" />

          <Text className="text-sm font-bold text-[#00C853]">Google</Text>
        </View>
      </View>

      {/* Action Controls Section */}
      <View>
        {/* Notifications Toggle Box */}
        <View className="flex-row items-center justify-between bg-white px-5 py-4 rounded-3xl border border-[#5636E9]/30 shadow-sm mb-4">
          <View className="flex-row items-center gap-4">
            <Ionicons
              name={
                notificationsEnabled
                  ? "notifications-outline"
                  : "notifications-off-outline"
              }
              size={24}
              color="#5636E9"
            />

            <Text className="text-lg font-bold text-[#5636E9]">
              Notifications
            </Text>
          </View>

          {notificationLoading ? (
            <ActivityIndicator size="small" color="#5636E9" />
          ) : (
            <Switch
              trackColor={{
                false: "#E2E0FF",
                true: "#5636E9",
              }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E2E0FF"
              onValueChange={handleNotificationToggle}
              value={notificationsEnabled}
              disabled={notificationLoading || logoutLoading}
            />
          )}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={handleLogout}
          disabled={logoutLoading || notificationLoading}
          activeOpacity={0.8}
          className={`flex-row items-center justify-center bg-[#5636E9] h-20 rounded-3xl shadow-lg shadow-[#5636E9]/40 ${
            logoutLoading || notificationLoading ? "opacity-60" : ""
          }`}
        >
          {logoutLoading ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />

              <Text className="text-white font-bold text-base ml-2">
                Logging out...
              </Text>
            </>
          ) : (
            <>
              <Ionicons
                name="exit-outline"
                size={22}
                color="#FFFFFF"
                style={{
                  transform: [{ scaleX: -1 }],
                }}
              />

              <Text className="text-white font-bold text-base ml-2">
                Logout
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* App Version Info */}
      <View className="items-center mt-6">
        <Text className="text-base text-[#77748F] font-medium">
          App Version 1.0.1
        </Text>
      </View>
    </ScrollView>
  );
}
