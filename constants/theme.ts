export const images = {
  cake: require("@/assets/images/cake.png"),
  notifyill: require("@/assets/images/notifyill.png"),
  profile: require("@/assets/images/profile-img.png"),
};

export const Colors = {
  primary: "#5636E9",
  secondary: "#8065F5",
  background: "#FCF8FF",
  surface: "#FFFFFF",
  textPrimary: "#19163C",
  textSecondary: "#474556",
  birthdayAccent: "#FF9B54",
  border: "#E2E0FF",
};

export interface Student {
  id: string;
  name: string;
  registerNumber: string;
  dob: string;
  year: "2nd Year" | "3rd Year" | "4th Year";
  section: string;
  batch: string;
  department: string;
  isToday: boolean;
  upcomingDate?: string;
  photoUrl: string;
}

export const CURRENT_USER = {
  name: "Dept of CSE",
  role: "Head of the Department",
  avatarUrl: require("@/assets/images/profile-img.png"),
};

export const DUMMY_STUDENTS = [
  {
    id: "1",
    name: "Jones J",
    registerNumber: "22CS101",
    dob: "13 Jun 2006",
    year: "3rd Year",
    section: "Sec A",
    batch: "2021-2025 (Regular)",
    department: "Computer Science",
    isToday: true,
    photoUrl:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400",
  },
  {
    id: "2",
    name: "Praveen V",
    registerNumber: "22CS105",
    dob: "24 Oct 2006",
    year: "2nd Year",
    section: "Sec B",
    batch: "2022-2026 (Regular)",
    department: "Computer Science",
    isToday: true,
    photoUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400",
  },
  {
    id: "3",
    name: "Abdul Ashik",
    registerNumber: "23CS012",
    dob: "24 Oct 2006",
    year: "3rd Year",
    section: "Sec A",
    batch: "2021-2025 (Regular)",
    department: "Computer Science",
    isToday: true,
    photoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
  },
  {
    id: "4",
    name: "Surya Perumal",
    registerNumber: "21CS045",
    dob: "02 Nov 2005",
    year: "4th Year",
    section: "Sec B",
    batch: "2020-2024 (Regular)",
    department: "Computer Science",
    isToday: false,
    upcomingDate: "Nov 02",
    photoUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
  },
];
