# Link
https://forens-iq-8ecg.vercel.app/

# Debatr

Practice and analyze speech and debate. Record or upload audio, get targeted feedback, and track progress over time.

## Features

### 🎤 Speech Practice & Analysis
- **Real-time Recording**: Record speeches directly in the browser with visual feedback
- **Audio Upload**: Upload existing audio files for analysis (MP3, WAV, etc.)
- **Speech Analysis**: Delivery metrics from our custom Flask analyzer that measures words per minute, filler word rate per 100 words, long pause counts, pitch variability (scored 1–10 based on standard deviation), and an adaptive slurred-speech score using MFCC analysis.
- **Multiple Practice Modes**: 
  - Free Speech (open-ended practice)
  - Topic-based Practice (predefined topics)
  - Custom Topic Practice (user-defined topics)
- **Audio Processing**: Automatic conversion and optimization using FFmpeg
- **Practice History**: Track all practice sessions with detailed feedback

### 🗣️ Debate System
- **Debate Rooms**: Create and join debate rooms with custom topics
- **AI Debate Mode**: Practice against AI opponents with different difficulty levels
- **Real-time Participation**: Live debate sessions with multiple participants
- **Debate Statistics**: Track wins, participation, and performance metrics
- **Room Management**: Public/private rooms with participant limits

### 📊 Analytics & Progress Tracking
- **Performance Dashboard**: Comprehensive overview of speech and debate statistics
- **Weekly Goals**: Set and track weekly practice goals
- **Progress Visualization**: Charts and graphs showing improvement over time
- **Skill Breakdown**: Detailed analysis of different speaking skills
- **Achievement System**: Badges and milestones for progress tracking

### 👤 User Management
- **Authentication**: Secure sign-up and sign-in with Supabase Auth
- **Google OAuth**: One-click sign-in with Google accounts
- **User Profiles**: Customizable profiles with bio, preferences, and statistics
- **Progress Tracking**: Individual user statistics and improvement tracking
- **Settings Management**: Customizable preferences and notification settings

### 🔧 Technical Features
- **Real-time Transcription**: Speech-to-text using AssemblyAI
- **AI Analysis**: Content analysis and feedback using Google Gemini
- **Audio Storage**: Secure audio file storage with Supabase Storage
- **Responsive Design**: Mobile-friendly interface with modern UI
- **Real-time Updates**: Live data updates and notifications
- **Audio Microservice**: Deliver Metrics

## What's here
- Speech practice with pronunciation/prosody feedback
- Debate system with AI opponents and room management
- Comprehensive dashboard and analytics
- User profiles and progress tracking
- Supabase auth and storage (audio saved to bucket `user-audio`)
- Next.js App Router setup with reusable components

## Tech stack
- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS, Framer Motion
- Supabase (Auth + Storage)
- Azure Cognitive Services Speech SDK for pronunciation assessment
- AssemblyAI for transcription
- Gemini (Google Generative AI) for transcript analysis and scoring
- OpenAI (optional) for future features

## Requirements
- Node.js 18+
- FFmpeg installed and available on PATH (used by `fluent-ffmpeg`)

Ubuntu example:
```bash
sudo apt update && sudo apt install -y ffmpeg
```

## Quick Start

### Prerequisites
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **FFmpeg** - Required for audio processing
  - **Ubuntu/Debian**: `sudo apt update && sudo apt install -y ffmpeg`
  - **macOS**: `brew install ffmpeg`
  - **Windows**: [Download from ffmpeg.org](https://ffmpeg.org/download.html) and add to PATH

### 1. Clone and Install
```bash
git clone <repository-url>
cd cursor-speech
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory (you can copy from `env.template`):

```bash
cp env.template .env.local
```

Then fill in the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Google OAuth (for Google Sign-In)
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=your-google-client-secret

# Azure Speech Services (for pronunciation/prosody feedback)
AZURE_SPEECH_KEY=your-azure-speech-key
AZURE_SPEECH_REGION=your-azure-region

# AssemblyAI (for transcription)
ASSEMBLYAI_API_KEY=your-assemblyai-api-key

# Gemini (Google Generative AI) — used in /api/transcribe
GEMINI_API_KEY=your-gemini-api-key

# Optional
OPENAI_API_KEY=your-openai-key
```

> 📖 **For Google OAuth setup**, see the detailed guide in `GOOGLE_OAUTH_SETUP.md` or the quick start in `QUICKSTART_GOOGLE_OAUTH.md`

**Required API Keys:**
- **Supabase**: Create a project at [supabase.com](https://supabase.com) and get your URL and keys
- **Google OAuth** (Optional but recommended): Set up at [Google Cloud Console](https://console.cloud.google.com/apis/credentials) - see `GOOGLE_OAUTH_SETUP.md`
- **Azure Speech**: Get your key and region from [Azure Portal](https://portal.azure.com)
- **AssemblyAI**: Sign up at [assemblyai.com](https://assemblyai.com) for transcription
- **Gemini**: Get your API key from [Google AI Studio](https://aistudio.google.com)

### 3. Database Setup (Optional)
If you want to run the database locally with Supabase CLI:
```bash
# Install Supabase CLI (if not already installed)
npm install -g supabase

# Start local Supabase instance
supabase start

# Run migrations
supabase db reset
```

### 4. Run the Application
```bash
# Development server
npm run dev

# Or build and run production
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Development vs Production

**Development Mode (`npm run dev`):**
- Hot reloading enabled
- Detailed error messages
- Uses `.env.local` for environment variables
- Runs on port 3000 by default

**Production Mode (`npm run build && npm start`):**
- Optimized build
- Runs on port 3000 by default (configurable with `PORT` env var)
- Requires all environment variables to be set
- Better performance but no hot reloading

### 5. Verify Installation
- The app should load without errors
- You should see the ForensIQ interface
- Check browser console for any missing environment variable warnings

**Optional: Verify Google OAuth Setup**
```bash
# Run the verification script
./verify-google-oauth.sh
```

## Troubleshooting

### Common Issues

**FFmpeg not found:**
```bash
# Check if FFmpeg is installed
ffmpeg -version

# If not found, install it (see Prerequisites section)
```

**Environment variables not loading:**
- Ensure `.env.local` is in the root directory (same level as `package.json`)
- Restart the development server after adding environment variables
- Check for typos in variable names (they must match exactly)

**Supabase connection issues:**
- Verify your Supabase URL and keys are correct
- Check if your Supabase project is active
- Ensure RLS (Row Level Security) policies are set up if needed

**Audio processing errors:**
- Verify FFmpeg is installed and accessible from command line
- Check that audio files are in supported formats (MP3, WAV, etc.)
- Ensure sufficient disk space for temporary audio processing

**Build errors:**
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Try building again
npm run build
```

## Pages & Routes

### Public Pages
- **`/`** - Landing page with feature overview and pricing
- **`/signin`** - User authentication (sign in)
- **`/signup`** - User registration (sign up)

### Protected Pages (Require Authentication)
- **`/dashboard`** - Main dashboard with statistics and quick actions
- **`/practice`** - Speech practice with recording and analysis
- **`/debate`** - Debate rooms and AI debate practice
- **`/analytics`** - Detailed performance analytics and progress tracking
- **`/profile`** - User profile management and settings

### API Endpoints
- **`/api/azure-speech-feedback`** - Azure Speech Services integration for pronunciation analysis
- **`/api/transcribe`** - AssemblyAI transcription and Gemini analysis
- **`/api/auth/callback`** - OAuth callback handler for Google Sign-In

## API Documentation

### POST `/api/azure-speech-feedback`
Input (JSON):
```json
{ "audioUrl": "https://.../user-audio/your-file.mp3", "userId": "uuid", "referenceText": "optional" }
```
Notes:
- The route will try Supabase Storage first (bucket `user-audio`) using `SUPABASE_SERVICE_ROLE_KEY`, then fall back to fetching `audioUrl` directly if public.
- MP3 is converted to 16kHz mono WAV with FFmpeg before assessment.

Response (abridged):
```json
{
  "pronunciationFeedback": { "NBest": [{ "Words": [...] }], "PronunciationAssessment": { ... } },
  "recognizedText": "...",
  "audioUrl": "..."
}
```

### Other routes
- POST `/api/transcribe`
  - Body: `{ audioUrl: string, userId: string, type?: "speech"|"debate", topic?: string }`
  - Flow:
    - Transcribes `audioUrl` via AssemblyAI
    - Analyzes the transcript with Gemini (model: `gemini-2.5-pro`) and returns structured scores plus freeform analysis text if present
    - Uploads the transcript `.txt` to Supabase Storage (bucket `user-audio`) and returns a public URL
    - Updates `dashboard`, `analytics`, and `profile` tables with session stats
  - Returns (abridged):
    ```json
    {
      "transcription": { ... },
      "transcriptionUrl": "https://...",
      "audioUrl": "...",
      "geminiFeedback": { /* parsed JSON with scores & suggestions, or error */ },
      "geminiAnalysisText": "optional long-form analysis"
    }
    ```

## Database Schema

### Core Tables
- **`practice`** - Speech practice sessions with audio URLs and feedback
- **`debate`** - Debate rooms and sessions with participant data
- **`dashboard`** - User dashboard statistics and weekly goals
- **`analytics`** - Performance data, progress tracking, and achievements
- **`profile`** - User profiles with preferences, stats, and notifications

### Key Features
- **Automatic User Setup**: New users get default profile, dashboard, and analytics records
- **Real-time Stats**: Practice and debate data automatically updates user statistics
- **JSONB Storage**: Flexible data storage for complex objects like feedback and preferences
- **Row Level Security**: Secure data access based on user authentication

## Project Structure
- `src/app` – pages, layouts, and routes (App Router)
- `src/app/api` – API routes (Azure speech feedback, transcription)
- `src/components` – reusable UI components (`Logo`, `FaviconLogo`, etc.)
- `src/contexts` – React contexts (Auth, etc.)
- `src/hooks` – custom hooks for data management and state
- `supabase/` – database migrations and configuration
- `public/` – static assets (favicons, logos)


## License

MIT — see [LICENSE](./LICENSE).
(not there yet lol)
