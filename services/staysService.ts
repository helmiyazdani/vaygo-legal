import { supabase } from './supabase';
import { Tables } from '../types/database';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Stay = Tables<'stays'>;

export interface CustomSpec {
  id: string;
  label: string;
  value: string;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export interface StayInput {
  type: 'Villa' | 'Hotel' | 'Lainnya';
  type_label?: string | null;
  name: string;
  location?: string | null;
  price_per_night?: number | null;
  rating?: number | null;
  check_in?: string | null;
  check_out?: string | null;
  bathrooms?: number | null;
  bedrooms?: number | null;
  guests?: number | null;
  has_pool?: boolean;
  custom_specs?: CustomSpec[];
  photo_uris?: string[];          // local file:// URIs to upload
  existing_photo_urls?: string[]; // already-uploaded https:// URLs to keep
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const BUCKET = 'avatars';
const STAYS_PREFIX = 'stays';

async function getAuthenticatedUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('Sesi kamu telah berakhir. Silakan login ulang.');
  return data.user.id;
}

function toUserMessage(message: string): string {
  if (message.includes('JWT') || message.includes('token') || message.includes('session'))
    return 'Sesi kamu telah berakhir. Silakan login ulang.';
  if (message.includes('network') || message.includes('fetch') || message.includes('NetworkError'))
    return 'Gagal terhubung ke server. Periksa koneksi internet kamu.';
  if (message.includes('permission') || message.includes('policy') || message.includes('denied'))
    return 'Kamu tidak memiliki akses untuk melakukan tindakan ini.';
  return 'Terjadi kesalahan. Silakan coba lagi.';
}

async function uploadStayPhoto(uri: string, userId: string): Promise<string | null> {
  try {
    const lower = uri.toLowerCase();
    const ext = lower.includes('.png') ? 'png' : lower.includes('.webp') ? 'webp' : 'jpg';
    const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const path = `${STAYS_PREFIX}/${userId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const response = await fetch(uri);
    if (!response.ok) return null;
    const arrayBuffer = await response.arrayBuffer();

    const { error } = await supabase.storage.from(BUCKET).upload(path, arrayBuffer, {
      contentType: mimeType,
      upsert: false,
    });
    if (error) return null;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  } catch {
    return null;
  }
}

// ─── Service Functions ────────────────────────────────────────────────────────

export async function getStays(type?: 'Villa' | 'Hotel' | 'Lainnya'): Promise<ServiceResult<Stay[]>> {
  try {
    const userId = await getAuthenticatedUserId();

    let query = supabase
      .from('stays')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (type) query = query.eq('type', type);

    const { data, error } = await query;
    if (error) return { data: null, error: toUserMessage(error.message) };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function getStayById(id: number): Promise<ServiceResult<Stay>> {
  try {
    const userId = await getAuthenticatedUserId();
    const { data, error } = await supabase
      .from('stays')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) return { data: null, error: toUserMessage(error.message) };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function createStay(input: StayInput): Promise<ServiceResult<Stay>> {
  try {
    const userId = await getAuthenticatedUserId();

    const uploadedUrls: string[] = [];
    for (const uri of input.photo_uris ?? []) {
      const url = await uploadStayPhoto(uri, userId);
      if (url) uploadedUrls.push(url);
    }

    const { data, error } = await supabase
      .from('stays')
      .insert({
        user_id: userId,
        type: input.type,
        type_label: input.type_label ?? null,
        name: input.name,
        location: input.location ?? null,
        price_per_night: input.price_per_night ?? null,
        rating: input.rating ?? null,
        check_in: input.check_in ?? null,
        check_out: input.check_out ?? null,
        bathrooms: input.bathrooms ?? null,
        bedrooms: input.bedrooms ?? null,
        guests: input.guests ?? null,
        has_pool: input.has_pool ?? false,
        custom_specs: input.custom_specs ?? [],
        photo_urls: uploadedUrls,
      })
      .select()
      .single();

    if (error) return { data: null, error: toUserMessage(error.message) };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function updateStay(id: number, input: StayInput): Promise<ServiceResult<Stay>> {
  try {
    const userId = await getAuthenticatedUserId();

    const uploadedUrls: string[] = [];
    for (const uri of input.photo_uris ?? []) {
      const url = await uploadStayPhoto(uri, userId);
      if (url) uploadedUrls.push(url);
    }

    const allPhotoUrls = [...(input.existing_photo_urls ?? []), ...uploadedUrls];

    const { data, error } = await supabase
      .from('stays')
      .update({
        type: input.type,
        type_label: input.type_label ?? null,
        name: input.name,
        location: input.location ?? null,
        price_per_night: input.price_per_night ?? null,
        rating: input.rating ?? null,
        check_in: input.check_in ?? null,
        check_out: input.check_out ?? null,
        bathrooms: input.bathrooms ?? null,
        bedrooms: input.bedrooms ?? null,
        guests: input.guests ?? null,
        has_pool: input.has_pool ?? false,
        custom_specs: input.custom_specs ?? [],
        photo_urls: allPhotoUrls,
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) return { data: null, error: toUserMessage(error.message) };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function deleteStay(id: number): Promise<ServiceResult<null>> {
  try {
    const userId = await getAuthenticatedUserId();
    const { error } = await supabase.from('stays').delete().eq('id', id).eq('user_id', userId);
    if (error) return { data: null, error: toUserMessage(error.message) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}
