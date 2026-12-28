import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewPost, Post, ReactionKey } from '../types';
import { getDateKey } from './dailyGoals';
import { getPhotoUrl } from './photoStorage';
import { supabase } from './supabase';

export interface PostRepository {
  list(): Promise<Post[]>; // 自分の投稿（listMineと同じ）
  listMine(): Promise<Post[]>; // 自分の投稿（新しい順）
  listFriendsToday(): Promise<Post[]>; // 友達の今日の投稿（新しい順）
  add(input: NewPost): Promise<Post>;
  react(postId: string, key: ReactionKey): Promise<void>;
}

// スタンプの数は、次の段階（③）までは端末内に保存する
const REACTION_KEY = 'reactions:v1';
type ReactionMap = Record<string, Post['reactions']>;

async function readReactions(): Promise<ReactionMap> {
  const raw = await AsyncStorage.getItem(REACTION_KEY);
  return raw ? (JSON.parse(raw) as ReactionMap) : {};
}

const emptyReactions = () => ({ clap: 0, laugh: 0, sparkle: 0 });

async function myId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('ログインが必要です');
  return data.user.id;
}

async function rowToPost(
  row: any,
  reactions: ReactionMap,
  names: Record<string, string>
): Promise<Post> {
  return {
    id: row.id,
    userId: row.user_id,
    authorName: names[row.user_id],
    goalId: row.goal_id,
    goalTitle: row.goal_title,
    category: row.category,
    photoUri: await getPhotoUrl(row.photo_path),
    memo: row.memo,
    createdAt: row.created_at,
    dateKey: row.date_key,
    reactions: reactions[row.id] ?? emptyReactions(),
  };
}

class SupabasePostRepository implements PostRepository {
  async list() {
    return this.listMine();
  }

  async listMine() {
    const uid = await myId();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const reactions = await readReactions();
    return Promise.all((data ?? []).map((row) => rowToPost(row, reactions, {})));
  }

  async listFriendsToday() {
    const uid = await myId();
    // 自分が今日まだ投稿していなければ、サーバー側のルールで空が返る
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .neq('user_id', uid)
      .eq('date_key', getDateKey())
      .order('created_at', { ascending: false });
    if (error) throw error;

    const rows = data ?? [];
    if (rows.length === 0) return [];

    // 投稿者の表示名をまとめて取得
    const ids = [...new Set(rows.map((r) => r.user_id as string))];
    const { data: profs, error: e2 } = await supabase
      .from('profiles')
      .select('id, display_name')
      .in('id', ids);
    if (e2) throw e2;

    const names: Record<string, string> = {};
    (profs ?? []).forEach((p) => {
      names[p.id as string] = p.display_name as string;
    });

    const reactions = await readReactions();
    return Promise.all(rows.map((row) => rowToPost(row, reactions, names)));
  }

  async add(input: NewPost) {
    const { data, error } = await supabase
      .from('posts')
      .insert({
        goal_id: input.goalId,
        goal_title: input.goalTitle,
        category: input.category,
        photo_path: input.photoUri, // photoStorageが返した「パス」が入る
        memo: input.memo,
        date_key: getDateKey(),
      })
      .select()
      .single();
    if (error) throw error;

    return rowToPost(data, {}, {});
  }

  async react(postId: string, key: ReactionKey) {
    const reactions = await readReactions();
    const current = reactions[postId] ?? emptyReactions();
    current[key] += 1;
    reactions[postId] = current;
    await AsyncStorage.setItem(REACTION_KEY, JSON.stringify(reactions));
  }
}

export const postRepository: PostRepository = new SupabasePostRepository();
