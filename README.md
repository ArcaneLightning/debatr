# ForensIQ

Practice and analyze speech and debate. Record or upload audio, get targeted feedback, and track progress over time.

## What’s here
- Speech practice with pronunciation/prosody feedback (Azure Speech)
- Basic debate, dashboard, and profile pages
- Supabase auth and storage (audio saved to bucket `user-audio`)
- Next.js App Router setup with a small set of reusable components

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

## Setup
Install dependencies:
```bash
npm install
```

Create `.env.local` with the following variables:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Azure speech (for pronunciation/prosody feedback)
AZURE_SPEECH_KEY=your-azure-speech-key
AZURE_SPEECH_REGION=your-azure-region

# AssemblyAI (for transcription)
ASSEMBLYAI_API_KEY=your-assemblyai-api-key

# Gemini (Google Generative AI) — used in /api/transcribe
GEMINI_API_KEY=your-gemini-api-key

# Optional
OPENAI_API_KEY=your-openai-key
```

Start the dev server:
```bash
npm run dev
```
Then open http://localhost:3000

## API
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

## Project layout (brief)
- `src/app` – pages, layouts, and routes (App Router)
- `src/app/api` – API routes (Azure speech feedback, transcription)
- `src/components` – small UI pieces (`Logo`, `FaviconLogo`, etc.)
- `src/contexts`, `src/hooks` – local state and helpers
- `public/` – static assets (favicons, logos)


## License

MIT — see [LICENSE](./LICENSE).
(not there yet lol)
