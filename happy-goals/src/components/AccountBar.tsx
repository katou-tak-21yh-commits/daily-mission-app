import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';

export function AccountBar() {
  const router = useRouter();

  const logout = () => {
    Alert.alert('ログアウトしますか？', undefined, [
      { text: 'やめる', style: 'cancel' },
      { text: 'ログアウト', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  };

  return (
    <View style={styles.row}>
      <Pressable style={styles.button} onPress={() => router.push('/friends')}>
        <Text style={styles.text}>👥 友達・招待コード</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.ghost]} onPress={logout}>
        <Text style={[styles.text, { color: '#888' }]}>ログアウト</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  button: {
    flex: 1,
    backgroundColor: '#FF7A59',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  ghost: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd' },
  text: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
