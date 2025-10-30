'use client';

import { useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: 'AIzaSyDjHbyTChreFsn4VtMg6bxW4zGIlErgpwg' });

interface SearchResult {
  kind: string;
  title: string;
  htmlTitle: string;
  link: string;
  displayLink: string;
  snippet: string;
  htmlSnippet: string;
}

export default function EvidencePage() {
  const [searchPrompt, setSearchPrompt] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedCard, setSelectedCard] = useState<{ tagline: string; evidenceHTML: string; citation: string} | null>(null);
  const [generatingLink, setGeneratingLink] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'copied'>('idle');

  // ----- Search Google -----
  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchPrompt.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://www.googleapis.com/customsearch/v1?key=AIzaSyAcyxrxNA1Bd66SRi3CiA3W_icHCTegAHY&cx=b5cee4dc2f66b4bd4&q=${encodeURIComponent(searchPrompt)}`
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch search results');
      setSearchResults(data.items || []);
      console.log(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  // ----- Scrape visible page text (for demo) -----
  const scrapePlainText = async (url: string) => {
    try {
      if (typeof document === 'undefined') return '';
      const text = document.body.innerText || '';
      return text.replace(/\s+/g, ' ').trim().slice(0, 8000);
    } catch (err) {
      console.error('Scrape error', err);
      return '';
    }
  };

  // ----- Extract JSON from LLM response safely -----
  const extractJSON = (text: string) => {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  };

  // ----- Call Gemini -----
  const generateWithLLM = async (text: string, prompt: string) => {
const systemMessage = `You are a debate evidence cutter. Given raw text from a webpage and a topic prompt, produce:

- A one-sentence tagline summarizing the claim
- Two concise, readable paragraphs of evidence (cut cleanly from the text)
- A list of key phrases to highlight (just words, no formatting)

Respond **only in JSON** and wrap it in triple backticks like this:

\`\`\`json
{
  "tagline": "The opening of high-speed rail improves air quality in China",
  "evidence": "This study aims to investigate the effects and mechanisms of the opening of HSR on air quality in China. The Difference-in-Difference-in-Differences estimation approaches are used to explore the cases of 271 cities during 2007–2016. Results are presented as follows. The opening of HSR has generally improved the air quality significantly. Compared with cities with no HSR, the PM2.5 concentration in cities with HSR has been lowered by 3.5%. From a dynamic perspective, the pollution inhibition effects of HSR start in the first and second years after the opening. Heterogeneity analysis shows that the air quality of cities with HSR affected by the Ten Clauses by The State Council is significantly improved. Mechanism analysis shows that the opening of HSR has affected the PM2.5 concentration through three ways: the substitution effect on traditional means of transportation, the optimisation of industrial structure and the influence of technological progress.",
  "highlights": [
    "This study aims to investigate the effects and mechanisms of the opening of HSR on air quality in China",
    "Compared with cities with no HSR, the PM2.5 concentration in cities with HSR has been lowered by 3.5%",
    "Mechanism analysis shows that the opening of HSR has affected the PM2.5 concentration through three ways: the substitution effect on traditional means of transportation, the optimisation of industrial structure and the influence of technological progress"
  ]
}
\`\`\`

**Instructions for the AI:**
- Only return JSON like above.
- You must ONLY respond with the evidence being exactly how it is from the text with formatting, no rewording
- Ensure the highlights are clear and understandable when read aloud.
- The evidence paragraphs should flow naturally and be concise.
- Never include explanations outside of the JSON.`;


    const userMessage = `Prompt: ${prompt}\n\nWebpage text:\n${text}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemMessage + '\n' + userMessage,
    });

    const data = response.text.trim();
    const parsed = extractJSON(data);
    console.log(data);
    if (!parsed) {
      console.warn('Non-JSON response:', data);
      return null;
    }
    return parsed;
  };

  // ----- Generate AI Cut Card -----
  const generateCutCard = async (result: SearchResult) => {
    setIsLoading(true);
    setGeneratingLink(result.link);
    setError('');
    try {
      const scrapedText = await scrapePlainText(result.link);
      if (!scrapedText) throw new Error('Failed to scrape text.');

      const llmOutput = await generateWithLLM(scrapedText, searchPrompt);
      if (!llmOutput) throw new Error('LLM failed to generate evidence.');

      let evidenceHTML = llmOutput.evidence;
      llmOutput.highlights.forEach((word: string) => {
        const regex = new RegExp(`(${word})`, 'gi');
        evidenceHTML = evidenceHTML.replace(regex, '<mark style="background-color:#fef08a; color:black; font-weight:600; padding:0 2px; border-radius:2px;">$1</mark>');

      });
      const cit = '[' + result.title + ' | ' + result.link + ']';
      setSelectedCard({
        tagline: llmOutput.tagline,
        evidenceHTML,
        citation: cit,
      });
    } catch (err) {
      console.error(err);
      setError('Error generating cut card.');
    } finally {
      setIsLoading(false);
      setGeneratingLink(null);
    }
  };

  // ----- Copy cut card -----
  const copyCard = () => {
    if (!selectedCard) return;
    setCopyStatus('copying');
    const temp = document.createElement('div');
    temp.contentEditable = 'true';
    temp.innerHTML = `
  <div style="background-color:white; color:black; padding:12px; border-radius:8px;">
    <h3>${selectedCard.tagline}</h3>
    <p style="font-style:italic; color:gray;">${selectedCard.citation}</p>
    <p>${selectedCard.evidenceHTML}</p>
  </div>`;
    document.body.appendChild(temp);
    const range = document.createRange();
    range.selectNodeContents(temp);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    document.execCommand('copy');
    sel?.removeAllRanges();
    document.body.removeChild(temp);
    setCopyStatus('copied');
    // revert to idle after a short delay so the user sees the confirmation
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  // ----- Render -----
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="container mx-auto p-6">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Evidence Search
          </h1>
          <p className="text-gray-400 mb-8">Search for evidence to support your arguments</p>

            {selectedCard && (
            <div className="bg-white text-black rounded-lg p-4 mt-8 border border-gray-300 mb-8">
                <h3 className="text-lg font-bold mb-2">{selectedCard.tagline}</h3>
                <p className="text-sm text-gray-600 mt-3 italic">
                {selectedCard.citation}
                </p>
                <p dangerouslySetInnerHTML={{ __html: selectedCard.evidenceHTML }} />

                <button
                className={`mt-4 px-4 py-2 rounded font-semibold transition-colors text-white ${copyStatus === 'copying' ? 'bg-yellow-500 hover:bg-yellow-500' : copyStatus === 'copied' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-500 hover:bg-blue-600'}`}
                onClick={copyCard}
                disabled={isLoading || copyStatus === 'copying'}
                >
                {copyStatus === 'copying' ? (
                  <span className="flex items-center">
                    <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Copying...
                  </span>
                ) : copyStatus === 'copied' ? (
                  'Copied!'
                ) : (
                  'Copy Cut Card'
                )}
                </button>
            </div>
            )}

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
            <form onSubmit={handleSearch} className="mb-8">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={searchPrompt}
                  onChange={(e) => setSearchPrompt(e.target.value)}
                  placeholder="Enter your search prompt..."
                  className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Searching...' : 'Search'}
                </button>
              </div>
            </form>

            {error && <div className="text-red-400 mb-4 p-4 bg-red-900/20 rounded-lg">{error}</div>}

            <div className="space-y-4">
              {searchResults.map((result) => (
                <div
                  key={result.link}
                  className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors"
                >
                  <a href={result.link} target="_blank" rel="noopener noreferrer" className="block">
                    <h3 className="text-lg font-semibold text-blue-400 mb-2">{result.title}</h3>
                    <p className="text-gray-300 text-sm mb-2">
                      {result.htmlSnippet ? (
                        <span dangerouslySetInnerHTML={{ __html: result.htmlSnippet }} />
                      ) : result.snippet || 'No description available'}
                    </p>
                    <div className="flex items-center gap-2 text-gray-400 text-xs">
                      {result.displayLink && (
                        <span className="bg-gray-800 px-2 py-1 rounded">{result.displayLink}</span>
                      )}
                      <span>{result.link}</span>
                    </div>
                  </a>
                  <button
                    className={`mt-2 px-4 py-1 rounded font-semibold transition-colors ${generatingLink === result.link ? 'bg-yellow-500 hover:bg-yellow-500' : 'bg-green-500 hover:bg-green-600'}`}
                    onClick={() => generateCutCard(result)}
                    disabled={isLoading || generatingLink === result.link}
                    aria-pressed={generatingLink === result.link}
                  >
                    {generatingLink === result.link ? (
                      <span className="flex items-center">
                        <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Generating...
                      </span>
                    ) : (
                      'Generate with AI'
                    )}
                  </button>
                </div>
              ))}
            </div>


          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
