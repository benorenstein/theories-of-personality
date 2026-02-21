import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Video, Loader2, FileText, Sparkles } from 'lucide-react';

export const VideoAnalyzer = () => {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setIsLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key is missing. Please set GEMINI_API_KEY in your environment variables.");
      }

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        Analyze the following text (which is a transcript or description of a video lecture on Psychology):
        "${text}"

        Please provide:
        1. A concise summary (סיכום תמציתי).
        2. Key Concepts (מושגי מפתח) with definitions.
        3. 3 Flashcards for active recall (Question & Answer).
        
        Output in Hebrew.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });

      setAnalysis(response.text || "לא הצלחתי לנתח את הטקסט.");
    } catch (error: any) {
      console.error(error);
      let errorMessage = "אירעה שגיאה בניתוח. אנא נסה שנית.";
      
      if (error.message?.includes("API Key is missing")) {
        errorMessage = "שגיאה: מפתח ה-API של Gemini חסר. יש להגדיר את GEMINI_API_KEY בהגדרות הסביבה.";
      }
      setAnalysis(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-100 rounded-xl">
          <Video className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">ניתוח תוכן וידאו/טקסט</h2>
          <p className="text-slate-500">הדבק תמליל או סיכום שיעור וקבל סיכום וכרטיסיות באופן מיידי.</p>
        </div>
      </div>

      <div className="space-y-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="הדבק כאן את הטקסט או התמליל..."
          className="w-full h-40 p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
        />
        
        <button
          onClick={handleAnalyze}
          disabled={isLoading || !text.trim()}
          className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {isLoading ? 'מנתח...' : 'נתח באמצעות AI'}
        </button>
      </div>

      {analysis && (
        <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200 prose prose-slate max-w-none">
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 mb-4">
            <FileText className="w-5 h-5 text-purple-600" />
            תוצאות הניתוח:
          </h3>
          <div className="whitespace-pre-wrap leading-relaxed">
            {analysis}
          </div>
        </div>
      )}
    </div>
  );
};
