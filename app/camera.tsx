import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { persistPhoto } from '../src/lib/photoStorage';
import { postRepository } from '../src/lib/postRepository';
import { GoalCategory } from '../src/types';

export default function CameraModal() {
  const router = useRouter();
  const { goalId, goalTitle, category } = useLocalSearchParams<{
    goalId: string;
    goalTitle: string;
    category: GoalCategory;
  }>();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);

  // 権限の確認中
  if (!permission) return <View style={styles.center} />;

  // 権限がまだ許可されていない
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>写真を撮るためにカメラの許可が必要です</Text>
        <Pressable style={styles.primary} onPress={requestPermission}>
          <Text style={styles.primaryText}>カメラを許可する</Text>
        </Pressable>
      </View>
    );
  }

  const takePhoto = async () => {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.6 });
    if (photo) setPhotoUri(photo.uri);
  };

  const submit = async () => {
    if (!photoUri || saving) return;
    setSaving(true);
    try {
      const savedUri = await persistPhoto(photoUri);
      await postRepository.add({
        goalId,
        goalTitle,
        category,
        photoUri: savedUri,
        memo: memo.trim(),
      });
      router.back();
    } finally {
      setSaving(false);
    }
  };

  // ---- 撮影後：プレビュー＋メモ入力 ----
  if (photoUri) {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.previewContainer}>
          <Text style={styles.goal}>{goalTitle}</Text>
          <Image source={{ uri: photoUri }} style={styles.preview} />
          <TextInput
            style={styles.input}
            placeholder="一言メモ（任意）"
            value={memo}
            onChangeText={setMemo}
            maxLength={100}
            multiline
          />
          <Pressable style={styles.primary} onPress={submit} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryText}>🎉 投稿する</Text>
            )}
          </Pressable>
          <Pressable style={styles.secondary} onPress={() => setPhotoUri(null)}>
            <Text style={styles.secondaryText}>撮り直す</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ---- 撮影前：カメラ ----
  return (
    <View style={styles.cameraContainer}>
      <Text style={styles.goalOnDark}>{goalTitle}</Text>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
      <View style={styles.controls}>
        <Pressable
          style={styles.flip}
          onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
        >
          <Text style={{ fontSize: 28 }}>🔄</Text>
        </Pressable>
        <Pressable style={styles.shutter} onPress={takePhoto} />
        <View style={styles.flip} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  message: { fontSize: 16, textAlign: 'center' },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  goalOnDark: { color: '#fff', textAlign: 'center', padding: 12, fontWeight: '600' },
  camera: { flex: 1 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#000',
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    borderWidth: 5,
    borderColor: '#FF7A59',
  },
  flip: { width: 56, alignItems: 'center' },
  previewContainer: { padding: 20, gap: 16 },
  goal: { fontSize: 18, fontWeight: '700' },
  preview: { width: '100%', aspectRatio: 3 / 4, borderRadius: 16, backgroundColor: '#eee' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    minHeight: 60,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  primary: {
    backgroundColor: '#FF7A59',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  secondary: { alignItems: 'center', padding: 10 },
  secondaryText: { color: '#888', fontSize: 15 },
});