import React, { useState } from 'react';
import { FileText, Copy, Check, Download, Video, Star, Clock } from 'lucide-react';
import { Session } from '../types';
import { formatYouTubeChapters, formatCSV, formatTimeHMS } from '../utils/formatters';

interface StreamSummaryProps {
  session: Session;
  onUpdateSummary: (summary: string) => void;
  setIsTypingNotes: (isTyping: boolean) => void;
}

export const StreamSummary: React.FC<StreamSummaryProps> = ({
  session,
  onUpdateSummary,
  setIsTypingNotes,
}) => {
  const [copiedYouTube, setCopiedYouTube] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const funnyCount = session.moments.filter((m) => m.type === 'funny').length;
  const interestingCount = session.moments.filter((m) => m.type === 'interesting').length;
  const weirdCount = session.moments.filter((m) => m.type === 'weird').length;
  const starredCount = session.moments.filter((m) => m.starred).length;

  const handleCopyYouTube = () => {
    const text = formatYouTubeChapters(session);
    navigator.clipboard.writeText(text);
    setCopiedYouTube(true);
    setTimeout(() => setCopiedYouTube(false), 2000);
  };

  const handleCopyMarkdown = () => {
    let md = `# Stream Log: ${session.title}\n\n`;
    md += `**Total Duration:** ${formatTimeHMS(session.elapsedSeconds)}\n`;
    md += `**Date:** ${new Date(session.createdAt).toLocaleDateString()}\n\n`;
    if (session.summary) {
      md += `## Summary\n${session.summary}\n\n`;
    }
    md += `## Timestamps (${session.moments.length} total)\n`;
    const sorted = [...session.moments].sort((a, b) => a.timestampSeconds - b.timestampSeconds);
    sorted.forEach((m) => {
      const typeLabel = m.type.charAt(0).toUpperCase() + m.type.slice(1);
      const starTag = m.starred ? '⭐ ' : '';
      md += `- **${m.formattedTime}** [${typeLabel}]: ${starTag}${m.note || 'No notes'}\n`;
    });

    navigator.clipboard.writeText(md);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  const handleDownloadCSV = () => {
    const csvContent = formatCSV(session);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTitle = (session.title || 'stream')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_');
    link.href = url;
    link.setAttribute('download', `${safeTitle}_timestamps.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-zinc-100">
              Stream Summary & Export
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Add broadcast recap notes and export formatted chapters directly to your YouTube description or CSV.
          </p>
        </div>

        {/* Quick Breakdown Pills */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            {formatTimeHMS(session.elapsedSeconds)} total
          </span>
          {starredCount > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {starredCount} Starred
            </span>
          )}
          <span className="px-2 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
            {funnyCount} Funny
          </span>
          <span className="px-2 py-1 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30">
            {interestingCount} Interesting
          </span>
          <span className="px-2 py-1 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30">
            {weirdCount} Weird
          </span>
        </div>
      </div>

      {/* Main Grid: Left side for summary notes, Right side for exports and breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Summary Textarea */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <label
            htmlFor="stream-summary-textarea"
            className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider"
          >
            Broadcast Summary & Highlights
          </label>
          <textarea
            id="stream-summary-textarea"
            rows={5}
            placeholder="Write a recap of what happened on stream (e.g. funny glitches encountered, games completed, viewer milestones, raid shoutouts)..."
            value={session.summary}
            onChange={(e) => onUpdateSummary(e.target.value)}
            onFocus={() => setIsTypingNotes(true)}
            onBlur={() => setIsTypingNotes(false)}
            className="w-full text-sm bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus:border-emerald-500/60 rounded-xl p-3.5 text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition-colors leading-relaxed"
          />
          <p className="text-[11px] text-zinc-400 mt-1">
            Auto-saved to server database. Included at the top of YouTube chapter exports.
          </p>
        </div>

        {/* Right: Export Actions Card */}
        <div className="lg:col-span-4 bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-4 space-y-3">
          <div className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
            Export Stream Timestamps
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            One-click copy timestamps ready to paste into YouTube video description with chapter links.
          </p>

          <div className="space-y-2 pt-1">
            {/* YouTube Chapters */}
            <button
              type="button"
              id="copy-youtube-chapters-btn"
              onClick={handleCopyYouTube}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-semibold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              {copiedYouTube ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Copied for YouTube!</span>
                </>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  <span>Copy YouTube Chapters</span>
                </>
              )}
            </button>

            {/* Markdown & CSV side-by-side */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="copy-markdown-btn"
                onClick={handleCopyMarkdown}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-200 font-medium text-xs border border-zinc-700 transition-all cursor-pointer"
              >
                {copiedMarkdown ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Markdown</span>
                  </>
                )}
              </button>

              <button
                type="button"
                id="download-csv-btn"
                onClick={handleDownloadCSV}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-200 font-medium text-xs border border-zinc-700 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV File</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
