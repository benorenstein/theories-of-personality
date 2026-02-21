import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Check, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface Flashcard {
  id: string;
  term: string;
  definition: string;
}

const flashcardsData: Flashcard[] = [
  { id: '1', term: 'הזדהות השלכתית (Projective Identification)', definition: 'מנגנון הגנה שבו אדם משליך חלקים מעצמו על האחר, גורם לאחר להרגיש/לפעול לפיהם, ואז מפנים מחדש את החוויה המעובדת.' },
  { id: '2', term: 'האם הטובה דיה (Good Enough Mother)', definition: 'מושג של ויניקוט. אם שמתחילה בהתאמה מושלמת לתינוק ולאט לאט מאפשרת תסכול אופטימלי כדי לעודד עצמאות.' },
  { id: '3', term: 'עמדה סכיזו-פרנואידית', definition: 'העמדה הראשונה אצל קליין (0-6 חודשים). מאופיינת בחרדת רדיפה ובמנגנון הפיצול (טוב מוחלט מול רע מוחלט).' },
  { id: '4', term: 'עצמי כוזב (False Self)', definition: 'אישיות שמתפתחת מתוך צורך לרצות את הסביבה ולהגן על העצמי האמיתי מפני חדירה (Impingement).' },
  { id: '5', term: 'הערכה חיובית בלתי מותנית', definition: 'מושג של רוג\'רס. קבלת האדם ללא שיפוט וללא תנאים, חיונית להתפתחות בריאה.' },
  { id: '6', term: 'תסביך אדיפוס', definition: 'שלב התפתחותי (פרויד) בגיל 3-5, בו הילד חש משיכה להורה מהמין השני ותחרות עם ההורה מאותו המין.' },
  { id: '7', term: 'בסיס בטוח (Secure Base)', definition: 'מושג של בולבי. דמות ההתקשרות ממנה הילד יוצא לחקור את העולם ואליה הוא חוזר בעת מצוקה.' },
  { id: '8', term: 'זולת-עצמי (Selfobject)', definition: 'מושג של קוהוט. אחרים שנחווים כחלק מהעצמי ומספקים פונקציות פסיכולוגיות (כמו הרגעה או הערכה).' }
];

export const Flashcards = () => {
  const [currentIndex, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<string[]>([]);

  const currentCard = flashcardsData[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIdx((prev) => (prev + 1) % flashcardsData.length);
    }, 200);
  };

  const markAsKnown = () => {
    if (!knownCards.includes(currentCard.id)) {
      setKnownCards([...knownCards, currentCard.id]);
    }
    handleNext();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full max-w-2xl mx-auto p-4">
      <div className="mb-6 flex justify-between w-full items-center">
        <h2 className="text-2xl font-bold text-slate-800">כרטיסיות זיכרון (Active Recall)</h2>
        <span className="text-sm font-medium text-slate-500">
          ידעת {knownCards.length} מתוך {flashcardsData.length}
        </span>
      </div>

      <div 
        className="relative w-full aspect-[3/2] cursor-pointer perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          className={cn(
            "w-full h-full absolute inset-0 rounded-2xl shadow-xl p-8 flex items-center justify-center text-center backface-hidden transition-all duration-500 transform-style-3d bg-white border-2 border-blue-100",
          )}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
        >
          <div>
            <span className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-4 block">מושג</span>
            <h3 className="text-3xl font-bold text-slate-800">{currentCard.term}</h3>
            <p className="text-sm text-gray-400 mt-8">(לחץ כדי להפוך)</p>
          </div>
        </motion.div>

        <motion.div
          className={cn(
            "w-full h-full absolute inset-0 rounded-2xl shadow-xl p-8 flex items-center justify-center text-center backface-hidden transition-all duration-500 transform-style-3d bg-blue-600 text-white",
          )}
          initial={{ rotateY: 180 }}
          animate={{ rotateY: isFlipped ? 0 : 180 }}
        >
          <div>
            <span className="text-xs font-bold text-blue-200 uppercase tracking-wider mb-4 block">הגדרה</span>
            <p className="text-xl leading-relaxed font-medium">{currentCard.definition}</p>
          </div>
        </motion.div>
      </div>

      <div className="flex gap-4 mt-8 w-full max-w-md">
        <button
          onClick={handleNext}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-100 text-red-700 font-bold hover:bg-red-200 transition-colors"
        >
          <X className="w-5 h-5" />
          לא ידעתי
        </button>
        <button
          onClick={markAsKnown}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-100 text-green-700 font-bold hover:bg-green-200 transition-colors"
        >
          <Check className="w-5 h-5" />
          ידעתי!
        </button>
      </div>
    </div>
  );
};
