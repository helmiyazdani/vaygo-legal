import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Svg, { Path } from 'react-native-svg';
import { IcReportABug } from '../components';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const BUG_EMAIL = 'bugs@vaygo.app';

const CATEGORIES = ['UI / Tampilan', 'Fitur tidak berfungsi', 'Performa', 'Crash', 'Lainnya'];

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


export default function ReportBugScreen() {
  const navigation = useNavigation<NavProp>();

  const [selectedCategory, setSelectedCategory] = useState('');
  const [description, setDescription] = useState('');

  const canSubmit = selectedCategory.length > 0 && description.trim().length > 0;

  async function handleSubmit() {
    const subject = encodeURIComponent(`[Bug Report] ${selectedCategory}`);
    const body = encodeURIComponent(
      `Kategori: ${selectedCategory}\n\nDeskripsi:\n${description.trim()}\n\n---\nDikirim dari Vaygo App`
    );
    const mailto = `mailto:${BUG_EMAIL}?subject=${subject}&body=${body}`;

    const supported = await Linking.canOpenURL(mailto);
    if (!supported) {
      Alert.alert(
        'Tidak ada aplikasi email',
        `Silakan kirim laporan bug kamu langsung ke:\n${BUG_EMAIL}`,
        [{ text: 'OK' }]
      );
      return;
    }
    await Linking.openURL(mailto);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#CCD5D7', '#EFF1F0']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.315 }}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <IcBack />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Laporkan Bug</Text>
        <View style={styles.headerRight} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Illustration ── */}
          <View style={styles.illustrationWrap}>
            <View style={styles.illustrationCircle}>
              <IcReportABug size={40} color="#072E35" />
            </View>
            <Text style={styles.illustrationTitle}>Temukan sesuatu yang aneh?</Text>
            <Text style={styles.illustrationSubtitle}>
              Ceritakan ke kami. Laporan kamu membantu{'\n'}Vaygo jadi lebih baik.
            </Text>
          </View>

          {/* ── Kategori ── */}
          <Text style={styles.sectionLabel}>Kategori Bug</Text>
          <View style={styles.categoriesWrap}>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Deskripsi ── */}
          <Text style={styles.sectionLabel}>Deskripsi</Text>
          <View style={styles.card}>
            <TextInput
              style={styles.textArea}
              value={description}
              onChangeText={setDescription}
              placeholder="Jelaskan bug yang kamu temukan — apa yang terjadi, di halaman mana, dan langkah yang kamu lakukan sebelumnya..."
              placeholderTextColor="#C0C5D0"
              multiline
              textAlignVertical="top"
              maxLength={1000}
            />
            <Text style={styles.charCount}>{description.length} / 1000</Text>
          </View>

          {/* ── Destination note ── */}
          <View style={styles.emailNote}>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path
                d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                stroke="#A0A5B1"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M22 6l-10 7L2 6"
                stroke="#A0A5B1"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.emailNoteText}>
              Laporan akan dikirim ke <Text style={styles.emailNoteEmail}>{BUG_EMAIL}</Text>
            </Text>
          </View>

          {/* ── Submit ── */}
          <TouchableOpacity
            style={[styles.submitBtn, !canSubmit && styles.submitBtnInactive]}
            onPress={canSubmit ? handleSubmit : undefined}
            activeOpacity={canSubmit ? 0.85 : 1}
          >
            <Text style={[styles.submitBtnText, !canSubmit && styles.submitBtnTextInactive]}>
              Kirim Laporan
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: 8,
    paddingBottom: 48,
  },

  // Illustration
  illustrationWrap: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  illustrationCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  illustrationTitle: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 8,
  },
  illustrationSubtitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    textAlign: 'center',
    lineHeight: 20,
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

  // Category chips
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  categoryChipActive: {
    backgroundColor: '#072E35',
    borderColor: '#072E35',
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },

  // Text area card
  card: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    marginBottom: 14,
  },
  textArea: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    minHeight: 140,
    lineHeight: 22,
  },
  charCount: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#C0C5D0',
    textAlign: 'right',
    marginTop: 8,
  },

  // Email note
  emailNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
  },
  emailNoteText: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
  },
  emailNoteEmail: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#072E35',
  },

  // Submit button
  submitBtn: {
    height: 52,
    backgroundColor: '#072E35',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnInactive: {
    backgroundColor: '#D6DCDD',
  },
  submitBtnText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },
  submitBtnTextInactive: {
    color: '#A0A5B1',
  },
});
