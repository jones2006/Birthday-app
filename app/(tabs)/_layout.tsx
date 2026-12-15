import {
  Foundation,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { router, Tabs } from "expo-router";
import { Image, TouchableOpacity, View } from "react-native";
import { Colors, images } from "../../constants/theme";

export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: "#Ffffff",
          height: 90,
          paddingTop: 6,
          borderTopWidth: 0,
          elevation: 10,
          shadowOpacity: 1,
        },
        tabBarActiveTintColor: "#5636E9",
        tabBarInactiveTintColor: "#787587",
      }}
    >
      <Tabs.Screen
        name="Home"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Foundation name="home" size={size} color={color} />
          ),
          title: "Birthday",
          headerShown: true,
          headerShadowVisible: false,
          headerTintColor: "white",
          headerStyle: {
            backgroundColor: Colors.primary,
            height: 135,
            borderStartEndRadius: 60,
          },
          headerLeft: () => (
            <View className="flex-row items-center ml-10">
              <View className="w-12 h-12 rounded-full bg-white/20 items-center justify-center border border-white/30 mr-2.5">
                <MaterialCommunityIcons
                  name="cake-layered"
                  size={18}
                  color="#FFB703"
                />
              </View>
            </View>
          ),

          // Right side: Notification Bell & Profile Avatar
          headerRight: () => (
            <View className="flex-row items-center space-x-3 mr-4">
              <TouchableOpacity
                onPress={() => router.navigate("/(stack)/Notification")}
                className="w-14 h-14 rounded-full bg-white/15 items-center justify-center border border-white/20 relative"
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color="#FFFFFF"
                />
                {/* Alert Badge Dot */}
                <View className="w-2.5 h-2.5 bg-[#FF9B54] rounded-full absolute top-2 right-2 border border-[#5636E9]" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.navigate("/(tabs)/Profile")}
                className="w-14 h-14 rounded-full border-2 border-white/40 overflow-hidden ml-3"
              >
                <Image source={images.profile} className="w-full h-full" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="Studirectory"
        options={{
          title: "Student Directory",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="account-supervisor"
              size={size}
              color={color}
            />
          ),
          headerShown: true,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTitleAlign: "left",
          headerTitleContainerStyle: {
            left: 20,
          },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              className="ml-4 w-12 h-12 rounded-full bg-[#EAE5FF] items-center justify-center"
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={Colors.textPrimary}
              />
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="Profile"
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account" size={size} color={color} />
          ),
          title: "Profile Settings",
          headerShown: true,
          headerStyle: {
            backgroundColor: Colors.background,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTitleStyle: {
            color: Colors.textPrimary,
            fontWeight: "bold",
            fontSize: 22,
          },
          headerTitleAlign: "center",
        }}
      />
    </Tabs>
  );
}
