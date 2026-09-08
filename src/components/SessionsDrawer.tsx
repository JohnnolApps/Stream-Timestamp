import React, { useState } from 'react';
import { X, Plus, Trash2, Clock, Calendar, ChevronRight, Check } from 'lucide-react';
import { Session } from '../types';
import { formatTimeHMS } from '../utils/formatters';

interface SessionsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: Session[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onCreateSession: (title: string) => void;
  onDeleteSession: (id: string) => void;
}

export const SessionsDrawer: React.FC<SessionsDrawerProps> = ({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onCreateSession(newTitle.trim());
      setNewTitle('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-zinc-950 border-l border-zinc-800 p-6 flex flex-col shadow-2xl relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-zinc-100">Saved Stream Sessions</h2>
              <p className="text-xs text-zinc-400">
                Persistent across browsers (hosted on locked server)
              </p>
            </div>
            <button
              type="button"
              id="close-sessions-drawer-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Create Form */}
          <form onSubmit={handleCreate} className="mt-4 flex gap-2">
            <input
              type="text"
              id="drawer-new-session-input"
              placeholder="New session title (e.g. Speedrun Practice #3)..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1 text-xs sm:text-sm bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              id="drawer-create-session-btn"
              disabled={!newTitle.trim()}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create</span>
            </button>
          </form>

          {/* Sessions List */}
          <div className="mt-5 flex-1 overflow-y-auto space-y-3 pr-1">
            {sessions.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 text-sm">
                No sessions saved yet. Create one above!
              </div>
            ) : (
              sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                const funnyCount = session.moments.filter((m) => m.type === 'funny').length;
                const interestingCount = session.moments.filter((m) => m.type === 'interesting').length;
                const weirdCount = session.moments.filter((m) => m.type === 'weird').length;

                return (
                  <div
                    key={session.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-zinc-900/90 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20'
                        : 'bg-zinc-900/40 border-zinc-800/80 hover:bg-zinc-900/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => {
                          onSelectSession(session.id);
                          onClose();
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-zinc-100 truncate">
                            {session.title || 'Untitled Stream'}
                          </h4>
                          {isActive && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                              ACTIVE
                            </span>
                          )}
                          {session.isRunning && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[10px] font-semibold animate-pulse">
                              LIVE
                            </span>
                          )}
                        </div>

                        {/* Metadata row */}
                        <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-zinc-500" />
                            {formatTimeHMS(session.elapsedSeconds)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-zinc-500" />
                            {new Date(session.createdAt).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span>{session.moments.length} marks</span>
                        </div>

                        {/* Category dots */}
                        <div className="flex items-center gap-2 mt-2 text-[10px]">
                          <span className="text-amber-400 font-mono font-medium">
                            {funnyCount} Funny
                          </span>
                          <span className="text-zinc-600">/</span>
                          <span className="text-sky-400 font-mono font-medium">
                            {interestingCount} Interesting
                          </span>
                          <span className="text-zinc-600">/</span>
                          <span className="text-purple-400 font-mono font-medium">
                            {weirdCount} Weird
                          </span>
                        </div>
                      </div>

                      {/* Delete / Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        {deletingId === session.id ? (
                          <div className="flex items-center gap-1 bg-rose-950/80 p-1 rounded-lg border border-rose-800">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteSession(session.id);
                                setDeletingId(null);
                              }}
                              className="px-2 py-0.5 bg-rose-600 text-white rounded text-[10px] font-bold hover:bg-rose-500"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="px-1.5 py-0.5 text-zinc-400 hover:text-zinc-200 text-[10px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeletingId(session.id)}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors"
                            title="Delete session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            onSelectSession(session.id);
                            onClose();
                          }}
                          className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg"
                          title="Open session"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
