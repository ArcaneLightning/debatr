import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from "@google/generative-ai";

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const bucket = 'user-audio'; // Change if bucket is different

export async function POST(req: NextRequest) {
  console.log('POST /api/transcribe called');
  try {
    // Parse JSON body for audioUrl (Supabase Storage path) and userId
    const body = await req.json();
    console.log('Request body:', body);
    const { audioUrl, userId, type, topic } = body;
    if (!audioUrl || !userId) {
      console.error('Missing audioUrl or userId');
      return NextResponse.json({ error: 'audioUrl and userId are required' }, { status: 400 });
    }

    // Fetch user profile for context
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    let userProfile = null;
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profile')
        .select('name, bio')
        .eq('user_id', userId)
        .single();
      if (!profileError && profileData) {
        userProfile = profileData;
      }
    } catch (e) {
      // Ignore profile fetch errors, fallback to defaults
    }
    const speakerName = userProfile?.name || 'Unknown Speaker';
    const speakerDesc = userProfile?.bio || 'No description available.';
    const topicText = topic || 'Unknown Topic';

    // --- AssemblyAI Transcription ---
    const transcriptRes = await fetch('https://api.assemblyai.com/v2/transcript', {
      method: 'POST',
      headers: {
        'authorization': process.env.ASSEMBLYAI_API_KEY!,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        audio_url: audioUrl,
        speaker_labels: true
      }),
    });
    console.log('AssemblyAI transcriptRes.ok:', transcriptRes.ok);
    if (!transcriptRes.ok) {
      const err = await transcriptRes.text();
      console.error('AssemblyAI transcription failed:', err);
      return NextResponse.json({ error: 'AssemblyAI transcription failed: ' + err }, { status: 500 });
    }
    const transcriptData = await transcriptRes.json();
    console.log('AssemblyAI transcriptData:', transcriptData);
    const transcriptId = transcriptData.id;

    // Poll for completion
    let status = transcriptData.status;
    let pollResult = transcriptData;
    while (status !== 'completed' && status !== 'error') {
      await new Promise(res => setTimeout(res, 2000));
      const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
        headers: { 'authorization': process.env.ASSEMBLYAI_API_KEY! },
      });
      pollResult = await pollRes.json();
      status = pollResult.status;
      console.log('Polling AssemblyAI status:', status);
    }
    if (status === 'error') {
      console.error('AssemblyAI returned error status:', pollResult);
      return NextResponse.json({ error: 'AssemblyAI transcription error', details: pollResult }, { status: 500 });
    }
    const transcriptResult = pollResult;
    console.log('Final transcriptResult:', transcriptResult);

    // --- Gemini Transcript Analysis ---
    const GEMINI_API_KEY = "AIzaSyD_lw3qhPILQAwLIK8RAWJMKVzQ23lZU94";
    let geminiFeedback = null;
    let geminiAnalysisText = null;
    try {
      if (transcriptResult.text) {
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
        const speechType = type || 'speech';
        let debateSection = '';
        if (speechType === 'debate') {
          debateSection = `\n3. For Debates (if applicable):\nPoints of Clash and Rebuttal:\n- What were the key points of disagreement between the speakers?\n- How effectively did each speaker rebut the other's arguments?\n- Did the speakers find any common ground or points of agreement?\n- Score (1-10): Rebuttal & Interaction\n\nInteraction and Demeanor:\n- Describe the dynamic between the speakers. Was it respectful, contentious, or something else?\n- Who appeared more confident and in control of the debate?\n- Score (1-10): Demeanor`;
        }
        const prompt = `In-Depth Analysis of a ${speechType.charAt(0).toUpperCase() + speechType.slice(1)} Transcription\n\nObjective: To conduct a thorough analysis of the following transcription of a ${speechType}. Your analysis should be comprehensive, covering the key arguments, rhetorical strategies, and overall effectiveness of the speaker(s). Be very strict and thorough.\n\nPlease analyze the transcription provided below based on the following criteria:\n\n1. Contextual Background (Please provide the following details):\nSpeaker(s): ${speakerName} - ${speakerDesc}\nTopic of Speech/Debate: ${topicText}\nDate and Occasion: [Insert when and where the speech/debate took place, e.g., "Town Hall Meeting on October 26, 2024," "Annual Tech Conference Keynote"]\nIntended Audience: [Describe the likely audience, e.g., "General public," "Industry experts," "University students"]\nGoal of the Speaker(s): [What was each speaker trying to achieve?]\n\n2. Core Analysis Instructions:\nPlease provide a detailed analysis covering the following points for each speaker:\nArgument and Evidence:\n- What are the main arguments or claims made by the speaker? Please list them clearly.\n- What type of evidence is used to support these arguments? (e.g., statistics, anecdotes, expert testimony, historical examples).\n- Evaluate the quality and relevance of the evidence provided. Is it credible and well-supported?\n- Are there any logical fallacies in their reasoning? (e.g., ad hominem, straw man, false dilemma).\n- Score (1-10): Argument & Evidence\n\nRhetorical and Linguistic Devices:\n- Identify and provide examples of the rhetorical devices used (e.g., metaphors, similes, analogies, repetition, rhetorical questions, parallelism).\n- Analyze the speaker's tone (e.g., passionate, academic, aggressive, conciliatory).\n- How does the speaker's word choice (diction) and sentence structure (syntax) contribute to the overall message and impact?\n- Score (1-10): Rhetoric & Language\n\nEmotional Appeals (Pathos):\n- How does the speaker attempt to connect with the audience on an emotional level?\n- What specific emotions do they try to evoke (e.g., hope, fear, anger, patriotism)?\n- Provide specific examples of language or stories used to create this emotional response.\n- Score (1-10): Emotional Appeal\n\nCredibility and Authority (Ethos):\n- How does the speaker establish their own credibility or authority on the topic?\n- Do they attempt to undermine the credibility of their opponent?\n- Score (1-10): Credibility\n\nStructure and Organization:\n- How is the speech or argument structured? (e.g., problem-solution, cause-and-effect, chronological).\n- Is the structure logical and easy to follow? How does it enhance the speaker's message?\n- Score (1-10): Structure${debateSection}\n\n4. Concluding Summary:\n- Overall Effectiveness: How effective was each speaker in achieving their goals?\n- Persuasiveness: Who was more persuasive and why?\n- Strengths and Weaknesses: Provide a summary of the key strengths and weaknesses of each speaker's performance.\n- Key Takeaways: What are the most important ideas or moments from the speech/debate?\n- Score (1-10): Overall Effectiveness\n\nOutput Format:\nAfter your detailed written analysis, output a JSON object in the following format:\n{\n  \"argument_evidence\": score,\n  \"rhetoric_language\": score,\n  \"emotional_appeal\": score,\n  \"credibility\": score,\n  \"structure\": score,\n  ${speechType === 'debate' ? '\"rebuttal_interaction\": score,\n  \"demeanor\": score,\n  ' : ''}\"overall_effectiveness\": score,\n  \"persuasiveness\": score,\n  \"suggestions\": [\n    \"Actionable suggestion 1\",\n    \"Actionable suggestion 2\",\n    \"Actionable suggestion 3\",\n    \"Actionable suggestion 4\"\n  ]\n}\n\nTranscription:\n${transcriptResult.text}`;
        const result = await model.generateContent(prompt);
        const geminiText = result.response.text();
        console.log('Gemini raw response:', geminiText);
        const jsonStart = geminiText.indexOf('{');
        if (jsonStart > 0) {
          geminiAnalysisText = geminiText.slice(0, jsonStart).trim();
        }
        try {
          geminiFeedback = JSON.parse(geminiText);
          console.log('Gemini parsed feedback:', geminiFeedback);
        } catch (e) {
          // Fallback: try to extract JSON from the response
          const match = geminiText.match(/\{[\s\S]*\}/);
          if (match) {
            geminiFeedback = JSON.parse(match[0]);
            console.log('Gemini parsed feedback (fallback):', geminiFeedback);
          } else {
            geminiFeedback = { error: "Failed to parse Gemini response", raw: geminiText };
            console.log('Gemini parse error, raw:', geminiText);
          }
        }
      }
    } catch (geminiError) {
      console.error("Gemini analysis error:", geminiError);
      geminiFeedback = { error: geminiError instanceof Error ? geminiError.message : String(geminiError) };
    }

    // --- Upload transcription to Supabase Storage ---
    // Save as .txt file next to the audio file
    const audioPath = audioUrl.replace(/^.*\/user-audio\//, '');
    const transcriptionFileName = audioPath.replace(/\.[^/.]+$/, '') + '.txt';
    const transcriptionText = transcriptResult.text || JSON.stringify(transcriptResult, null, 2);
    // Add logging before upload
    console.log('Uploading transcription to Supabase:', {
      bucket,
      transcriptionFileName,
      transcriptionTextPreview: transcriptionText.slice(0, 100)
    });
    const { error } = await supabase.storage
      .from(bucket)
      .upload(transcriptionFileName, transcriptionText, {
        contentType: 'text/plain',
        upsert: true,
      });
    if (error) {
      console.error('Supabase upload error:', error);
      return NextResponse.json({ error: 'Failed to upload transcription to Supabase', details: error }, { status: 500 });
    } else {
      console.log('Transcription upload successful:', transcriptionFileName);
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(transcriptionFileName);

    // --- Update dashboard, analytics, and profile stats ---
    try {
      // Fetch current dashboard row
      const { data: dashboardRow } = await supabase
        .from('dashboard')
        .select('*')
        .eq('user_id', userId)
        .single();
      // Fetch current analytics row
      const { data: analyticsRow } = await supabase
        .from('analytics')
        .select('*')
        .eq('user_id', userId)
        .single();
      // Fetch current profile row
      const { data: profileRow } = await supabase
        .from('profile')
        .select('*')
        .eq('user_id', userId)
        .single();
      // Get the latest score and duration
      const latestScore = geminiFeedback && typeof geminiFeedback.overall_effectiveness === 'number' ? geminiFeedback.overall_effectiveness : (geminiFeedback && typeof geminiFeedback.argument_evidence === 'number' ? geminiFeedback.argument_evidence : 8);
      const practiceDuration = transcriptResult.audio_duration ? Math.round(transcriptResult.audio_duration / 60) : 3; // fallback 3 min
      // --- Upsert dashboard ---
      if (dashboardRow) {
        const newTotalSpeeches = (dashboardRow.total_speeches || 0) + 1;
        const prevTotal = dashboardRow.total_speeches || 0;
        const prevAvg = parseFloat(dashboardRow.average_score || '0');
        const newAvg = ((prevAvg * prevTotal) + latestScore) / (newTotalSpeeches);
        const newPracticeHours = (dashboardRow.practice_hours || 0) + (practiceDuration / 60);
        await supabase.from('dashboard').update({
          total_speeches: newTotalSpeeches,
          average_score: newAvg.toFixed(2),
          practice_hours: Math.round(newPracticeHours),
          weekly_progress: (dashboardRow.weekly_progress || 0) + 1,
          recent_activities: [
            { id: Date.now(), date: new Date().toISOString(), type: 'speech', score: latestScore, title: topicText, duration: `${practiceDuration} min` },
            ...(dashboardRow.recent_activities || []).slice(0, 4)
          ]
        }).eq('user_id', userId);
      } else {
        await supabase.from('dashboard').insert({
          user_id: userId,
          total_speeches: 1,
          average_score: latestScore,
          practice_hours: Math.round(practiceDuration / 60),
          weekly_goal: 5,
          weekly_progress: 1,
          recent_activities: [
            { id: Date.now(), date: new Date().toISOString(), type: 'speech', score: latestScore, title: topicText, duration: `${practiceDuration} min` }
          ],
          quick_actions: [
            { icon: 'Mic', color: 'bg-blue-500/20', title: 'Start Practice', description: 'Begin a new speech session' },
            { icon: 'Users', color: 'bg-green-500/20', title: 'Join Debate', description: 'Find an active debate room' },
            { icon: 'BarChart3', color: 'bg-purple-500/20', title: 'View Analytics', description: 'Check your progress' }
          ]
        });
      }
      // --- Upsert analytics ---
      if (analyticsRow) {
        const newTotalSessions = (analyticsRow.key_metrics?.total_sessions || 0) + 1;
        const prevAvg = parseFloat(analyticsRow.key_metrics?.average_score || '0');
        const prevTotal = analyticsRow.key_metrics?.total_sessions || 0;
        const newAvg = ((prevAvg * prevTotal) + latestScore) / (newTotalSessions);
        const newPracticeHours = (analyticsRow.key_metrics?.practice_hours || 0) + (practiceDuration / 60);
        await supabase.from('analytics').update({
          key_metrics: {
            ...analyticsRow.key_metrics,
            total_sessions: newTotalSessions,
            average_score: newAvg.toFixed(2),
            practice_hours: Math.round(newPracticeHours)
          },
          performance_data: {
            ...analyticsRow.performance_data,
            overall: newAvg
          },
          weekly_progress: Array.isArray(analyticsRow.weekly_progress)
            ? analyticsRow.weekly_progress.map((d: any) => d.day === (new Date().toLocaleString('en-US', { weekday: 'short' }))
                ? { ...d, speeches: (d.speeches || 0) + 1, score: latestScore }
                : d)
            : analyticsRow.weekly_progress
        }).eq('user_id', userId);
      } else {
        await supabase.from('analytics').insert({
          user_id: userId,
          performance_data: { overall: latestScore },
          weekly_progress: [],
          top_topics: [],
          achievements: [],
          performance_times: [],
          improvement_areas: [],
          key_metrics: {
            win_rate: 0,
            average_score: latestScore,
            practice_hours: Math.round(practiceDuration / 60),
            total_sessions: 1
          }
        });
      }
      // --- Upsert profile ---
      if (profileRow) {
        const stats = profileRow.stats || {};
        const newTotalSessions = (stats.totalSessions || 0) + 1;
        const prevAvg = parseFloat(stats.averageScore || '0');
        const prevTotal = stats.totalSessions || 0;
        const newAvg = ((prevAvg * prevTotal) + latestScore) / (newTotalSessions);
        const newTotalHours = (stats.totalHours || 0) + (practiceDuration / 60);
        await supabase.from('profile').update({
          stats: {
            ...stats,
            totalSessions: newTotalSessions,
            averageScore: newAvg.toFixed(2),
            totalHours: Math.round(newTotalHours)
          }
        }).eq('user_id', userId);
      } else {
        await supabase.from('profile').insert({
          user_id: userId,
          name: speakerName,
          email: '',
          level: 'Beginner',
          points: 0,
          rank: 'New',
          bio: '',
          preferences: {},
          achievements: [],
          stats: {
            rank: 'New',
            streak: 0,
            winRate: 0,
            totalHours: Math.round(practiceDuration / 60),
            averageScore: latestScore,
            totalSessions: 1
          },
          notifications: {}
        });
      }
    } catch (statsError) {
      console.error('Failed to upsert dashboard/analytics/profile stats:', statsError);
    }

    console.log('Returning response:', {
      transcription: transcriptResult,
      transcriptionUrl: data.publicUrl,
      audioUrl,
    });
    return NextResponse.json({
      transcription: transcriptResult,
      transcriptionUrl: data.publicUrl,
      audioUrl,
      geminiFeedback,
      geminiAnalysisText,
    });
  } catch (error) {
    console.error('Caught error in /api/transcribe:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
} 