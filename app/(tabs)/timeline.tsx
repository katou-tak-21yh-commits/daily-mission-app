import { useFocusEffect } from 'expo-router';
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
import { CATEGORY_META, REACTIONS } from '../../src/constants';
import { postRepository } from '../../src/lib/postRepository';
import { Post, ReactionKey } from '../../src/types';

export default function TimelineScreen() {
  const [posts, setPosts] = useState<Post[]>([]);

  const load = useCallback(() => {
    postRepository.list().then(setPosts);
  }, []);

  useFocusEffect(load);

  const onReact = async (postId: string, key: ReactionKey) => {
    await postRepository.react(postId, key);
    load();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.title}>タイムライン</Text>}
        ListEmptyComponent={
          <Text style={styles.empty}>まだ投稿がありません。ホームから報告してみよう！</Text>
        }
        renderItem={({ item }) => {
          const meta = CATEGORY_META[item.category];
          return (
            <View style={styles.card}>
              <Image source={{ uri: item.photoUri }} style={styles.photo} />
              <View style={styles.body}>
                <Text style={[styles.cat, { color: meta.color }]}>
                  {meta.emoji} {meta.label}枠
                </Text>
                <Text style={styles.goalTitle}>{item.goalTitle}</Text>
                {item.memo ? <Text style={styles.memo}>{item.memo}</Text> : null}
                <Text style={styles.time}>
                  {new Date(item.createdAt).toLocaleString('ja-JP')}
                </Text>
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
  card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 3 },
  photo: { width: '100%', aspectRatio: 1, backgroundColor: '#eee' },
  body: { padding: 14, gap: 6 },
  cat: { fontWeight: '700', fontSize: 12 },
  goalTitle: { fontSize: 17, fontWeight: '700' },
  memo: { fontSize: 15, color: '#444' },
  time: { fontSize: 12, color: '#aaa' },
  reactions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  stamp: {
    backgroundColor: '#FFF1EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  stampText: { fontSize: 16 },
});