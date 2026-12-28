import { supabase } from './supabase';

export type Profile = {
  id: string;
  invite_code: string;
  display_name: string;
};

async function myId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('ログインが必要です');
  return data.user.id;
}

export async function getMyProfile(): Promise<Profile> {
  const id = await myId();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function updateDisplayName(name: string) {
  const id = await myId();
  const { error } = await supabase
    .from('profiles')
    .update({ display_name: name })
    .eq('id', id);
  if (error) throw error;
}

export async function listFriends(): Promise<Profile[]> {
  const { data: rows, error } = await supabase
    .from('friendships')
    .select('friend_id');
  if (error) throw error;

  const ids = (rows ?? []).map((r) => r.friend_id as string);
  if (ids.length === 0) return [];

  const { data, error: e2 } = await supabase
    .from('profiles')
    .select('*')
    .in('id', ids);
  if (e2) throw e2;
  return (data ?? []) as Profile[];
}

export async function addFriendByCode(
  code: string
): Promise<'ok' | 'not_found' | 'self'> {
  const { data, error } = await supabase.rpc('add_friend_by_code', { code });
  if (error) throw error;
  return data as 'ok' | 'not_found' | 'self';
}
