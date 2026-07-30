# Learny Labs — Frontend Application

[![Next.js](https://img.shields.io/badge/Next.js-16.2.10-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![CSS Modules](https://img.shields.io/badge/Styling-CSS_Modules-blueviolet?style=flat-square)](https://nextjs.org/docs/app/building-your-application/styling/css-modules)

The **Learny Labs Frontend** is a modern Next.js web application engineered for interactive, real-time AI-powered tutoring. It provides a dynamic digital blackboard, streaming transcript updates over SSE, hands-free voice interaction via Whisper STT, and detailed session archives.

---

## 🌟 Key Features

- **🎨 Interactive Digital Blackboard**: Visual grid component that dynamically renders text notes, diagrams, scientific illustrations (via Wikimedia API), and educational code snippets.
- **⚡ Real-Time SSE Streaming**: Native HTTP streaming integration (`fetch` ReadableStream) for low-latency AI responses and instant visual tool updates.
- **🎙️ Voice Teaching Mode**: Integrated audio recorder capturing user voice prompts, passing them to the Whisper STT backend for seamless hands-free learning.
- **📊 Session Dashboard & Archives**: Browse past learning sessions, inspect archived board notes, revisit conversation transcripts, and view attached learning documents.
- **🔐 Secure Authentication**: Integrated Google OAuth 2.0 and JWT token storage with auto-refresh mechanism.
- **🧩 Strict Separation of Concerns**: Presentational components are cleanly separated from business logic, custom hooks (`useClassroom`, `useAudioRecorder`), and API services.

---

## 🏗️ Technology Stack

| Component | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) |
| **UI Library** | React 19, Lucide React Icons |
| **Language** | TypeScript (Strict mode, no `any`) |
| **Styling** | CSS Modules & Vanilla CSS Tokens |
| **State Management** | React Custom Hooks & Dedicated Service Classes |
| **HTTP & Streaming** | Fetch API with ReadableStream (SSE reader), Axios |
| **Authentication** | `@react-oauth/google` |

---

## 📁 Repository Structure

```
frontend/
├── public/                    # Static assets, branding, and icons
├── src/
│   ├── app/                   # Next.js App Router routes & pages
│   │   ├── (auth)/            # Login & Register pages
│   │   ├── classroom/         # Live classroom page
│   │   ├── dashboard/         # Sessions dashboard
│   │   ├── session-setup/     # Session creation & topic selection
│   │   └── sessions/          # Archived session details page
│   ├── assets/                # Global styles, CSS variables, and fonts
│   ├── core/                  # Architectural core layer
│   │   ├── apis/              # API clients (Auth, Classroom, Sessions, Documents)
│   │   ├── hooks/             # Custom React hooks (useAuth, useClassroom, etc.)
│   │   ├── services/          # Business logic services (ClassroomService, AudioRecorder)
│   │   └── types/             # TypeScript interfaces and domain models
│   └── features/              # Feature-based presentational UI components
│       ├── auth/              # Auth forms & Google OAuth components
│       ├── classroom/         # BlackboardGrid, ClassroomTranscripts, VoiceRecorder
│       ├── session_details/   # Session history display components
│       ├── session_setup/     # Configuration forms for new sessions
│       └── sessions_dashboard/# Session cards & filter controls
├── .env.local                 # Local environment variables
├── next.config.ts             # Next.js configuration
├── tsconfig.json              # TypeScript compiler settings
└── package.json               # Dependencies & build scripts
```

---

## ⚙️ Environment Variables Setup

Create a `.env.local` file in the `frontend/` directory with the following variables:

```env
# Backend API Base URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Google OAuth Client ID
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 18.17 or higher
- **npm** or **pnpm** / **yarn** / **bun**

### Installation & Local Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.local` or set `NEXT_PUBLIC_API_URL` to point to your FastAPI backend server.

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```

5. **Open in Browser**:
   Navigate to [http://localhost:3000](http://localhost:3000) to access the application.

---

## 🛠️ Build & Deployment

To create an optimized production build:

```bash
npm run build
npm run start
```

### Deploying to Vercel

The application is optimized for deployment on [Vercel](https://vercel.com/):

1. Import the repository into your Vercel Dashboard.
2. Set the Root Directory to `frontend`.
3. Configure the `NEXT_PUBLIC_API_URL` environment variable.
4. Deploy!

---

## 📄 License

This project is open-source under the MIT License.
