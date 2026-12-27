import { GoalCategory, ReactionKey } from './types';

export const CATEGORY_META: Record<
  GoalCategory,
  { label: string; emoji: string; color: string }
> = {
  observe: { label: '観察', emoji: '👀', color: '#4F9DFF' },
  action: { label: '行動', emoji: '🏃', color: '#FF7A59' },
  humor: { label: 'ユーモア', emoji: '🤣', color: '#F5B700' },
};

export const REACTIONS: { key: ReactionKey; emoji: string }[] = [
  { key: 'clap', emoji: '👏' },
  { key: 'laugh', emoji: '😂' },
  { key: 'sparkle', emoji: '✨' },
];