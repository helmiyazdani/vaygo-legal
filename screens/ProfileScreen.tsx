import React, { useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { IcAturAkun, IcFaq, IcReportABug, BottomNavBar } from '../components';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../contexts/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────
interface MenuItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  danger?: boolean;
}

// ─── Komponen Menu Item ───────────────────────────────────────────────────────
function MenuRow({ icon, label, onPress, danger }: Omit<MenuItem, 'id'>) {
  return (
    <TouchableOpacity style={styles.menuRow} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuLeft}>
        <View style={styles.menuIconWrap}>{icon}</View>
        <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      </View>
      <Text style={[styles.menuChevron, danger && styles.menuLabelDanger]}>›</Text>
    </TouchableOpacity>
  );
}

// ─── Screen ──────────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { signOut, deleteAccount, user } = useAuth();
  const [showLogoutSheet, setShowLogoutSheet] = useState(false);
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const displayName: string = user?.user_metadata?.full_name || 'Pengguna';
  const displayEmail: string = user?.email || '';
  const avatarUrl: string | null = user?.user_metadata?.avatar_url ?? null;
  const initials: string = displayName.charAt(0).toUpperCase();

const MENU_ITEMS: MenuItem[] = [
    {
      id: 'manage',
      icon: <IcAturAkun size={22} color="#1C1E22" />,
      label: 'Atur akun',
      onPress: () => navigation.navigate('AturAkun'),
    },
    {
      id: 'faq',
      icon: <IcFaq size={22} color="#1C1E22" />,
      label: 'FAQ',
      onPress: () => navigation.navigate('Faq'),
    },
    {
      id: 'bug',
      icon: <IcReportABug size={22} color="#1C1E22" />,
      label: 'Laporkan bug',
      onPress: () => navigation.navigate('ReportBug'),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#CCD5D7', '#EFF1F0']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.315 }}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={{ flex: 1 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Header ── */}
        <Text style={styles.pageTitle}>Profil</Text>

        {/* ── User Info ── */}
        <ImageBackground
          source={require('../assets/profile-banner.png')}
          style={styles.userCard}
          imageStyle={styles.userCardImage}
        >
          <View style={styles.userCardOverlay} />
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          )}
          <Text style={[styles.userName, { color: '#FFFFFF' }]}>{displayName}</Text>
          <Text style={[styles.userEmail, { color: 'rgba(255,255,255,0.7)' }]}>{displayEmail}</Text>
        </ImageBackground>

{/* ── Menu Items ── */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, index) => (
            <View key={item.id}>
              <MenuRow
                icon={item.icon}
                label={item.label}
                onPress={item.onPress}
                danger={item.danger}
              />
              {index < MENU_ITEMS.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* ── Logout ── */}
        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.85}
          onPress={() => setShowLogoutSheet(true)}
        >
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>

        {/* ── Hapus Akun ── */}
        <TouchableOpacity
          style={styles.deleteBtn}
          activeOpacity={0.85}
          onPress={() => setShowDeleteSheet(true)}
        >
          <Text style={styles.deleteBtnText}>Hapus Akun</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Experiment Apps v1.0.0</Text>
      </ScrollView>

      <BottomNavBar activeTab="profile" />
      </View>

      {/* ── Logout Bottom Sheet ── */}
      <Modal
        visible={showLogoutSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLogoutSheet(false)}
      >
        <Pressable style={styles.sheetOverlay} onPress={() => setShowLogoutSheet(false)}>
          <Pressable style={styles.sheetContainer} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Image source={require('../assets/ic-logout.png')} style={styles.sheetIcon} />
            <Text style={styles.sheetTitle}>Keluar</Text>
            <Text style={styles.sheetSubtitle}>Apakah kamu yakin ingin keluar?</Text>
            <TouchableOpacity
              style={styles.sheetBtnPrimary}
              activeOpacity={0.85}
              onPress={() => setShowLogoutSheet(false)}
            >
              <Text style={styles.sheetBtnPrimaryText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sheetBtnSecondary}
              activeOpacity={0.85}
              onPress={async () => {
                setShowLogoutSheet(false);
                await signOut();
              }}
            >
              <Text style={styles.sheetBtnSecondaryText}>Keluar</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
      {/* ── Delete Account Bottom Sheet ── */}
      <Modal
        visible={showDeleteSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDeleteSheet(false)}
      >
        <Pressable style={styles.sheetOverlay} onPress={() => !isDeleting && setShowDeleteSheet(false)}>
          <Pressable style={styles.sheetContainer} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <View style={styles.deleteIconCircle}>
              <Text style={styles.deleteIconText}>⚠️</Text>
            </View>
            <Text style={styles.sheetTitle}>Hapus Akun</Text>
            <Text style={styles.sheetSubtitle}>
              Semua data kamu termasuk catatan dan riwayat menginap akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </Text>
            <TouchableOpacity
              style={[styles.sheetBtnPrimary, styles.deleteBtnConfirm, isDeleting && { opacity: 0.6 }]}
              activeOpacity={0.85}
              onPress={async () => {
                if (isDeleting) return;
                setIsDeleting(true);
                const { error } = await deleteAccount();
                setIsDeleting(false);
                if (error) {
                  setShowDeleteSheet(false);
                  Alert.alert('Gagal', 'Tidak dapat menghapus akun. Coba lagi.');
                }
              }}
            >
              <Text style={styles.sheetBtnPrimaryText}>
                {isDeleting ? 'Menghapus...' : 'Hapus Akun Saya'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sheetBtnSecondary}
              activeOpacity={0.85}
              onPress={() => !isDeleting && setShowDeleteSheet(false)}
            >
              <Text style={styles.sheetBtnSecondaryText}>Batal</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF1F0',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
  },

  // Header
  pageTitle: {
    fontSize: 22,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 24,
  },

  // User Info
  userCard: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    height: 192,
    paddingHorizontal: 20,
    marginBottom: 16,
    overflow: 'hidden',
  },
  userCardImage: {
    borderRadius: 24,
    resizeMode: 'cover',
  },
  userCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    fontSize: 28,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#fff',
  },
  userName: {
    fontSize: 20,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
  },

  // Menu Card
  menuCard: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 24,
    paddingHorizontal: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuIconWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
  },
  menuLabelDanger: {
    color: '#e53e3e',
  },
  menuChevron: {
    fontSize: 22,
    color: '#A0A5B1',
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginHorizontal: 20,
  },

  // Logout
  logoutBtn: {
    height: 52,
    backgroundColor: '#B3C1C3',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#B3C1C3',
    marginBottom: 20,
  },
  logoutText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#072E35',
  },

  // Delete Account
  deleteBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e53e3e',
    marginBottom: 20,
  },
  deleteBtnText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#e53e3e',
  },
  deleteIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  deleteIconText: {
    fontSize: 28,
  },
  deleteBtnConfirm: {
    backgroundColor: '#e53e3e',
  },

  // Version
  version: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
  },

  // Logout Bottom Sheet
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    marginBottom: 24,
  },
  sheetIcon: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 8,
  },
  sheetSubtitle: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    marginBottom: 28,
    textAlign: 'center',
  },
  sheetBtnPrimary: {
    width: '100%',
    height: 52,
    backgroundColor: '#072E35',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  sheetBtnPrimaryText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },
  sheetBtnSecondary: {
    width: '100%',
    height: 52,
    backgroundColor: '#E8EBEC',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Platform.OS === 'ios' ? 32 : 20,
  },
  sheetBtnSecondaryText: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
  },
});
