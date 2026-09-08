import React from 'react';
import { Laugh, Sparkles, Zap, Star } from 'lucide-react';
import { MomentType, MOMENT_CONFIGS } from '../types';

interface MomentActionButtonsProps {
  onMarkMoment: (type: MomentType) => void;
  onStarLatestMoment: () => void;
  funnyCount: number;
  interestingCount: number;
  weirdCount: number;
  starredCount: number;
  lastMarkedType: MomentType | null;
  lastMomentTime?: string | null;
  isDisabled: boolean;
}

export const MomentActionButtons: React.FC<MomentActionButtonsProps> = ({
  onMarkMoment,
  onStarLatestMoment,
  funnyCount,
  interestingCount,
  weirdCount,
  starredCount,
  lastMarkedType,
  lastMomentTime,
  isDisabled,
}) => {
  const buttons = [
    {
      type: 'funny' as MomentType,
      config: MOMENT_CONFIGS.funny,
      count: funnyCount,
      icon: Laugh,
      gradient: 'from-amber-500/20 to-amber-600/5',
      glow: 'shadow-amber-500/20',
      activeBorder: 'border-amber-400',
      btnId: 'mark-funny-btn',
    },
    {
      type: 'interesting' as MomentType,
      config: MOMENT_CONFIGS.interesting,
      count: interestingCount,
      icon: Sparkles,
      gradient: 'from-sky-500/20 to-sky-600/5',
      glow: 'shadow-sky-500/20',
      activeBorder: 'border-sky-400',
      btnId: 'mark-interesting-btn',
    },
    {
      type: 'weird' as MomentType,
      config: MOMENT_CONFIGS.weird,
      count: weirdCount,
      icon: Zap,
      gradient: 'from-purple-500/20 to-purple-600/5',
      glow: 'shadow-purple-500/20',
      activeBorder: 'border-purple-400',
      btnId: 'mark-weird-btn',
    },
  ];

  return (
    <div className="space-y-2.5">
      {/* 3 Action Buttons: Funny [F], Interesting [I], Weird [W] */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {buttons.map(({ type, config, count, icon: Icon, gradient, glow, activeBorder, btnId }) => {
          const isRecentlyClicked = lastMarkedType === type;

          return (
            <button
              key={type}
              id={btnId}
              type="button"
              onClick={() => onMarkMoment(type)}
              className={`relative group text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer select-none bg-gradient-to-b ${gradient} ${
                isRecentlyClicked
                  ? `${activeBorder} ring-2 ring-zinc-100 scale-[0.97] shadow-lg ${glow}`
                  : `${config.colorBorder} hover:border-zinc-500 hover:shadow-md hover:scale-[1.01]`
              }`}
            >
              {/* Top Row: Hotkey Badge & Count */}
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-md bg-zinc-950/80 border border-zinc-700/80 font-mono text-xs font-black text-white shadow-inner">
                  {config.hotkey}
                </span>

                <span className="px-1.5 py-0.2 rounded font-mono text-[10px] font-bold bg-zinc-950/60 text-zinc-300 border border-zinc-800">
                  {count}
                </span>
              </div>

              {/* Icon & Label */}
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg bg-zinc-950/80 border border-zinc-800 shrink-0 ${config.colorText}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-zinc-100 truncate">
                    {config.label}
                  </div>
                  <div className="text-[10px] text-zinc-400 leading-none truncate hidden sm:block">
                    {type === 'funny' ? 'Laughs' : type === 'interesting' ? 'Noteworthy' : 'Bizarre'}
                  </div>
                </div>
              </div>

              {isDisabled && (
                <div className="mt-1.5 pt-1 border-t border-zinc-800/60 text-[9px] text-zinc-400">
                  Auto-starts timer
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Star Last Moment Banner Bar [S] */}
      <button
        type="button"
        id="star-latest-moment-btn"
        onClick={onStarLatestMoment}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-zinc-900 to-amber-500/10 border border-amber-500/30 hover:border-amber-400/60 hover:bg-amber-500/15 transition-all text-left group cursor-pointer shadow-sm"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-amber-300 group-hover:text-amber-200 truncate">
                Star Last Moment
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-zinc-950 border border-amber-500/40 text-amber-300 font-bold">
                [S]
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 truncate">
              {lastMomentTime ? `Latest at ${lastMomentTime}` : 'Bookmark clip highlights'}
            </p>
          </div>
        </div>

        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
          ⭐ {starredCount}
        </span>
      </button>
    </div>
  );
};
