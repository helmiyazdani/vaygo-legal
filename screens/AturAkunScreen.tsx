import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabase';
import { uploadAvatar, deleteAvatar, extractPathFromUrl } from '../services/storageService';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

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

function IcCamera({ size = 16, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IcEye({ size = 18, color = '#A0A5B1', crossed = false }: { size?: number; color?: string; crossed?: boolean }) {
  if (crossed) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 15a3 3 0 100-6 3 3 0 000 6z" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export default function AturAkunScreen() {
  const navigation = useNavigation<NavProp>();
  const { user, updateProfile } = useAuth();

  const email = user?.email ?? '';

  // Saved values (from Supabase user metadata)
  const [savedName, setSavedName] = useState<string>(user?.user_metadata?.full_name ?? '');
  const [savedAvatarUrl, setSavedAvatarUrl] = useState<string | null>(user?.user_metadata?.avatar_url ?? null);

  // Current edit values
  const [name, setName] = useState(savedName);
  const [photoUri, setPhotoUri] = useState<string | null>(savedAvatarUrl);

  const [showPhotoSheet, setShowPhotoSheet] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const hasChanges =
    name.trim() !== savedName ||
    photoUri !== savedAvatarUrl ||
    currentPassword.length > 0 ||
    newPassword.length > 0 ||
    confirmPassword.length > 0;

  async function pickFromGallery() {
    setShowPhotoSheet(false);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin diperlukan', 'Aktifkan akses galeri di pengaturan perangkat.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  async function pickFromCamera() {
    setShowPhotoSheet(false);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin diperlukan', 'Aktifkan akses kamera di pengaturan perangkat.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  function deletePhoto() {
    setShowPhotoSheet(false);
    setPhotoUri(null);
  }

  async function handleSave() {
    // Validate password fields if any are filled
    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword) {
        Alert.alert('Perhatian', 'Masukkan kata sandi saat ini.');
        return;
      }
      if (newPassword.length < 8) {
        Alert.alert('Perhatian', 'Kata sandi baru minimal 8 karakter.');
        return;
      }
      if (newPassword !== confirmPassword) {
        Alert.alert('Perhatian', 'Konfirmasi kata sandi tidak cocok.');
        return;
      }
    }

    setIsSaving(true);

    let newAvatarUrl: string | null = savedAvatarUrl;

    // ── Handle photo changes ────────────────────────────────────────────────
    const photoChanged = photoUri !== savedAvatarUrl;
    if (photoChanged) {
      if (photoUri === null) {
        // Deleted photo — remove from storage
        if (savedAvatarUrl) {
          const path = extractPathFromUrl(savedAvatarUrl);
          if (path) await deleteAvatar(path);
        }
        newAvatarUrl = null;
      } else {
        // New photo picked — upload to storage
        const { data: url, error: uploadError } = await uploadAvatar(photoUri);
        if (uploadError) {
          setIsSaving(false);
          Alert.alert('Gagal mengunggah foto', uploadError);
          return;
        }
        // Delete old avatar after successful upload
        if (savedAvatarUrl) {
          const path = extractPathFromUrl(savedAvatarUrl);
          if (path) await deleteAvatar(path);
        }
        newAvatarUrl = url;
      }
    }

    // ── Update name & avatar in user metadata ───────────────────────────────
    const profileChanged = name.trim() !== savedName || newAvatarUrl !== savedAvatarUrl;
    if (profileChanged) {
      const { error } = await updateProfile({ full_name: name.trim(), avatar_url: newAvatarUrl });
      if (error) {
        setIsSaving(false);
        Alert.alert('Gagal menyimpan profil', error.message);
        return;
      }
    }

    // ── Update password ─────────────────────────────────────────────────────
    if (newPassword) {
      // Re-authenticate first to verify current password
      const { error: reAuthError } = await supabase.auth.signInWithPassword({
        email,
        password: currentPassword,
      });
      if (reAuthError) {
        setIsSaving(false);
        Alert.alert('Kata sandi saat ini salah', 'Periksa kembali kata sandi kamu.');
        return;
      }
      const { error: pwError } = await supabase.auth.updateUser({ password: newPassword });
      if (pwError) {
        setIsSaving(false);
        Alert.alert('Gagal mengubah kata sandi', pwError.message);
        return;
      }
    }

    // ── Reset state to reflect saved values ─────────────────────────────────
    setSavedName(name.trim());
    setSavedAvatarUrl(newAvatarUrl);
    if (newAvatarUrl !== photoUri) setPhotoUri(newAvatarUrl);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsSaving(false);

    Alert.alert('Berhasil', 'Perubahan akun berhasil disimpan.');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#CCD5D7', '#EFF1F0']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.315 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <IcBack />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Atur Akun</Text>
        <View style={styles.headerRight} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

          {/* ── Foto Profil ── */}
          <View style={styles.photoSection}>
            <TouchableOpacity style={styles.avatarWrap} onPress={() => setShowPhotoSheet(true)} activeOpacity={0.85}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarImg} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <View style={styles.cameraOverlay}>
                <IcCamera size={14} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            <Text style={styles.photoHint}>Ketuk untuk mengubah foto profil</Text>
          </View>

          {/* ── Informasi Akun ── */}
          <Text style={styles.sectionLabel}>Informasi Akun</Text>
          <View style={styles.card}>
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Nama</Text>
              <TextInput
                style={styles.fieldInput}
                value={name}
                onChangeText={setName}
                placeholder="Masukkan nama kamu"
                placeholderTextColor="#C0C5D0"
                returnKeyType="done"
              />
            </View>
            <View style={styles.fieldDivider} />
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={[styles.fieldInput, styles.fieldInputDisabled]}
                value={email}
                editable={false}
              />
              <Text style={styles.fieldNote}>Email tidak dapat diubah</Text>
            </View>
          </View>

          {/* ── Ubah Kata Sandi ── */}
          <Text style={styles.sectionLabel}>Ubah Kata Sandi</Text>
          <View style={styles.card}>
            {/* Current */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Kata sandi saat ini</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.fieldInput, { flex: 1 }]}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showCurrent}
                  placeholder="••••••••"
                  placeholderTextColor="#C0C5D0"
                  returnKeyType="next"
                />
                <TouchableOpacity onPress={() => setShowCurrent((v) => !v)} hitSlop={8}>
                  <IcEye crossed={!showCurrent} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.fieldDivider} />
            {/* New */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Kata sandi baru</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.fieldInput, { flex: 1 }]}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNew}
                  placeholder="Min. 8 karakter"
                  placeholderTextColor="#C0C5D0"
                  returnKeyType="next"
                />
                <TouchableOpacity onPress={() => setShowNew((v) => !v)} hitSlop={8}>
                  <IcEye crossed={!showNew} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.fieldDivider} />
            {/* Confirm */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Konfirmasi kata sandi baru</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.fieldInput, { flex: 1 }]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirm}
                  placeholder="Ulangi kata sandi baru"
                  placeholderTextColor="#C0C5D0"
                  returnKeyType="done"
                />
                <TouchableOpacity onPress={() => setShowConfirm((v) => !v)} hitSlop={8}>
                  <IcEye crossed={!showConfirm} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* ── Save Button ── */}
          <TouchableOpacity
            style={[styles.saveBtn, (!hasChanges || isSaving) && styles.saveBtnInactive]}
            onPress={hasChanges && !isSaving ? handleSave : undefined}
            activeOpacity={hasChanges && !isSaving ? 0.85 : 1}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={[styles.saveBtnText, !hasChanges && styles.saveBtnTextInactive]}>
                Simpan Perubahan
              </Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Photo Action Sheet ── */}
      <Modal
        visible={showPhotoSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPhotoSheet(false)}
      >
        <Pressable style={styles.sheetOverlay} onPress={() => setShowPhotoSheet(false)}>
          <Pressable style={styles.sheetContainer} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Foto Profil</Text>
            <Text style={styles.sheetSubtitle}>Pilih sumber foto</Text>

            <TouchableOpacity style={styles.sheetOption} onPress={pickFromGallery} activeOpacity={0.7}>
              <View style={styles.sheetOptionIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <Path d="M21 19V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2z" stroke="#072E35" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  <Path d="M8.5 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM21 15l-5-5L5 21" stroke="#072E35" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
              <Text style={styles.sheetOptionText}>Pilih dari Galeri</Text>
            </TouchableOpacity>

            <View style={styles.sheetDivider} />

            <TouchableOpacity style={styles.sheetOption} onPress={pickFromCamera} activeOpacity={0.7}>
              <View style={styles.sheetOptionIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <Path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2v11z" stroke="#072E35" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  <Path d="M12 17a4 4 0 100-8 4 4 0 000 8z" stroke="#072E35" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
              <Text style={styles.sheetOptionText}>Ambil dari Kamera</Text>
            </TouchableOpacity>

            {photoUri && (
              <>
                <View style={styles.sheetDivider} />
                <TouchableOpacity style={styles.sheetOption} onPress={deletePhoto} activeOpacity={0.7}>
                  <View style={[styles.sheetOptionIcon, styles.sheetOptionIconDanger]}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                      <Path d="M3 6h18M19 6l-1 14H6L5 6M9 6V4h6v2" stroke="#e53e3e" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                  </View>
                  <Text style={[styles.sheetOptionText, styles.sheetOptionTextDanger]}>Hapus Foto</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={styles.sheetCancelBtn}
              onPress={() => setShowPhotoSheet(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.sheetCancelText}>Batal</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#EFF1F0' },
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
  headerRight: { width: 40 },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 48,
  },

  // Photo
  photoSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarWrap: {
    width: 88,
    height: 88,
    marginBottom: 10,
  },
  avatarImg: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#EFF1F0',
  },
  photoHint: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
  },

  // Section label
  sectionLabel: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#A0A5B1',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },

  // Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  fieldWrap: {
    paddingVertical: 14,
  },
  fieldLabel: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#A0A5B1',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  fieldInput: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: '#1C1E22',
    padding: 0,
  },
  fieldInputDisabled: {
    color: '#B0B7C3',
  },
  fieldNote: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#C0C5D0',
    marginTop: 4,
  },
  fieldDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Save button
  saveBtn: {
    height: 52,
    backgroundColor: '#072E35',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },
  saveBtnInactive: {
    backgroundColor: '#D6DCDD',
  },
  saveBtnTextInactive: {
    color: '#A0A5B1',
  },

  // Bottom sheet
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 17,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 4,
  },
  sheetSubtitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    marginBottom: 20,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  sheetOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF1F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionIconDanger: {
    backgroundColor: '#FFF0F0',
  },
  sheetOptionText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
  },
  sheetOptionTextDanger: {
    color: '#e53e3e',
  },
  sheetDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
  },
  sheetCancelBtn: {
    marginTop: 12,
    height: 52,
    backgroundColor: '#F0F2F5',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
  },
});
