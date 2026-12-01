import { useParams, useNavigate } from 'react-router-dom';
import type { CaseType } from '../types';
import { isLetterCompleted, getCompletionCount } from '../utils/progress';

const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');

export default function AlphabetGrid() {
  const { caseType } = useParams<{ caseType: string }>();
  const navigate = useNavigate();
  const ct = (caseType as CaseType) || 'lowercase';
  const isLower = ct === 'lowercase';
  const completionCount = getCompletionCount(ct);

  const displayLetters = isLower
    ? alphabet
    : alphabet.map(l => l.toUpperCase());

  return (
    <div className="min-h-screen w-full bg-[#fbfbfe] text-[#1e1b4b] select-none flex flex-col justify-between">
      {/* Top Header - Full Width, Responsive */}
      <header className="w-full bg-white border-b border-gray-200 px-3 sm:px-6 lg:px-10 py-3 shrink-0 shadow-xs sticky top-0 z-20">
        <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          {/* Logo & School Name */}
          <div
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group min-w-0"
            onClick={() => navigate('/')}
          >
            <img
              src="/logo.png"
              alt="Sri Sairam Kids Play School"
              className="w-9 h-9 sm:w-11 sm:h-11 object-contain group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-sm sm:text-lg font-black text-[#1e1b4b] tracking-tight leading-tight truncate">
                Sri Sairam Kids Play School
              </span>
              <span className="text-[10px] sm:text-xs font-semibold text-indigo-600 truncate">
                we make your child genius
              </span>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
            {/* Active Case Badge */}
            <span className="text-xs sm:text-sm font-bold bg-[#ede9fe] text-[#7c3aed] px-3 py-1.5 border border-purple-200 rounded-lg hidden md:inline-block">
              {isLower ? 'Small Letters (a – z)' : 'Capital Letters (A – Z)'}
            </span>

            {/* Switch Case Button */}
            <button
              type="button"
              onClick={() => navigate(isLower ? '/alphabet/uppercase' : '/alphabet/lowercase')}
              className="h-9 sm:h-10 px-3 sm:px-4 bg-white border border-gray-300 hover:border-indigo-500 hover:bg-indigo-50/60 text-[#1e1b4b] text-xs sm:text-sm font-bold transition-all cursor-pointer rounded-lg shadow-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <svg className="w-4 h-4 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              <span className="hidden sm:inline">
                {isLower ? 'Capital Letters (A – Z)' : 'Small Letters (a – z)'}
              </span>
              <span className="sm:hidden">
                {isLower ? 'A – Z' : 'a – z'}
              </span>
            </button>

            {/* Home Button */}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="h-9 sm:h-10 px-3 sm:px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer rounded-lg shadow-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z" />
              </svg>
              <span>Home</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Area - Centered Horizontally & Vertically */}
      <main className="flex-1 w-full flex flex-col items-center justify-center px-4 sm:px-8 lg:px-12 py-6 sm:py-10">
        <div className="w-full max-w-5xl xl:max-w-6xl flex flex-col items-center">
          {/* Section Header */}
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 mb-5 sm:mb-7 pb-3.5 border-b border-gray-200 text-center sm:text-left">
            <div>
              <h2 className="text-xl sm:text-3xl font-black text-[#1e1b4b] tracking-tight">
                Select a Letter to Practice
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                {isLower ? 'Small Letters (a – z)' : 'Capital Letters (A – Z)'} • Tap any letter to begin
              </p>
            </div>
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3.5 py-1.5 rounded-lg font-bold text-xs sm:text-sm shadow-xs shrink-0">
              <span>⭐</span>
              <span>Progress: {completionCount} / 26 Completed</span>
            </div>
          </div>

          {/* 26 Letter Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-9 gap-2.5 sm:gap-3.5 w-full justify-items-stretch">
            {displayLetters.map((letter) => {
              const baseLetter = letter.toLowerCase();
              const completed = isLetterCompleted(ct, baseLetter);

              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => navigate(`/practice/${ct}/${baseLetter}`)}
                  className={`
                    relative aspect-square text-2xl sm:text-3xl lg:text-4xl font-black flex items-center justify-center cursor-pointer transition-all border rounded-xl shadow-xs hover:shadow-md hover:scale-105 active:scale-95
                    ${completed
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-700 shadow-sm'
                      : 'bg-white border-gray-300 hover:border-indigo-600 text-[#1e1b4b] hover:bg-indigo-50/50'
                    }
                  `}
                >
                  {letter}
                  {completed && (
                    <span className="absolute top-1.5 right-1.5 text-[10px] sm:text-xs bg-emerald-600 text-white w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-bold rounded-full shadow-xs">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Overall Progress Bar Card */}
          <div className="w-full mt-6 sm:mt-8 bg-white p-4 sm:p-5 border border-gray-200 rounded-xl shadow-xs">
            <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4">
              <span className="text-xs sm:text-sm font-bold text-gray-600 whitespace-nowrap">
                Overall Progress
              </span>
              <div className="w-full flex-1 h-3 bg-[#ede9fe] rounded-full overflow-hidden border border-purple-100">
                <div
                  className="h-full bg-[#22c55e] transition-all duration-500 rounded-full"
                  style={{ width: `${(completionCount / 26) * 100}%` }}
                />
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-[#1e1b4b] whitespace-nowrap">
                {completionCount} / 26 ({Math.round((completionCount / 26) * 100)}%)
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer - Full Width */}
      <footer className="w-full bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-10 py-3 text-xs text-gray-500 shrink-0">
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="w-5 h-5 object-contain" />
            <span className="font-bold text-[#1e1b4b]">Sri Sairam Kids Play School</span>
            <span>• we make your child genius</span>
          </div>
          <div>
            Interactive Letter Construction System
          </div>
        </div>
      </footer>
    </div>
  );
}
