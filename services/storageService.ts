import { supabase } from './supabase';

const BUCKET = 'avatars';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StorageResult<T> {
  data: T | null;
  error: string | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function getAuthenticatedUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error('Sesi kamu telah berakhir. Silakan login ulang.');
  }
  return data.user.id;
}

function toUserMessage(message: string): string {
  if (message.includes('JWT') || message.includes('token') || message.includes('session')) {
    return 'Sesi kamu telah berakhir. Silakan login ulang.';
  }
  if (message.includes('network') || message.includes('fetch') || message.includes('NetworkError')) {
    return 'Gagal terhubung ke server. Periksa koneksi internet kamu.';
  }
  if (message.includes('Bucket not found') || message.includes('bucket')) {
    return 'Storage belum dikonfigurasi. Hubungi administrator.';
  }
  if (message.includes('policy') || message.includes('denied') || message.includes('permission')) {
    return 'Kamu tidak memiliki izin untuk melakukan tindakan ini.';
  }
  if (message.includes('too large') || message.includes('size')) {
    return 'Ukuran file terlalu besar. Gunakan gambar di bawah 5MB.';
  }
  if (message.includes('mime') || message.includes('type')) {
    return 'Format file tidak didukung. Gunakan JPG atau PNG.';
  }
  return 'Terjadi kesalahan saat mengunggah foto. Silakan coba lagi.';
}

/**
 * Konversi URI lokal (dari expo-image-picker) ke ArrayBuffer
 * agar bisa dikirim ke Supabase Storage di React Native.
 */
async function uriToArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error('Gagal membaca file gambar dari perangkat.');
  }
  return response.arrayBuffer();
}

/**
 * Deteksi ekstensi dan MIME type dari URI.
 */
function getMimeType(uri: string): { ext: string; mimeType: string } {
  const lower = uri.toLowerCase();
  if (lower.includes('.png') || lower.includes('png')) {
    return { ext: 'png', mimeType: 'image/png' };
  }
  if (lower.includes('.webp') || lower.includes('webp')) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }
  // Default ke JPEG (hasil expo-image-picker biasanya JPEG)
  return { ext: 'jpg', mimeType: 'image/jpeg' };
}

// ─── Service Functions ────────────────────────────────────────────────────────

/**
 * Upload foto ke bucket 'avatars'.
 * Path: {user_id}/{timestamp}.{ext}
 * Return: public URL gambar yang sudah diupload.
 */
export async function uploadAvatar(uri: string): Promise<StorageResult<string>> {
  try {
    const userId = await getAuthenticatedUserId();
    const { ext, mimeType } = getMimeType(uri);
    const path = `${userId}/${Date.now()}.${ext}`;

    const arrayBuffer = await uriToArrayBuffer(uri);

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, arrayBuffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      return { data: null, error: toUserMessage(uploadError.message) };
    }

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return { data: urlData.publicUrl, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.';
    return { data: null, error: message };
  }
}

/**
 * Hapus file avatar dari storage berdasarkan path-nya.
 * Path contoh: "{user_id}/1234567890.jpg"
 */
export async function deleteAvatar(path: string): Promise<StorageResult<null>> {
  try {
    await getAuthenticatedUserId();

    const { error } = await supabase.storage.from(BUCKET).remove([path]);

    if (error) {
      return { data: null, error: toUserMessage(error.message) };
    }

    return { data: null, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.';
    return { data: null, error: message };
  }
}

/**
 * Ekstrak storage path dari public URL.
 * Berguna saat ingin hapus avatar lama sebelum upload yang baru.
 *
 * Contoh URL: https://xxx.supabase.co/storage/v1/object/public/avatars/user_id/123.jpg
 * Return: "user_id/123.jpg"
 */
export function extractPathFromUrl(publicUrl: string): string | null {
  try {
    const marker = `/object/public/${BUCKET}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return null;
    return publicUrl.slice(idx + marker.length);
  } catch {
    return null;
  }
}
