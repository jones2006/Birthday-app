import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import { TouchableOpacity } from "react-native";
import { Colors } from "../../constants/theme";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="StuDetails"
        options={{
          title: "Student Details",
          headerShown: true,
          headerTitleAlign: "center",
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.replace("/(tabs)/Home")}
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
      <Stack.Screen
        name="Notification"
        options={{
          title: "Developer Credits",
          headerShown: true,
          headerTitleAlign: "center",
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerShadowVisible: false,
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
      <Stack.Screen
        name="Birthdayposter"
        options={{
          title: "Birthday Poster",
          headerShown: true,
          headerTitleAlign: "center",
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.navigate("/(tabs)/Home")}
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
    </Stack>
  );
}
