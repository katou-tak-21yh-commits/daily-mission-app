export type GoalCategory = 'observe' | 'action' | 'humor';
export type ReactionKey = 'clap' | 'laugh' | 'sparkle';

export type Goal = {
  id: string;
  category: GoalCategory;
  title: string;
};

export type Post = {
  id: string;
  userId: string; // 投稿した人のID
  authorName?: string; // 投稿した人の表示名（友達の投稿で使う）
  goalId: string;
  goalTitle: string;
  category: GoalCategory;
  photoUri: string;
  memo: string;
  createdAt: string; // ISO文字列
  dateKey: string; // 'YYYY-MM-DD'
  reactions: Record<ReactionKey, number>;
};

export type NewPost = Omit<
  Post,
  'id' | 'userId' | 'authorName' | 'createdAt' | 'dateKey' | 'reactions'
>;
