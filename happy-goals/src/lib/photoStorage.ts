import { decode } from 'base64-arraybuffer';
import { File } from 'expo-file-system';
import { supabase } from './supabase';

/**
 * 撮影した写真をSupabase Storageに保存し、保存先のパスを返す。
 */
export async function persistPhoto(tempUri: string): Promise<string> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error('ログインが必要です');

  const base64 = await new File(tempUri).base64();
  const path = `${userData.user.id}/${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from('photos')
    .upload(path, decode(base64), { contentType: 'image/jpeg' });

  if (error) throw error;
  return path;
}

/**
 * 保存先のパスから、1時間有効の表示用URLを作る。
 */
export async function getPhotoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('photos')
    .createSignedUrl(path, 3600);
  if (error || !data) return '';
  return data.signedUrl;
}
