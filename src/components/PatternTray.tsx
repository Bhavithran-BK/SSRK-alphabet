import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Stroke } from '../types';
import { sounds } from '../utils/audio';

interface PatternTrayProps {
  strokes: Stroke[];
  completedStrokes: Set<string>;
  activeStrokeId: string | null;
  onStartDrag: (stroke: Stroke, e: ReactPointerEvent) => void;
}

const stepColors: Record<number, { bg: string; text: string }> = {
  1: { bg: '#ec4899', text: '#ffffff' }, // Pink
  2: { bg: '#3b82f6', text: '#ffffff' }, // Blue
  3: { bg: '#f97316', text: '#ffffff' }, // Orange
  4: { bg: '#10b981', text: '#ffffff' }, // Green
};

export default function PatternTray({
  strokes,
  completedStrokes,
  activeStrokeId,
  onStartDrag,
}: PatternTrayProps) {
  return (
    <div className="bg-white border border-gray-200 shadow-xs flex flex-col h-full w-full p-3.5 sm:p-4 rounded-xl select-none">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <svg className="w-4 h-4 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5a2.5 2.5 0 00-5 0V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7s2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5a2.5 2.5 0 000-5z" />
          </svg>
          <h2 className="text-xs font-bold text-[#1e1b4b] uppercase tracking-wide whitespace-nowrap">
            Available Patterns
          </h2>
        </div>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0 whitespace-nowrap">
          In Order 1→{strokes.length}
        </span>
      </div>

      {/* Pattern Cards List */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-2.5 sm:gap-3 flex-1 lg:overflow-y-auto lg:pr-0.5">
        {strokes.map((stroke, index) => {
          const isDone = completedStrokes.has(stroke.id);
          const isActive = stroke.id === activeStrokeId;
          const isLocked = !isDone && !isActive;
          const strokeNum = stroke.strokeNumber || (index + 1);
          const stepStyle = stepColors[strokeNum] || stepColors[1];
          const displayPath = stroke.previewPath || stroke.targetPath;
          const isDot = stroke.patternName === 'Dot';

          return (
            <div
              key={stroke.id}
              style={{ touchAction: isActive ? 'none' : 'auto' }}
              className={`
                relative border transition-all p-2.5 sm:p-3.5 flex flex-col items-center justify-center rounded-lg
                ${isDone
                  ? 'border-emerald-300 bg-emerald-50/50 opacity-65 cursor-default'
                  : isActive
                    ? 'border-2 border-emerald-500 ring-2 ring-emerald-200/80 bg-emerald-50/20 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing'
                    : 'border-gray-200 bg-gray-50/80 opacity-50 cursor-not-allowed'
                }
              `}
              onPointerDown={(e) => {
                if (isActive) {
                  e.preventDefault();
                  onStartDrag(stroke, e);
                }
              }}
            >
              {/* Stroke Order Number Badge */}
              <div
                className={`absolute top-2 left-2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shadow-xs ${
                  isLocked ? 'grayscale opacity-70' : ''
                }`}
                style={{ backgroundColor: stepStyle.bg, color: stepStyle.text }}
                title={`Stroke ${strokeNum}`}
              >
                {strokeNum}
              </div>

              {/* Status Badge */}
              {isDone ? (
                <span className="absolute top-2 right-2 text-emerald-700 font-bold text-[10px] sm:text-[11px] bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                  ✓ Placed
                </span>
              ) : isActive ? (
                <span className="absolute top-2 right-2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                  Drag
                </span>
              ) : (
                <span className="absolute top-2 right-2 text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
                  Locked
                </span>
              )}

              {/* SVG Pattern Shape */}
              <div className="w-16 h-12 sm:w-20 sm:h-14 flex items-center justify-center my-1.5 pointer-events-none">
                <svg
                  viewBox="0 0 60 60"
                  className="w-full h-full"
                >
                  <path
                    d={displayPath}
                    fill={isDot ? (isDone ? '#22c55e' : isActive ? '#16a34a' : '#9ca3af') : 'none'}
                    stroke={isDone ? '#22c55e' : isActive ? '#4f46e5' : '#9ca3af'}
                    strokeWidth={isDot ? '2' : '6.5'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Pattern Name + Hear Icon */}
              <div className="text-center font-bold text-[#1e1b4b] text-xs sm:text-sm mt-0.5 flex items-center justify-center gap-1.5">
                <span className={isLocked ? 'text-gray-400' : ''}>{stroke.patternName}</span>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.speakPattern(stroke.patternName);
                  }}
                  title={`Hear "${stroke.patternName}"`}
                  className="inline-flex items-center justify-center w-6 h-6 rounded-md text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Instructions */}
      <div className="hidden lg:block pt-2.5 mt-2 border-t border-gray-100 text-[11px] text-gray-500 text-center font-medium shrink-0">
        Drag the green-outlined pattern onto its numbered track
      </div>
    </div>
  );
}
