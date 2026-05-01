import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../navigation/AppNavigator';
import { supabase } from '../services/supabase';
import { createNote, updateNote, deleteNote, Note } from '../services/notesService';
import Svg, { Path } from 'react-native-svg';

type NavProp = NativeStackNavigationProp<MainStackParamList>;
type RouteProps = RouteProp<MainStackParamList, 'NoteDetail'>;

// ─── Icons ────────────────────────────────────────────────────────────────────

function IcBack() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M5 12L12 19M5 12L12 5"
        stroke="#1C1E22"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IcTrash({ color = '#e53e3e' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 6h18M19 6l-1 14H6L5 6M9 6V4h6v2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function EditNoteScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProps>();
  const noteId = route.params?.id ?? null;
  const isEditMode = noteId !== null;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [originalNote, setOriginalNote] = useState<Note | null>(null);

  const [isFetching, setIsFetching] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasChanges = isEditMode
    ? title !== (originalNote?.title ?? '') || content !== (originalNote?.content ?? '')
    : title.trim().length > 0 || content.trim().length > 0;

  const canSave = hasChanges && !isSaving && !isDeleting && title.trim().length > 0;

  // ── Fetch existing note (edit mode) ──
  useEffect(() => {
    if (!isEditMode) return;

    async function fetchNote() {
      setIsFetching(true);
      const { data, error: err } = await supabase
        .from('notes')
        .select('*')
        .eq('id', noteId)
        .single();

      if (err || !data) {
        setError('Catatan tidak ditemukan.');
      } else {
        const note = data as Note;
        setOriginalNote(note);
        setTitle(note.title);
        setContent(note.content);
      }
      setIsFetching(false);
    }

    fetchNote();
  }, [noteId]);

  // ── Save ──
  async function handleSave() {
    if (!canSave) return;
    setError(null);
    setIsSaving(true);

    const result = isEditMode
      ? await updateNote(noteId!, title.trim(), content.trim())
      : await createNote(title.trim(), content.trim());

    setIsSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigation.goBack();
  }

  // ── Delete ──
  function handleDeletePress() {
    Alert.alert(
      'Hapus Catatan',
      'Catatan ini akan dihapus secara permanen. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  }

  async function confirmDelete() {
    setError(null);
    setIsDeleting(true);
    const { error: err } = await deleteNote(noteId!);
    setIsDeleting(false);

    if (err) {
      setError(err);
      return;
    }

    navigation.goBack();
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  if (isFetching) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient
          colors={['#CCD5D7', '#EFF1F0']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.315 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#072E35" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#CCD5D7', '#EFF1F0']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.315 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <IcBack />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{isEditMode ? 'Edit Catatan' : 'Catatan Baru'}</Text>

        <View style={styles.headerActions}>
          {isEditMode && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={handleDeletePress}
              activeOpacity={0.7}
              disabled={isDeleting}
            >
              {isDeleting
                ? <ActivityIndicator size="small" color="#e53e3e" />
                : <IcTrash />
              }
            </TouchableOpacity>
          )}
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Error Banner ── */}
          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* ── Form ── */}
          <View style={styles.card}>
            <TextInput
              style={styles.titleInput}
              value={title}
              onChangeText={(t) => { setTitle(t); setError(null); }}
              placeholder="Judul catatan"
              placeholderTextColor="#C0C5D0"
              maxLength={120}
              returnKeyType="next"
              autoFocus={!isEditMode}
            />
            <View style={styles.divider} />
            <TextInput
              style={styles.contentInput}
              value={content}
              onChangeText={(t) => { setContent(t); setError(null); }}
              placeholder="Tulis catatanmu di sini..."
              placeholderTextColor="#C0C5D0"
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* ── Char count ── */}
          <Text style={styles.charCount}>{title.length}/120</Text>

          {/* ── Save Button ── */}
          <TouchableOpacity
            style={[styles.saveBtn, !canSave && styles.saveBtnInactive]}
            onPress={handleSave}
            activeOpacity={canSave ? 0.85 : 1}
            disabled={!canSave}
          >
            {isSaving
              ? <ActivityIndicator size="small" color="#FFFFFF" />
              : <Text style={[styles.saveBtnText, !canSave && styles.saveBtnTextInactive]}>
                  {isEditMode ? 'Simpan Perubahan' : 'Buat Catatan'}
                </Text>
            }
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#EFF1F0' },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
  },
  headerActions: {
    width: 40,
    alignItems: 'flex-end',
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 48,
  },

  // Error
  errorBox: {
    backgroundColor: '#fff5f5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#e53e3e',
    textAlign: 'center',
  },

  // Card form
  card: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 16,
    marginBottom: 8,
  },
  titleInput: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    paddingVertical: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F2F5',
    marginBottom: 12,
  },
  contentInput: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    lineHeight: 24,
    minHeight: 200,
  },

  // Char count
  charCount: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#C0C5D0',
    textAlign: 'right',
    marginBottom: 20,
  },

  // Save button
  saveBtn: {
    height: 52,
    backgroundColor: '#072E35',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnInactive: {
    backgroundColor: '#D6DCDD',
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },
  saveBtnTextInactive: {
    color: '#A0A5B1',
  },
});
