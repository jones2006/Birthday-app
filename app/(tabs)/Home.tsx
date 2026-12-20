import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors, images } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

type BirthdayStudent = {
  id: string;
  name: string;
  registerNumber: string;
  dateOfBirth: string;
  academicYear: number;
  photo: string | null;
};

let cachedStudents: BirthdayStudent[] | null = null;

export default function HomeScreen() {
  const router = useRouter();

  const [spotlightStudents, setSpotlightStudents] = useState<BirthdayStudent[]>(
    [],
  );
  const [allStudents, setAllStudents] = useState<BirthdayStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [openingPosterId, setOpeningPosterId] = useState<string | null>(null);

  const [yearCounts, setYearCounts] = useState({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  });

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const getYearLabel = (year: number) => {
    const labels: Record<number, string> = {
      1: "1st Year",
      2: "2nd Year",
      3: "3rd Year",
      4: "4th Year",
    };

    return labels[year] || `${year}th Year`;
  };

  // Fetch all students from Supabase
  const fetchStudents = async (forceRefresh = false) => {
    try {
      // Use cached data if already fetched
      if (!forceRefresh && cachedStudents !== null) {
        const students = cachedStudents;

        setAllStudents(students);

        setYearCounts({
          1: students.filter((s) => s.academicYear === 1).length,
          2: students.filter((s) => s.academicYear === 2).length,
          3: students.filter((s) => s.academicYear === 3).length,
          4: students.filter((s) => s.academicYear === 4).length,
        });

        const todayParts = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(new Date());

        const todayMonth = Number(
          todayParts.find((p) => p.type === "month")?.value,
        );

        const todayDay = Number(
          todayParts.find((p) => p.type === "day")?.value,
        );

        const todaysBirthdays = students.filter((student) => {
          const dob = student.dateOfBirth.slice(0, 10);
          const [, month, day] = dob.split("-").map(Number);

          return month === todayMonth && day === todayDay;
        });

        setSpotlightStudents(todaysBirthdays);
        setLoading(false);

        return;
      }

      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("Student")
        .select("*")
        .order("name", { ascending: true });

      if (error) throw error;

      const students = (data || []) as BirthdayStudent[];

      // Save fetched data in memory
      cachedStudents = students;

      setAllStudents(students);

      setYearCounts({
        1: students.filter((s) => s.academicYear === 1).length,
        2: students.filter((s) => s.academicYear === 2).length,
        3: students.filter((s) => s.academicYear === 3).length,
        4: students.filter((s) => s.academicYear === 4).length,
      });

      const todayParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date());

      const todayMonth = Number(
        todayParts.find((p) => p.type === "month")?.value,
      );

      const todayDay = Number(todayParts.find((p) => p.type === "day")?.value);

      const todaysBirthdays = students.filter((student) => {
        const dob = student.dateOfBirth.slice(0, 10);
        const [, month, day] = dob.split("-").map(Number);

        return month === todayMonth && day === todayDay;
      });

      setSpotlightStudents(todaysBirthdays);

      console.log("Total Students:", students.length);
      console.log("Today's Birthdays:", todaysBirthdays.length);
    } catch (err) {
      console.log("Student Fetch Error:", err);

      setError(
        err instanceof Error ? err.message : "Could not load student details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setOpeningPosterId(null);
    }, []),
  );

  return (
    <View className="flex-1" style={{ backgroundColor: Colors.background }}>
      <ScrollView
        className="flex-1 px-6 pt-6 pb-12"
        showsVerticalScrollIndicator={false}
      >
        {/* Date and CSE Department Badges */}
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center bg-[#E2E0FF]/60 px-3 py-1.5 rounded-full border border-[#5636E9]/10">
            <MaterialCommunityIcons
              name="calendar-month-outline"
              size={14}
              color="#5636E9"
            />
            <Text className="text-[11px] font-semibold text-[#5636E9] ml-1.5">
              {formattedDate}
            </Text>
          </View>

          {/* CSE Badge + Refresh Button */}
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center bg-[#5636E9]/10 px-3 py-1.5 rounded-full">
              <View className="w-2 h-2 rounded-full bg-[#5636E9] mr-1.5" />
              <Text className="text-[11px] font-bold text-[#5636E9]">CSE</Text>
            </View>

            <TouchableOpacity
              onPress={() => fetchStudents(true)}
              disabled={loading || openingPosterId !== null}
              className="w-9 h-9 rounded-full bg-[#5636E9]/10 items-center justify-center"
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="refresh"
                size={19}
                color={
                  loading || openingPosterId !== null ? "#A5A0C8" : "#5636E9"
                }
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Welcome Greeting */}
        <View className="mb-5 gap-2">
          <View className="flex-row items-center">
            <Text className="text-3xl font-black text-[#17143A]">
              Hello, Admin!
            </Text>
            <Text className="text-2xl ml-1.5">👋</Text>
          </View>

          <Text className="text-base font-medium text-[#77748F] mt-0.5">
            Let's celebrate some birthdays today!
          </Text>
        </View>

        {/* Stats Section Cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
          className="mb-6"
        >
          {/* First Year */}
          <View className="w-44 bg-white p-5 rounded-3xl border border-[#E2E0FF] shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xs text-[#77748F] font-medium">
                First Year
              </Text>

              <View className="w-10 h-10 rounded-2xl bg-[#5636E9]/10 items-center justify-center">
                <MaterialCommunityIcons
                  name="account-group-outline"
                  size={22}
                  color="#5636E9"
                />
              </View>
            </View>

            <Text className="text-3xl font-black text-[#17143A]">
              {yearCounts[1]}
            </Text>

            <Text className="text-xs text-[#77748F] mt-2">Academic year 1</Text>
          </View>

          {/* Second Year */}
          <View className="w-44 bg-white p-5 rounded-3xl border border-[#E2E0FF] shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xs text-[#77748F] font-medium">
                Second Year
              </Text>

              <View className="w-10 h-10 rounded-2xl bg-[#5636E9]/10 items-center justify-center">
                <MaterialCommunityIcons
                  name="school-outline"
                  size={22}
                  color="#5636E9"
                />
              </View>
            </View>

            <Text className="text-3xl font-black text-[#17143A]">
              {yearCounts[2]}
            </Text>

            <Text className="text-xs text-[#77748F] mt-2">Academic year 2</Text>
          </View>

          {/* Third Year */}
          <View className="w-44 bg-white p-5 rounded-3xl border border-[#E2E0FF] shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xs text-[#77748F] font-medium">
                Third Year
              </Text>

              <View className="w-10 h-10 rounded-2xl bg-[#5636E9]/10 items-center justify-center">
                <MaterialCommunityIcons
                  name="school-outline"
                  size={22}
                  color="#5636E9"
                />
              </View>
            </View>

            <Text className="text-3xl font-black text-[#17143A]">
              {yearCounts[3]}
            </Text>

            <Text className="text-xs text-[#77748F] mt-2">Academic year 3</Text>
          </View>

          {/* Fourth Year */}
          <View className="w-44 bg-white p-5 rounded-3xl border border-[#E2E0FF] shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xs text-[#77748F] font-medium">
                Fourth Year
              </Text>

              <View className="w-10 h-10 rounded-2xl bg-[#5636E9]/10 items-center justify-center">
                <MaterialCommunityIcons
                  name="calendar-month-outline"
                  size={22}
                  color="#5636E9"
                />
              </View>
            </View>

            <Text className="text-3xl font-black text-[#17143A]">
              {yearCounts[4]}
            </Text>

            <Text className="text-xs text-[#77748F] mt-2">Academic year 4</Text>
          </View>
        </ScrollView>

        {/* Today's Spotlight Header */}
        <View className="w-full flex-row justify-between items-center mb-4">
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full bg-[#5636E9] mr-2" />
            <Text
              className="text-xl font-bold"
              style={{ color: Colors.textPrimary }}
            >
              Today's Birthdays
            </Text>
          </View>

          <TouchableOpacity onPress={() => router.push("/(tabs)/Studirectory")}>
            <Text className="text-base font-bold text-[#5636E9]">
              View All &gt;
            </Text>
          </TouchableOpacity>
        </View>

        {/* Today's Spotlight Horizontal Cards */}

        {loading ? (
          <View className="h-72 bg-white rounded-3xl items-center justify-center">
            <Text className="text-base text-[#77748F]">
              Loading birthdays...
            </Text>
          </View>
        ) : error ? (
          <View className="h-72 bg-white rounded-3xl border border-[#E2E0FF] items-center justify-center px-5 gap-3">
            <Text className="text-base font-bold text-red-500">{error}</Text>

            <TouchableOpacity
              onPress={() => fetchStudents(true)}
              className="bg-[#5636E9] px-6 py-3 rounded-2xl"
            >
              <Text className="text-white font-bold">Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : spotlightStudents.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
          >
            {spotlightStudents.map((student) => (
              <TouchableOpacity
                key={student.id}
                disabled={openingPosterId !== null}
                onPress={() => {
                  setOpeningPosterId(student.id);
                  setTimeout(() => {
                    router.push({
                      pathname: "/(stack)/Birthdayposter",
                      params: {
                        id: student.id,
                        name: student.name,
                        register: student.registerNumber,
                        Dob: student.dateOfBirth,
                        photo: student.photo || "",
                        year: `${student.academicYear}${
                          student.academicYear === 1
                            ? "st"
                            : student.academicYear === 2
                              ? "nd"
                              : student.academicYear === 3
                                ? "rd"
                                : "th"
                        } Year`,
                      },
                    });
                  }, 5);
                }}
                className="w-52 bg-white rounded-3xl border border-[#E2E0FF] p-4 items-center"
              >
                <View className="w-28 h-28 rounded-full mb-3 overflow-hidden items-center justify-center">
                  <Image
                    source={
                      student.photo ? { uri: student.photo } : images.profile
                    }
                    className="w-full h-full rounded-full"
                  />
                </View>

                <Text className="text-2xl font-bold text-[#17143A] text-center">
                  {student.name}
                </Text>

                <Text className="text-lg text-[#77748F] mt-1">
                  {getYearLabel(Number(student.academicYear))}
                </Text>

                <Text className="text-sm text-[#77748F] mt-1">
                  {student.registerNumber}
                </Text>

                <View className="bg-[#FF9B54]/15 px-4 py-2 rounded-full mt-3">
                  <Text className="text-xs font-bold text-[#FF9B54]">
                    🎂 Birthday Today
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View className="h-72 bg-white rounded-3xl border border-[#E2E0FF] items-center justify-center px-5 gap-4">
            <Image source={images.cake} className="w-20 h-20" />

            <Text className="text-lg font-bold text-[#17143A]">
              No Birthdays Today!
            </Text>

            <Text className="text-base text-[#77748F] text-center">
              No students have birthdays today. Check tomorrow!
            </Text>

            <TouchableOpacity
              className="w-full h-14 rounded-3xl items-center justify-center"
              style={{ backgroundColor: Colors.primary }}
              onPress={() => router.navigate("/(tabs)/Studirectory")}
            >
              <Text className="text-lg text-white">View Directory</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* POSTER LOADING MODAL */}
      <Modal
        visible={openingPosterId !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => {}}
      >
        <View
          className="flex-1 items-center justify-center px-8"
          style={{
            backgroundColor: "rgba(23, 20, 58, 0.48)",
          }}
        >
          <View
            className="w-full max-w-[290px] bg-white rounded-[28px] items-center px-6 py-8"
            style={{
              elevation: 12,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 8,
              },
              shadowOpacity: 0.15,
              shadowRadius: 20,
            }}
          >
            {/* LOADING INDICATOR */}
            <View className="w-16 h-16 rounded-full bg-[#5636E9]/10 items-center justify-center">
              <ActivityIndicator size="large" color="#5636E9" />
            </View>

            {/* TITLE */}
            <Text className="mt-5 text-xl font-bold text-[#17143A]">
              Preparing Poster
            </Text>

            {/* DESCRIPTION */}
            <Text className="mt-2 text-sm text-center text-[#77748F] leading-5">
              Personalizing birthday wishes...
            </Text>

            <Text className="mt-3 text-xs font-medium text-[#A09BB7]">
              Please wait a moment
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
