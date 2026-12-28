import { useFocusEffect } from 'expo-router';
import { AccountBar } from '../../components/AccountBar';
import { useCallback, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CATEGORY_META } from '../../appConstants';
import { getDateKey } from '../../lib/dailyGoals';
import { postRepository } from '../../lib/postRepository';
import { Post } from '../../types';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

function shiftDate(key: string, diff: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return getDateKey(new Date(y, m - 1, d + diff));
}

function calcStreaks(dateKeys: string[], today: string) {
  const set = new Set(dateKeys);

  // 現在の連続日数（今日がまだなら昨日から数える）
  let cursor = set.has(today) ? today : shiftDate(today, -1);
  let current = 0;
  while (set.has(cursor)) {
    current += 1;
    cursor = shiftDate(cursor, -1);
  }

  // 最長の連続日数
  const sorted = [...set].sort();
  let longest = sorted.length > 0 ? 1 : 0;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    run = sorted[i] === shiftDate(sorted[i - 1], 1) ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  return { current, longest };
}

export default function MyPageScreen() {
  const today = getDateKey();
  const now = new Date();

  const [posts, setPosts] = useState<Post[]>([]);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0〜11
  const [selected, setSelected] = useState<string>(today);

  useFocusEffect(
    useCallback(() => {
      postRepository.list().then(setPosts);
    }, [])
  );

  // 日付ごとに投稿をまとめる
  const byDate = useMemo(() => {
    const map: Record<string, Post[]> = {};
    posts.forEach((p) => {
      (map[p.dateKey] ||= []).push(p);
    });
    return map;
  }, [posts]);

  const dateKeys = Object.keys(byDate);
  const { current, longest } = calcStreaks(dateKeys, today);

  // カレンダーのマス（先頭の空白 + 日数）
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const moveMonth = (diff: number) => {
    const d = new Date(year, month + diff, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const selectedPosts = byDate[selected] ?? [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>マイページ</Text>
        <AccountBar />

        {/* 成績 */}
        <View style={styles.statsRow}>
          <Stat label="達成" value={`${posts.length}回`} />
          <Stat label="記録した日" value={`${dateKeys.length}日`} />
          <Stat label="連続" value={`${current}日`} />
          <Stat label="最長" value={`${longest}日`} />
        </View>

        {/* カレンダー */}
        <View style={styles.calendar}>
          <View style={styles.monthRow}>
            <Pressable onPress={() => moveMonth(-1)} style={styles.arrow}>
              <Text style={styles.arrowText}>◀</Text>
            </Pressable>
            <Text style={styles.monthText}>
              {year}年{month + 1}月
            </Text>
            <Pressable onPress={() => moveMonth(1)} style={styles.arrow}>
              <Text style={styles.arrowText}>▶</Text>
            </Pressable>
          </View>

          <View style={styles.grid}>
            {WEEKDAYS.map((w, i) => (
              <View key={w} style={styles.cell}>
                <Text
                  style={[
                    styles.weekday,
                    i === 0 && { color: '#E5484D' },
                    i === 6 && { color: '#4F9DFF' },
                  ]}
                >
                  {w}
                </Text>
              </View>
            ))}

            {cells.map((day, idx) => {
              if (day === null) return <View key={`e${idx}`} style={styles.cell} />;

              const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(
                day
              ).padStart(2, '0')}`;
              const done = !!byDate[key];
              const isToday = key === today;
              const isSelected = key === selected;

              return (
                <Pressable
                  key={key}
                  style={styles.cell}
                  onPress={() => setSelected(key)}
                >
                  <View
                    style={[
                      styles.dayCircle,
                      done && styles.dayDone,
                      isToday && styles.dayToday,
                      isSelected && styles.daySelected,
                    ]}
                  >
                    <Text style={[styles.dayText, done && styles.dayTextDone]}>
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 選んだ日の記録 */}
        <Text style={styles.sectionTitle}>
          {selected}
          {selected === today ? '（今日）' : ''} の記録
        </Text>

        {selectedPosts.length === 0 ? (
          <Text style={styles.empty}>この日の記録はありません</Text>
        ) : (
          selectedPosts.map((p) => {
            const meta = CATEGORY_META[p.category];
            return (
              <View key={p.id} style={styles.row}>
                <Image source={{ uri: p.photoUri }} style={styles.thumb} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.cat, { color: meta.color }]}>
                    {meta.emoji} {meta.label}枠
                  </Text>
                  <Text style={styles.goal}>{p.goalTitle}</Text>
                  {p.memo ? <Text style={styles.memo}>{p.memo}</Text> : null}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF8F3' },
  container: { padding: 20, paddingTop: 48, gap: 16 },
  title: { fontSize: 24, fontWeight: '800' },

  statsRow: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    elevation: 2,
  },
  statValue: { fontSize: 18, fontWeight: '800', color: '#FF7A59' },
  statLabel: { fontSize: 11, color: '#888', marginTop: 2 },

  calendar: { backgroundColor: '#fff', borderRadius: 16, padding: 12, elevation: 2 },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  arrow: { padding: 10 },
  arrowText: { fontSize: 16, color: '#FF7A59' },
  monthText: { fontSize: 18, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: { fontSize: 12, color: '#888', fontWeight: '600' },
  dayCircle: {
    width: '80%',
    aspectRatio: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDone: { backgroundColor: '#FFB9A5' },
  dayToday: { borderWidth: 2, borderColor: '#FF7A59' },
  daySelected: { backgroundColor: '#FF7A59' },
  dayText: { fontSize: 14, color: '#333' },
  dayTextDone: { fontWeight: '700' },

  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  empty: { color: '#999', textAlign: 'center', paddingVertical: 16 },
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  thumb: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#eee' },
  cat: { fontSize: 12, fontWeight: '700' },
  goal: { fontSize: 15, fontWeight: '600' },
  memo: { fontSize: 13, color: '#555' },
});