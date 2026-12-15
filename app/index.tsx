import { FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";
import { images } from "../constants/theme";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/auth/Signin");
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-[#5636E9] justify-between items-center py-10 px-6">
      {/* Top College Badge */}
      <View className="flex-row items-center bg-white/15 px-6 py-1.5 rounded-full border border-white/20 mt-4 gap-2">
        <MaterialCommunityIcons name="shield-check" size={14} color="#FFB703" />
        <Text className="text-white text-xs font-bold">PSNCET</Text>
      </View>

      {/* Center Hero Section */}
      <View className="items-center w-full">
        {/* Cake Circle Container with Shadow */}
        <View className="w-48 h-48 rounded-full items-center justify-center shadow-2xl border-4 border-white/10 mb-6">
          <Image className="w-40 h-40" source={images.cake} />
        </View>

        {/* Title */}
        <Text className="text-4xl font-black text-white tracking-wide mb-2">
          Birthday
        </Text>

        {/* Tagline matching UI */}
        <Text className="text-white/80 text-[11px] font-semibold tracking-widest uppercase mb-6 text-center">
          REMEMBER • CELEBRATE • SHARE
        </Text>

        {/* Department Badge */}
        <View className="flex-row items-center bg-white/15 px-5 py-2.5 rounded-full border border-white/20">
          <FontAwesome5 name="graduation-cap" size={14} color="#FFB703" />
          <Text className="text-white text-xs font-bold ml-2">
            Department of CSE
          </Text>
        </View>
      </View>

      {/* Bottom Loading Indicator */}
      <View className="items-center gap-5">
        <ActivityIndicator size="large" color="#FFB703" />
        <Text className="text-white text-sm font-extrabold tracking-widest uppercase">
          LOADING
        </Text>
      </View>
    </View>
  );
}
