import { Feather, Ionicons } from "@expo/vector-icons";
import * as MediaLibrary from "expo-media-library/legacy";
import { useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { captureRef } from "react-native-view-shot";
import { posterLayout } from "../../constants/posterLayout";
import { posterTemplates } from "../../constants/posterTemplates";
import {
  getStudentTemplate,
  reshuffleStudentTemplate,
} from "../../utills/templateShuffle";

// ROUTE PARAMS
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

// TEMPLATE TYPE
type PosterTemplate = (typeof posterTemplates)[number];

// GET PARAM VALUE
const getParamValue = (value?: string | string[]): string =>
  Array.isArray(value) ? value[0] || "" : value || "";

// FORMAT ACADEMIC YEAR
const formatAcademicYear = (yearRaw: string): string => {
  const clean = yearRaw.trim().toUpperCase();
  if (["1", "I", "FIRST YEAR", "1ST YEAR", "I YEAR"].includes(clean))
    return "I YEAR";
  if (["2", "II", "SECOND YEAR", "2ND YEAR", "II YEAR"].includes(clean))
    return "II YEAR";
  if (["3", "III", "THIRD YEAR", "3RD YEAR", "III YEAR"].includes(clean))
    return "III YEAR";
  if (["4", "IV", "FOURTH YEAR", "4TH YEAR", "IV YEAR"].includes(clean))
    return "IV YEAR";
  return clean || "STUDENT";
};

export default function BirthdayPosterScreen() {
  const params = useLocalSearchParams<PosterParams>();
  const { width } = useWindowDimensions();
  // STUDENT DETAILS
  const student = {
    id: getParamValue(params.id).trim(),
    name: getParamValue(params.name).trim() || "STUDENT",
    registerNumber: getParamValue(params.register).trim() || "—",
    photoUrl: getParamValue(params.photo).trim(),
    year: formatAcademicYear(getParamValue(params.year)),
  };
  const studentKey = student.id || getParamValue(params.register).trim();
  // POSTER DIMENSIONS - ORIGINAL TEMPLATE RATIO
  const posterWidth = Math.max(1, Math.min(width - 32, 420));
  const posterHeight = posterWidth / posterLayout.aspectRatio;
  const photoSize = posterWidth * posterLayout.photo.size;
  // REF
  const posterRef = useRef<ComponentRef<typeof View>>(null);

  // STATES
  const [selectedTemplate, setSelectedTemplate] =
    useState<PosterTemplate | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [backgroundReady, setBackgroundReady] = useState(false);
  const [photoReady, setPhotoReady] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [templateError, setTemplateError] = useState<string | null>(null);

  // LOAD STUDENT TEMPLATE
  useEffect(() => {
    let active = true;

    const loadTemplate = async () => {
      setIsLoading(true);
      setBackgroundReady(false);
      setSelectedTemplate(null);
      setTemplateError(null);

      try {
        if (!studentKey) {
          throw new Error("Student ID is missing.");
        }

        const template = await getStudentTemplate(studentKey);

        if (active) {
          setSelectedTemplate(template);

          console.log("Assigned Template:", template.id);
        }
      } catch (error: unknown) {
        console.error("Template Error:", error);

        if (active) {
          setTemplateError(
            error instanceof Error
              ? error.message
              : "Unable to load birthday template.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadTemplate();

    return () => {
      active = false;
    };
  }, [studentKey]);

  // RESET PHOTO STATE
  useEffect(() => {
    setPhotoReady(!student.photoUrl);
    setPhotoFailed(false);
  }, [student.photoUrl, studentKey]);

  // BUTTON STATUS
  const isBusy = isSharing || isDownloading || isShuffling;

  const isPosterReady =
    !!selectedTemplate && backgroundReady && photoReady && !isLoading;

  // CAPTURE POSTER
  const capturePoster = async (): Promise<string> => {
    if (!posterRef.current || !isPosterReady) {
      throw new Error("Poster is not ready.");
    }

    return await captureRef(posterRef.current, {
      format: "png",
      quality: 1,
      result: "tmpfile",
      width: posterLayout.exportWidth,
      height: posterLayout.exportHeight,
    });
  };

  // SHUFFLE POSTER TEMPLATE
  const handleReshuffle = async () => {
    if (!studentKey || isBusy || !isPosterReady || posterTemplates.length < 2)
      return;

    setIsShuffling(true);

    try {
      const newTemplate = await reshuffleStudentTemplate(studentKey);

      if (newTemplate.id !== selectedTemplate?.id) {
        setBackgroundReady(false);
        setSelectedTemplate(newTemplate);
      }

      console.log("New Template:", newTemplate.id);
    } catch (error: unknown) {
      console.error("Shuffle Error:", error);

      Alert.alert(
        "Shuffle Failed",
        error instanceof Error
          ? error.message
          : "Unable to shuffle birthday template.",
      );
    } finally {
      setIsShuffling(false);
    }
  };

  // SHARE POSTER
  const handleShare = async () => {
    if (!isPosterReady || isBusy) return;

    setIsSharing(true);

    try {
      const available = await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          "Sharing unavailable",
          "Sharing is not supported on this device.",
        );

        return;
      }

      const imageUri = await capturePoster();

      await Sharing.shareAsync(imageUri, {
        mimeType: "image/png",
        dialogTitle: `Birthday Poster for ${student.name}`,
      });
    } catch (error: unknown) {
      Alert.alert(
        "Share failed",
        error instanceof Error ? error.message : "Unable to share the poster.",
      );
    } finally {
      setIsSharing(false);
    }
  };

  // DOWNLOAD POSTER
  const handleDownload = async () => {
    if (!isPosterReady || isBusy) return;

    setIsDownloading(true);

    try {
      const permission = await MediaLibrary.requestPermissionsAsync(true);

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow permission to save birthday posters.",
        );

        return;
      }

      const imageUri = await capturePoster();

      await MediaLibrary.saveToLibraryAsync(imageUri);

      Alert.alert(
        "Download successful",
        `Birthday poster for ${student.name} saved to your gallery.`,
      );
    } catch (error: unknown) {
      Alert.alert(
        "Download failed",
        error instanceof Error ? error.message : "Unable to save the poster.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  // LOADING SCREEN
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#f1f1f5]">
        <ActivityIndicator size="large" color="#5636E9" />

        <Text className="mt-4 text-sm font-semibold text-slate-600">
          Preparing Birthday Poster...
        </Text>
      </View>
    );
  }

  // ERROR SCREEN
  if (!selectedTemplate || templateError) {
    return (
      <View className="flex-1 items-center justify-center bg-[#f1f1f5] px-6">
        <Ionicons name="image-outline" size={48} color="#94A3B8" />

        <Text className="mt-4 text-center text-base font-semibold text-slate-600">
          {templateError || "Birthday template not available."}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-[#f1f1f5]"
      contentContainerStyle={{
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 32,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* POSTER INFORMATION */}
      <View
        className="mb-4 flex-row items-center justify-between"
        style={{ width: posterWidth }}
      >
        <View>
          <Text className="text-lg font-extrabold text-slate-900">
            Birthday Poster
          </Text>

          <Text className="mt-1 text-xs text-slate-500">
            Personalized student birthday wishes
          </Text>
        </View>
      </View>

      {/* POSTER CONTAINER */}
      <View
        className="overflow-hidden rounded-2xl bg-white"
        style={{
          width: posterWidth,
          elevation: 6,
        }}
      >
        <View
          ref={posterRef}
          collapsable={false}
          style={{
            width: posterWidth,
            height: posterHeight,
            position: "relative",
            overflow: "hidden",
            backgroundColor: "#FFFFFF",
          }}
        >
          {/* FIXED TEMPLATE BACKGROUND */}
          <Image
            key={selectedTemplate.id}
            source={selectedTemplate.image}
            resizeMode="stretch"
            onLoad={() => setBackgroundReady(true)}
            onError={() => {
              setBackgroundReady(false);
              setTemplateError("Unable to load template image.");
            }}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
            }}
          />

          {/* STUDENT PHOTO: clip the lower edge behind the printed banner */}
          <View
            style={{
              position: "absolute",
              top: posterHeight * posterLayout.photo.top,
              left: posterWidth * posterLayout.photo.left,
              width: photoSize,
              height:
                posterHeight *
                (posterLayout.photo.clipBottom - posterLayout.photo.top),
              overflow: "hidden",
            }}
          >
            <View
              className="items-center justify-center overflow-hidden"
              style={{
                width: photoSize,
                height: photoSize,
                borderRadius: photoSize / 2,
              }}
            >
              {student.photoUrl && !photoFailed ? (
                <Image
                  key={student.photoUrl}
                  source={{ uri: student.photoUrl }}
                  resizeMode="cover"
                  onLoad={() => setPhotoReady(true)}
                  onError={() => {
                    setPhotoFailed(true);
                    setPhotoReady(true);
                  }}
                  style={{ width: "100%", height: "100%" }}
                />
              ) : (
                <Ionicons
                  name="person"
                  size={photoSize * 0.45}
                  color="#88764E"
                />
              )}
            </View>
          </View>

          {/* STUDENT NAME AND ACADEMIC YEAR */}
          {(
            [
              { key: "name", value: student.name, layout: posterLayout.name },
              { key: "year", value: student.year, layout: posterLayout.year },
            ] as const
          ).map(({ key, value, layout }) => (
            <View
              key={key}
              className="absolute items-center justify-center"
              style={{
                top: posterHeight * layout.top,
                left: posterWidth * layout.left,
                width: posterWidth * layout.width,
                height: posterHeight * layout.height,
              }}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.5}
                allowFontScaling={false}
                className="text-center font-extrabold uppercase"
                style={{
                  width: "100%",
                  color: layout.color,
                  fontSize: posterWidth * layout.fontSize,
                  includeFontPadding: false,
                }}
              >
                {value}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* TEMPLATE INFORMATION */}
      <View className="mt-4 flex-row items-center gap-2">
        <Ionicons name="shuffle-outline" size={16} color="#64748B" />

        <Text className="text-xs font-medium text-slate-500">
          Randomly assigned from {posterTemplates.length} templates
        </Text>
      </View>

      {/* SHUFFLE TEMPLATE BUTTON */}
      <TouchableOpacity
        onPress={handleReshuffle}
        disabled={isBusy || !isPosterReady || posterTemplates.length < 2}
        activeOpacity={0.85}
        className={`mt-4 flex-row items-center justify-center gap-2 rounded-full border border-indigo-200 bg-indigo-100 px-6 py-3 ${
          isBusy || !isPosterReady || posterTemplates.length < 2
            ? "opacity-50"
            : ""
        }`}
      >
        {isShuffling ? (
          <ActivityIndicator size="small" color="#5636E9" />
        ) : (
          <Ionicons name="shuffle" size={21} color="#5636E9" />
        )}
        <Text className="text-sm font-bold text-[#5636E9]">
          {isShuffling ? "Shuffling..." : "Shuffle Template"}
        </Text>
      </TouchableOpacity>

      {/* ACTION BUTTONS */}
      <View className="mt-5 flex-row gap-3" style={{ width: posterWidth }}>
        {/* DOWNLOAD BUTTON */}
        <TouchableOpacity
          onPress={handleDownload}
          disabled={isBusy || !isPosterReady}
          activeOpacity={0.85}
          className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-[#5636E9] py-4 ${
            isBusy || !isPosterReady ? "opacity-50" : ""
          }`}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Feather name="download" size={19} color="#FFFFFF" />
          )}

          <Text className="text-sm font-bold text-white">
            {isDownloading ? "Saving..." : "Download"}
          </Text>
        </TouchableOpacity>

        {/* SHARE BUTTON */}
        <TouchableOpacity
          onPress={handleShare}
          disabled={isBusy || !isPosterReady}
          activeOpacity={0.85}
          className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-indigo-200 bg-white py-4 ${
            isBusy || !isPosterReady ? "opacity-50" : ""
          }`}
        >
          {isSharing ? (
            <ActivityIndicator size="small" color="#5636E9" />
          ) : (
            <Feather name="share-2" size={19} color="#5636E9" />
          )}

          <Text className="text-sm font-bold text-[#5636E9]">
            {isSharing ? "Sharing..." : "Share"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
