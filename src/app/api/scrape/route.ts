import { NextResponse } from 'next/server';

// Helper: simple HTML text extraction
async function scrapeWebsite(url: string): Promise<string> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch URL: ${res.status}`);
    const html = await res.text();
    
    // Very basic text extraction, you can improve with DOM parsing libraries
    const text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                     .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                     .replace(/<\/?[^>]+(>|$)/g, ''); // remove all tags

    return text;
  } catch (err) {
    console.error(err);
    return '';
  }
}

// Use Google's Gemini API to process text into a card
async function generateEvidenceCard(url: string, content: string) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');

  // Initialize the Gemini API with your API key
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  console.log("Gemini initialized with key:", process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `As an expert researcher, analyze the following webpage content and create a structured evidence card.
  URL: ${url}
  Content: ${content}

  Create a comprehensive analysis in the following JSON format:
  {
    "url": "webpage URL",
    "tagline": "a concise one-line summary of the key point",
    "citation": "formal citation of the source",
    "highlights": [
      {
        "text": "important highlighted phrase or quote",
        "excerpt": "surrounding context of the highlight"
      }
    ],
    "full_summary": "detailed summary of the evidence and its significance"
  }

  Ensure the response is valid JSON and includes at least 2-3 key highlights.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating evidence card:', error);
    // Fallback response in case of error
    return {
      url,
      tagline: 'Error processing content',
      citation: url,
      highlights: [
        { text: 'Error', excerpt: 'Failed to process content with Gemini API' }
      ],
      full_summary: 'An error occurred while analyzing this content.',
    };
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url, maxPages = 1, maxDepth = 1 } = body;

    if (!url) {
      return NextResponse.json({ error: 'Missing URL' }, { status: 400 });
    }

    // 1️⃣ Scrape website content
    const content = await scrapeWebsite(url);

    if (!content) {
      return NextResponse.json({ error: 'Failed to scrape content' }, { status: 500 });
    }

    // 2️⃣ Generate evidence card via LLM
    const card = await generateEvidenceCard(url, content);

    // 3️⃣ Return card
    return NextResponse.json({ card });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to generate card', details: err }, { status: 500 });
  }
}
