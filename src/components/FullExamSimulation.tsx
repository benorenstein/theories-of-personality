import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import { realExamQuestions, ExamQuestion } from '../data/examData';
import { cn } from '../lib/utils';

export const FullExamSimulation = () => {
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180 * 60); // 3 hours
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0 && !isSubmitted) {
      interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0) {
      handleSubmit();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isSubmitted]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleStart = () => {
    setIsActive(true);
  };

  const handleAnswerChange = (questionId: string, value: number | string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    setIsActive(false);
    
    let calculatedScore = 0;
    let totalPoints = 0;

    realExamQuestions.forEach(q => {
      totalPoints += q.points;
      if (q.type === 'multiple-choice') {
        if (answers[q.id] === q.correctAnswer) {
          calculatedScore += q.points;
        }
      } else {
        // For open questions, we can't auto-grade perfectly, but we'll count it as 0 for now 
        // and show the solution. In a real app, we might use AI to grade.
        // For this demo, we'll just show the solution.
      }
    });

    setScore(calculatedScore);
  };

  if (!isActive && !isSubmitted) {
    return (
      <div className="max-w-3xl mx-auto p-8 bg-white rounded-2xl shadow-lg text-center">
        <FileText className="w-16 h-16 text-blue-600 mx-auto mb-6" />
        <h2 className="text-3xl font-bold text-slate-900 mb-4">סימולציית מבחן מלאה</h2>
        <p className="text-slate-600 mb-8 text-lg">
          מבחן זה מדמה את תנאי המבחן האמיתי.
          <br />
          <strong>משך המבחן:</strong> 3 שעות.
          <br />
          <strong>מספר שאלות:</strong> {realExamQuestions.length}.
          <br />
          השאלות לקוחות ממבחני עבר אמיתיים וכוללות שאלות אמריקאיות ושאלות פתוחות.
        </p>
        <button
          onClick={handleStart}
          className="px-8 py-4 bg-blue-600 text-white text-xl font-bold rounded-xl hover:bg-blue-700 transition-all shadow-blue-200 shadow-lg"
        >
          התחל מבחן
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm p-4 border-b border-gray-200 flex justify-between items-center z-10 rounded-b-xl shadow-sm mb-8">
        <div className="flex items-center gap-2 text-slate-700">
          <Clock className="w-5 h-5" />
          <span className={cn("font-mono text-xl font-bold", timeLeft < 300 && "text-red-600")}>
            {formatTime(timeLeft)}
          </span>
        </div>
        {!isSubmitted && (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
          >
            הגש מבחן
          </button>
        )}
        {isSubmitted && (
          <div className="text-xl font-bold text-blue-600">
            ציון (אמריקאי בלבד): {score}
          </div>
        )}
      </div>

      <div className="space-y-8">
        {realExamQuestions.map((q, index) => (
          <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold text-slate-800">שאלה {index + 1}</h3>
              <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded text-gray-500">
                {q.points} נקודות
              </span>
            </div>
            
            <p className="text-slate-700 mb-6 text-lg leading-relaxed">{q.text}</p>

            {q.type === 'multiple-choice' && q.options && (
              <div className="space-y-3">
                {q.options.map((opt, optIdx) => {
                  const isSelected = answers[q.id] === optIdx;
                  const isCorrect = isSubmitted && q.correctAnswer === optIdx;
                  const isWrong = isSubmitted && isSelected && q.correctAnswer !== optIdx;

                  return (
                    <div
                      key={optIdx}
                      onClick={() => !isSubmitted && handleAnswerChange(q.id, optIdx)}
                      className={cn(
                        "p-4 rounded-lg border-2 cursor-pointer transition-all flex items-center gap-3",
                        !isSubmitted && "hover:border-blue-300 hover:bg-blue-50",
                        isSelected && !isSubmitted && "border-blue-500 bg-blue-50",
                        isCorrect && "border-green-500 bg-green-50",
                        isWrong && "border-red-500 bg-red-50",
                        !isSelected && !isCorrect && isSubmitted && "opacity-50"
                      )}
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                        isSelected || isCorrect ? "border-current" : "border-gray-300"
                      )}>
                        {(isSelected || isCorrect) && <div className="w-3 h-3 rounded-full bg-current" />}
                      </div>
                      <span className={cn("font-medium", isCorrect && "text-green-800", isWrong && "text-red-800")}>
                        {opt}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {q.type === 'open' && (
              <div>
                <textarea
                  disabled={isSubmitted}
                  value={answers[q.id] as string || ''}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  placeholder="כתוב את תשובתך כאן..."
                  className="w-full h-32 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>
            )}

            {isSubmitted && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl"
              >
                <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  פתרון / הסבר:
                </h4>
                <p className="text-blue-800 leading-relaxed">
                  {q.solution || q.explanation}
                </p>
              </motion.div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
