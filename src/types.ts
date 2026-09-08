export type MomentType = 'funny' | 'interesting' | 'weird';

export interface Moment {
  id: string;
  timestampSeconds: number;
  formattedTime: string;
  type: MomentType;
  note: string;
  createdAt: string;
  starred?: boolean;
}

export interface Session {
  id: string;
  title: string;
  createdAt: string;
  startedAt: string | null;
  stoppedAt: string | null;
  isRunning: boolean;
  elapsedSeconds: number;
  summary: string;
  moments: Moment[];
}

export interface MomentTypeConfig {
  type: MomentType;
  label: string;
  hotkey: string;
  description: string;
  iconName: string;
  colorBg: string;
  colorBorder: string;
  colorText: string;
  activeRing: string;
  badgeBg: string;
}

export const MOMENT_CONFIGS: Record<MomentType, MomentTypeConfig> = {
  funny: {
    type: 'funny',
    label: 'Funny',
    hotkey: 'F',
    description: 'Humorous, fail, laugh, or meme moments',
    iconName: 'Laugh',
    colorBg: 'bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30',
    colorBorder: 'border-amber-500/30 hover:border-amber-500/60',
    colorText: 'text-amber-400',
    activeRing: 'ring-amber-400/40',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  interesting: {
    type: 'interesting',
    label: 'Interesting',
    hotkey: 'I',
    description: 'Insightful discussion, clutch play, or smart tip',
    iconName: 'Sparkles',
    colorBg: 'bg-sky-500/10 hover:bg-sky-500/20 active:bg-sky-500/30',
    colorBorder: 'border-sky-500/30 hover:border-sky-500/60',
    colorText: 'text-sky-400',
    activeRing: 'ring-sky-400/40',
    badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  weird: {
    type: 'weird',
    label: 'Weird',
    hotkey: 'W',
    description: 'Glitch, bizarre encounter, or unexplainable event',
    iconName: 'Zap',
    colorBg: 'bg-purple-500/10 hover:bg-purple-500/20 active:bg-purple-500/30',
    colorBorder: 'border-purple-500/30 hover:border-purple-500/60',
    colorText: 'text-purple-400',
    activeRing: 'ring-purple-400/40',
    badgeBg: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
};
