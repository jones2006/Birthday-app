import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const PRIMARY = "#5636E9";

const mobileStack = [
  "React Native",
  "Expo",
  "TypeScript",
  "NativeWind",
  "Expo Router",
  "Supabase",
  "Expo Notifications",
];

const adminStack = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Supabase",
  "Vercel",
];

function SectionTitle({ title }: { title: string }) {
  return <Text className="mb-4 text-lg font-bold text-gray-900">{title}</Text>;
}

function TechStack({ items }: { items: string[] }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {items.map((item) => (
        <View
          key={item}
          className="rounded-xl border border-violet-100 bg-violet-50 px-3 py-2"
        >
          <Text className="text-xs font-semibold" style={{ color: PRIMARY }}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function Notification() {
  const router = useRouter();

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: Colors.background }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 35,
        }}
      >
        {/* App Introduction */}
        <View
          className="mb-6 items-center rounded-3xl px-6 py-8"
          style={{ backgroundColor: PRIMARY }}
        >
          <View className="mb-4 h-20 w-20 items-center justify-center rounded-3xl bg-white/20">
            <Ionicons name="gift-outline" size={38} color="#FFFFFF" />
          </View>

          <Text className="text-3xl font-bold text-white">Birthday App</Text>

          <Text className="mt-2 text-center text-sm text-violet-100">
            Celebrating every student, every birthday.
          </Text>

          <View className="mt-4 rounded-full bg-white/20 px-4 py-2">
            <Text className="text-xs font-semibold text-white">
              Version 1.0.2
            </Text>
          </View>
        </View>

        {/* About the App */}
        <View className="mb-6">
          <SectionTitle title="About the App" />

          <View className="rounded-2xl border border-gray-100 bg-white p-5">
            <Text className="text-sm leading-6 text-gray-600">
              Birthday App is a digital birthday management system designed for
              the Department of Computer Science and Engineering.
            </Text>

            <Text className="mt-3 text-sm leading-6 text-gray-600">
              The application helps the department manage student birthday
              records, generate personalized birthday posters, receive automated
              birthday reminders, and easily share birthday wishes.
            </Text>

            <Text className="mt-3 text-sm leading-6 text-gray-600">
              Our goal is to simplify birthday celebrations and create a more
              connected and memorable experience for every student.
            </Text>
          </View>
        </View>

        {/* Developer Credits */}
        <View className="mb-6">
          <SectionTitle title="Meet the Team" />

          {/* Jones */}
          <View className="mb-3 rounded-2xl border border-gray-100 bg-white p-4">
            <View className="flex-row items-center gap-4">
              <View className="h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
                <Text className="text-3xl font-bold" style={{ color: PRIMARY }}>
                  J
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-lg font-bold text-gray-900">Jones J</Text>

                <Text
                  className="mt-1 text-sm font-semibold"
                  style={{ color: PRIMARY }}
                >
                  Mobile App Developer
                </Text>

                <Text className="mt-1 text-sm text-gray-500">
                  UI & UX Designer
                </Text>
              </View>

              <Ionicons name="code-slash-outline" size={23} color={PRIMARY} />
            </View>

            <View className="my-4 h-px bg-gray-100" />

            <Text className="text-sm leading-6 text-gray-600">
              Responsible for mobile application development, user interface
              design, user experience, and technical implementation.
            </Text>
          </View>

          {/* Praveen */}
          <View className="rounded-2xl border border-gray-100 bg-white p-4">
            <View className="flex-row items-center gap-4">
              <View className="h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
                <Text className="text-3xl font-bold" style={{ color: PRIMARY }}>
                  P
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-lg font-bold text-gray-900">
                  Praveen V
                </Text>

                <Text
                  className="mt-1 text-sm font-semibold"
                  style={{ color: PRIMARY }}
                >
                  Digital Marketer
                </Text>

                <Text className="mt-1 text-sm text-gray-500">
                  Project Organizer
                </Text>
              </View>

              <Ionicons name="megaphone-outline" size={23} color={PRIMARY} />
            </View>

            <View className="my-4 h-px bg-gray-100" />

            <Text className="text-sm leading-6 text-gray-600">
              Responsible for project organization, coordination, digital
              marketing, and supporting the successful execution of the project.
            </Text>
          </View>
        </View>

        {/* Technology Stack */}
        <View className="mb-6">
          <SectionTitle title="Technology Stack" />

          {/* Mobile App Stack */}
          <View className="mb-3 rounded-2xl border border-gray-100 bg-white p-5">
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
                <Ionicons
                  name="phone-portrait-outline"
                  size={23}
                  color={PRIMARY}
                />
              </View>

              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900">
                  Mobile Application
                </Text>

                <Text className="mt-1 text-xs text-gray-500">
                  Cross-platform mobile development
                </Text>
              </View>
            </View>

            <TechStack items={mobileStack} />
          </View>

          {/* Admin Dashboard Stack */}
          <View className="rounded-2xl border border-gray-100 bg-white p-5">
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
                <Ionicons name="desktop-outline" size={23} color={PRIMARY} />
              </View>

              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900">
                  Admin Dashboard
                </Text>

                <Text className="mt-1 text-xs text-gray-500">
                  Web-based birthday management system
                </Text>
              </View>
            </View>

            <TechStack items={adminStack} />
          </View>
        </View>

        {/* Special Thanks */}
        <View className="mb-6">
          <SectionTitle title="Special Thanks" />

          <View className="items-center rounded-3xl border border-violet-100 bg-violet-50 p-6">
            <View
              className="mb-4 h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: PRIMARY }}
            >
              <Ionicons name="school-outline" size={27} color="#FFFFFF" />
            </View>

            <Text className="text-center text-lg font-bold text-gray-900">
              Head of the Department
            </Text>

            <Text
              className="mt-2 text-center text-sm font-semibold"
              style={{ color: PRIMARY }}
            >
              Department of Computer Science
              {"\n"}and Engineering
            </Text>

            <View className="my-4 h-px w-full bg-violet-200" />

            <Text className="text-center text-sm leading-6 text-gray-600">
              We express our sincere gratitude to our respected Head of the
              Department for his valuable guidance, continuous encouragement,
              and support throughout the development of this application.
            </Text>

            <Text className="mt-3 text-center text-sm leading-6 text-gray-600">
              Thank you, Sir, for giving us the opportunity to transform our
              ideas into a meaningful solution for our department.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View className="items-center py-4">
          <View className="flex-row items-center gap-2">
            <Text className="text-sm font-medium text-gray-500">
              Designed & Developed with
            </Text>

            <Ionicons name="heart" size={16} color={PRIMARY} />
          </View>

          <Text className="mt-2 text-sm font-bold text-gray-800">
            Jones J & Praveen V
          </Text>

          <Text className="mt-3 text-center text-xs leading-5 text-gray-400">
            Department of Computer Science and Engineering
            {"\n"}
            PSN College of Engineering and Technology
          </Text>

          <Text className="mt-3 text-xs text-gray-400">
            © 2026 Birthday App. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
