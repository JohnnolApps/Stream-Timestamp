import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { TimerDisplay } from './components/TimerDisplay';
import { MomentActionButtons } from './components/MomentActionButtons';
import { MomentsList } from './components/MomentsList';
import { StreamSummary } from './components/StreamSummary';
import { SessionsDrawer } from './components/SessionsDrawer';
import { NewSessionModal } from './components/NewSessionModal';
import { Session, Moment, MomentType } from './types';
import { playChirp, formatTimeHMS } from './utils/formatters';
import {
  fetchSessions,
  createSessionApi,
  updateSessionApi,
  deleteSessionApi,
} from './api/sessionsApi';
import { CheckCircle2, Star } from 'lucide-react';

export default function App() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Timer state
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const activeSessionRef = useRef<Session | null>(null);
  const runStartWallClockRef = useRef<number | null>(null);

  // UI state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sound_chirp_enabled');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });
  const [isTypingNotes, setIsTypingNotes] = useState(false);
  const [lastMarkedType, setLastMarkedType] = useState<MomentType | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type?: MomentType | 'star';
  } | null>(null);

  // Modals & Drawers
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // Active session helper
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0] || null;

  // Keep ref synchronized
  useEffect(() => {
    activeSessionRef.current = activeSession;
    if (activeSession) {
      if (activeSession.isRunning) {
        if (!runStartWallClockRef.current) {
          runStartWallClockRef.current = Date.now();
        }
      } else {
        runStartWallClockRef.current = null;
        setDisplaySeconds(activeSession.elapsedSeconds || 0);
      }
    }
  }, [activeSession]);

  // Initial Load
  useEffect(() => {
    async function init() {
      setIsLoading(true);
      const data = await fetchSessions();
      if (data.length > 0) {
        setSessions(data);
        setActiveSessionId(data[0].id);
        setDisplaySeconds(data[0].elapsedSeconds || 0);
      } else {
        // Create initial default session
        const initial = await createSessionApi('Live Stream - ' + new Date().toLocaleDateString());
        setSessions([initial]);
        setActiveSessionId(initial.id);
        setDisplaySeconds(0);
      }
      setIsLoading(false);
    }
    init();
  }, []);

  // Timer Interval Engine
  useEffect(() => {
    const timerInterval = setInterval(() => {
      const curr = activeSessionRef.current;
      if (curr && curr.isRunning && runStartWallClockRef.current) {
        const deltaSec = (Date.now() - runStartWallClockRef.current) / 1000;
        const total = (curr.elapsedSeconds || 0) + deltaSec;
        setDisplaySeconds(total);
      }
    }, 150);

    return () => clearInterval(timerInterval);
  }, []);

  // Sound preference persistence
  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sound_chirp_enabled', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  // Helper to commit session updates locally and to server
  const commitSessionUpdate = useCallback(async (updated: Partial<Session>) => {
    if (!activeSessionRef.current) return;
    const id = activeSessionRef.current.id;

    // Local optimistic update
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
    );

    try {
      await updateSessionApi(id, updated);
    } catch (err) {
      console.error('Failed to sync session update to backend:', err);
    }
  }, []);

  // Start Timer
  const handleStartTimer = async () => {
    if (!activeSession) return;
    const now = new Date().toISOString();
    runStartWallClockRef.current = Date.now();

    await commitSessionUpdate({
      isRunning: true,
      startedAt: activeSession.startedAt || now,
      stoppedAt: null,
    });
  };

  // Pause Timer
  const handlePauseTimer = async () => {
    if (!activeSession) return;
    const currentSec = Math.floor(displaySeconds);
    runStartWallClockRef.current = null;

    await commitSessionUpdate({
      isRunning: false,
      elapsedSeconds: currentSec,
    });
  };

  // Resume Timer
  const handleResumeTimer = async () => {
    if (!activeSession) return;
    runStartWallClockRef.current = Date.now();

    await commitSessionUpdate({
      isRunning: true,
      stoppedAt: null,
    });
  };

  // Stop Timer
  const handleStopTimer = async () => {
    if (!activeSession) return;
    const currentSec = Math.floor(displaySeconds);
    runStartWallClockRef.current = null;
    const now = new Date().toISOString();

    if (soundEnabled) {
      playChirp('stop');
    }

    await commitSessionUpdate({
      isRunning: false,
      stoppedAt: now,
      elapsedSeconds: currentSec,
    });
  };

  // Reset Timer
  const handleResetTimer = async () => {
    if (!activeSession) return;
    runStartWallClockRef.current = null;
    setDisplaySeconds(0);

    await commitSessionUpdate({
      isRunning: false,
      startedAt: null,
      stoppedAt: null,
      elapsedSeconds: 0,
    });
  };

  // Mark a Moment (Funny, Interesting, Weird)
  const handleMarkMoment = useCallback(
    async (type: MomentType) => {
      const curr = activeSessionRef.current;
      if (!curr) return;

      // If session not started, start it automatically so streamer never loses timestamps!
      if (!curr.startedAt || !curr.isRunning) {
        if (!curr.startedAt) {
          runStartWallClockRef.current = Date.now();
          commitSessionUpdate({
            startedAt: new Date().toISOString(),
            isRunning: true,
            stoppedAt: null,
          });
        }
      }

      // Calculate exact timestamp
      let markSec = 0;
      if (runStartWallClockRef.current && curr.isRunning) {
        const delta = (Date.now() - runStartWallClockRef.current) / 1000;
        markSec = Math.max(0, Math.floor((curr.elapsedSeconds || 0) + delta));
      } else {
        markSec = Math.max(0, Math.floor(displaySeconds));
      }

      const formattedTime = formatTimeHMS(markSec);
      const newMoment: Moment = {
        id: 'm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        timestampSeconds: markSec,
        formattedTime,
        type,
        note: '',
        starred: false,
        createdAt: new Date().toISOString(),
      };

      // Play audio chirp
      if (soundEnabled) {
        playChirp(type);
      }

      // Visual feedback
      setLastMarkedType(type);
      setTimeout(() => setLastMarkedType(null), 350);

      const typeName = type.charAt(0).toUpperCase() + type.slice(1);
      setToastMessage({
        text: `Marked ${typeName} moment at ${formattedTime}`,
        type,
      });
      setTimeout(() => setToastMessage(null), 2200);

      // Append to moments
      const updatedMoments = [...curr.moments, newMoment];
      await commitSessionUpdate({
        moments: updatedMoments,
      });
    },
    [displaySeconds, soundEnabled, commitSessionUpdate]
  );

  // Star / Unstar specific moment
  const handleToggleStarMoment = useCallback(
    async (momentId: string) => {
      const curr = activeSessionRef.current;
      if (!curr) return;

      let targetMoment: Moment | null = null;
      const nextMoments = curr.moments.map((m) => {
        if (m.id === momentId) {
          targetMoment = { ...m, starred: !m.starred };
          return targetMoment;
        }
        return m;
      });

      if (!targetMoment) return;

      if ((targetMoment as Moment).starred && soundEnabled) {
        playChirp('star');
      }

      setToastMessage({
        text: (targetMoment as Moment).starred
          ? `⭐ Starred clip at ${(targetMoment as Moment).formattedTime}`
          : `Unstarred clip at ${(targetMoment as Moment).formattedTime}`,
        type: 'star',
      });
      setTimeout(() => setToastMessage(null), 2000);

      await commitSessionUpdate({ moments: nextMoments });
    },
    [soundEnabled, commitSessionUpdate]
  );

  // Star Most Recent Moment (Hotkey "S")
  const handleStarLatestMoment = useCallback(async () => {
    const curr = activeSessionRef.current;
    if (!curr || curr.moments.length === 0) {
      setToastMessage({
        text: 'No moments recorded yet to star! Press F, I, or W first.',
        type: undefined,
      });
      setTimeout(() => setToastMessage(null), 2400);
      return;
    }

    // Find the latest moment
    const latestMoment = curr.moments[curr.moments.length - 1];
    await handleToggleStarMoment(latestMoment.id);
  }, [handleToggleStarMoment]);

  // Global Keyboard Hotkeys Listener [F], [I], [W], [S]
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't fire if modal is open
      if (isNewModalOpen || isDrawerOpen) return;

      // Ignore if user is currently typing in input or textarea
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Ignore key combinations with Ctrl, Meta/Cmd, or Alt
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'f') {
        e.preventDefault();
        handleMarkMoment('funny');
      } else if (key === 'i') {
        e.preventDefault();
        handleMarkMoment('interesting');
      } else if (key === 'w') {
        e.preventDefault();
        handleMarkMoment('weird');
      } else if (key === 's') {
        e.preventDefault();
        handleStarLatestMoment();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMarkMoment, handleStarLatestMoment, isNewModalOpen, isDrawerOpen]);

  // Update Note for a Moment
  const handleUpdateNote = (momentId: string, note: string) => {
    if (!activeSession) return;
    const nextMoments = activeSession.moments.map((m) =>
      m.id === momentId ? { ...m, note } : m
    );
    commitSessionUpdate({ moments: nextMoments });
  };

  // Delete a Moment
  const handleDeleteMoment = (momentId: string) => {
    if (!activeSession) return;
    const nextMoments = activeSession.moments.filter((m) => m.id !== momentId);
    commitSessionUpdate({ moments: nextMoments });
  };

  // Update Stream Summary
  const handleUpdateSummary = (summary: string) => {
    commitSessionUpdate({ summary });
  };

  // Update Session Title
  const handleUpdateTitle = (newTitle: string) => {
    commitSessionUpdate({ title: newTitle });
  };

  // Create New Session
  const handleCreateSession = async (title: string) => {
    const newSession = await createSessionApi(title);
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    runStartWallClockRef.current = null;
    setDisplaySeconds(0);
  };

  // Delete Session
  const handleDeleteSession = async (id: string) => {
    await deleteSessionApi(id);
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeSessionId === id) {
      if (remaining.length > 0) {
        setActiveSessionId(remaining[0].id);
        setDisplaySeconds(remaining[0].elapsedSeconds || 0);
      } else {
        const fresh = await createSessionApi('Stream Session');
        setSessions([fresh]);
        setActiveSessionId(fresh.id);
        setDisplaySeconds(0);
      }
    }
  };

  const funnyCount = activeSession?.moments.filter((m) => m.type === 'funny').length || 0;
  const interestingCount = activeSession?.moments.filter((m) => m.type === 'interesting').length || 0;
  const weirdCount = activeSession?.moments.filter((m) => m.type === 'weird').length || 0;
  const starredCount = activeSession?.moments.filter((m) => m.starred).length || 0;
  const lastMoment = activeSession?.moments && activeSession.moments.length > 0
    ? activeSession.moments[activeSession.moments.length - 1]
    : null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-rose-500/30 selection:text-rose-200">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toastMessage.type === 'star'
              ? 'bg-amber-950/95 text-amber-200 border-amber-500/50 shadow-amber-500/20'
              : toastMessage.type === 'funny'
              ? 'bg-amber-950/90 text-amber-200 border-amber-500/40 shadow-amber-500/10'
              : toastMessage.type === 'interesting'
              ? 'bg-sky-950/90 text-sky-200 border-sky-500/40 shadow-sky-500/10'
              : toastMessage.type === 'weird'
              ? 'bg-purple-950/90 text-purple-200 border-purple-500/40 shadow-purple-500/10'
              : 'bg-zinc-900 text-zinc-200 border-zinc-700 shadow-zinc-900/50'
          }`}
        >
          {toastMessage.type === 'star' ? (
            <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Navigation & Header */}
      <Header
        sessions={sessions}
        activeSession={activeSession}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          const target = sessions.find((s) => s.id === id);
          if (target) setDisplaySeconds(target.elapsedSeconds || 0);
        }}
        onNewSessionClick={() => setIsNewModalOpen(true)}
        onOpenSessionsDrawer={() => setIsDrawerOpen(true)}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      {/* Main Workspace Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-zinc-400 text-sm">Loading stream sessions from server...</p>
          </div>
        ) : activeSession ? (
          <>
            {/* Top Workspace: Left (Timer & Hotkey Deck) | Right (Moments List at top) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (5 cols): Slimmed Square Timer + Action Buttons */}
              <div className="lg:col-span-5 xl:col-span-5 space-y-4">
                <TimerDisplay
                  session={activeSession}
                  currentElapsedSeconds={displaySeconds}
                  onStart={handleStartTimer}
                  onPause={handlePauseTimer}
                  onResume={handleResumeTimer}
                  onStop={handleStopTimer}
                  onReset={handleResetTimer}
                  onUpdateTitle={handleUpdateTitle}
                  isTypingNotes={isTypingNotes}
                />

                <MomentActionButtons
                  onMarkMoment={handleMarkMoment}
                  onStarLatestMoment={handleStarLatestMoment}
                  funnyCount={funnyCount}
                  interestingCount={interestingCount}
                  weirdCount={weirdCount}
                  starredCount={starredCount}
                  lastMarkedType={lastMarkedType}
                  lastMomentTime={lastMoment?.formattedTime}
                  isDisabled={!activeSession.isRunning}
                />
              </div>

              {/* Right Column (7 cols): Marked Moments List placed at top */}
              <div className="lg:col-span-7 xl:col-span-7">
                <MomentsList
                  moments={activeSession.moments}
                  onUpdateNote={handleUpdateNote}
                  onDeleteMoment={handleDeleteMoment}
                  onToggleStar={handleToggleStarMoment}
                  setIsTypingNotes={setIsTypingNotes}
                  isStopped={!!activeSession.stoppedAt}
                />
              </div>
            </div>

            {/* Bottom Row: Stream Summary & Export spanning full width across the bottom */}
            <div className="w-full pt-2">
              <StreamSummary
                session={activeSession}
                onUpdateSummary={handleUpdateSummary}
                setIsTypingNotes={setIsTypingNotes}
              />
            </div>
          </>
        ) : (
          <div className="py-16 text-center text-zinc-400">
            <p>No active session found.</p>
            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="mt-3 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold cursor-pointer"
            >
              Create Session
            </button>
          </div>
        )}
      </main>

      {/* Modals & Drawers */}
      <SessionsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          const target = sessions.find((s) => s.id === id);
          if (target) setDisplaySeconds(target.elapsedSeconds || 0);
        }}
        onCreateSession={handleCreateSession}
        onDeleteSession={handleDeleteSession}
      />

      <NewSessionModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreate={handleCreateSession}
      />
    </div>
  );
}
