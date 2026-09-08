import React, { useState } from 'react';
import { Trash2, Copy, Check, ArrowDownUp, Clock, Laugh, Sparkles, Zap, Star } from 'lucide-react';
import { Moment, MomentType, MOMENT_CONFIGS } from '../types';

interface MomentsListProps {
  moments: Moment[];
  onUpdateNote: (momentId: string, note: string) => void;
  onDeleteMoment: (momentId: string) => void;
  onToggleStar: (momentId: string) => void;
  setIsTypingNotes: (isTyping: boolean) => void;
  isStopped: boolean;
}

export const MomentsList: React.FC<MomentsListProps> = ({
  moments,
  onUpdateNote,
  onDeleteMoment,
  onToggleStar,
  setIsTypingNotes,
  isStopped,
}) => {
  const [filterType, setFilterType] = useState<MomentType | 'all' | 'starred'>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const starredCount = moments.filter((m) => m.starred).length;

  const filteredMoments = moments
    .filter((m) => {
      if (filterType === 'all') return true;
      if (filterType === 'starred') return !!m.starred;
      return m.type === filterType;
    })
    .sort((a, b) =>
      sortOrder === 'asc'
        ? a.timestampSeconds - b.timestampSeconds
        : b.timestampSeconds - a.timestampSeconds
    );

  const handleCopySingle = (moment: Moment) => {
    const typeLabel = moment.type.charAt(0).toUpperCase() + moment.type.slice(1);
    const starPrefix = moment.starred ? '⭐ ' : '';
    const text = `${moment.formattedTime} [${typeLabel}] ${starPrefix}${moment.note}`.trim();
    navigator.clipboard.writeText(text);
    setCopiedId(moment.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const getMomentIcon = (type: MomentType) => {
    switch (type) {
      case 'funny':
        return <Laugh className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'interesting':
        return <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />;
      case 'weird':
        return <Zap className="w-4 h-4 text-purple-400 shrink-0" />;
    }
  };

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xl">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-zinc-100">
              Marked Moments
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-mono text-xs font-semibold">
              {moments.length}
            </span>
            {starredCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {starredCount}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            {isStopped
              ? 'Stream concluded. Review marks, star top clips, and add notes.'
              : 'Live stream timestamps recorded in real time. Press [S] to star the last moment.'}
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter Pills */}
          <div className="flex items-center bg-zinc-950/80 border border-zinc-800 rounded-lg p-1 text-xs">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterType === 'all'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All ({moments.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('starred')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterType === 'starred'
                  ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/40'
                  : 'text-zinc-400 hover:text-amber-300'
              }`}
              title="Filter by starred clip moments"
            >
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>Starred ({starredCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterType('funny')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterType === 'funny'
                  ? 'bg-amber-500/20 text-amber-300 font-semibold'
                  : 'text-zinc-400 hover:text-amber-400'
              }`}
            >
              Funny ({moments.filter((m) => m.type === 'funny').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('interesting')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterType === 'interesting'
                  ? 'bg-sky-500/20 text-sky-300 font-semibold'
                  : 'text-zinc-400 hover:text-sky-400'
              }`}
            >
              Interesting ({moments.filter((m) => m.type === 'interesting').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('weird')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterType === 'weird'
                  ? 'bg-purple-500/20 text-purple-300 font-semibold'
                  : 'text-zinc-400 hover:text-purple-400'
              }`}
            >
              Weird ({moments.filter((m) => m.type === 'weird').length})
            </button>
          </div>

          {/* Sort Toggle */}
          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
            title="Toggle chronological vs reverse order"
          >
            <ArrowDownUp className="w-3.5 h-3.5 text-zinc-400" />
            <span>{sortOrder === 'asc' ? 'Chronological' : 'Newest First'}</span>
          </button>
        </div>
      </div>

      {/* Moments List Body */}
      <div className="mt-4">
        {moments.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-zinc-800/80 bg-zinc-950/40">
            <Clock className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-300">No moments recorded yet</p>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1">
              Start the stream timer, then hit hotkeys <kbd className="font-mono text-amber-400 font-bold">[F]</kbd> for funny, <kbd className="font-mono text-sky-400 font-bold">[I]</kbd> for interesting, or <kbd className="font-mono text-purple-400 font-bold">[W]</kbd> for weird moments. Press <kbd className="font-mono text-yellow-300 font-bold">[S]</kbd> to star the last moment!
            </p>
          </div>
        ) : filteredMoments.length === 0 ? (
          <div className="py-8 text-center text-zinc-400 text-xs">
            No moments matching the selected filter.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredMoments.map((moment) => {
              const config = MOMENT_CONFIGS[moment.type];
              const isStarred = !!moment.starred;

              return (
                <div
                  key={moment.id}
                  className={`group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-all ${
                    isStarred
                      ? 'bg-amber-950/20 border-amber-500/40 shadow-sm shadow-amber-500/5'
                      : 'bg-zinc-950/70 border-zinc-800/90 hover:border-zinc-700'
                  }`}
                >
                  {/* Left: Star button + Timestamp + Type Badge */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleStar(moment.id)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isStarred
                          ? 'text-amber-400 hover:text-amber-300 bg-amber-500/10'
                          : 'text-zinc-600 hover:text-amber-400 hover:bg-zinc-900'
                      }`}
                      title={isStarred ? 'Unstar this clip' : 'Star as top clip (Hotkey [S] stars latest)'}
                    >
                      <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-400' : ''}`} />
                    </button>

                    <span className="font-mono text-base sm:text-lg font-bold text-zinc-100 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800 tracking-wider">
                      {moment.formattedTime}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${config.badgeBg}`}
                    >
                      {getMomentIcon(moment.type)}
                      <span>{config.label}</span>
                    </span>
                  </div>

                  {/* Center: Note Input (Editable) */}
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      placeholder="Add note or context (e.g., 'NPC glitch on ceiling')..."
                      value={moment.note}
                      onChange={(e) => onUpdateNote(moment.id, e.target.value)}
                      onFocus={() => setIsTypingNotes(true)}
                      onBlur={() => setIsTypingNotes(false)}
                      className="w-full text-xs sm:text-sm bg-zinc-900/50 hover:bg-zinc-900 focus:bg-zinc-900 border border-transparent focus:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-200 placeholder:text-zinc-600 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Right: Actions (Copy, Delete) */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleCopySingle(moment)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Copy timestamp and note"
                    >
                      {copiedId === moment.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteMoment(moment.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete this timestamp"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
