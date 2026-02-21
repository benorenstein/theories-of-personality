import React, { useState } from 'react';
import { Lock } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

// Hardcoded password for simplicity as requested. 
// In a real production app, this should be handled by a backend.
const PASSWORD = "not-like-us"; 

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.toLowerCase() === PASSWORD) {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000); // Clear error after 2 seconds
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-indigo-600 p-8 text-center">
          <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">הכנה למבחן בפסיכולוגיה</h1>
          <p className="text-indigo-100 mt-2">אזור אישי ללמידה</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                סיסמה
              </label>
              <input
                type="password"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-left"
                placeholder="הכנס סיסמה..."
                autoFocus
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm text-center font-medium animate-pulse">
                סיסמה שגויה. נסה שוב.
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-indigo-200"
            >
              כניסה
            </button>
          </form>
          
          <p className="text-center text-gray-400 text-xs mt-6">
            פותח עבור רומי | בהצלחה במבחן!
          </p>
        </div>
      </div>
    </div>
  );
};
