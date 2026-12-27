import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Image, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { postRepository } from '../../src/lib/postRepository';
import { Post } from '../../src/types';

export default function MyPageScreen() {
  const [posts, setPosts] = useState<Post[]>([]);

  useFocusEffect(
    useCallback(() => {
      postRepository.list().then(setPosts);
    }, [])
  );

  const days = new Set(posts.map((p) => p.dateKey)).size;

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={styles.title}>マイページ</Text>
            <Text style={styles.summary}>
              達成 {posts.length} 回 ／ 記録した日 {days} 日
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.photoUri }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.date}>{item.dateKey}</Text>
              <Text style={styles.goal}>{item.goalTitle}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF8F3' },
  list: { padding: 20, paddingTop: 48, gap: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  summary: { color: '#666', marginTop: 4 },
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  thumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#eee' },
  date: { color: '#999', fontSize: 12 },
  goal: { fontSize: 15, fontWeight: '600' },
});