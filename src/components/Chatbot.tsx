import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Minimize2, Maximize2, Loader2, Brain } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '../lib/utils';
import { courseData } from '../data/courseData';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'שלום! אני העוזר האישי שלך ללמידה. אני מכיר את כל חומרי הקורס ויכול לעזור לך להתכונן למבחן, להסביר מושגים מורכבים או סתם לעשות סדר. במה אפשר לעזור?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key is missing. Please set GEMINI_API_KEY in your environment variables.");
      }

      const ai = new GoogleGenAI({ apiKey });

      // Create context from course data
      const context = courseData.map(m => 
        `Module: ${m.title}\nDescription: ${m.description}\nContent: ${m.subSections.map(s => s.content).join('\n')}`
      ).join('\n\n');

      const systemPrompt = `
        You are a helpful AI tutor for a Psychology course. 
        You have access to the following course materials:
        ${context}
        
        Your goal is to help the student (Romy) understand these concepts.
        - Answer in Hebrew.
        - Be encouraging but professional.
        - Use the specific terminology from the course.
        - If asked about a specific theorist or concept, refer to the provided content.
        - Keep answers concise and focused.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [
          { role: 'user', parts: [{ text: systemPrompt + "\n\nUser Question: " + input }] }
        ]
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text || "מצטער, נתקלתי בבעיה. נסה שוב.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      console.error("Chat error:", error);
      let errorMessage = "אופס, הייתה שגיאה בתקשורת. אנא נסה שנית.";
      
      if (error.message?.includes("API Key is missing")) {
        errorMessage = "שגיאה: מפתח ה-API של Gemini חסר. יש להגדיר את GEMINI_API_KEY בהגדרות הסביבה (Netlify Environment Variables).";
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 left-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all z-50 flex items-center gap-2"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="font-bold hidden md:inline">עוזר אישי</span>
        </button>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={cn(
              "fixed left-6 z-50 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col transition-all duration-300",
              isMinimized ? "bottom-6 w-72 h-14" : "bottom-6 w-96 h-[500px]"
            )}
          >
            {/* Header */}
            <div className="bg-blue-600 p-4 flex items-center justify-between text-white cursor-pointer" onClick={() => !isMinimized && setIsMinimized(!isMinimized)}>
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                <span className="font-bold">העוזר של רומי</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}
                  className="hover:bg-blue-500 p-1 rounded"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                  className="hover:bg-blue-500 p-1 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'user' 
                          ? "bg-blue-600 text-white self-start rounded-br-none mr-auto" 
                          : "bg-white border border-gray-200 text-gray-800 self-end rounded-bl-none ml-auto"
                      )}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-center">
                      <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="שאל שאלה..."
                    className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSend}
                    disabled={isLoading || !input.trim()}
                    className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
