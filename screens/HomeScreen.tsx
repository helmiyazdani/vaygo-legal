import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../navigation/AppNavigator';
import { BottomNavBar } from '../components';
import { useAuth } from '../contexts/AuthContext';
import { getNotes, Note } from '../services/notesService';
import { getStays, Stay } from '../services/staysService';
import Svg, { Path } from 'react-native-svg';

type NavProp = NativeStackNavigationProp<MainStackParamList>;

// ─── Icons ────────────────────────────────────────────────────────────────────

function IcNote({ size = 32, color = '#A0A5B1' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
        stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      />
      <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function IcBuilding({ size = 24, color = '#B0B7C3' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 21h18M3 7v14M21 21V7M6 3h12l3 4H3l3-4zM9 21v-5h6v5"
        stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatStayDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?';
}

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  Villa:   { bg: '#E8F5E9', text: '#2E7D32' },
  Hotel:   { bg: '#E3F2FD', text: '#1565C0' },
  Lainnya: { bg: '#FFF3E0', text: '#E65100' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function NoteCard({ item, onPress }: { item: Note; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.noteCard} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.noteCardTop}>
        <Text style={styles.noteTitle} numberOfLines={1}>{item.title || 'Tanpa Judul'}</Text>
        <Text style={styles.noteDate}>{formatDate(item.created_at)}</Text>
      </View>
      {item.content ? (
        <Text style={styles.notePreview} numberOfLines={2}>{item.content}</Text>
      ) : null}
    </TouchableOpacity>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconCircle}>
        <IcNote size={36} color="#B0B7C3" />
      </View>
      <Text style={styles.emptyTitle}>Belum ada catatan</Text>
      <Text style={styles.emptySubtitle}>
        Ketuk tombol + di bawah untuk{'\n'}membuat catatan pertamamu.
      </Text>
    </View>
  );
}

function RecentStayCard({ stay, onPress }: { stay: Stay; onPress: () => void }) {
  const colors = TYPE_COLORS[stay.type ?? ''] ?? TYPE_COLORS.Lainnya;
  return (
    <TouchableOpacity style={styles.recentCard} onPress={onPress} activeOpacity={0.8}>
      {stay.photo_urls?.[0] ? (
        <Image source={{ uri: stay.photo_urls[0] }} style={styles.recentCardPhoto} />
      ) : (
        <View style={styles.recentCardPhotoPlaceholder}>
          <IcBuilding size={24} color="#B0B7C3" />
        </View>
      )}
      <View style={styles.recentCardBody}>
        <View style={[styles.typeBadge, { backgroundColor: colors.bg }]}>
          <Text style={[styles.typeBadgeText, { color: colors.text }]}>{stay.type}</Text>
        </View>
        <Text style={styles.recentCardName} numberOfLines={1}>{stay.name ?? '—'}</Text>
        {stay.location ? (
          <Text style={styles.recentCardLocation} numberOfLines={1}>{stay.location}</Text>
        ) : null}
        {stay.check_in ? (
          <Text style={styles.recentCardDate}>
            {formatStayDate(stay.check_in)}
            {stay.check_out ? ` – ${formatStayDate(stay.check_out)}` : ''}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const { user } = useAuth();

  const [notes, setNotes] = useState<Note[]>([]);
  const [recentStays, setRecentStays] = useState<Stay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const displayName = user?.user_metadata?.full_name || user?.email || 'Pengguna';
  const avatarUrl: string | null = user?.user_metadata?.avatar_url ?? null;

  async function fetchAll(silent = false) {
    if (!silent) setIsLoading(true);
    setError(null);

    const [notesResult, staysResult] = await Promise.all([
      getNotes(),
      getStays(),
    ]);

    if (notesResult.error) setError(notesResult.error);
    else setNotes(notesResult.data ?? []);

    setRecentStays((staysResult.data ?? []).slice(0, 5));
    setIsLoading(false);
    setIsRefreshing(false);
  }

  useFocusEffect(useCallback(() => { fetchAll(); }, []));

  function handleRefresh() {
    setIsRefreshing(true);
    fetchAll(true);
  }

  function ListHeader() {
    return (
      <>
        {recentStays.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Stayed</Text>
            </View>
            {/* Break out of listContent paddingHorizontal */}
            <View style={styles.recentScrollWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recentScroll}
              >
                {recentStays.map((stay) => (
                  <RecentStayCard
                    key={stay.id}
                    stay={stay}
                    onPress={() => navigation.navigate('VillaDetail', { mode: 'view', id: stay.id })}
                  />
                ))}
              </ScrollView>
            </View>
          </>
        )}
        <Text style={[styles.sectionTitle, styles.notesSectionTitle]}>Catatan Saya</Text>
      </>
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

      <View style={styles.root}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitial(displayName)}</Text>
              </View>
            )}
            <View>
              <Text style={styles.greeting}>Selamat datang 👋</Text>
              <Text style={styles.userName} numberOfLines={1}>{displayName}</Text>
            </View>
          </View>
        </View>

        {/* ── Content ── */}
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#072E35" />
          </View>
        ) : error ? (
          <View style={styles.errorWrap}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => fetchAll()}>
              <Text style={styles.retryBtnText}>Coba Lagi</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={notes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) =>
              <NoteCard
                item={item}
                onPress={() => navigation.navigate('NoteDetail', { id: item.id })}
              />
            }
            ListHeaderComponent={<ListHeader />}
            ListEmptyComponent={<EmptyState />}
            contentContainerStyle={[
              styles.listContent,
              notes.length === 0 && styles.listContentEmpty,
            ]}
            showsVerticalScrollIndicator={false}
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}

        {/* ── FAB ── */}
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('NoteDetail', { id: null })}
        >
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
          </Svg>
        </TouchableOpacity>

        <BottomNavBar activeTab="home" />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#EFF1F0' },
  root: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    marginBottom: 20,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold' },
  greeting: { fontSize: 12, color: '#A0A5B1', fontFamily: 'PlusJakartaSans_400Regular', marginBottom: 2 },
  userName: { fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold', color: '#1C1E22', maxWidth: 220 },

  // List
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 140,
    paddingTop: 4,
  },
  listContentEmpty: { flexGrow: 1 },
  separator: { height: 12 },

  // Section headers
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
  },
  notesSectionTitle: {
    marginTop: 24,
    marginBottom: 12,
  },

  // Recently Stayed
  recentScrollWrap: {
    marginHorizontal: -20,
  },
  recentScroll: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 12,
  },
  recentCard: {
    width: 176,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  recentCardPhoto: {
    width: '100%',
    height: 104,
  },
  recentCardPhotoPlaceholder: {
    width: '100%',
    height: 104,
    backgroundColor: '#CCD5D7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentCardBody: {
    padding: 12,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6,
  },
  typeBadgeText: {
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  recentCardName: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 2,
  },
  recentCardLocation: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    marginBottom: 4,
  },
  recentCardDate: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: '#6B7280',
  },

  // Note Card
  noteCard: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  noteCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 12,
  },
  noteTitle: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
  },
  noteDate: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    flexShrink: 0,
  },
  notePreview: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#6B7280',
    lineHeight: 19,
  },

  // Loading
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Error
  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  errorText: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  retryBtn: {
    backgroundColor: '#072E35',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryBtnText: { fontSize: 14, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#FFFFFF' },

  // Empty state
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    textAlign: 'center',
    lineHeight: 20,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#072E35',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
});
