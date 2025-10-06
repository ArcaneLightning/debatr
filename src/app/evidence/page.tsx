'use client';

import { useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';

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

    const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!searchPrompt.trim()) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`https://www.googleapis.com/customsearch/v1?key=AIzaSyAcyxrxNA1Bd66SRi3CiA3W_icHCTegAHY&cx=b5cee4dc2f66b4bd4&q=${encodeURIComponent(searchPrompt)}`);
            const data = await response.json();
            console.log(data);
            if (!response.ok) {
                throw new Error(data.error?.message || 'Failed to fetch search results');
            }

            setSearchResults(data.items || []);
            
            // Add search information to the state if needed
            console.log(`Found ${data.searchInformation.totalResults} results in ${data.searchInformation.searchTime} seconds`);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
            setError(errorMessage);
            setSearchResults([]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gray-900 text-white">
                <div className="container mx-auto p-6">
                    <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Evidence Search
                    </h1>
                    <p className="text-gray-400 mb-8">Search for evidence to support your arguments</p>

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

                        {error && (
                            <div className="text-red-400 mb-4 p-4 bg-red-900/20 rounded-lg">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            {searchResults.map((result) => (
                                <div key={result.link} className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors">
                                    <a 
                                        href={result.link} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="block"
                                    >
                                        <h3 className="text-lg font-semibold text-blue-400 mb-2">
                                            {result.title}
                                        </h3>
                                        <p className="text-gray-300 text-sm mb-2">
                                            {result.htmlSnippet ? (
                                                <span dangerouslySetInnerHTML={{ __html: result.htmlSnippet }} />
                                            ) : result.snippet || 'No description available'}
                                        </p>
                                        <div className="flex items-center gap-2 text-gray-400 text-xs">
                                            {result.displayLink && (
                                                <span className="bg-gray-800 px-2 py-1 rounded">
                                                    {result.displayLink}
                                                </span>
                                            )}
                                            <span>{result.link}</span>
                                        </div>
                                    </a>
                                </div>
                            ))}
                            {searchResults.length === 0 && !isLoading && !error && (
                                <p className="text-gray-400 text-center py-4">
                                    No results to display. Try searching for something!
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}