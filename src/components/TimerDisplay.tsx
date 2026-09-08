import React, { useState } from 'react';
import { Play, Pause, Square, Edit2, Check, RotateCcw, Clock } from 'lucide-react';
import { Session } from '../types';
import { formatTimeHMS } from '../utils/formatters';

interface TimerDisplayProps {
  session: Session;
  currentElapsedSeconds: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReset: () => void;
  onUpdateTitle: (newTitle: string) => void;
  isTypingNotes: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  session,
  currentElapsedSeconds,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
  onUpdateTitle,
  isTypingNotes,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(session.title);

  const handleTitleSubmit = () => {
    if (tempTitle.trim()) {
      onUpdateTitle(tempTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const isNotStarted = !session.startedAt;
  const isRunning = session.isRunning;
  const isPaused = session.startedAt && !session.isRunning && !session.stoppedAt;
  const isStopped = !!session.stoppedAt;

  const formattedClock = formatTimeHMS(currentElapsedSeconds);

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between min-h-[350px] relative overflow-hidden">
      {/* Background glow when live */}
      {isRunning && (
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
      )}

      {/* Top: Session Title and Status Pill */}
      <div className="pb-3 border-b border-zinc-800/80 space-y-2">
        <div className="flex items-center justify-between gap-2">
          {/* Status Pill */}
          <div>
            {isRunning && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span>LIVE RECORDING</span>
              </span>
            )}
            {isPaused && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>PAUSED</span>
              </span>
            )}
            {isNotStarted && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                <span>READY</span>
              </span>
            )}
            {isStopped && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
                <span className="w-2 h-2 rounded-full bg-zinc-500"></span>
                <span>STREAM FINISHED</span>
              </span>
            )}
          </div>

          <span className="text-[11px] font-mono text-zinc-400">
            {session.moments.length} {session.moments.length === 1 ? 'mark' : 'marks'}
          </span>
        </div>

        {/* Title Editing */}
        {isEditingTitle ? (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              id="edit-session-title-input"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTitleSubmit();
                if (e.key === 'Escape') {
                  setTempTitle(session.title);
                  setIsEditingTitle(false);
                }
              }}
              autoFocus
              className="w-full text-base font-bold bg-zinc-950 border border-emerald-500/60 rounded-lg px-2.5 py-1 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="button"
              id="save-session-title-btn"
              onClick={handleTitleSubmit}
              className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              title="Save title"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 group pt-0.5">
            <h2 className="text-base sm:text-lg font-bold text-zinc-100 tracking-tight truncate">
              {session.title || 'Untitled Stream'}
            </h2>
            <button
              type="button"
              id="edit-title-btn"
              onClick={() => {
                setTempTitle(session.title);
                setIsEditingTitle(true);
              }}
              className="opacity-50 group-hover:opacity-100 p-1 text-zinc-400 hover:text-zinc-200 transition-opacity cursor-pointer shrink-0"
              title="Rename session"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Middle: Square Center Timer Readout */}
      <div className="py-4 my-auto flex flex-col items-center justify-center text-center select-none">
        <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-400 mb-1">
          Elapsed Time
        </span>

        <div
          id="active-timer-display"
          className={`font-mono text-4xl sm:text-5xl font-black tracking-tight transition-colors ${
            isRunning
              ? 'text-zinc-50 drop-shadow-[0_0_20px_rgba(255,255,255,0.18)]'
              : isPaused
              ? 'text-amber-400'
              : 'text-zinc-300'
          }`}
        >
          {formattedClock}
        </div>

        <p className="text-xs text-zinc-400 mt-2">
          {isNotStarted && 'Does not auto-start • Click Start when live'}
          {isRunning && 'Recording live timestamps in real time'}
          {isPaused && 'Timer paused • Hotkeys still stamp current time'}
          {isStopped && 'Concluded • Add summary and notes below'}
        </p>
      </div>

      {/* Bottom: Playback Action Controls */}
      <div className="pt-3 border-t border-zinc-800/80 space-y-2.5">
        <div className="flex items-center justify-center gap-2">
          {isNotStarted && (
            <button
              type="button"
              id="start-timer-btn"
              onClick={onStart}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Timer</span>
            </button>
          )}

          {isRunning && (
            <>
              <button
                type="button"
                id="pause-timer-btn"
                onClick={onPause}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-200 font-semibold text-xs border border-zinc-700 transition-all cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </button>

              <button
                type="button"
                id="stop-timer-btn"
                onClick={onStop}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Stream</span>
              </button>
            </>
          )}

          {isPaused && (
            <>
              <button
                type="button"
                id="resume-timer-btn"
                onClick={onResume}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Resume</span>
              </button>

              <button
                type="button"
                id="stop-paused-timer-btn"
                onClick={onStop}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-semibold text-xs transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Stream</span>
              </button>
            </>
          )}

          {isStopped && (
            <>
              <button
                type="button"
                id="resume-stopped-timer-btn"
                onClick={onResume}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs border border-zinc-700 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Resume</span>
              </button>

              <button
                type="button"
                id="reset-timer-btn"
                onClick={onReset}
                className="flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 font-medium text-xs border border-zinc-800 transition-all cursor-pointer"
                title="Reset timer back to 00:00:00"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </>
          )}
        </div>

        {/* Hotkeys Active Banner */}
        <div className="text-center">
          {isTypingNotes ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              Hotkeys paused while typing note
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 bg-zinc-950/60 px-2.5 py-1 rounded-md border border-zinc-800/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Hotkeys: [F] [I] [W] • [S] Star Clip</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
