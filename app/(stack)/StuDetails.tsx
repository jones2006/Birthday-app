import {
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../lib/supabase";

type Student = {
  id: string;
  name: string;
  registerNumber: string;
  dateOfBirth: string;
  whatsappNumber: string;
  academicYear: number;
  photo: string | null;
};

const getYearLabel = (year: number) => {
  const suffix =
    year === 1 ? "st" : year === 2 ? "nd" : year === 3 ? "rd" : "th";

  return `${year}${suffix} Year`;
};

const formatDate = (date: string) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

export default function StuDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openingPoster, setOpeningPoster] = useState(false);

  const fetchStudent = useCallback(async () => {
    if (!id) {
      setError("Student ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("Student")
        .select("*")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      setStudent(data as Student);
    } catch (err) {
      console.error("Student details fetch error:", err);
      setStudent(null);
      setError("Unable to load student details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  if (loading) {
    return (
      <View className="flex-1 bg-[#F8F7FF] items-center justify-center">
        <ActivityIndicator size="large" color="#5636E9" />
        <Text className="text-sm font-semibold text-[#77748F] mt-3">
          Loading student details...
        </Text>
      </View>
    );
  }

  if (error || !student) {
    return (
      <View className="flex-1 bg-[#F8F7FF] items-center justify-center px-8">
        <MaterialCommunityIcons
          name="account-alert-outline"
          size={54}
          color="#5636E9"
        />
        <Text className="text-lg font-extrabold text-[#17143A] mt-4 text-center">
          {error || "Student not found"}
        </Text>
        <TouchableOpacity
          onPress={fetchStudent}
          activeOpacity={0.8}
          className="bg-[#5636E9] px-6 py-3 rounded-xl mt-5"
        >
          <Text className="text-white font-bold">Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const yearLabel = getYearLabel(Number(student.academicYear));

  return (
    <View className="flex-1 bg-[#F8F7FF] pb-10">
      <ScrollView
        className="flex-1 bg-[#F8F7FF] px-6 pt-4 pb-10"
        contentContainerClassName="items-center"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Avatar with Purple Ring Container */}
        <View className="items-center my-4">
          <View className="w-44 h-44 rounded-full p-1.5 bg-[#5636E9] items-center justify-center shadow-lg">
            {student.photo ? (
              <Image
                source={{ uri: student.photo }}
                className="w-full h-full rounded-full border-4 border-white"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-full rounded-full bg-white items-center justify-center">
                <MaterialCommunityIcons
                  name="account"
                  size={82}
                  color="#B8B2D8"
                />
              </View>
            )}
          </View>
        </View>

        {/* Name, Year & Department Badge */}
        <View className="items-center mb-6">
          <Text className="text-3xl font-black text-[#17143A] text-center mb-1">
            {student.name}
          </Text>
          <Text className="text-lg font-semibold text-[#77748F] mb-3">
            {yearLabel}
          </Text>

          <View className="flex-row items-center bg-[#E2E0FF]/60 px-8 py-3 rounded-full border border-[#5636E9]/10">
            <MaterialCommunityIcons
              name="code-tags"
              size={14}
              color="#5636E9"
            />
            <Text className="text-sm font-bold text-[#5636E9] ml-1.5">
              Computer Science
            </Text>
          </View>
        </View>

        {/* Details Info Container Card */}
        <View className="bg-white w-full px-4 py-6 gap-3 rounded-3xl border border-[#E2E0FF] shadow-sm mb-6">
          {/* Date of Birth Row */}
          <View className="flex-row items-center bg-[#F8F7FF] p-4 rounded-2xl border border-[#E2E0FF]">
            <View className="w-14 h-14 rounded-xl bg-[#5636E9]/10 items-center justify-center mr-3.5">
              <MaterialCommunityIcons
                name="cake-variant-outline"
                size={22}
                color="#5636E9"
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-[#77748F] uppercase tracking-wider">
                Date of Birth
              </Text>
              <Text className="text-lg font-extrabold text-[#17143A] mt-0.5">
                {formatDate(student.dateOfBirth)}
              </Text>
            </View>
          </View>

          {/* Academic Year Row */}
          <View className="flex-row items-center bg-[#F8F7FF] p-4 rounded-2xl border border-[#E2E0FF]">
            <View className="w-14 h-14 rounded-xl bg-[#5636E9]/10 items-center justify-center mr-3.5">
              <FontAwesome5 name="graduation-cap" size={18} color="#5636E9" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-[#77748F] uppercase tracking-wider">
                Academic Year
              </Text>
              <Text className="text-lg font-extrabold text-[#17143A] mt-0.5">
                {yearLabel}
              </Text>
            </View>
          </View>

          {/* Register Number Row */}
          <View className="flex-row items-center bg-[#F8F7FF] p-4 rounded-2xl border border-[#E2E0FF]">
            <View className="w-14 h-14 rounded-xl bg-[#5636E9]/10 items-center justify-center mr-3.5">
              <MaterialCommunityIcons
                name="card-account-details-outline"
                size={22}
                color="#5636E9"
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-[#77748F] uppercase tracking-wider">
                Register Number
              </Text>
              <Text className="text-lg font-extrabold text-[#17143A] mt-0.5">
                {student.registerNumber}
              </Text>
            </View>
          </View>

          {/* WhatsApp Number Row */}
          <View className="flex-row items-center bg-[#F8F7FF] p-4 rounded-2xl border border-[#E2E0FF]">
            <View className="w-14 h-14 rounded-xl bg-[#5636E9]/10 items-center justify-center mr-3.5">
              <Ionicons name="logo-whatsapp" size={22} color="#5636E9" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-[#77748F] uppercase tracking-wider">
                WhatsApp Number
              </Text>
              <Text className="text-lg font-extrabold text-[#17143A] mt-0.5">
                {student.whatsappNumber}
              </Text>
            </View>
          </View>
        </View>

        {/* Generate Birthday Poster CTA Button */}
        <TouchableOpacity
          onPress={() => {
            // if (openingPoster) return;
            // setOpeningPoster(true);
            router.push({
              pathname: "/(tabs)/Studirectory",
            });
          }}
          disabled={openingPoster}
          className="bg-[#5636E9] w-[95%] h-20 rounded-2xl flex-row items-center justify-center shadow-lg shadow-[#5636E9]/40 mb-8"
        >
          <Ionicons
            name="arrow-back"
            size={18}
            color="#FFFFFF"
            style={{ marginLeft: 6 }}
          />
          <Text className="text-white font-bold text-lg ml-2">
            Back to Home
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
