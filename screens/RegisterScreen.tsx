import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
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
import { useAuth } from '../contexts/AuthContext';

interface FormErrors {
  namaLengkap?: string;
  email?: string;
  password?: string;
  konfirmasiPassword?: string;
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Register'>;

export default function RegisterScreen() {
  const navigation = useNavigation<NavProp>();
  const { signUp } = useAuth();
  const [namaLengkap, setNamaLengkap] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!namaLengkap.trim()) {
      newErrors.namaLengkap = 'Nama lengkap tidak boleh kosong.';
    } else if (namaLengkap.trim().length < 3) {
      newErrors.namaLengkap = 'Nama lengkap minimal 3 karakter.';
    }

    if (!email.trim()) {
      newErrors.email = 'Email tidak boleh kosong.';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Format email tidak valid.';
    }

    if (!password) {
      newErrors.password = 'Password tidak boleh kosong.';
    } else if (password.length < 8) {
      newErrors.password = 'Password minimal 8 karakter.';
    }

    if (!konfirmasiPassword) {
      newErrors.konfirmasiPassword = 'Konfirmasi password tidak boleh kosong.';
    } else if (konfirmasiPassword !== password) {
      newErrors.konfirmasiPassword = 'Password tidak cocok.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleRegister() {
    if (!validate()) return;
    setApiError(null);
    setIsSubmitting(true);
    try {
      const { error } = await signUp({ email: email.trim(), password, fullName: namaLengkap.trim() });
      if (error) {
        setApiError(error.message);
        return;
      }
      navigation.replace('Home');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleLogin() {
    navigation.goBack();
  }

  function clearError(field: keyof FormErrors) {
    setErrors((e) => ({ ...e, [field]: undefined }));
    setApiError(null);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#CCD5D7', '#EFF1F0']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.315 }}
        style={StyleSheet.absoluteFillObject}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarEmoji}>✨</Text>
            </View>
            <Text style={styles.title}>Buat Akun Baru</Text>
            <Text style={styles.subtitle}>Daftarkan diri Anda untuk memulai</Text>
          </View>

          {/* Card Form */}
          <View style={styles.card}>
            {/* Nama Lengkap */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <TextInput
                style={[styles.input, errors.namaLengkap ? styles.inputError : null]}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#aaa"
                value={namaLengkap}
                onChangeText={(text) => { setNamaLengkap(text); clearError('namaLengkap'); }}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="next"
              />
              {errors.namaLengkap ? (
                <Text style={styles.errorText}>{errors.namaLengkap}</Text>
              ) : null}
            </View>

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, errors.email ? styles.inputError : null]}
                placeholder="contoh@email.com"
                placeholderTextColor="#aaa"
                value={email}
                onChangeText={(text) => { setEmail(text); clearError('email'); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
              {errors.email ? (
                <Text style={styles.errorText}>{errors.email}</Text>
              ) : null}
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={[styles.input, errors.password ? styles.inputError : null]}
                placeholder="Minimal 8 karakter"
                placeholderTextColor="#aaa"
                value={password}
                onChangeText={(text) => { setPassword(text); clearError('password'); }}
                secureTextEntry
                returnKeyType="next"
              />
              {errors.password ? (
                <Text style={styles.errorText}>{errors.password}</Text>
              ) : null}
            </View>

            {/* Konfirmasi Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Konfirmasi Password</Text>
              <TextInput
                style={[styles.input, errors.konfirmasiPassword ? styles.inputError : null]}
                placeholder="Ulangi password"
                placeholderTextColor="#aaa"
                value={konfirmasiPassword}
                onChangeText={(text) => { setKonfirmasiPassword(text); clearError('konfirmasiPassword'); }}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleRegister}
              />
              {errors.konfirmasiPassword ? (
                <Text style={styles.errorText}>{errors.konfirmasiPassword}</Text>
              ) : null}
            </View>

            {/* API Error */}
            {apiError && (
              <View style={styles.apiErrorBox}>
                <Text style={styles.apiErrorText}>{apiError}</Text>
              </View>
            )}

            {/* Tombol Daftar */}
            <TouchableOpacity
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              onPress={handleRegister}
              activeOpacity={0.85}
              disabled={isSubmitting}
            >
              <Text style={styles.buttonText}>
                {isSubmitting ? 'Memproses...' : 'Daftar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer Login */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Sudah punya akun? </Text>
            <Pressable onPress={handleLogin}>
              <Text style={styles.loginText}>Masuk</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF1F0',
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 32,
    justifyContent: 'center',
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  avatarEmoji: {
    fontSize: 32,
  },
  title: {
    fontSize: 28,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    color: '#1C1E22',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    textAlign: 'center',
    lineHeight: 21,
  },

  // Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    marginBottom: 24,
  },

  // Form
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E4E1F7',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    backgroundColor: '#FAFAFA',
  },
  inputError: {
    borderColor: '#e53e3e',
    backgroundColor: '#fff5f5',
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#e53e3e',
  },

  // API Error
  apiErrorBox: {
    backgroundColor: '#fff5f5',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  apiErrorText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#e53e3e',
    textAlign: 'center',
  },

  // Tombol Daftar
  button: {
    height: 52,
    backgroundColor: '#072E35',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#fff',
    letterSpacing: 0.3,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
  },
  loginText: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#072E35',
  },
});
