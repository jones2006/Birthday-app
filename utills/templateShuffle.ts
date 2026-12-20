import AsyncStorage from "@react-native-async-storage/async-storage";
import { posterTemplates } from "../constants/posterTemplates";

const STORAGE_KEY = "birthday_template_shuffle";

type ShuffleState = {
  remainingIds: number[];
  assignedTemplates: Record<string, number>;
  availableIds: number[];
};

// FISHER-YATES SHUFFLE
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

// CREATE INITIAL STATE
const createInitialState = (): ShuffleState => {
  const ids = posterTemplates.map((template) => template.id);

  return {
    remainingIds: shuffleArray(ids),
    assignedTemplates: {},
    availableIds: ids,
  };
};

// LOAD SAVED STATE
const loadShuffleState = async (): Promise<ShuffleState> => {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return createInitialState();
  }

  let state: ShuffleState;

  try {
    state = JSON.parse(saved);
  } catch {
    return createInitialState();
  }

  const currentIds = posterTemplates.map((template) => template.id);

  // DETECT NEW TEMPLATES
  const newIds = currentIds.filter((id) => !state.availableIds.includes(id));

  // REMOVE DELETED TEMPLATES
  state.remainingIds = state.remainingIds.filter((id) =>
    currentIds.includes(id),
  );

  // ADD NEW TEMPLATES TO SHUFFLE
  if (newIds.length > 0) {
    state.remainingIds = shuffleArray([...state.remainingIds, ...newIds]);
  }

  state.availableIds = currentIds;

  return state;
};

// SAVE STATE
const saveShuffleState = async (state: ShuffleState): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

// GET CURRENT YEAR IN IST
const getCurrentYear = (): string => {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
  }).format(new Date());
};

// SERIALIZE TEMPLATE ASSIGNMENTS
let queue: Promise<unknown> = Promise.resolve();

const runSequentially = <T>(task: () => Promise<T>): Promise<T> => {
  const result = queue.then(task);

  queue = result.catch(() => undefined);

  return result;
};

// GET STUDENT TEMPLATE
export const getStudentTemplate = (studentId: string) =>
  runSequentially(async () => {
    if (!studentId.trim()) {
      throw new Error("Student ID is required.");
    }

    if (posterTemplates.length === 0) {
      throw new Error("No poster templates available.");
    }

    const state = await loadShuffleState();

    // UNIQUE STUDENT + BIRTHDAY YEAR
    const studentKey = `${studentId}_${getCurrentYear()}`;

    // CHECK EXISTING ASSIGNMENT
    const existingId = state.assignedTemplates[studentKey];

    const existingTemplate = posterTemplates.find(
      (template) => template.id === existingId,
    );

    if (existingTemplate) {
      return existingTemplate;
    }

    // RESHUFFLE WHEN ALL TEMPLATES ARE USED
    if (state.remainingIds.length === 0) {
      state.remainingIds = shuffleArray(
        posterTemplates.map((template) => template.id),
      );
    }

    // SELECT NEXT TEMPLATE
    const selectedId = state.remainingIds.shift();

    const selectedTemplate = posterTemplates.find(
      (template) => template.id === selectedId,
    );

    if (!selectedTemplate) {
      throw new Error("Template not found.");
    }

    // SAVE STUDENT ASSIGNMENT
    state.assignedTemplates[studentKey] = selectedTemplate.id;

    await saveShuffleState(state);

    return selectedTemplate;
  });

// RESET TEMPLATE SHUFFLE
export const resetTemplateShuffle = () =>
  runSequentially(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
  });

// RESHUFFLE STUDENT TEMPLATE
export const reshuffleStudentTemplate = (studentId: string) =>
  runSequentially(async () => {
    if (!studentId.trim()) {
      throw new Error("Student ID is required.");
    }

    if (posterTemplates.length < 2) {
      throw new Error("At least two templates are required.");
    }

    const state = await loadShuffleState();

    const studentKey = `${studentId}_${getCurrentYear()}`;

    const currentId = state.assignedTemplates[studentKey];

    // EXCLUDE CURRENT TEMPLATE
    let availableIds = state.remainingIds.filter((id) => id !== currentId);

    // START NEW SHUFFLE CYCLE IF REQUIRED
    if (availableIds.length === 0) {
      state.remainingIds = shuffleArray(
        posterTemplates.map((template) => template.id),
      );

      availableIds = state.remainingIds.filter((id) => id !== currentId);
    }

    // SELECT RANDOM TEMPLATE
    const randomIndex = Math.floor(Math.random() * availableIds.length);

    const selectedId = availableIds[randomIndex];

    const selectedTemplate = posterTemplates.find(
      (template) => template.id === selectedId,
    );

    if (!selectedTemplate) {
      throw new Error("Template not found.");
    }

    // REMOVE SELECTED TEMPLATE FROM CURRENT CYCLE
    state.remainingIds = state.remainingIds.filter((id) => id !== selectedId);

    // UPDATE STUDENT ASSIGNMENT
    state.assignedTemplates[studentKey] = selectedTemplate.id;

    await saveShuffleState(state);

    return selectedTemplate;
  });
