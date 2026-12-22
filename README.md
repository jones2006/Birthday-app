# 🎂 Birthday App

**Celebrating every student, every birthday.**

Birthday App is a digital birthday management system developed for the Department of Computer Science and Engineering, PSN College of Engineering and Technology.

The application simplifies student birthday management through automated reminders, personalized birthday poster generation, and a centralized admin dashboard.

## ✨ Features

- **Birthday Dashboard** — View today's birthdays and student statistics.
- **Student Directory** — Browse student records with academic year filters.
- **Birthday Poster Generator** — Generate personalized birthday posters with multiple design templates.
- **Template Shuffle** — Switch between different birthday poster designs.
- **Automated Push Notifications** — Receive birthday reminders based on scheduled notification times, even when the application is closed.
- **Poster Sharing** — Share generated birthday posters through WhatsApp and other supported applications.
- **Secure Authentication** — Staff login with persistent user sessions.
- **Notification Preferences** — Enable or disable birthday notifications.
- **Developer Credits** — Explore project information, contributors, and technologies.

## 🖥️ Admin Dashboard

The web-based admin dashboard provides centralized control over student information and birthday management.

- Add, edit, and delete student records.
- Manage students across all four academic years.
- Import student records using Excel or CSV files.
- Manage student photographs.
- Configure individual birthday notification times.
- View today's birthdays and department statistics.
- Generate and share birthday posters.

## 🛠️ Technology Stack

### Mobile Application

| Technology             | Purpose                              |
| ---------------------- | ------------------------------------ |
| React Native           | Mobile application development       |
| Expo                   | Development and build framework      |
| TypeScript             | Type-safe development                |
| NativeWind             | UI styling                           |
| Expo Router            | File-based navigation                |
| Supabase               | Backend, database and authentication |
| Expo Notifications     | Push notification management         |
| Expo Sharing           | Poster sharing                       |
| React Native View Shot | Poster image generation              |
| AsyncStorage           | Local session persistence            |
| EAS Build              | Android application builds           |

### Admin Dashboard

| Technology    | Purpose                       |
| ------------- | ----------------------------- |
| Next.js       | Full-stack web framework      |
| React         | User interface development    |
| TypeScript    | Type-safe development         |
| Tailwind CSS  | Responsive UI styling         |
| Supabase      | Database and backend services |
| SheetJS       | Excel and CSV data processing |
| html-to-image | Birthday poster generation    |
| Vercel        | Web application deployment    |

### Backend & Notification Infrastructure

- Supabase PostgreSQL Database
- Supabase Authentication
- Row Level Security (RLS)
- Supabase Edge Functions
- PostgreSQL Cron Scheduler
- Expo Push Notification Service
- Firebase Cloud Messaging (FCM)

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Admin Dashboard - Next.js] --> B[Supabase Backend]
    C[Mobile App - React Native] --> B
    B --> D[PostgreSQL Database]
    E[Cron Scheduler] --> F[Supabase Edge Function]
    D --> F
    F --> G[Expo Push Notification Service]
    G --> H[Firebase Cloud Messaging]
    H --> C
    C --> I[Birthday Poster Generator]
    I --> J[WhatsApp and Other Sharing Apps]
```

## 🔔 Automated Birthday Notifications

The notification system uses scheduled backend tasks to deliver birthday reminders without requiring the mobile application to remain open.

1. Student birthday information and notification times are stored in Supabase.
2. A scheduled cron job invokes the Supabase Edge Function every minute.
3. The Edge Function checks for birthdays and scheduled notification times.
4. Notifications are sent to registered devices through the Expo Push Notification Service.
5. Notification logs help prevent duplicate birthday reminders.
6. Staff members can open the application and generate birthday posters for sharing.

All birthday schedules are processed using the Indian Standard Time (IST) timezone.

## 📱 Screenshots

<!-- Add application screenshots here -->
<img width="3479" height="3479" alt="download 1" src="https://github.com/user-attachments/assets/33709387-7053-40fe-b943-024adaa81e5b" />

- Home Dashboard
- Student Directory
- Student Details
- Birthday Poster Generator
- User Profile
- Developer Credits

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Expo CLI
- Supabase account
- Android device or emulator

### Installation

Clone this repository and navigate to the project directory.

Install the required dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root and configure the following variables:

```env
EXPO_PUBLIC_API_URL=your_api_url
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Never expose private service role keys, Firebase service account credentials, or backend secrets in the mobile application or public repository.

### Run the Application

```bash
npx expo start
```

### Project Validation

```bash
npx tsc --noEmit
npx expo-doctor
```

### Build Android APK

Configure EAS Build and the required Firebase credentials before generating the Android application.

```bash
eas build --platform android --profile preview
```

**Note:** Remote push notification functionality requires a compatible native application build and properly configured Firebase credentials. It cannot be fully tested using Expo Go.

## 🔐 Security

- Secure user authentication.
- Environment-based configuration.
- Database access control through Row Level Security.
- Server-side notification processing.
- Registered device management.
- Notification token deactivation during logout.
- Duplicate notification prevention.

Student records and personal information must be handled responsibly and accessed only by authorized users.

## 👨‍💻 Project Contributors

### Jones J

**Mobile App Developer | UI & UX Designer**

Responsible for mobile application development, user interface design, user experience, backend integration, and technical implementation.

### Praveen V

**Digital Marketer | Project Organizer**

Responsible for project organization, coordination, digital marketing, and supporting the successful execution of the project.

## 🙏 Acknowledgements

We express our sincere gratitude to our respected Head of the Department of Computer Science and Engineering for his valuable guidance, continuous encouragement, and support throughout the development of this project.

Thank you, Sir, for providing us with the opportunity to transform our ideas into a meaningful digital solution for our department.

We also extend our appreciation to the faculty members and students of PSN College of Engineering and Technology for their encouragement and support.

## 🏫 Institution

**PSN College of Engineering and Technology**  
Department of Computer Science and Engineering  
Tirunelveli, Tamil Nadu, India.

---

**Designed & Developed with ❤️ by Jones J & Praveen V**

_Making every birthday special through technology._

© 2026 Birthday App.
