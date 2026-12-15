import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors, CURRENT_USER } from "../../constants/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleLogout = () => {
    router.replace("/auth/Signin");
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, gap: 10 }}
      className="flex-1 px-6 py-8"
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: Colors.background }}
    >
      {/* Profile Avatar with Purple Ring Effect */}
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
      <View className="">
        {/* Notifications Toggle Box */}
        <View className="flex-row items-center justify-between bg-white px-5 py-4 rounded-3xl border border-[#5636E9]/30 shadow-sm mb-4">
          <View className="flex-row items-center gap-4">
            <Ionicons name="notifications-outline" size={24} color="#5636E9" />
            <Text className="text-lg font-bold text-[#5636E9]">
              Notifications
            </Text>
          </View>
          <Switch
            trackColor={{ false: "#E2E0FF", true: "#5636E9" }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#E2E0FF"
            onValueChange={setNotificationsEnabled}
            value={notificationsEnabled}
          />
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={handleLogout}
          className="flex-row items-center justify-center bg-[#5636E9] h-20 rounded-3xl shadow-lg shadow-[#5636E9]/40"
        >
          <Ionicons
            name="exit-outline"
            size={22}
            color="#FFFFFF"
            style={{ transform: [{ scaleX: -1 }] }}
          />
          <Text className="text-white font-bold text-base ml-2">Logout</Text>
        </TouchableOpacity>
      </View>
      {/* App Version Info */}
      <View className="items-center mt-6">
        <Text className="text-base text-[#77748F] font-medium">
          App Version 1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}
