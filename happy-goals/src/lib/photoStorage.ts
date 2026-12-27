import { Directory, File, Paths } from 'expo-file-system';

/**
 * 撮影した写真を端末内に保存して、保存先のURIを返す。
 * 将来は「Supabase Storageにアップロードして公開URLを返す」処理に差し替える。
 */
export async function persistPhoto(tempUri: string): Promise<string> {
  try {
    const dir = new Directory(Paths.document, 'photos');
    if (!dir.exists) dir.create();

    const dest = new File(dir, `${Date.now()}.jpg`);
    new File(tempUri).copy(dest);
    return dest.uri;
  } catch (e) {
    console.warn('写真のコピーに失敗。元のURIを使います', e);
    return tempUri;
  }
}