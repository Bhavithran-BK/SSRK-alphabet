import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getCompletionCount } from '../utils/progress';

export default function HomePage() {
  const navigate = useNavigate();
  const lcCount = getCompletionCount('lowercase');
  const ucCount = getCompletionCount('uppercase');

  return (
    <div className="min-h-screen w-full bg-[#fbfbfe] text-[#1e1b4b] flex flex-col justify-between select-none">
      {/* Header */}
      <header className="w-full px-4 sm:px-6 lg:px-10 py-3.5 border-b border-gray-200 bg-white shadow-xs">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <img
              src="/logo.png"
              alt="Sri Sairam Kids Play School"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-xl font-black text-[#1e1b4b] tracking-tight truncate">
                Sri Sairam Kids Play School
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-indigo-600 tracking-wide truncate">
                we make your child genius
              </span>
            </div>
          </div>

          <div className="text-right hidden sm:block shrink-0">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
              Alphabet Learning Portal
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 inline-block mt-0.5">
              Interactive Handwriting
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        {/* Hero Title */}
        <div className="text-center mb-8 sm:mb-10 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#1e1b4b] mb-3 tracking-tight">
            Learn English Alphabet Handwriting
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-500 font-medium">
            Drag the patterns, construct the letters, and learn stroke by stroke!
          </p>
        </div>

        {/* Choice Cards */}
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 items-stretch">
          {/* Small Letters Card */}
          <motion.div
            onClick={() => navigate('/practice/lowercase/a')}
            className="bg-white border border-gray-200 hover:border-indigo-400 p-6 sm:p-8 text-center cursor-pointer transition-all shadow-sm hover:shadow-lg rounded-xl group flex flex-col items-center justify-between"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.995 }}
          >
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 sm:w-28 sm:h-28 mb-4 flex items-center justify-center">
                <img
                  src="/mascot.png"
                  alt="Small Letters"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#1e1b4b] mb-1.5">
                Small Letters Practice
              </h2>
              <div className="inline-block bg-[#ede9fe] text-[#7c3aed] text-xs sm:text-sm font-bold px-3 py-1 rounded-md mb-2.5">
                a – z (26 Letters)
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mb-6 max-w-xs">
                Construct small letters using Standing Lines, Curves, and Dots
              </p>
            </div>

            <div className="w-full mt-auto">
              <button
                type="button"
                className="w-full py-3 px-6 bg-indigo-600 group-hover:bg-indigo-700 text-white font-bold text-sm sm:text-base rounded-lg shadow-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Start Small Letters</span>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </button>
              <span className="text-xs text-emerald-600 font-bold mt-2.5 block min-h-[1rem]">
                {lcCount > 0 ? `⭐ ${lcCount}/26 Completed` : ''}
              </span>
            </div>
          </motion.div>

          {/* Capital Letters Card */}
          <motion.div
            onClick={() => navigate('/practice/uppercase/a')}
            className="bg-white border border-gray-200 hover:border-indigo-400 p-6 sm:p-8 text-center cursor-pointer transition-all shadow-sm hover:shadow-lg rounded-xl group flex flex-col items-center justify-between"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.995 }}
          >
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 sm:w-28 sm:h-28 mb-4 flex items-center justify-center">
                <img
                  src="/mascot-capital.jpg"
                  alt="Capital Letters"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#1e1b4b] mb-1.5">
                Capital Letters Practice
              </h2>
              <div className="inline-block bg-[#ede9fe] text-[#7c3aed] text-xs sm:text-sm font-bold px-3 py-1 rounded-md mb-2.5">
                A – Z (26 Letters)
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mb-6 max-w-xs">
                Construct capital letters using Standing Lines, Crossing Lines, and Sleeping Lines
              </p>
            </div>

            <div className="w-full mt-auto">
              <button
                type="button"
                className="w-full py-3 px-6 bg-indigo-600 group-hover:bg-indigo-700 text-white font-bold text-sm sm:text-base rounded-lg shadow-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Start Capital Letters</span>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </button>
              <span className="text-xs text-emerald-600 font-bold mt-2.5 block min-h-[1rem]">
                {ucCount > 0 ? `⭐ ${ucCount}/26 Completed` : ''}
              </span>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-4 sm:px-6 lg:px-10 py-3 border-t border-gray-200 text-xs text-gray-500 bg-white">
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
