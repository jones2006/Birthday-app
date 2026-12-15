import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { images } from "../../constants/theme";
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

// Keep the directory data in memory while the app is running.
let cachedStudents: Student[] | null = null;

// const FILTERS = ["All", "2nd Year", "3rd Year", "4th Year", "Birthday"];

const FILTERS = [
  { label: "All", value: "All" },
  { label: "2nd", value: "2nd Year" },
  { label: "3rd", value: "3rd Year" },
  { label: "4th", value: "4th Year" },
  { label: "Birthday", value: "Birthday" },
];

const getYearLabel = (year: number) => {
  const labels: Record<number, string> = {
    1: "1st Year",
    2: "2nd Year",
    3: "3rd Year",
    4: "4th Year",
  };

  return labels[year] || `${year}th Year`;
};

const isBirthdayToday = (dateOfBirth: string) => {
  const todayParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const todayMonth = Number(
    todayParts.find((part) => part.type === "month")?.value,
  );
  const todayDay = Number(
    todayParts.find((part) => part.type === "day")?.value,
  );

  const dob = dateOfBirth.slice(0, 10);
  const [, birthMonth, birthDay] = dob.split("-").map(Number);

  return birthMonth === todayMonth && birthDay === todayDay;
};

export default function StudentDirectoryScreen() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openingStudentId, setOpeningStudentId] = useState<string | null>(null);

  const fetchStudents = async (forceRefresh = false) => {
    // Use the existing data when this screen is opened again.
    // Only the refresh button (or retry) forces a new Supabase request.
    if (!forceRefresh && cachedStudents !== null) {
      setStudents(cachedStudents);
      setLoading(false);
      setError("");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("Student")
        .select("*")
        .order("name", { ascending: true });

      if (fetchError) throw fetchError;

      const fetchedStudents = (data || []) as Student[];
      cachedStudents = fetchedStudents;
      setStudents(fetchedStudents);
    } catch (err) {
      console.log("Student Directory Fetch Error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load student details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) => {
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.registerNumber.toLowerCase().includes(query);

    if (activeFilter === "All") return matchesSearch;

    if (activeFilter === "Birthday") {
      return matchesSearch && isBirthdayToday(student.dateOfBirth);
    }

    return (
      matchesSearch &&
      getYearLabel(Number(student.academicYear)) === activeFilter
    );
  });

  return (
    <View className="flex-1 bg-[#F8F7FF] px-5 pt-4">
      {/* Search Bar */}
      <View className="flex-row items-center bg-white border border-[#E2E0FF] rounded-2xl px-4 py-3 mb-4 shadow-sm">
        <Ionicons name="search-outline" size={20} color="#77748F" />
        <TextInput
          className="flex-1 ml-3 text-[#17143A] font-medium"
          placeholder="Search by student name or register number"
          placeholderTextColor="#77748F"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <MaterialCommunityIcons name="refresh" size={20} color="#77748F" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => fetchStudents(true)}
          disabled={loading}
          activeOpacity={0.7}
          className="ml-3 w-9 h-9 rounded-xl bg-[#5636E9]/10 items-center justify-center"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#5636E9" />
          ) : (
            <Ionicons name="refresh" size={19} color="#5636E9" />
          )}
        </TouchableOpacity>
      </View>
      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{
          flexGrow: 0,
          marginBottom: 16,
          height: 40,
        }}
        contentContainerStyle={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingRight: 10,
        }}
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.value;

          return (
            <TouchableOpacity
              key={filter.value}
              onPress={() => setActiveFilter(filter.value)}
              activeOpacity={0.8}
              style={{
                paddingHorizontal: 20,
                height: 30,
                flexShrink: 0,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: isActive ? "#5636E9" : "#E2E0FF",
                backgroundColor: isActive ? "#5636E9" : "#FFFFFF",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
              }}
            >
              <Text
                style={{
                  color: isActive ? "#FFFFFF" : "#17143A",
                  fontSize: 13,
                  fontWeight: "700",
                }}
              >
                {filter.value}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Student List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {loading ? (
          <View className="h-72 items-center justify-center gap-3">
            <ActivityIndicator size="large" color="#5636E9" />
            <Text className="text-base text-[#77748F]">
              Loading students...
            </Text>
          </View>
        ) : error ? (
          <View className="h-72 bg-white rounded-3xl border border-[#E2E0FF] items-center justify-center px-5 gap-3">
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={38}
              color="#EF4444"
            />
            <Text className="text-base text-red-500 text-center">{error}</Text>
            <TouchableOpacity
              onPress={() => fetchStudents(true)}
              className="bg-[#5636E9] px-6 py-3 rounded-2xl"
            >
              <Text className="text-white font-bold">Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : filteredStudents.length > 0 ? (
          filteredStudents.map((student) => {
            const birthdayToday = isBirthdayToday(student.dateOfBirth);

            return (
              <TouchableOpacity
                key={student.id}
                onPress={() => {
                  setOpeningStudentId(student.id);
                  setTimeout(() => {
                    router.push({
                      pathname: "/(stack)/StuDetails",
                      params: { id: student.id },
                    });
                  }, 100);
                }}
                disabled={openingStudentId !== null}
                activeOpacity={0.75}
                className="bg-white p-5 rounded-2xl border border-[#E2E0FF] flex-row items-center justify-between shadow-sm mb-3"
              >
                <View className="flex-row items-center flex-1">
                  <Image
                    source={
                      student.photo ? { uri: student.photo } : images.profile
                    }
                    className="w-16 h-16 rounded-xl mr-3.5"
                  />

                  <View className="gap-1 flex-1">
                    <Text
                      className="text-lg font-extrabold text-[#17143A]"
                      numberOfLines={1}
                    >
                      {student.name}
                    </Text>
                    <Text className="text-sm text-[#77748F] font-medium">
                      {getYearLabel(Number(student.academicYear))}
                    </Text>
                    <Text className="text-xs text-[#9995AD]">
                      {student.registerNumber}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center ml-2">
                  {birthdayToday && (
                    <View className="bg-[#FF9B54]/20 px-3 py-2 rounded-full mr-2">
                      <Text className="text-xs font-bold text-[#FF9B54]">
                        Today!
                      </Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={18} color="#77748F" />
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View className="h-72 bg-white rounded-3xl border border-[#E2E0FF] items-center justify-center px-5 gap-3">
            <MaterialCommunityIcons
              name="account-search-outline"
              size={42}
              color="#A5A0C8"
            />
            <Text className="text-lg font-bold text-[#17143A]">
              No Students Found
            </Text>
            <Text className="text-sm text-[#77748F] text-center">
              {activeFilter === "Birthday"
                ? "No students have birthdays today."
                : "Try changing your search or filter."}
            </Text>
          </View>
        )}
      </ScrollView>
      {/* Full-screen loader while opening student details */}
      {openingStudentId !== null && (
        <View className="absolute inset-0 bg-black/40 items-center justify-center z-50">
          <View className="bg-white rounded-2xl px-8 py-6 items-center shadow-lg">
            <ActivityIndicator size="large" color="#5636E9" />
            <Text className="text-[#17143A] font-semibold mt-3">
              Loading Student Details...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
