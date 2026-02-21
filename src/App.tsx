import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Brain, Activity, CheckCircle, Clock, ChevronRight, Menu, X, Trophy, Search, BarChart2, MessageSquare, Layers, Play, LogOut } from 'lucide-react';
import { courseData, Module, SubSection, Question } from './data/courseData';
import { cn } from './lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Chatbot } from './components/Chatbot';
import { Flashcards } from './components/Flashcards';
import { MatchingGame } from './components/MatchingGame';
import { VideoAnalyzer } from './components/VideoAnalyzer';
import { FullExamSimulation } from './components/FullExamSimulation';
import { LoginScreen } from './components/LoginScreen';

// --- Components ---

const ProgressBar = ({ progress }: { progress: number }) => (
  <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
    <div 
      className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
      style={{ width: `${progress}%` }}
    ></div>
  </div>
);

const FocusTimer = () => {
  const [timeLeft, setTimeLeft] = useState(() => {
    const saved = localStorage.getItem('focusTimer');
    return saved ? parseInt(saved) : 25 * 60;
  });
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'study' | 'break'>('study');

  useEffect(() => {
    localStorage.setItem('focusTimer', timeLeft.toString());
  }, [timeLeft]);

  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (mode === 'study') {
        setMode('break');
        setTimeLeft(5 * 60);
        alert("Great job! Take a 5-minute break.");
      } else {
        setMode('study');
        setTimeLeft(25 * 60);
        alert("Break over! Ready to focus?");
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
        {mode === 'study' ? 'מצב ריכוז' : 'הפסקה מנטלית'}
      </div>
      <div className="text-3xl font-mono font-bold text-gray-800 mb-3">
        {formatTime(timeLeft)}
      </div>
      <div className="flex gap-2">
        <button 
          onClick={() => setIsActive(!isActive)}
          className={cn(
            "px-4 py-1 rounded-full text-sm font-medium transition-colors",
            isActive 
              ? "bg-red-100 text-red-700 hover:bg-red-200" 
              : "bg-green-100 text-green-700 hover:bg-green-200"
          )}
        >
          {isActive ? 'השהה' : 'התחל'}
        </button>
        <button 
          onClick={() => {
            setIsActive(false);
            setTimeLeft(mode === 'study' ? 25 * 60 : 5 * 60);
          }}
          className="px-4 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200"
        >
          אפס
        </button>
      </div>
    </div>
  );
};

const QuizComponent = ({ questions, moduleId, onComplete }: { questions: Question[], moduleId: string, onComplete: (score: number) => void }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswer = (idx: number) => {
    if (showResult) return;
    setSelected(idx);
    setShowResult(true);
    if (idx === questions[currentIdx].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    setSelected(null);
    setShowResult(false);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(c => c + 1);
    } else {
      const finalScore = score + (selected === questions[currentIdx].correctAnswer ? 1 : 0);
      alert(`הבוחן הסתיים! ציון: ${finalScore}/${questions.length}`);
      onComplete(finalScore);
      setCurrentIdx(0);
      setScore(0);
    }
  };

  if (questions.length === 0) return null;

  const question = questions[currentIdx];

  return (
    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mt-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          תרגול: {question.type === 'case-study' ? 'ניתוח מקרה' : 'בדיקת מושגים'}
        </h3>
        <span className="text-sm text-slate-500">שאלה {currentIdx + 1} מתוך {questions.length}</span>
      </div>
      
      <p className="text-md text-slate-700 mb-6 font-medium leading-relaxed">
        {question.text}
      </p>

      <div className="space-y-3">
        {question.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(idx)}
            className={cn(
              "w-full text-right p-4 rounded-xl border transition-all duration-200",
              showResult 
                ? idx === question.correctAnswer 
                  ? "bg-green-100 border-green-300 text-green-800"
                  : idx === selected 
                    ? "bg-red-100 border-red-300 text-red-800"
                    : "bg-white border-gray-200 opacity-50"
                : "bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50"
            )}
          >
            {opt}
          </button>
        ))}
      </div>

      {showResult && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl"
        >
          <h4 className="font-bold text-blue-900 mb-1">הסבר:</h4>
          <p className="text-blue-800 text-sm leading-relaxed">{question.explanation}</p>
          <button 
            onClick={nextQuestion}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            {currentIdx < questions.length - 1 ? 'השאלה הבאה' : 'סיים בוחן'}
          </button>
        </motion.div>
      )}
    </div>
  );
};

const MasteryGraph = ({ scores }: { scores: Record<string, number> }) => {
  const data = courseData.map(m => ({
    name: m.title.split(':')[0],
    value: scores[m.id] || 0,
    total: m.quiz.length
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <BarChart2 className="w-5 h-5 text-purple-500" />
        התקדמות ושליטה
      </h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <RechartsTooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-center text-sm text-gray-500">
        ביצועים במבחנים לפי מודול
      </div>
    </div>
  );
};

const ModuleContent = ({ module, onQuizComplete }: { module: Module, onQuizComplete: (score: number) => void }) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(module.subSections[0]?.id);
  const [sectionTimers, setSectionTimers] = useState<Record<string, number>>({});
  const [completedSections, setCompletedSections] = useState<string[]>([]);

  // Reset state when module changes
  useEffect(() => {
    setActiveSectionId(module.subSections[0]?.id);
    setCompletedSections([]);
    setSectionTimers({});
  }, [module.id]);

  useEffect(() => {
    let interval: any;
    if (activeSectionId && activeSectionId !== 'quiz') {
      interval = setInterval(() => {
        setSectionTimers(prev => ({
          ...prev,
          [activeSectionId]: (prev[activeSectionId] || 0) + 1
        }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeSectionId]);

  const formatSectionTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSectionComplete = (sectionId: string) => {
    const timeSpent = sectionTimers[sectionId] || 0;
    const timeSpentMinutes = timeSpent / 60;
    
    if (timeSpentMinutes > 20) {
      alert("כל הכבוד! למדת ברצף זמן ממושך. מומלץ לקחת הפסקה קצרה של 5 דקות לפני המעבר לחלק הבא.");
    }

    if (!completedSections.includes(sectionId)) {
      setCompletedSections(prev => [...prev, sectionId]);
    }

    const currentIndex = module.subSections.findIndex(s => s.id === sectionId);
    if (currentIndex < module.subSections.length - 1) {
      setActiveSectionId(module.subSections[currentIndex + 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActiveSectionId('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const activeSection = module.subSections.find(s => s.id === activeSectionId);
  const isQuizActive = activeSectionId === 'quiz';

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">{module.title}</h1>
        <p className="text-lg text-slate-600">{module.description}</p>
      </header>

      {/* Roadmap Navigation */}
      <div className="mb-10 overflow-x-auto pb-4">
        <div className="flex items-center min-w-max">
          {module.subSections.map((section, idx) => {
            const isActive = section.id === activeSectionId;
            const isCompleted = completedSections.includes(section.id);
            
            return (
              <React.Fragment key={section.id}>
                <div 
                  onClick={() => setActiveSectionId(section.id)}
                  className={cn(
                    "flex flex-col items-center gap-2 cursor-pointer group min-w-[120px]",
                    isActive ? "opacity-100" : "opacity-60 hover:opacity-100"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all font-bold text-sm",
                    isActive 
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg scale-110" 
                      : isCompleted 
                        ? "bg-green-100 border-green-500 text-green-700"
                        : "bg-white border-gray-300 text-gray-500"
                  )}>
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                  </div>
                  <span className={cn(
                    "text-xs font-medium text-center max-w-[120px] px-1",
                    isActive ? "text-blue-700 font-bold" : "text-gray-500"
                  )}>
                    {section.title}
                  </span>
                </div>
                {/* Connector Line */}
                <div className={cn(
                  "h-1 w-16 mx-2 rounded-full",
                  isCompleted ? "bg-green-200" : "bg-gray-100"
                )} />
              </React.Fragment>
            );
          })}
          
          {/* Quiz Node */}
          <div 
            onClick={() => setActiveSectionId('quiz')}
            className={cn(
              "flex flex-col items-center gap-2 cursor-pointer group min-w-[120px]",
              isQuizActive ? "opacity-100" : "opacity-60 hover:opacity-100"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all font-bold",
              isQuizActive 
                ? "bg-purple-600 border-purple-600 text-white shadow-lg scale-110" 
                : "bg-white border-gray-300 text-gray-500"
            )}>
              <Trophy className="w-5 h-5" />
            </div>
            <span className={cn(
              "text-xs font-medium text-center",
              isQuizActive ? "text-purple-700 font-bold" : "text-gray-500"
            )}>
              בוחן מסכם
            </span>
          </div>
        </div>
      </div>

      {/* Active Content Area */}
      <AnimatePresence mode="wait">
        {activeSection ? (
          <motion.div
            key={activeSection.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 lg:p-12"
          >
            <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-6">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">{activeSection.title}</h2>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                    <Clock className="w-4 h-4" />
                    זמן משוער: {activeSection.estimatedMinutes} דקות
                  </span>
                  {sectionTimers[activeSection.id] > 0 && (
                    <span className="font-mono text-slate-400">
                      זמן בפועל: {formatSectionTime(sectionTimers[activeSection.id])}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div 
              className="prose prose-lg prose-slate max-w-none mb-10 leading-relaxed text-slate-700"
              dangerouslySetInnerHTML={{ __html: activeSection.content }}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              {activeSection.nuanceAlert && (
                <div className="bg-amber-50 border-r-4 border-amber-400 p-6 rounded-l-xl">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-amber-100 rounded-lg">
                      <Brain className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-900 text-lg mb-2">דגש למבחן</h4>
                      <p className="text-amber-800 leading-relaxed">{activeSection.nuanceAlert}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeSection.realLifeLink && (
                <div className="bg-indigo-50 border-r-4 border-indigo-400 p-6 rounded-l-xl">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <CheckCircle className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-indigo-900 text-lg mb-2">חיבור למציאות</h4>
                      <p className="text-indigo-800 leading-relaxed">{activeSection.realLifeLink}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => handleSectionComplete(activeSection.id)}
                className="px-8 py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-200 flex items-center gap-3"
              >
                <CheckCircle className="w-6 h-6" />
                סיימתי חלק זה - המשך
              </button>
            </div>
          </motion.div>
        ) : isQuizActive ? (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 lg:p-12"
          >
            <div className="text-center mb-10">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-purple-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">בוחן מסכם: {module.title}</h2>
              <p className="text-slate-600 text-lg">בחן את הידע שלך על החומר שנלמד במודול זה.</p>
            </div>
            
            <QuizComponent 
              questions={module.quiz} 
              moduleId={module.id} 
              onComplete={(score) => {
                onQuizComplete(score);
                alert(`כל הכבוד! סיימת את המודול בציון ${score}.`);
              }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};


export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<'course' | 'flashcards' | 'matching' | 'video' | 'exam'>('course');
  const [currentModuleId, setCurrentModuleId] = useState(() => {
    return localStorage.getItem('lastModule') || 'module-1';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [quizScores, setQuizScores] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('quizScores');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    const auth = localStorage.getItem('isAuthenticated');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lastModule', currentModuleId);
  }, [currentModuleId]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('isAuthenticated');
  };

  const handleQuizComplete = (score: number) => {
    const newScores = { ...quizScores, [currentModuleId]: score };
    setQuizScores(newScores);
    localStorage.setItem('quizScores', JSON.stringify(newScores));
  };

  const filteredModules = useMemo(() => {
    if (!searchTerm) return courseData;
    return courseData.filter(m => 
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.subSections.some(s => s.content.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [searchTerm]);

  const currentModule = courseData.find(m => m.id === currentModuleId) || courseData[0];

  const totalProgress = useMemo(() => {
    const totalQuizzes = courseData.reduce((acc, m) => acc + (m.quiz.length > 0 ? 1 : 0), 0);
    const completedQuizzes = Object.keys(quizScores).length;
    return Math.round((completedQuizzes / totalQuizzes) * 100) || 0;
  }, [quizScores]);

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static flex flex-col",
          !isSidebarOpen && "-translate-x-full"
        )}
      >
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => setCurrentView('course')}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-blue-200 shadow-lg">
              Ψ
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">פסיכו-מאסטר</h1>
              <p className="text-xs text-slate-500 font-medium">עבור רומי</p>
            </div>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="חפש מושגים..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <FocusTimer />
        </div>

        <nav className="flex-1 overflow-y-auto px-4 space-y-1">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">כלים</div>
          <button
            onClick={() => { setCurrentView('flashcards'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              currentView === 'flashcards' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-gray-50"
            )}
          >
            <Layers className="w-4 h-4" />
            כרטיסיות זיכרון
          </button>
          <button
            onClick={() => { setCurrentView('matching'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              currentView === 'matching' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-gray-50"
            )}
          >
            <Brain className="w-4 h-4" />
            משחק התאמות
          </button>
          <button
            onClick={() => { setCurrentView('video'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              currentView === 'video' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-gray-50"
            )}
          >
            <Play className="w-4 h-4" />
            ניתוח וידאו/טקסט
          </button>
          <button
            onClick={() => { setCurrentView('exam'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              currentView === 'exam' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-gray-50"
            )}
          >
            <Trophy className="w-4 h-4" />
            סימולציית מבחן
          </button>

          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2 mt-6">מודולים</div>
          {filteredModules.map((module) => (
            <button
              key={module.id}
              onClick={() => {
                setCurrentView('course');
                setCurrentModuleId(module.id);
                if (window.innerWidth < 1024) setIsSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                currentModuleId === module.id && currentView === 'course'
                  ? "bg-blue-50 text-blue-700 shadow-sm" 
                  : "text-slate-600 hover:bg-gray-50 hover:text-slate-900"
              )}
            >
              <div className="flex items-center gap-3">
                <BookOpen className={cn("w-4 h-4", currentModuleId === module.id && currentView === 'course' ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600")} />
                <span className="truncate">{module.title.split(':')[0]}</span>
              </div>
              {quizScores[module.id] !== undefined && (
                <CheckCircle className="w-4 h-4 text-green-500" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-gray-100 bg-gray-50/50">
          <MasteryGraph scores={quizScores} />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">התקדמות כללית</span>
            <span className="text-xs font-bold text-blue-600">{totalProgress}%</span>
          </div>
          <ProgressBar progress={totalProgress} />
          
          <button 
            onClick={handleLogout}
            className="w-full mt-4 flex items-center justify-center gap-2 text-xs text-gray-500 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-3 h-3" />
            התנתק
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto h-screen relative">
        <div className="lg:hidden p-4 flex items-center justify-between bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-slate-800">פסיכו-מאסטר</span>
          <div className="w-6" />
        </div>

        <div className="p-4 lg:p-10 max-w-5xl mx-auto">
          {currentView === 'course' && (
            <ModuleContent 
              module={currentModule} 
              onQuizComplete={handleQuizComplete}
            />
          )}
          {currentView === 'flashcards' && <Flashcards />}
          {currentView === 'matching' && <MatchingGame />}
          {currentView === 'video' && <VideoAnalyzer />}
          {currentView === 'exam' && <FullExamSimulation />}
        </div>
      </main>

      <Chatbot />

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-40 lg:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
