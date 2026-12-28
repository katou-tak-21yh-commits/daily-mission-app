import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CATEGORY_META, REACTIONS } from '../../appConstants';
import { getDateKey } from '../../lib/dailyGoals';
import { postRepository } from '../../lib/postRepository';
import { Post, ReactionKey } from '../../types';

export default function TimelineScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [postedToday, setPostedToday] = useState(false);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const mine = await postRepository.listMine();
      const today = getDateKey();
      const mineToday = mine.filter((p) => p.dateKey === today);

      if (mineToday.length === 0) {
        setPostedToday(false);
        setPosts([]);
      } else {
        const friends = await postRepository.listFriendsToday();
        const merged = [...mineToday, ...friends].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        setPostedToday(true);
        setPosts(merged);
      }
      setError(null);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setReady(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const onReact = async (postId: string, key: ReactionKey) => {
    await postRepository.react(postId, key);
    load();
  };

  const header = <Text style={styles.title}>今日のタイムライン</Text>;

  let empty: React.ReactElement | null = null;
  if (ready && error) {
    empty = <Text style={styles.empty}>読み込めませんでした：{error}</Text>;
  } else if (ready && !postedToday) {
    empty = (
      <View style={styles.lock}>
        <Text style={styles.lockEmoji}>🔒</Text>
        <Text style={styles.lockTitle}>まず1つ投稿しよう</Text>
        <Text style={styles.lockText}>
          今日の目標を1つ報告すると、友達の今日の投稿が見られます。
        </Text>
        <Pressable style={styles.button} onPress={() => router.push('/')}>
          <Text style={styles.buttonText}>ホームで目標を選ぶ</Text>
        </Pressable>
      </View>
    );
  } else if (ready && posts.length === 0) {
    empty = <Text style={styles.empty}>今日の投稿はまだありません</Text>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderItem={({ item }) => {
          const meta = CATEGORY_META[item.category];
          const isMine = !item.authorName;
          return (
            <View style={styles.card}>
              <View style={styles.authorRow}>
                <Text style={styles.author}>
                  🙂 {isMine ? 'あなた' : item.authorName}
                </Text>
                <Text style={styles.time}>
                  {new Date(item.createdAt).toLocaleTimeString('ja-JP', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <Image source={{ uri: item.photoUri }} style={styles.photo} />
              <View style={styles.body}>
                <Text style={[styles.cat, { color: meta.color }]}>
                  {meta.emoji} {meta.label}枠
                </Text>
                <Text style={styles.goalTitle}>{item.goalTitle}</Text>
                {item.memo ? <Text style={styles.memo}>{item.memo}</Text> : null}
                <View style={styles.reactions}>
                  {REACTIONS.map((r) => (
                    <Pressable
                      key={r.key}
                      style={styles.stamp}
                      onPress={() => onReact(item.id, r.key)}
                    >
                      <Text style={styles.stampText}>
                        {r.emoji} {item.reactions[r.key]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF8F3' },
  list: { padding: 20, paddingTop: 48, gap: 16 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  empty: { color: '#888', textAlign: 'center', marginTop: 40 },
  lock: { alignItems: 'center', gap: 10, marginTop: 40, paddingHorizontal: 12 },
  lockEmoji: { fontSize: 48 },
  lockTitle: { fontSize: 20, fontWeight: '800' },
  lockText: { color: '#666', textAlign: 'center' },
  button: {
    backgroundColor: '#FF7A59',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 3 },
  authorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  author: { fontSize: 15, fontWeight: '700' },
  time: { fontSize: 12, color: '#aaa' },
  photo: { width: '100%', aspectRatio: 1, backgroundColor: '#eee' },
  body: { padding: 14, gap: 6 },
  cat: { fontWeight: '700', fontSize: 12 },
  goalTitle: { fontSize: 17, fontWeight: '700' },
  memo: { fontSize: 15, color: '#444' },
  reactions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  stamp: {
    backgroundColor: '#FFF1EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  stampText: { fontSize: 16 },
});
