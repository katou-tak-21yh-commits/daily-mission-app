import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewPost, Post, ReactionKey } from '../types';
import { getDateKey } from './dailyGoals';
import { getPhotoUrl } from './photoStorage';
import { supabase } from './supabase';

export interface PostRepository {
  list(): Promise<Post[]>; // 新しい順
  add(input: NewPost): Promise<Post>;
  react(postId: string, key: ReactionKey): Promise<void>;
}

// スタンプの数は、次の段階までは端末内に保存する
const REACTION_KEY = 'reactions:v1';
type ReactionMap = Record<string, Post['reactions']>;

async function readReactions(): Promise<ReactionMap> {
  const raw = await AsyncStorage.getItem(REACTION_KEY);
  return raw ? (JSON.parse(raw) as ReactionMap) : {};
}

const emptyReactions = () => ({ clap: 0, laugh: 0, sparkle: 0 });

class SupabasePostRepository implements PostRepository {
  async list() {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

    const reactions = await readReactions();

    return Promise.all(
      (data ?? []).map(async (row): Promise<Post> => ({
        id: row.id,
        goalId: row.goal_id,
        goalTitle: row.goal_title,
        category: row.category,
        photoUri: await getPhotoUrl(row.photo_path),
        memo: row.memo,
        createdAt: row.created_at,
        dateKey: row.date_key,
        reactions: reactions[row.id] ?? emptyReactions(),
      }))
    );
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

    return {
      id: data.id,
      goalId: data.goal_id,
      goalTitle: data.goal_title,
      category: data.category,
      photoUri: await getPhotoUrl(data.photo_path),
      memo: data.memo,
      createdAt: data.created_at,
      dateKey: data.date_key,
      reactions: emptyReactions(),
    };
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
