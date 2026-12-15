import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image, Platform, Text, View } from "react-native";

interface PosterTemplateProps {
  template: {
    id: number;
    name: string;
    bgClass: string;
    textColor: string;
    subTextColor: string;
    ribbonBg: string;
    ribbonTextColor: string;
  };

  student: {
    name: string;
    registerNumber: string;
    year: string;
    photoUrl: string | null;
  };
}

export function PosterTemplateCard({ template, student }: PosterTemplateProps) {
  const photoUrl = student.photoUrl?.trim() || "";

  return (
    <View
      className={`w-full max-w-sm aspect-[3/4] ${template.bgClass} rounded-3xl p-6 border-4 border-white shadow-2xl justify-between overflow-hidden relative self-center`}
    >
      {/* Decorative Background Elements */}
      <View className="absolute top-4 left-4 opacity-20">
        <MaterialCommunityIcons name="balloon" size={48} color="white" />
      </View>

      <View className="absolute top-12 right-4 opacity-20">
        <MaterialCommunityIcons
          name="star-four-points"
          size={36}
          color="white"
        />
      </View>

      <View className="absolute bottom-16 left-6 opacity-20">
        <MaterialCommunityIcons name="cake-layered" size={40} color="white" />
      </View>

      <View className="absolute bottom-20 right-6 opacity-20">
        <MaterialCommunityIcons name="balloon" size={54} color="white" />
      </View>

      {/* College Header */}
      <View className="items-center z-10 pt-2 gap-2">
        <Text className="text-sm font-bold text-white tracking-wider uppercase text-center">
          PSN College of Engineering & Technology
        </Text>

        <Text className="text-xs font-medium text-white/70 uppercase tracking-widest text-center">
          Department of Computer Science & Engineering
        </Text>
      </View>

      {/* Birthday Greeting */}
      <View className="items-center z-10 gap-3">
        <Text
          className={`text-4xl font-black ${template.textColor} text-center tracking-tight`}
          style={{
            fontFamily:
              Platform.OS === "ios" ? "Snell Roundhand" : "sans-serif-thin",
          }}
        >
          Happy
        </Text>

        <Text
          className={`text-5xl font-black ${template.textColor} text-center -mt-2 tracking-wide`}
        >
          Birthday!
        </Text>

        <Text
          className={`text-base font-semibold ${template.subTextColor} text-center mt-2 px-4`}
        >
          Wishing you good health, happiness and success!
        </Text>
      </View>

      {/* Student Photo */}
      <View className="items-center justify-center z-10">
        <View className="w-40 h-40 rounded-full p-1 bg-white/30 border-4 border-white items-center justify-center shadow-2xl overflow-hidden">
          {photoUrl ? (
            <Image
              source={{ uri: photoUrl }}
              className="w-full h-full rounded-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full rounded-full bg-white/20 items-center justify-center">
              <MaterialCommunityIcons name="account" size={75} color="white" />
            </View>
          )}
        </View>
      </View>

      {/* Student Name & Register Number */}
      <View className="items-center z-10 pb-2">
        <View
          className={`${template.ribbonBg} px-8 py-3 rounded-2xl shadow-lg border border-white/20 w-4/5 items-center`}
        >
          <Text
            className={`text-base font-black ${template.ribbonTextColor} text-center`}
            numberOfLines={1}
          >
            {student.name}
          </Text>
        </View>

        <Text className="text-sm font-bold text-white text-center mt-2">
          {student.year} - {student.registerNumber}
        </Text>
      </View>
    </View>
  );
}

