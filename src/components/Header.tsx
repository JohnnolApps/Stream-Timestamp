import React from 'react';
import { Radio, Plus, ListVideo, Volume2, VolumeX } from 'lucide-react';
import { Session } from '../types';

interface HeaderProps {
  sessions: Session[];
  activeSession: Session | null;
  onSelectSession: (id: string) => void;
  onNewSessionClick: () => void;
  onOpenSessionsDrawer: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sessions,
  activeSession,
  onSelectSession,
  onNewSessionClick,
  onOpenSessionsDrawer,
  soundEnabled,
  onToggleSound,
}) => {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 p-0.5 shadow-lg shadow-rose-500/20 shrink-0">
            <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
              <Radio className="w-5 h-5 text-rose-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-zinc-100 tracking-tight truncate">
                Stream Timestamp Marker
              </h1>
              {activeSession?.isRunning && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  LIVE
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 hidden sm:block">
              Hotkeys: [F] Funny • [I] Interesting • [W] Weird • [S] Star Clip
            </p>
          </div>
        </div>

        {/* Center/Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Session Switcher Selector */}
          {sessions.length > 0 && (
            <div className="hidden md:flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 max-w-[220px]">
              <span className="text-xs text-zinc-500 shrink-0 font-medium">Session:</span>
              <select
                id="session-quick-select"
                value={activeSession?.id || ''}
                onChange={(e) => onSelectSession(e.target.value)}
                className="bg-transparent text-xs text-zinc-200 font-medium focus:outline-none truncate cursor-pointer w-full"
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id} className="bg-zinc-900 text-zinc-200">
                    {s.title || 'Untitled'} ({s.moments.length} pts)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* All Sessions Drawer Button */}
          <button
            type="button"
            id="all-sessions-btn"
            onClick={onOpenSessionsDrawer}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors cursor-pointer"
            title="Browse all saved stream sessions"
          >
            <ListVideo className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">All Sessions</span>
            <span className="px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 text-[10px] font-mono">
              {sessions.length}
            </span>
          </button>

          {/* New Session Button */}
          <button
            type="button"
            id="new-session-header-btn"
            onClick={onNewSessionClick}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md shadow-emerald-600/20 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Session</span>
          </button>

          {/* Sound Feedback Toggle */}
          <button
            type="button"
            id="toggle-sound-btn"
            onClick={onToggleSound}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                : 'bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:text-zinc-400'
            }`}
            title={soundEnabled ? 'Chirp audio feedback ON' : 'Audio feedback MUTED'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
