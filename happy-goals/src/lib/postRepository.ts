import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewPost, Post, ReactionKey } from '../types';
import { getDateKey } from './dailyGoals';

/** 画面はこのインターフェースだけを知っていればOK */
export interface PostRepository {
  list(): Promise<Post[]>; // 新しい順
  add(input: NewPost): Promise<Post>;
  react(postId: string, key: ReactionKey): Promise<void>;
}

const STORAGE_KEY = 'posts:v1';

class LocalPostRepository implements PostRepository {
  private async readAll(): Promise<Post[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Post[]) : [];
  }

  private async writeAll(posts: Post[]) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  }

  async list() {
    const posts = await this.readAll();
    return posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async add(input: NewPost) {
    const now = new Date();
    const post: Post = {
      ...input,
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now.toISOString(),
      dateKey: getDateKey(now),
      reactions: { clap: 0, laugh: 0, sparkle: 0 },
    };
    const posts = await this.readAll();
    await this.writeAll([post, ...posts]);
    return post;
  }

  async react(postId: string, key: ReactionKey) {
    const posts = await this.readAll();
    const target = posts.find((p) => p.id === postId);
    if (target) {
      target.reactions[key] += 1;
      await this.writeAll(posts);
    }
  }
}

// 将来ここを new SupabasePostRepository() に差し替える
export const postRepository: PostRepository = new LocalPostRepository();