import { motion } from 'framer-motion';
import type { CaseType } from '../types';
import { sounds } from '../utils/audio';

interface CompletionModalProps {
  letter: string;
  caseType: CaseType;
  onNext?: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export default function CompletionModal({
  letter,
  caseType,
  onNext,
  onReplay,
  onHome,
}: CompletionModalProps) {
  const isLower = caseType === 'lowercase';
  const confettiColors = ['#10B981', '#3B82F6', '#F59E0B', '#EC4899', '#8B5CF6'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
      {/* Falling confetti */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 28 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-confetti"
            style={{
              left: `${(i * 3.7) % 100}%`,
              width: `${8 + (i % 4) * 3}px`,
              height: `${8 + (i % 4) * 3}px`,
              backgroundColor: confettiColors[i % confettiColors.length],
              animationDelay: `${(i % 6) * 0.25}s`,
              animationDuration: `${2.2 + (i % 3) * 0.6}s`,
            }}
          />
        ))}
      </div>

      <motion.div
        className="relative bg-white p-6 sm:p-8 max-w-sm sm:max-w-md w-full shadow-2xl border border-emerald-300 text-center z-10 rounded-xl"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
      >
        {/* School Logo */}
        <div className="flex items-center justify-center gap-2 mb-3">
          <img src="/logo.png" alt="Sri Sairam Kids Play School" className="w-8 h-8 object-contain" />
          <span className="text-xs font-bold text-[#1e1b4b]">Sri Sairam Kids Play School</span>
        </div>

        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-2xl mb-2">
          ⭐
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-emerald-600 mb-1">
          Awesome Work!
        </h2>
        <p className="text-gray-600 text-sm mb-4">
          You built <span className="font-bold text-[#1e1b4b]">{isLower ? 'small' : 'capital'} {letter}</span>!
        </p>

        {/* Large completed letter display with clear audio trigger */}
        <div className="flex flex-col items-center mb-5">
          <button
            type="button"
            className="group w-40 h-40 sm:w-44 sm:h-44 bg-emerald-50 hover:bg-emerald-100/80 border-2 border-emerald-300 flex items-center justify-center cursor-pointer rounded-2xl shadow-inner transition-colors overflow-hidden"
            onClick={() => sounds.speakAlphabetWithCase(letter, caseType)}
            title={`Hear "${isLower ? 'small' : 'capital'} ${letter}"`}
          >
            <span className="text-8xl sm:text-9xl font-black text-emerald-600 select-none leading-[1.1] -translate-y-1">
              {letter}
            </span>
          </button>
          <button
            type="button"
            onClick={() => sounds.speakAlphabetWithCase(letter, caseType)}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-700 transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
            </svg>
            <span>Listen</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              className="w-full py-3 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer transition-all rounded-lg shadow-sm flex items-center justify-center gap-2"
            >
              <span>Next Letter</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
              </svg>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="py-2.5 px-4 bg-gray-50 hover:bg-gray-100 text-gray-800 font-bold text-xs sm:text-sm cursor-pointer transition-colors border border-gray-300 rounded-lg flex items-center justify-center gap-1.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Try Again</span>
            </button>
            <button
              type="button"
              onClick={onHome}
              className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors rounded-lg shadow-xs flex items-center justify-center gap-1.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z" />
              </svg>
              <span>Home</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
