import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  addFriendByCode,
  getMyProfile,
  listFriends,
  Profile,
  updateDisplayName,
} from '../lib/friends';

export default function FriendsScreen() {
  const [me, setMe] = useState<Profile | null>(null);
  const [friends, setFriends] = useState<Profile[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const load = useCallback(async () => {
    try {
      const p = await getMyProfile();
      setMe(p);
      setName(p.display_name);
      setFriends(await listFriends());
    } catch (e: any) {
      Alert.alert('読み込めませんでした', e.message ?? String(e));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const saveName = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      await updateDisplayName(trimmed);
      Alert.alert('保存しました');
    } catch (e: any) {
      Alert.alert('保存できません', e.message ?? String(e));
    }
  };

  const add = async () => {
    if (!code.trim()) return;
    try {
      const result = await addFriendByCode(code);
      if (result === 'ok') {
        setCode('');
        Alert.alert('友達になりました 🎉');
        load();
      } else if (result === 'self') {
        Alert.alert('自分のコードです', '友達のコードを入力してください。');
      } else {
        Alert.alert('コードが見つかりません', '入力を確認してください。');
      }
    } catch (e: any) {
      Alert.alert('追加できません', e.message ?? String(e));
    }
  };

  const share = () => {
    if (!me) return;
    Share.share({
      message: `ハッピーゴールズで友達になろう！招待コード：${me.invite_code}`,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>あなたの招待コード</Text>
        <View style={styles.codeBox}>
          <Text style={styles.code}>{me?.invite_code ?? '...'}</Text>
        </View>
        <Pressable style={styles.primary} onPress={share}>
          <Text style={styles.primaryText}>📨 コードを送る</Text>
        </Pressable>

        <Text style={styles.label}>表示名</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={name}
            onChangeText={setName}
            maxLength={20}
          />
          <Pressable style={styles.small} onPress={saveName}>
            <Text style={styles.smallText}>保存</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>友達のコードを入力</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="例：A1B2C3D4"
          />
          <Pressable style={styles.small} onPress={add}>
            <Text style={styles.smallText}>追加</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>友達（{friends.length}人）</Text>
        {friends.length === 0 ? (
          <Text style={styles.empty}>まだ友達がいません</Text>
        ) : (
          friends.map((f) => (
            <View key={f.id} style={styles.friend}>
              <Text style={styles.friendName}>🙂 {f.display_name}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF8F3' },
  container: { padding: 20, gap: 12 },
  label: { fontSize: 14, fontWeight: '700', color: '#666', marginTop: 8 },
  codeBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    elevation: 2,
  },
  code: { fontSize: 32, fontWeight: '800', letterSpacing: 4, color: '#FF7A59' },
  primary: {
    backgroundColor: '#FF7A59',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  small: {
    backgroundColor: '#FF7A59',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  smallText: { color: '#fff', fontWeight: '700' },
  empty: { color: '#999', paddingVertical: 8 },
  friend: { backgroundColor: '#fff', padding: 14, borderRadius: 12 },
  friendName: { fontSize: 16, fontWeight: '600' },
});
