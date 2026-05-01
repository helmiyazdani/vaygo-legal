import { supabase } from './supabase';
import { Tables } from '../types/database';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Note = Tables<'notes'>;

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

// ─── Error mapping ────────────────────────────────────────────────────────────

function toUserMessage(message: string): string {
  if (message.includes('JWT') || message.includes('token') || message.includes('session')) {
    return 'Sesi kamu telah berakhir. Silakan login ulang.';
  }
  if (message.includes('network') || message.includes('fetch') || message.includes('NetworkError')) {
    return 'Gagal terhubung ke server. Periksa koneksi internet kamu.';
  }
  if (message.includes('not found') || message.includes('No rows')) {
    return 'Data tidak ditemukan.';
  }
  if (message.includes('permission') || message.includes('policy') || message.includes('denied')) {
    return 'Kamu tidak memiliki akses untuk melakukan tindakan ini.';
  }
  if (message.includes('duplicate') || message.includes('unique')) {
    return 'Data dengan judul ini sudah ada.';
  }
  if (message.includes('timeout')) {
    return 'Permintaan memakan waktu terlalu lama. Coba lagi.';
  }
  return 'Terjadi kesalahan. Silakan coba lagi.';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function getAuthenticatedUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error('Sesi kamu telah berakhir. Silakan login ulang.');
  }
  return data.user.id;
}

// ─── Service Functions ────────────────────────────────────────────────────────

/**
 * Ambil semua notes milik user yang sedang login, diurutkan dari terbaru.
 */
export async function getNotes(): Promise<ServiceResult<Note[]>> {
  try {
    const userId = await getAuthenticatedUserId();

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: toUserMessage(error.message) };

    return { data, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.';
    return { data: null, error: message };
  }
}

/**
 * Buat note baru. user_id diambil otomatis dari sesi auth.
 */
export async function createNote(
  title: string,
  content: string
): Promise<ServiceResult<Note>> {
  try {
    const userId = await getAuthenticatedUserId();

    const { data, error } = await supabase
      .from('notes')
      .insert({ user_id: userId, title: title.trim(), content: content.trim() })
      .select()
      .single();

    if (error) return { data: null, error: toUserMessage(error.message) };

    return { data, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.';
    return { data: null, error: message };
  }
}

/**
 * Update title dan/atau content dari note yang sudah ada.
 */
export async function updateNote(
  id: string,
  title: string,
  content: string
): Promise<ServiceResult<Note>> {
  try {
    const userId = await getAuthenticatedUserId();

    const { data, error } = await supabase
      .from('notes')
      .update({ title: title.trim(), content: content.trim() })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) return { data: null, error: toUserMessage(error.message) };
    if (!data) return { data: null, error: 'Catatan tidak ditemukan atau kamu tidak memiliki akses.' };

    return { data, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.';
    return { data: null, error: message };
  }
}

/**
 * Hapus note berdasarkan id. Hanya bisa hapus note milik sendiri.
 */
export async function deleteNote(id: string): Promise<ServiceResult<null>> {
  try {
    const userId = await getAuthenticatedUserId();

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) return { data: null, error: toUserMessage(error.message) };

    return { data: null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.';
    return { data: null, error: message };
  }
}
