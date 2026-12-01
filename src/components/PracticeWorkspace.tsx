import { useParams, useNavigate } from 'react-router-dom';
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { CaseType, Stroke } from '../types';
import { markLetterCompleted } from '../utils/progress';
import { sounds } from '../utils/audio';
import LetterWorkspace from './LetterWorkspace';
import PatternTray from './PatternTray';
import CompletionModal from './CompletionModal';

import { lowercaseLetters } from '../data/lowercase';
import { uppercaseLetters } from '../data/uppercase';

const allLetters = 'abcdefghijklmnopqrstuvwxyz'.split('');

export default function PracticeWorkspace() {
  const { caseType, letter } = useParams<{ caseType: string; letter: string }>();
  const ct: CaseType = caseType === 'uppercase' ? 'uppercase' : 'lowercase';
  const currentLetter = (letter || 'a').toLowerCase();

  return (
    <PracticeWorkspaceContent
      key={`${ct}-${currentLetter}`}
      ct={ct}
      currentLetter={currentLetter}
    />
  );
}

interface PracticeWorkspaceContentProps {
  ct: CaseType;
  currentLetter: string;
}

function PracticeWorkspaceContent({ ct, currentLetter }: PracticeWorkspaceContentProps) {
  const navigate = useNavigate();
  const isLower = ct === 'lowercase';

  const letterData = useMemo(() => {
    const letters = isLower ? lowercaseLetters : uppercaseLetters;
    return letters.find(l => l.character.toLowerCase() === currentLetter) || null;
  }, [isLower, currentLetter]);

  const [completedStrokes, setCompletedStrokes] = useState<Set<string>>(() => new Set());
  const [showCompletion, setShowCompletion] = useState(false);
  const [activeHoveredStrokeId, setActiveHoveredStrokeId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => sounds.getMuted());

  // High-performance direct DOM dragging refs (0 lag, 120 FPS GPU accelerated)
  const dragElementRef = useRef<HTMLDivElement | null>(null);
  const dragSvgPathRef = useRef<SVGPathElement | null>(null);
  const dragLabelRef = useRef<HTMLDivElement | null>(null);
  const draggingStrokeRef = useRef<Stroke | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const completionTimerRef = useRef<number | null>(null);
  const alphabetTimerRef = useRef<number | null>(null);

  const clearPendingTimers = useCallback(() => {
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    if (alphabetTimerRef.current !== null) {
      window.clearTimeout(alphabetTimerRef.current);
      alphabetTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const letterIndex = allLetters.indexOf(currentLetter);
  const letterNumber = letterIndex >= 0 ? letterIndex + 1 : 1;
  const progressPercent = Math.round((letterNumber / 26) * 100);
  const hasPrev = letterIndex > 0;
  const hasNext = letterIndex < 25;

  const toggleMute = () => {
    const nextMuted = !isMuted;
    sounds.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const handleStrokeComplete = useCallback((strokeId: string, patternName?: string) => {
    if (!letterData || completedStrokes.has(strokeId)) return;

    if (patternName) {
      sounds.speakPattern(patternName);
    }

    const next = new Set(completedStrokes);
    next.add(strokeId);
    setCompletedStrokes(next);

    if (next.size === letterData.strokes.length) {
      const completedChar = currentLetter;
      const completedCase = ct;
      clearPendingTimers();

      completionTimerRef.current = window.setTimeout(() => {
        sounds.playCelebration();
        markLetterCompleted(completedCase, completedChar);
        setShowCompletion(true);

        // Speak "small A" or "capital A" clearly right after the fanfare notes
        alphabetTimerRef.current = window.setTimeout(() => {
          sounds.speakAlphabetWithCase(completedChar, completedCase);
        }, 450);
      }, 1000);
    }
  }, [letterData, completedStrokes, ct, currentLetter, clearPendingTimers]);

  const handleReset = useCallback(() => {
    clearPendingTimers();
    setCompletedStrokes(new Set());
    setShowCompletion(false);
    setActiveHoveredStrokeId(null);
    hoveredIdRef.current = null;
    sounds.playPickup();
  }, [clearPendingTimers]);

  const goToLetter = useCallback((l: string) => {
    navigate(`/practice/${ct}/${l}`);
  }, [navigate, ct]);

  const goPrev = () => {
    if (hasPrev) goToLetter(allLetters[letterIndex - 1]);
  };

  const goNext = () => {
    if (hasNext) goToLetter(allLetters[letterIndex + 1]);
  };

  // Convert screen coordinates to SVG coordinates
  const getSvgCoordinates = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = document.getElementById('letter-workspace-svg') as SVGSVGElement | null;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const svgPoint = pt.matrixTransform(ctm.inverse());
    return { x: svgPoint.x, y: svgPoint.y };
  };

  // Start dragging
  const handleStartDrag = useCallback((stroke: Stroke, e: ReactPointerEvent) => {
    draggingStrokeRef.current = stroke;
    sounds.playPickup();

    if (dragElementRef.current && dragSvgPathRef.current && dragLabelRef.current) {
      const displayPath = stroke.previewPath || stroke.targetPath;
      dragSvgPathRef.current.setAttribute('d', displayPath);
      dragLabelRef.current.textContent = stroke.patternName;
      dragElementRef.current.style.display = 'block';
      dragElementRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    }
  }, []);

  // Global Pointer Listeners for buttery smooth dragging across mouse and touch
  useEffect(() => {
    const hideDragPreview = () => {
      if (dragElementRef.current) {
        dragElementRef.current.style.display = 'none';
      }
      draggingStrokeRef.current = null;
      hoveredIdRef.current = null;
      setActiveHoveredStrokeId(null);
    };

    const onPointerMove = (e: PointerEvent) => {
      const activeStroke = draggingStrokeRef.current;
      if (!activeStroke || !dragElementRef.current) return;

      dragElementRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      if (!letterData) return;
      const svgCoords = getSvgCoordinates(e.clientX, e.clientY);
      if (!svgCoords) {
        if (hoveredIdRef.current !== null) {
          hoveredIdRef.current = null;
          setActiveHoveredStrokeId(null);
        }
        return;
      }

      let matchedId: string | null = null;
      for (const s of letterData.strokes) {
        if (completedStrokes.has(s.id)) continue;
        const dist = Math.hypot(svgCoords.x - s.targetX, svgCoords.y - s.targetY);
        if (dist <= 65) {
          matchedId = s.id;
          break;
        }
      }

      if (hoveredIdRef.current !== matchedId) {
        hoveredIdRef.current = matchedId;
        setActiveHoveredStrokeId(matchedId);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const activeStroke = draggingStrokeRef.current;
      if (!activeStroke) return;

      hideDragPreview();

      if (!letterData) return;
      const svgCoords = getSvgCoordinates(e.clientX, e.clientY);
      if (!svgCoords) {
        sounds.playGentleError();
        return;
      }

      const distToOwnTarget = Math.hypot(svgCoords.x - activeStroke.targetX, svgCoords.y - activeStroke.targetY);
      if (distToOwnTarget <= 65 && !completedStrokes.has(activeStroke.id)) {
        sounds.playSnap();
        handleStrokeComplete(activeStroke.id, activeStroke.patternName);
        return;
      }

      let foundSnap: Stroke | null = null;
      for (const s of letterData.strokes) {
        if (completedStrokes.has(s.id)) continue;
        const d = Math.hypot(svgCoords.x - s.targetX, svgCoords.y - s.targetY);
        if (d <= 65) {
          if (s.patternName === activeStroke.patternName || s.id === activeStroke.id) {
            foundSnap = s;
            break;
          }
        }
      }

      if (foundSnap) {
        sounds.playSnap();
        handleStrokeComplete(foundSnap.id, foundSnap.patternName);
      } else {
        sounds.playGentleError();
      }
    };

    const onPointerCancel = () => {
      if (draggingStrokeRef.current) {
        hideDragPreview();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [letterData, completedStrokes, handleStrokeComplete]);

  const displayChar = isLower ? currentLetter : currentLetter.toUpperCase();

  return (
    <div className="min-h-screen lg:h-screen lg:max-h-screen w-full bg-[#fbfbfe] text-[#1e1b4b] flex flex-col justify-between lg:overflow-hidden select-none">
      {/* Floating Dragged Preview */}
      <div
        ref={dragElementRef}
        className="fixed pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2 bg-white/95 p-3 shadow-2xl border-2 border-indigo-600 scale-105 rounded-xl"
        style={{ display: 'none', top: 0, left: 0 }}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
          <svg viewBox="0 0 60 60" className="w-full h-full">
            <path
              ref={dragSvgPathRef}
              d=""
              fill="none"
              stroke="#4f46e5"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div
          ref={dragLabelRef}
          className="text-xs font-bold text-center text-[#1e1b4b] mt-1 whitespace-nowrap"
        />
      </div>

      {/* TOP NAVIGATION BAR */}
      <header className="w-full bg-white border-b border-gray-200 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 shrink-0 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & School Name */}
          <div
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0"
            onClick={() => navigate('/')}
          >
            <img
              src="/logo.png"
              alt="Sri Sairam Kids Play School"
              className="w-9 h-9 sm:w-11 sm:h-11 object-contain group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-sm sm:text-lg font-black text-[#1e1b4b] leading-tight tracking-tight truncate">
                Sri Sairam Kids Play School
              </span>
              <span className="text-[10px] sm:text-xs font-semibold text-indigo-600 truncate">
                we make your child genius
              </span>
            </div>
          </div>

          {/* Center Mode Pill (Desktop) */}
          <div className="hidden lg:flex items-center gap-2.5 px-4 py-1.5 bg-[#f5f3ff] border border-purple-200 rounded-lg shrink-0">
            <span className="text-sm font-bold text-[#1e1b4b]">
              {isLower ? 'Small Letters Practice' : 'Capital Letters Practice'}
            </span>
            <span className="bg-[#ede9fe] text-[#7c3aed] text-xs font-extrabold px-2.5 py-0.5 rounded-md">
              {isLower ? 'a – z' : 'A – Z'}
            </span>
          </div>

          {/* Right Action Group */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Desktop Progress */}
            <div className="hidden xl:flex flex-col items-end mr-2">
              <span className="text-xs font-bold text-gray-500">
                Letter {letterNumber} of 26 ({progressPercent}%)
              </span>
              <div className="w-36 h-2.5 bg-[#ede9fe] overflow-hidden rounded-full mt-1 border border-purple-100">
                <div
                  className="h-full bg-[#22c55e] transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Sound Mute Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              className={`h-9 sm:h-10 px-2.5 sm:px-3 border rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${isMuted
                ? 'bg-gray-100 border-gray-300 text-gray-500'
                : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                }`}
            >
              {isMuted ? (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
                </svg>
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07" />
                </svg>
              )}
              <span className="hidden md:inline">{isMuted ? 'Muted' : 'Sound'}</span>
            </button>

            {/* All Letters Button */}
            <button
              type="button"
              onClick={() => navigate(`/alphabet/${ct}`)}
              className="h-9 sm:h-10 px-3 sm:px-4 bg-white border border-gray-300 hover:border-indigo-500 hover:bg-indigo-50/60 text-[#1e1b4b] text-xs sm:text-sm font-bold transition-all cursor-pointer rounded-lg shadow-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <svg className="w-4 h-4 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span className="hidden xs:inline sm:inline">All Letters</span>
              <span className="sm:hidden">Letters</span>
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
              <span className="hidden sm:inline">Home</span>
            </button>
          </div>
        </div>

        {/* Sub-bar on Mobile/Tablet (shows active category and letter progress cleanly) */}
        <div className="flex xl:hidden items-center justify-between gap-3 pt-2 mt-2 border-t border-gray-100 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1e1b4b]">
              {isLower ? 'Small Letters' : 'Capital Letters'}
            </span>
            <span className="bg-[#ede9fe] text-[#7c3aed] text-[11px] font-extrabold px-2 py-0.5 rounded-md">
              {isLower ? 'a – z' : 'A – Z'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-gray-500 whitespace-nowrap">
              {letterNumber} / 26 ({progressPercent}%)
            </span>
            <div className="w-20 sm:w-28 h-2 bg-[#ede9fe] overflow-hidden rounded-full border border-purple-100">
              <div
                className="h-full bg-[#22c55e] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT: Responsive — Vertical flow on mobile/tablet, 3-column fit-to-screen on desktop */}
      <main className="flex-1 min-h-0 max-w-7xl mx-auto w-full flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-4 px-3 sm:px-6 lg:px-8 py-3 items-stretch">
        {/* LEFT COLUMN (Desktop Sidebar): Mascot & Instructions */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col justify-between gap-3 h-full min-h-0">
          {/* Mascot Box */}
          <div className="flex items-center justify-center p-3 bg-white border border-gray-200 rounded-xl shadow-xs shrink-0">
            <img
              src="/mascot.png"
              alt="Mascot"
              className="h-28 xl:h-32 object-contain select-none pointer-events-none"
            />
          </div>

          {/* Instructions Box */}
          <div className="bg-[#f5f3ff] p-4 border border-purple-100 flex-1 flex flex-col justify-between rounded-xl shadow-xs overflow-y-auto">
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-purple-200/70">
                <span className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                  ?
                </span>
                <h3 className="font-bold text-[#1e1b4b] text-sm">
                  How to Play
                </h3>
              </div>

              <div className="flex flex-col gap-3 text-xs text-gray-700">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 bg-[#7c3aed] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 rounded-full">
                    1
                  </span>
                  <span className="font-medium leading-relaxed">
                    Drag a pattern piece from the Available Patterns panel.
                  </span>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 bg-[#7c3aed] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 rounded-full">
                    2
                  </span>
                  <span className="font-medium leading-relaxed">
                    Drop it onto the matching numbered stroke track on the letter.
                  </span>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 bg-[#7c3aed] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 rounded-full">
                    3
                  </span>
                  <span className="font-medium leading-relaxed">
                    Listen to each pattern name and the completed alphabet sound!
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-purple-200/70 text-[11px] text-gray-500 text-center font-semibold">
              Sri Sairam Kids Play School
            </div>
          </div>
        </aside>

        {/* CENTER COLUMN (or Top Panel on Mobile): Letter Workspace */}
        <section className="lg:col-span-6 flex flex-col items-center justify-center min-h-[290px] sm:min-h-[340px] lg:h-full lg:min-h-0">
          {letterData && (
            <LetterWorkspace
              letterData={letterData}
              completedStrokes={completedStrokes}
              activeHoveredStrokeId={activeHoveredStrokeId}
            />
          )}
        </section>

        {/* RIGHT COLUMN (or Bottom Tray on Mobile right under Letter Workspace): Available Patterns */}
        <section className="lg:col-span-3 flex flex-col lg:h-full lg:min-h-0">
          {letterData && (
            <PatternTray
              strokes={letterData.strokes}
              completedStrokes={completedStrokes}
              onStartDrag={handleStartDrag}
            />
          )}
        </section>

        {/* Compact Mobile-only How To Play Strip */}
        <div className="lg:hidden bg-[#f5f3ff] border border-purple-200/80 rounded-xl p-3 text-xs text-gray-700 flex items-center gap-3">
          <img
            src="/mascot.png"
            alt="Mascot"
            className="w-11 h-11 object-contain shrink-0"
          />
          <p className="font-medium leading-snug">
            <span className="font-bold text-[#1e1b4b]">Tip:</span> Drag each pattern piece onto its matching numbered track on the letter above.
          </p>
        </div>
      </main>

      {/* BOTTOM ACTION BAR - Clean, balanced, mobile-friendly */}
      <footer className="w-full bg-white border-t border-gray-200 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 shrink-0 shadow-xs sticky bottom-0 z-20">
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between sm:justify-center gap-2.5 sm:gap-4">
          {/* Previous Button */}
          <button
            type="button"
            onClick={goPrev}
            disabled={!hasPrev}
            className={`
              flex-1 sm:flex-none sm:min-w-[140px] h-10 sm:h-11 px-3 sm:px-6 rounded-lg text-xs sm:text-sm font-bold border transition-all inline-flex items-center justify-center gap-2
              ${hasPrev
                ? 'bg-white text-[#1e1b4b] border-gray-300 hover:bg-gray-50 hover:border-gray-400 cursor-pointer shadow-xs'
                : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-60'
              }
            `}
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-6l-6 6 6 6" />
            </svg>
            <span>Previous</span>
          </button>

          {/* Reset Button */}
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 sm:flex-none sm:min-w-[130px] h-10 sm:h-11 px-3 sm:px-6 rounded-lg bg-white border-2 border-indigo-600 text-indigo-700 text-xs sm:text-sm font-bold hover:bg-indigo-50 transition-all shadow-xs cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Reset</span>
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={goNext}
            disabled={!hasNext}
            className={`
              flex-1 sm:flex-none sm:min-w-[140px] h-10 sm:h-11 px-3 sm:px-6 rounded-lg text-xs sm:text-sm font-bold transition-all shadow-sm inline-flex items-center justify-center gap-2
              ${hasNext
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                : 'bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed opacity-60'
              }
            `}
          >
            <span>Next</span>
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </footer>

      {/* Completion Modal */}
      <AnimatePresence>
        {showCompletion && (
          <CompletionModal
            letter={displayChar}
            caseType={ct}
            onNext={hasNext ? goNext : undefined}
            onReplay={handleReset}
            onHome={() => navigate('/')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
