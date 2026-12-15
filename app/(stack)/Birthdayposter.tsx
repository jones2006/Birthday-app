import { Feather, Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { captureRef } from "react-native-view-shot";

// ROUTE PARAM TYPES
type PosterParams = {
  id?: string | string[];
  name?: string | string[];
  register?: string | string[];
  Dob?: string | string[];
  photo?: string | string[];
  year?: string | string[];
  collegeName?: string | string[];
  departmentName?: string | string[];
};

// GET PARAM VALUE
const getParamValue = (value?: string | string[]): string => {
  return Array.isArray(value) ? value[0] || "" : value || "";
};

// FORMAT ACADEMIC YEAR
const formatYearRoman = (yearRaw: string): string => {
  const clean = yearRaw.trim().toUpperCase();
  if (["1", "I", "FIRST YEAR", "1ST YEAR"].includes(clean)) {
    return "I YEAR";
  }
  if (["2", "II", "SECOND YEAR", "2ND YEAR"].includes(clean)) {
    return "II YEAR";
  }
  if (["3", "III", "THIRD YEAR", "3RD YEAR"].includes(clean)) {
    return "III YEAR";
  }
  if (["4", "IV", "FOURTH YEAR", "4TH YEAR"].includes(clean)) {
    return "IV YEAR";
  }
  return clean || "STUDENT";
};

// MAIN SCREEN
export default function BirthdayPosterScreen() {
  const params = useLocalSearchParams<PosterParams>();
  // DYNAMIC STUDENT AND COLLEGE DETAILS
  const student = {
    id: getParamValue(params.id),
    name: getParamValue(params.name).trim() || "STUDENT",
    registerNumber: getParamValue(params.register).trim(),
    dateOfBirth: getParamValue(params.Dob).trim(),
    photoUrl: getParamValue(params.photo).trim(),
    yearLabel: formatYearRoman(getParamValue(params.year)),
    collegeName:
      getParamValue(params.collegeName).trim() ||
      "Psn College of Engineering and Technology",
    departmentName:
      getParamValue(params.departmentName).trim() ||
      "Department of Computer Science",
  };
  // STATES
  const posterRef = useRef<View>(null);
  const [posterUri, setPosterUri] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [isSharing, setIsSharing] = useState(false);

  // AI PROMPT
  // BACKGROUND ONLY - NO TEXT
  const buildCustomPosterPrompt = (): string => {
    //

    const prompt = `
Create a premium college birthday celebration
poster BACKGROUND ONLY.

FORMAT:
Vertical 4:5 portrait composition.

COLOR PALETTE:
Elegant navy blue, royal blue, white, cream
and metallic gold.

BACKGROUND:
Create a sophisticated festive college atmosphere.
Include a college campus building in the distant
background with soft, subtle lighting.

VISUAL INTENSITY:
- Keep the entire background soft and faded.
- Use approximately 50% visual intensity.
- Reduce contrast and saturation.
- Use a subtle transparent, misty appearance.
- Avoid bright and strong decorative elements.
- Keep the background visually light and unobtrusive.
- All background elements must remain subtle.
- The background must never compete with foreground UI.

DECORATIVE ELEMENTS:
- Soft royal blue, white and golden balloons.
- Subtle floating golden confetti.
- Very faint decorative ribbons.
- A softly visible birthday cake with candles.
- Subtle navy blue and gold wrapped gifts.
- Minimal botanical decorations.
- Soft metallic gold decorative accents.
- Gentle lighting and soft shadows.

COMPOSITION:
Keep the top section clean for a college header.
Keep the upper-middle section suitable for a
large circular student portrait.

Leave sufficient space below the portrait
for a birthday greeting and birthday wishes.

Keep the bottom section suitable for a footer.

IMPORTANT VISIBILITY:
The background must have a soft, faded appearance.
Keep all areas behind text and student information
visually calm and uncluttered.
Do not add strong patterns or distracting details.

DESIGN STYLE:
Premium professional graphic design.
Elegant, modern and sophisticated.
Minimal, soft and subtle background.
High-resolution artwork.

IMPORTANT:
Generate background artwork ONLY.

DO NOT generate:
Any text, letters, words, numbers, college names,
department names, student names, academic years,
logos, watermarks or human faces.

Do not place objects over the empty portrait area.
All text, logos and student photographs will be
added separately using the application UI.
`;
    return prompt.trim();
  };

  // GENERATE AI POSTER
  const generateAiPoster = async () => {
    const accountId = process.env.EXPO_PUBLIC_CF_ACCOUNT_ID;
    const apiToken = process.env.EXPO_PUBLIC_CF_API_TOKEN;
    if (!accountId || !apiToken) {
      setIsGenerating(false);

      Alert.alert(
        "Credentials Missing",
        "Please configure Cloudflare credentials in your .env file.",
      );

      return;
    }
    setIsGenerating(true);
    setPosterUri(null);

    try {
      const prompt = buildCustomPosterPrompt();
      // Debug prompt
      console.log("========== POSTER PROMPT ==========");
      console.log("Prompt Length:", prompt.length);
      console.log("Prompt:", prompt);
      console.log("===================================");
      if (!prompt || prompt.trim().length === 0) {
        throw new Error("AI prompt is empty!");
      }
      const apiUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
        }),
      });

      const data = await response.json();
      console.log("Cloudflare Status:", response.status);
      console.log("Cloudflare Response:", data);

      const base64Image = data?.result?.image;
      if (!response.ok || !base64Image) {
        const errorMessage =
          data?.errors?.map((item: any) => item.message).join(", ") ||
          data?.messages?.map((item: any) => item.message).join(", ") ||
          "Poster generation failed.";
        throw new Error(errorMessage);
      }

      setPosterUri(`data:image/png;base64,${base64Image}`);
      console.log("Poster generated successfully!");
    } catch (error: any) {
      console.error("Poster Generation Error:", error);
      Alert.alert(
        "Poster Generation Failed",
        error?.message || "Something went wrong.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // INITIAL GENERATION
  useEffect(() => {
    generateAiPoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // DOWNLOAD HANDLER
  const handleDownload = () => {
    if (!posterUri) return;

    Alert.alert(
      "Poster Ready",
      `Birthday poster for ${student.name} is ready to save!`,
    );
  };

  // SHARE HANDLER
  const handleShare = async () => {
    if (!posterUri || !posterRef.current || isSharing) {
      return;
    }
    setIsSharing(true);
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(
          "Sharing Unavailable",
          "Sharing is not supported on this device.",
        );
        return;
      }
      // Capture complete poster
      const localImageUri = await captureRef(posterRef, {
        format: "png",
        quality: 1,
      });

      await Sharing.shareAsync(localImageUri, {
        mimeType: "image/png",
        dialogTitle: `Birthday Poster for ${student.name}`,
      });
    } catch (error: any) {
      console.error("Share Error:", error);

      Alert.alert("Share Failed", error?.message || "Poster sharing failed.");
    } finally {
      setIsSharing(false);
    }
  };

  // POSTER UI
  return (
    <ScrollView
      contentContainerStyle={{
        alignItems: "center",
        paddingBottom: 28,
        gap: 18,
      }}
      className="px-5 py-4 flex-1 bg-slate-100"
      showsVerticalScrollIndicator={false}
    >
      {/* POSTER CONTAINER */}
      <View
        ref={posterRef}
        collapsable={false}
        className="w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden bg-slate-950 border-4 border-white shadow-2xl relative"
      >
        {/* AI BACKGROUND */}
        {posterUri ? (
          <Image
            source={{ uri: posterUri }}
            className="absolute inset-0 w-full h-full"
            resizeMode="cover"
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              opacity: 0.8,
            }}
          />
        ) : (
          <View className="absolute inset-0 bg-slate-950" />
        )}
        {/* DARK OVERLAY */}
        <View className="absolute inset-0 bg-slate-950/35 justify-between p-4">
          {/* COLLEGE HEADER */}
          <View className="items-center pt-6">
            <View className="flex-row items-center justify-center gap-2">
              {/* <Ionicons name="school" size={23} color="#FBBF24" /> */}

              <View className="flex-1">
                <Text className="text-amber-300 font-extrabold text-[11px] tracking-wider text-center uppercase">
                  {student.collegeName}
                </Text>

                <Text className="text-white text-[10px] font-medium text-center mt-1">
                  {student.departmentName}
                </Text>
              </View>
            </View>
          </View>
          {/* STUDENT PROFILE */}
          <View className="items-center my-1">
            {/* STUDENT PHOTO */}
            <View className="w-36 h-36 rounded-full border-4 border-amber-400 overflow-hidden bg-slate-800 items-center justify-center shadow-lg">
              {student.photoUrl ? (
                <Image
                  source={{ uri: student.photoUrl }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="person" size={45} color="#FBBF24" />
              )}
            </View>
            {/* STUDENT NAME */}
            <View className="mt-2.5 px-5 py-1.5 rounded-full bg-amber-400 gap-3">
              <Text className="text-slate-950 font-extrabold text-sm tracking-wide uppercase ">
                {student.name}
              </Text>
            </View>
            {/* YEAR */}
            <View className="mt-3 px-4 py-1 rounded-full bg-slate-900 border border-amber-400">
              <Text className="text-amber-200 font-bold text-xs tracking-widest">
                {student.yearLabel}
              </Text>
            </View>
          </View>
          {/* BIRTHDAY GREETING */}
          <View className="items-center pb-6 gap-2">
            <Text className="text-amber-300 font-extrabold text-2xl tracking-wide text-center">
              Happy Birthday!
            </Text>
            <View className="w-20 h-0.5 bg-amber-400 my-2" />
            <Text className="text-white/95 text-xs text-center leading-5 px-2">
              May this special day bring you joy, good health, and endless
              success.
            </Text>
            <Text className="text-amber-200 text-xs font-semibold text-center mt-2">
              Keep dreaming, keep shining!
            </Text>
            {/* FOOTER */}
            <View className="mt-3 bg-amber-300 border border-amber-400/60 rounded-lg px-5 py-2 items-center">
              <Text className="text-black font-bold text-sm">Best Wishes</Text>
            </View>
          </View>
        </View>
        {/* LOADING OVERLAY */}
        {isGenerating && (
          <View className="absolute inset-0 bg-slate-950/85 items-center justify-center px-6">
            <ActivityIndicator size="large" color="#FBBF24" />
            <Text className="text-white font-bold text-base mt-3 text-center">
              Creating Poster for {student.name}...
            </Text>
            <Text className="text-amber-200/80 text-xs mt-1 text-center">
              Generating celebration background...
            </Text>
          </View>
        )}
      </View>

      {/* REGENERATE BUTTON */}
      <TouchableOpacity
        onPress={generateAiPoster}
        disabled={isGenerating || isSharing}
        activeOpacity={0.85}
        className={`flex-row items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-100 border border-indigo-200 ${
          isGenerating || isSharing ? "opacity-50" : ""
        }`}
      >
        <Ionicons name="sparkles" size={16} color="#4F46E5" />
        <Text className="text-indigo-700 font-bold text-sm">
          {isGenerating ? "Generating..." : "Regenerate AI Poster"}
        </Text>
      </TouchableOpacity>

      {/* DOWNLOAD AND SHARE */}
      <View className="flex-row w-full mt-1">
        {/* DOWNLOAD */}
        <TouchableOpacity
          onPress={handleDownload}
          disabled={isGenerating || isSharing || !posterUri}
          activeOpacity={0.85}
          className={`flex-1 bg-indigo-600 py-4 gap-2 rounded-2xl flex-row items-center justify-center shadow-lg mr-2 ${
            isGenerating || isSharing || !posterUri ? "opacity-60" : ""
          }`}
        >
          <Feather name="download" size={20} color="#FFFFFF" />

          <Text className="text-white font-bold text-base">Download</Text>
        </TouchableOpacity>

        {/* SHARE */}
        <TouchableOpacity
          onPress={handleShare}
          disabled={isGenerating || isSharing || !posterUri}
          activeOpacity={0.85}
          className={`flex-1 bg-white gap-2 py-4 rounded-2xl flex-row items-center justify-center border border-slate-200 shadow-sm ml-2 ${
            isGenerating || isSharing || !posterUri ? "opacity-60" : ""
          }`}
        >
          {isSharing ? (
            <ActivityIndicator size="small" color="#5636E9" />
          ) : (
            <Ionicons
              name="chatbox-ellipses-outline"
              size={20}
              color="#5636E9"
            />
          )}
          <Text className="text-indigo-600 font-bold text-base">
            {isSharing ? "Sharing..." : "Share"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
