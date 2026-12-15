import { FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { images } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

export default function SigninScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const apiurl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const [checkingSession, setCheckingSession] = useState(true);

  const handleLogin = async () => {
    setError("");

    if (!username.trim() || !password.trim()) {
      Alert.alert("Missing Fields", "Please enter both username and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: username.trim(),
        password,
      });

      console.log("Login error:", error?.message ?? "None");
      console.log("Session created:", !!data.session);

      if (error) {
        setError(error.message);
        Alert.alert(
          "Login Failed",
          "Invalid username or password. Please try again.",
        );
        return;
      }
      router.replace("/(tabs)/Home");
      console.log("Navigate to Home");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const checkSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) throw error;
        if (mounted && session) {
          router.replace("/(tabs)/Home");
        }
      } catch (error) {
        console.log("Session check error:", error);
      } finally {
        if (mounted) {
          setCheckingSession(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (session) {
        router.replace("/(tabs)/Home");
      }
    });

    checkSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (checkingSession) {
    return (
      <View className="flex-1 bg-[#F8F7FF] items-center justify-center">
        <ActivityIndicator size="large" color="#5636E9" />
        <Text className="text-[#77748F] mt-3 font-medium">
          Checking session...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F8F7FF]">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          className="px-6 py-8"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Hero Cake Circle Icon */}
          <View className="items-center mb-4">
            <View className="w-44 h-44 rounded-full bg-[#5636E9] items-center justify-center shadow-xl shadow-[#5636E9]/40 border-4 border-white/20">
              <Image className="w-44 h-44" source={images.cake} />
            </View>
          </View>

          {/* Department Badge */}
          <View className="items-center mb-6">
            <View className="flex-row items-center bg-[#E2E0FF]/60 px-4 py-2 rounded-full border border-[#5636E9]/10">
              <FontAwesome5 name="graduation-cap" size={12} color="#5636E9" />
              <Text className="text-[10px] font-extrabold text-[#5636E9] tracking-wider uppercase ml-2">
                DEPT. OF COMPUTER SCIENCE & ENGINEERING
              </Text>
            </View>
          </View>

          {/* Title & Subtitle Header */}
          <View className="items-center mb-6">
            <Text className="text-3xl font-black text-[#17143A] mb-1">
              Welcome Back!
            </Text>
            <Text className="text-sm text-[#77748F]">
              Login to continue to Birthday Portal
            </Text>
          </View>

          {/* Login Card Form */}
          <View className="bg-white p-6 rounded-3xl shadow-sm border border-[#E2E0FF]">
            {/* Username Input */}
            <Text className="text-sm font-bold text-[#17143A] mb-2">
              Username
            </Text>
            <View className="flex-row items-center bg-[#F8F7FF] border border-[#E2E0FF] rounded-2xl px-4 py-3.5 mb-4">
              <MaterialCommunityIcons
                name="card-account-details-outline"
                size={20}
                color="#77748F"
              />
              <TextInput
                className="flex-1 ml-3 text-[#17143A] font-medium"
                placeholder="e.g. cse_admin@college.edu"
                placeholderTextColor="#A0A0C0"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <Text className="text-sm font-bold text-[#17143A] mb-2">
              Password
            </Text>
            <View className="flex-row items-center bg-[#F8F7FF] border border-[#E2E0FF] rounded-2xl px-4 py-3.5 mb-6">
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color="#77748F"
              />
              <TextInput
                className="flex-1 ml-3 text-[#17143A] font-medium"
                placeholder="............"
                placeholderTextColor="#A0A0C0"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <MaterialCommunityIcons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#77748F"
                />
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              // onPress={login}
              className="bg-[#5636E9] py-4 rounded-2xl items-center shadow-lg shadow-[#5636E9]/40"
            >
              <Text className="text-white font-bold text-base">Login</Text>
            </TouchableOpacity>
          </View>

          {/* Footer Access Note & Version */}
          <View className="items-center mt-6">
            <View className="flex-row items-center bg-[#E2E0FF]/60 px-4 py-1.5 rounded-full mb-2">
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={14}
                color="#5636E9"
              />
              <Text className="text-sm font-bold text-[#5636E9] ml-1.5">
                Authorized Access Only • CSE Staff Portal
              </Text>
            </View>
            <Text className="text-sm text-[#77748F] font-medium">
              App Version : v1.0.0
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
