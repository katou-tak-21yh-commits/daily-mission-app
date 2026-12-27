import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CATEGORY_META } from '../../src/constants';
import { getDateKey, getTodayGoals } from '../../src/lib/dailyGoals';
import { postRepository } from '../../src/lib/postRepository';

export default function HomeScreen() {
  const router = useRouter();
  const goals = getTodayGoals();
  const [doneIds, setDoneIds] = useState<string[]>([]);

  // 画面に戻るたびに「今日の達成済み目標」を再読み込み
  useFocusEffect(
    useCallback(() => {
      postRepository.list().then((posts) => {
        const today = getDateKey();
        setDoneIds(
          posts.filter((p) => p.dateKey === today).map((p) => p.goalId)
        );
      });
    }, [])
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>今日の3つの目標 ✨</Text>
        <Text style={styles.sub}>{getDateKey()}　1つ以上チャレンジしてみよう</Text>

        {goals.map((goal) => {
          const meta = CATEGORY_META[goal.category];
          const done = doneIds.includes(goal.id);
          return (
            <View key={goal.id} style={styles.card}>
              <View style={[styles.chip, { backgroundColor: meta.color }]}>
                <Text style={styles.chipText}>
                  {meta.emoji} {meta.label}枠
                </Text>
              </View>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Pressable
                disabled={done}
                style={[styles.button, done && styles.buttonDone]}
                onPress={() =>
                  router.push({
                    pathname: '/camera',
                    params: {
                      goalId: goal.id,
                      goalTitle: goal.title,
                      category: goal.category,
                    },
                  })
                }
              >
                <Text style={styles.buttonText}>
                  {done ? '✅ 報告済み' : '📷 カメラで報告'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF8F3' },
  container: { padding: 20, paddingTop: 48, gap: 16 },
  title: { fontSize: 24, fontWeight: '800' },
  sub: { color: '#888', marginBottom: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  goalTitle: { fontSize: 18, fontWeight: '600' },
  button: {
    backgroundColor: '#FF7A59',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDone: { backgroundColor: '#B8B8B8' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});