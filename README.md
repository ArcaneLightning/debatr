# ForensIQ

AI-powered Speech & Debate Practice Platform

---

## Overview
ForensIQ is a modern web application that helps users master the art of speech and debate. Powered by AI, it provides real-time feedback, analytics, and a suite of tools for individuals and teams to improve their communication skills.

- Practice speeches and debates with instant AI analysis
- Track progress with advanced analytics
- Collaborate in teams and manage profiles
- Secure authentication and user management

---

## Features

- 🎤 **Speech Practice**: Upload or record speeches, get instant feedback
- 🗣️ **Debate Mode**: Engage in AI-powered debates
- 📊 **Analytics Dashboard**: Visualize your progress and improvement
- 🏆 **Achievements & Goals**: Set targets and unlock achievements
- 👥 **Team Collaboration**: Work with others, manage team profiles
- 🔒 **Authentication**: Secure login with Supabase

---

## Tech Stack

- **Framework**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS, Framer Motion
- **State Management**: Zustand, React Context
- **Backend/DB**: Supabase (auth, storage, database)
- **AI/ML**: OpenAI, AssemblyAI (speech-to-text)
- **Other**: JSZip, React Dropzone

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Configure Environment

Create a `.env.local` file with your Supabase and OpenAI credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-key
```

### Azure Speech Service Setup

To enable advanced speech delivery feedback, set up Azure Speech Service:

1. Create a Speech resource in the [Azure Portal](https://portal.azure.com/).
2. Add these to your `.env.local`:

```
AZURE_SPEECH_KEY=your-azure-speech-key
AZURE_SPEECH_REGION=your-azure-region
```

The API endpoint `/api/azure-speech-feedback` accepts POST requests with `{ audioUrl, userId, referenceText? }` and returns pronunciation and prosody feedback.

### 3. Run the App

```bash
npm run dev
# or
yarn dev
```

Visit [http://localhost:3000](http://localhost:3000) to get started.

---

## Usage

- Sign up or sign in to access all features
- Navigate to Practice, Debate, Analytics, or Dashboard from the navbar
- Upload or record audio for speech analysis
- View feedback, stats, and track your improvement
- Manage your profile and team settings

---

## Project Structure

- `src/app/` — Main app pages and routes
- `src/components/` — Reusable UI components
- `src/contexts/` — React context providers (e.g., Auth)
- `src/hooks/` — Custom hooks for data and logic
- `src/lib/` — Utility libraries (e.g., Supabase client)
- `src/app/api/` — API routes (e.g., transcription)

---

## Contributing

1. Fork the repo
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Push to your branch and open a Pull Request

---

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
