
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { InterviewAnalysis, ResumeAnalysisResult } from "../types";

const API_KEY = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey: API_KEY });

// 1. Resume Screening
export const analyzeResumeMatch = async (resumeText: string, jobDescription: string): Promise<ResumeAnalysisResult> => {
  const prompt = `
    You are an expert HR Recruiter and ATS (Applicant Tracking System). 
    Analyze the Resume against the Job Description in deep detail.
    
    JOB DESCRIPTION:
    ${jobDescription}
    
    RESUME:
    ${resumeText}
    
    Output a detailed JSON object with the following structure (do not use markdown code blocks, just raw JSON):
    {
      "overallScore": number (0-100),
      "skillsMatch": { "score": number (0-100), "analysis": "1 sentence summary" },
      "experienceMatch": { "score": number (0-100), "analysis": "1 sentence summary" },
      "educationMatch": { "score": number (0-100), "analysis": "1 sentence summary" },
      "strengths": ["string", "string", "string"], (Max 3 key strengths)
      "gaps": ["string", "string", "string"], (Max 3 key gaps/weaknesses)
      "missingKeywords": ["keyword1", "keyword2"] (List of important JD keywords missing in resume)
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Resume analysis failed", error);
    // Fallback data
    return { 
      overallScore: 0, 
      skillsMatch: { score: 0, analysis: "N/A" },
      experienceMatch: { score: 0, analysis: "N/A" },
      educationMatch: { score: 0, analysis: "N/A" },
      strengths: [],
      gaps: ["Analysis failed due to error"],
      missingKeywords: []
    };
  }
};

// 2. Direct TTS Synthesis (For Intro)
export const synthesizeSpeech = async (text: string) => {
  try {
    const ttsResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      }
    });
    return ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS generation failed", error);
    return null;
  }
};

// 3. Interview Turn (Transcription + Empathy + TTS)
export const processInterviewTurn = async (
  history: { role: string; parts: any[] }[],
  audioBase64: string,
  imageBase64: string | null,
  language: string,
  strictness: string = "Medium"
) => {
  
  // Step A: Generate Transcript & Text Response
  const systemInstruction = `
    You are "Aria", a professional Indian HR Manager conducting an interview.
    You are a female business professional.

    SETTINGS:
    - Selected Voice/Language: ${language}
    - Strictness: ${strictness}

    INSTRUCTIONS:
    1. Listen to the user's audio input.
    2. TRANSCRIBE it.
    3. GENERATE A RESPONSE based on the Language setting:
       - If "English (India)": Speak in professional English with Indian corporate phrasing (e.g., "Kindly", "Please do the needful", "Right", "Achha").
       - If "Hinglish": Speak in a natural mix of Hindi and English (e.g., "Theek hai, that sounds good", "Aur batayein").
       - If "Hindi": Speak primarily in formal corporate Hindi, using English terms for technical concepts.
       - If "Kannada", "Tamil", "Telugu": Speak primarily in English but adopt an accent and phrasing style typical of that region's corporate environment. You may use common polite greetings from that language if appropriate.
       - If "English (US)": Speak in standard American business English.

    4. RESPONSE STYLE:
       - Keep it SHORT (Max 40 words).
       - Be empathetic and encouraging.
    
    Output JSON:
    { "userTranscript": "...", "aiResponse": "..." }
  `;

  const newParts: any[] = [];
  
  if (imageBase64) {
    newParts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageBase64
      }
    });
  }
  
  newParts.push({
    inlineData: {
      mimeType: 'audio/wav',
      data: audioBase64
    }
  });

  const contents = [
    ...history.map(h => ({ role: h.role, parts: h.parts })),
    { role: 'user', parts: newParts }
  ];

  try {
    // 1. Get Text & Transcript
    const textResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 0 }, 
        responseMimeType: "application/json",
        // Using strict schema for interview turn as it's smaller and needs precision
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            userTranscript: { type: Type.STRING },
            aiResponse: { type: Type.STRING }
          },
          required: ["userTranscript", "aiResponse"]
        }
      }
    });

    const jsonText = textResponse.text;
    if (!jsonText) throw new Error("No response generated.");
    
    let parsed;
    try {
        parsed = JSON.parse(jsonText);
    } catch (e) {
        console.warn("JSON parse failed, using raw text", jsonText);
        parsed = { userTranscript: "(Audio Answer)", aiResponse: jsonText };
    }

    const { userTranscript, aiResponse } = parsed;

    // 2. Convert AI Response to Audio using TTS
    const audioData = await synthesizeSpeech(aiResponse);

    return { audioData, text: aiResponse, userTranscript };

  } catch (error) {
    console.error("Interview turn failed", error);
    throw error;
  }
};

// 4. Post-Interview Analysis
export const generateFinalReport = async (transcriptSummary: string): Promise<InterviewAnalysis> => {
  const prompt = `
    You are an expert Interview Assessor. Analyze the following interview transcript.
    
    TRANSCRIPT:
    ${transcriptSummary}
    
    Provide a detailed assessment in the following JSON format:
    {
      "technicalScore": number (0-100 representing technical accuracy),
      "softSkillScore": number (0-100 representing communication/confidence),
      "bodyLanguageNotes": "string (observations on confidence, tone, pacing)",
      "summary": "string (executive summary max 50 words)",
      "recommendation": "HIRE" or "CONSIDER" or "REJECT"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.OBJECT,
           properties: {
             technicalScore: { type: Type.NUMBER },
             softSkillScore: { type: Type.NUMBER },
             bodyLanguageNotes: { type: Type.STRING },
             summary: { type: Type.STRING },
             recommendation: { type: Type.STRING }
           },
           required: ["technicalScore", "softSkillScore", "bodyLanguageNotes", "summary", "recommendation"]
        }
      }
    });
    
    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Final report generation failed", error);
    return {
      technicalScore: 0,
      softSkillScore: 0,
      bodyLanguageNotes: "Analysis failed due to technical error.",
      summary: "Could not generate report due to network or AI error.",
      recommendation: "CONSIDER"
    };
  }
};
