import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { Shuffle, CheckCircle2, AlertCircle } from 'lucide-react';

interface MatchItem {
  id: string;
  text: string;
  type: 'theorist' | 'quote';
  matchId: string;
}

const initialPairs = [
  { theorist: "דונלד ויניקוט", quote: "אין דבר כזה תינוק, יש תינוק ומי שמטפל בו." },
  { theorist: "מלאני קליין", quote: "התינוק חווה את העולם במונחים של 'שד טוב' ו'שד רע'." },
  { theorist: "זיגמונד פרויד", quote: "במקום שהיה איד, שם יהיה אגו." },
  { theorist: "קרל רוג'רס", quote: "הפרדוקס המוזר הוא שרק כאשר אני מקבל את עצמי כפי שאני, אז אני יכול להשתנות." },
  { theorist: "היינץ קוהוט", quote: "האדם זקוק לזולת-עצמי (Selfobject) כדי לקיים תחושת עצמי לכידה." },
  { theorist: "ג'ון בולבי", quote: "התקשרות היא צורך ראשוני להישרדות, כמו אוכל." }
];

export const MatchingGame = () => {
  const [items, setItems] = useState<MatchItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<string[]>([]);

  useEffect(() => {
    const newItems: MatchItem[] = [];
    initialPairs.forEach((pair, index) => {
      const matchId = `pair-${index}`;
      newItems.push({ id: `theorist-${index}`, text: pair.theorist, type: 'theorist', matchId });
      newItems.push({ id: `quote-${index}`, text: pair.quote, type: 'quote', matchId });
    });
    // Shuffle
    setItems(newItems.sort(() => Math.random() - 0.5));
  }, []);

  const handleCardClick = (id: string) => {
    if (matchedIds.includes(id) || wrongPair.length > 0) return;

    if (selectedId === null) {
      setSelectedId(id);
    } else {
      if (selectedId === id) {
        setSelectedId(null);
        return;
      }

      const firstItem = items.find(i => i.id === selectedId);
      const secondItem = items.find(i => i.id === id);

      if (firstItem && secondItem && firstItem.matchId === secondItem.matchId) {
        setMatchedIds([...matchedIds, firstItem.id, secondItem.id]);
        setSelectedId(null);
      } else {
        setWrongPair([selectedId, id]);
        setTimeout(() => {
          setWrongPair([]);
          setSelectedId(null);
        }, 1000);
      }
    }
  };

  const isComplete = matchedIds.length === items.length && items.length > 0;

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">משחק התאמות: מי אמר למי?</h2>
        <p className="text-slate-600">התאימו בין התיאורטיקן לבין הציטוט או הרעיון המרכזי שלו.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((item) => {
          const isSelected = selectedId === item.id;
          const isMatched = matchedIds.includes(item.id);
          const isWrong = wrongPair.includes(item.id);

          return (
            <motion.div
              key={item.id}
              layoutId={item.id}
              onClick={() => handleCardClick(item.id)}
              className={cn(
                "p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center justify-center text-center min-h-[120px]",
                isMatched 
                  ? "bg-green-100 border-green-400 opacity-50 cursor-default" 
                  : isWrong 
                    ? "bg-red-100 border-red-400 animate-shake" 
                    : isSelected 
                      ? "bg-blue-100 border-blue-500 shadow-md scale-105" 
                      : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm"
              )}
            >
              <p className={cn("font-medium", item.type === 'theorist' ? "text-lg font-bold" : "text-sm")}>
                {item.text}
              </p>
            </motion.div>
          );
        })}
      </div>

      {isComplete && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-green-100 rounded-2xl text-center border border-green-200"
        >
          <h3 className="text-2xl font-bold text-green-800 mb-2">כל הכבוד! 🎉</h3>
          <p className="text-green-700">השלמת את כל ההתאמות בהצלחה.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors flex items-center gap-2 mx-auto"
          >
            <Shuffle className="w-4 h-4" />
            שחק שוב
          </button>
        </motion.div>
      )}
    </div>
  );
};
