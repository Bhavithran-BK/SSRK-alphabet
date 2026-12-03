import { useRef } from 'react';
import type { LetterData, Stroke } from '../types';
import { sounds } from '../utils/audio';

interface LetterWorkspaceProps {
  letterData: LetterData;
  completedStrokes: Set<string>;
  activeStrokeId: string | null;
  activeHoveredStrokeId?: string | null;
}

// Colors for stroke order reference badges (1: pink, 2: blue, 3: orange, 4: green)
const stepColors: Record<number, { bg: string; text: string }> = {
  1: { bg: '#ec4899', text: '#ffffff' }, // Pink
  2: { bg: '#3b82f6', text: '#ffffff' }, // Blue
  3: { bg: '#f97316', text: '#ffffff' }, // Orange
  4: { bg: '#10b981', text: '#ffffff' }, // Green
};

export default function LetterWorkspace({
  letterData,
  completedStrokes,
  activeStrokeId,
  activeHoveredStrokeId,
}: LetterWorkspaceProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const isAllComplete = letterData.strokes.every(s => completedStrokes.has(s.id));
  const isLower = letterData.caseType === 'lowercase';
  const displayChar = isLower ? letterData.character.toLowerCase() : letterData.character.toUpperCase();

  // Order strokes in SVG layers so the active stroke & its badge are NEVER hidden behind other tracks:
  // 1. Future uncompleted strokes (no badge)
  // 2. Completed strokes (solid green)
  // 3. Currently active stroke (highlighted track + revealed numbered badge on top)
  const orderedStrokes: { stroke: Stroke; idx: number; layer: 'future' | 'completed' | 'active' }[] = [];
  letterData.strokes.forEach((stroke, idx) => {
    if (completedStrokes.has(stroke.id)) {
      orderedStrokes.push({ stroke, idx, layer: 'completed' });
    } else if (stroke.id === activeStrokeId) {
      orderedStrokes.push({ stroke, idx, layer: 'active' });
    } else {
      orderedStrokes.push({ stroke, idx, layer: 'future' });
    }
  });

  const layerPriority = { future: 0, completed: 1, active: 2 };
  orderedStrokes.sort((a, b) => layerPriority[a.layer] - layerPriority[b.layer]);

  return (
    <div className="bg-white border border-gray-200 shadow-xs flex flex-col items-center justify-between h-full w-full p-3 sm:p-5 relative rounded-xl select-none">
      {/* Top Header Label */}
      <div className="w-full flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5 mb-2">
        <span className="text-[11px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">
          Letter Stroke Guide
        </span>
        <div className="flex items-center gap-2">
          <div className="bg-[#ede9fe] px-3 sm:px-3.5 py-1 flex items-center gap-1.5 border border-purple-200 rounded-md">
            <span className="text-[#1e1b4b] text-xs font-semibold">
              {isLower ? 'Small' : 'Capital'}:
            </span>
            <span className="text-[#6d28d9] text-sm sm:text-base font-extrabold leading-none">
              {displayChar}
            </span>
          </div>
          <button
            type="button"
            onClick={() => sounds.speakAlphabetWithCase(displayChar, letterData.caseType)}
            title={`Hear "${isLower ? 'small' : 'capital'} ${displayChar}"`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
            </svg>
          </button>
        </div>
      </div>

      {/* SVG Container - Stroke Track & Hollow Line Shape matching Stroke Order Reference */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center p-1 sm:p-2">
        <svg
          ref={svgRef}
          viewBox={letterData.viewBox || '0 0 200 200'}
          className="w-full h-full max-w-[230px] max-h-[230px] sm:max-w-[300px] sm:max-h-[300px] lg:max-h-[48vh] lg:max-w-[48vh] aspect-square"
          id="letter-workspace-svg"
          style={{ touchAction: 'none' }}
        >
          {orderedStrokes.map(({ stroke, idx, layer }) => {
            const isCompleted = layer === 'completed';
            const isActive = layer === 'active';
            const isHovered = activeHoveredStrokeId === stroke.id;
            const strokeNum = stroke.strokeNumber || (idx + 1);
            const stepStyle = stepColors[strokeNum] || stepColors[1];
            const startPt = stroke.startPoint || [stroke.targetX, stroke.targetY];
            const isDot = stroke.patternName === 'Dot';

            return (
              <g key={stroke.id} id={`target-stroke-${stroke.id}`}>
                {/* 1. OUTER BORDER of the Stroke Track */}
                {!isCompleted && !isDot && (
                  <path
                    d={stroke.targetPath}
                    fill="none"
                    stroke={isHovered ? '#16a34a' : isActive ? '#22c55e' : '#cbd5e1'}
                    strokeWidth={isHovered ? '24' : isActive ? '23' : '22'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-colors duration-150"
                  />
                )}

                {/* 2. INNER FILL of the Stroke Track (Hollow tunnel) */}
                {!isCompleted && !isDot && (
                  <path
                    d={stroke.targetPath}
                    fill="none"
                    stroke={isHovered ? '#dcfce7' : isActive ? '#f0fdf4' : '#f8fafc'}
                    strokeWidth="18"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-colors duration-150"
                  />
                )}

                {/* 3. CENTER DASHED GUIDELINE inside the track */}
                {!isCompleted && !isDot && (
                  <path
                    d={stroke.targetPath}
                    fill="none"
                    stroke={isHovered ? '#16a34a' : isActive ? '#4ade80' : '#cbd5e1'}
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 4. For DOT strokes (circular mark) */}
                {!isCompleted && isDot && (
                  <circle
                    cx={startPt[0]}
                    cy={startPt[1]}
                    r="12"
                    fill={isHovered ? '#dcfce7' : isActive ? '#f0fdf4' : '#f8fafc'}
                    stroke={isHovered ? '#16a34a' : isActive ? '#22c55e' : '#cbd5e1'}
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                )}

                {/* 5. COMPLETED STROKE (Solid Vibrant Green Fill) */}
                {isCompleted && (
                  <path
                    d={stroke.targetPath}
                    fill={isDot ? '#22c55e' : 'none'}
                    stroke="#22c55e"
                    strokeWidth={isDot ? '3' : '20'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 6. NUMBERED BADGE: Revealed ONLY for the currently active stroke so numbers never overlap */}
                {isActive && (
                  <g className="pointer-events-none">
                    <circle
                      cx={startPt[0]}
                      cy={startPt[1]}
                      r="10.5"
                      fill={stepStyle.bg}
                      stroke="#ffffff"
                      strokeWidth="2.2"
                    />
                    <text
                      x={startPt[0]}
                      y={startPt[1] + 3.5}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10"
                      fontWeight="900"
                    >
                      {strokeNum}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Completion Celebration Overlay */}
        {isAllComplete && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/85 pointer-events-none rounded-lg animate-bounce-in">
            <span className="text-5xl mb-2">🎉</span>
            <span className="text-base sm:text-xl font-black text-emerald-600 bg-white px-4 sm:px-5 py-1.5 border border-emerald-300 rounded-lg shadow-sm">
              {isLower ? `Small "${displayChar}"` : `Capital "${displayChar}"`} Completed!
            </span>
          </div>
        )}
      </div>

      {/* Footer hint */}
      <div className="w-full text-center text-[11px] sm:text-xs text-gray-500 font-medium border-t border-gray-100 pt-2 mt-1">
        {isAllComplete ? (
          <span className="text-emerald-600 font-bold">Awesome work! Ready for the next letter.</span>
        ) : (
          <span>Place the highlighted green pattern onto the numbered track in order</span>
        )}
      </div>
    </div>
  );
}
