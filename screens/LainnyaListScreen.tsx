import React, { useState, useCallback } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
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
import { RootStackParamList } from '../navigation/AppNavigator';
import Svg, { Path } from 'react-native-svg';
import { VillaCard, VillaItem } from '../components';
import { getStays, Stay } from '../services/staysService';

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

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function stayToVillaItem(stay: Stay): VillaItem {
  return {
    id: stay.id.toString(),
    name: stay.name ?? '',
    location: stay.location ?? '',
    price: stay.price_per_night ?? 0,
    rating: stay.rating ?? 0,
    bath: stay.bathrooms ?? 0,
    bedrooms: stay.bedrooms ?? 0,
    guests: stay.guests ?? 0,
    checkIn: stay.check_in ? formatDate(stay.check_in) : undefined,
    checkOut: stay.check_out ? formatDate(stay.check_out) : undefined,
    image: stay.photo_urls?.[0] ? { uri: stay.photo_urls[0] } : undefined,
  };
}

export default function LainnyaListScreen() {
  const navigation = useNavigation<NavProp>();
  const [stays, setStays] = useState<Stay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function fetchStays(silent = false) {
    if (silent) setIsRefreshing(true);
    else setIsLoading(true);
    const { data } = await getStays('Lainnya');
    setStays(data ?? []);
    setIsLoading(false);
    setIsRefreshing(false);
  }

  useFocusEffect(useCallback(() => { fetchStays(); }, []));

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
        <Text style={styles.headerTitle}>Riwayat Lainnya</Text>
        <View style={styles.headerRight} />
      </View>

      {isLoading ? (
        <ActivityIndicator style={styles.loader} color="#072E35" />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={() => fetchStays(true)} tintColor="#072E35" />
          }
        >
          {stays.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🏠</Text>
              <Text style={styles.emptyTitle}>Belum ada riwayat</Text>
              <Text style={styles.emptySubtitle}>Tempat menginap yang kamu input akan muncul di sini</Text>
            </View>
          ) : (
            stays.map((stay) => <VillaCard key={stay.id} item={stayToVillaItem(stay)} />)
          )}
        </ScrollView>
      )}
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
  loader: { marginTop: 60 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 24,
  },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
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
});
