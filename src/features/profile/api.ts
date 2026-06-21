import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, display_name, avatar_url')
    .eq('id', userId)
    .maybeSingle();
  return (data as Profile | null) ?? null;
}

export async function updateDisplayName(userId: string, name: string): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('profiles')
    .upsert({ id: userId, display_name: name.trim() || null, updated_at: new Date().toISOString() });
}

/**
 * Pick an image, upload it to `avatars/{userId}/avatar.<ext>`, save a
 * cache-busted public URL on the profile, and return that URL. Returns null if
 * the user cancels or permission is denied. The storage RLS keys the path's
 * first folder to auth.uid(), so a user can only write their own avatar.
 */
export async function pickAndUploadAvatar(userId: string): Promise<string | null> {
  if (!supabase) return null;

  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  const asset = result.canceled ? null : result.assets[0];
  if (!asset) return null;

  const ext = (asset.uri.split('.').pop() || 'jpg').toLowerCase().split('?')[0];
  const path = `${userId}/avatar.${ext}`;
  const bytes = await (await fetch(asset.uri)).arrayBuffer();

  const { error } = await supabase.storage.from('avatars').upload(path, bytes, {
    contentType: asset.mimeType ?? `image/${ext}`,
    upsert: true,
  });
  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  const url = `${data.publicUrl}?t=${Date.now()}`; // bust the CDN cache on re-upload
  await supabase
    .from('profiles')
    .upsert({ id: userId, avatar_url: url, updated_at: new Date().toISOString() });
  return url;
}
