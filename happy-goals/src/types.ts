export type GoalCategory = 'observe' | 'action' | 'humor';
export type ReactionKey = 'clap' | 'laugh' | 'sparkle';

export type Goal = {
  id: string;
  category: GoalCategory;
  title: string;
};

export type Post = {
  id: string;
  goalId: string;
  goalTitle: string;
  category: GoalCategory;
  photoUri: string;
  memo: string;
  createdAt: string; // ISO文字列
  dateKey: string; // 'YYYY-MM-DD'（端末のローカル日付）
  reactions: Record<ReactionKey, number>;
};

export type NewPost = Omit<Post, 'id' | 'createdAt' | 'dateKey' | 'reactions'>;