import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { RootStackParamList } from '../navigation/AppNavigator';
import Svg, { Path, Line } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { getStayById, createStay, updateStay, StayInput, CustomSpec } from '../services/staysService';

const MAX_PHOTOS = 5;

// ─── Back Icon ────────────────────────────────────────────────────────────────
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


// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionCardTitle}>{title}</Text>
      {children}
    </View>
  );
}

// ─── Field Row ────────────────────────────────────────────────────────────────
function FieldRow({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  suffix,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
  suffix?: string;
}) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldInputWrap}>
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? '—'}
          placeholderTextColor="#C4C8D0"
          keyboardType={keyboardType}
        />
        {suffix ? <Text style={styles.fieldSuffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

// ─── Spec Row ─────────────────────────────────────────────────────────────────
function SpecRow({
  label,
  value,
  onChangeText,
  placeholder,
  onRemove,
}: {
  label: string;
  value: string;
  onChangeText?: (v: string) => void;
  placeholder?: string;
  onRemove?: () => void;
}) {
  return (
    <View style={styles.specRow}>
      <View style={styles.specDot} />
      <Text style={styles.specLabel}>{label}</Text>
      <View style={styles.specValueWrap}>
        <TextInput
          style={styles.specInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? '—'}
          placeholderTextColor="#C4C8D0"
          keyboardType="default"
          editable={!!onChangeText}
        />
      </View>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.specRemoveBtn} hitSlop={8}>
          <Text style={styles.specRemoveIcon}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function VillaDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'VillaDetail'>>();
  const isNew = route.params?.mode === 'new';
  const stayId: number | null = route.params?.id ?? null;

  // Jenis tempat
  const JENIS_OPTIONS = ['Villa', 'Hotel', 'Lainnya'];
  const [jenis, setJenis] = useState('');
  const [jenisLainnya, setJenisLainnya] = useState('');

  // Stay info
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [rating, setRating] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');

  // Dates
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);

  // Specs
  const [bathrooms, setBathrooms] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [hasPool, setHasPool] = useState(false);
  const [customSpecs, setCustomSpecs] = useState<CustomSpec[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load existing stay data when editing
  useEffect(() => {
    if (stayId === null) return;
    async function loadStay() {
      setIsLoading(true);
      const { data, error } = await getStayById(stayId!);
      setIsLoading(false);
      if (error || !data) {
        Alert.alert('Error', error ?? 'Data tidak ditemukan.');
        navigation.goBack();
        return;
      }
      setJenis(data.type ?? '');
      setJenisLainnya(data.type_label ?? '');
      setName(data.name ?? '');
      setPrice(data.price_per_night?.toString() ?? '');
      setRating(data.rating?.toString() ?? '');
      setLocation(data.location ?? '');
      setCapacity(data.guests?.toString() ?? '');
      setBathrooms(data.bathrooms?.toString() ?? '');
      setBedrooms(data.bedrooms?.toString() ?? '');
      setHasPool(data.has_pool ?? false);
      setPhotos(data.photo_urls ?? []);
      if (data.check_in) setCheckIn(new Date(data.check_in));
      if (data.check_out) setCheckOut(new Date(data.check_out));
      if (Array.isArray(data.custom_specs)) {
        setCustomSpecs(data.custom_specs as CustomSpec[]);
      }
    }
    loadStay();
  }, [stayId]);;

  function formatDate(date: Date | null): string {
    if (!date) return '';
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function handleRatingChange(text: string) {
    // Allow digits, dot, and comma; cap at 5
    const sanitized = text.replace(/[^0-9.,]/g, '');
    const numeric = parseFloat(sanitized.replace(',', '.'));
    if (sanitized === '' || sanitized === '.' || sanitized === ',') {
      setRating(sanitized);
      return;
    }
    if (!isNaN(numeric) && numeric <= 5) {
      setRating(sanitized);
    }
  }

  async function handlePickPhoto() {
    if (photos.length >= MAX_PHOTOS) {
      Alert.alert('Batas foto', `Maksimal ${MAX_PHOTOS} foto.`);
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin diperlukan', 'Izinkan akses galeri untuk mengunggah foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos.length,
      quality: 0.8,
    });
    if (!result.canceled) {
      const uris = result.assets.map((a) => a.uri);
      setPhotos((prev) => [...prev, ...uris].slice(0, MAX_PHOTOS));
    }
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function addCustomSpec() {
    setCustomSpecs((prev) => [
      ...prev,
      { id: Date.now().toString(), label: '', value: '' },
    ]);
  }

  function updateSpec(id: string, field: 'label' | 'value', text: string) {
    setCustomSpecs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: text } : s))
    );
  }

  function removeSpec(id: string) {
    setCustomSpecs((prev) => prev.filter((s) => s.id !== id));
  }

  async function handleSave() {
    if (!jenis) {
      Alert.alert('Validasi', 'Pilih jenis tempat menginap.');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Validasi', 'Nama tempat tidak boleh kosong.');
      return;
    }
    if (rating) {
      const ratingNum = parseFloat(rating.replace(',', '.'));
      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        Alert.alert('Validasi', 'Rating harus antara 1 sampai 5.');
        return;
      }
    }

    setIsSaving(true);

    const localPhotos = photos.filter((p) => !p.startsWith('https://'));
    const remotePhotos = photos.filter((p) => p.startsWith('https://'));

    const input: StayInput = {
      type: jenis as 'Villa' | 'Hotel' | 'Lainnya',
      type_label: jenis === 'Lainnya' ? jenisLainnya : null,
      name: name.trim(),
      location: location.trim() || null,
      price_per_night: price ? parseFloat(price) : null,
      rating: rating ? parseFloat(rating.replace(',', '.')) : null,
      check_in: checkIn ? checkIn.toISOString().split('T')[0] : null,
      check_out: checkOut ? checkOut.toISOString().split('T')[0] : null,
      bathrooms: bathrooms ? parseInt(bathrooms) : null,
      bedrooms: bedrooms ? parseInt(bedrooms) : null,
      guests: capacity ? parseInt(capacity) : null,
      has_pool: hasPool,
      custom_specs: customSpecs,
      photo_uris: localPhotos,
      existing_photo_urls: remotePhotos,
    };

    const result = stayId !== null
      ? await updateStay(stayId, input)
      : await createStay(input);

    setIsSaving(false);

    if (result.error) {
      Alert.alert('Gagal menyimpan', result.error);
      return;
    }

    Alert.alert('Tersimpan', 'Tempat menginap berhasil disimpan.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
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
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <IcBack />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isNew ? 'Tambah Tempat Menginap' : 'Edit Tempat Menginap'}</Text>
        <View style={styles.headerRight} />
      </View>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#072E35" />
        </View>
      )}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >

          {/* ── Foto Villa ── */}
          <SectionCard title={`Foto Tempat (${photos.length}/${MAX_PHOTOS})`}>
            <View style={styles.photoGrid}>
              {photos.map((uri, index) => (
                <View key={index} style={styles.photoThumb}>
                  <Image source={{ uri }} style={styles.photoImg} />
                  <TouchableOpacity
                    style={styles.photoRemoveBtn}
                    onPress={() => removePhoto(index)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.photoRemoveIcon}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
              {photos.length < MAX_PHOTOS && (
                <TouchableOpacity
                  style={styles.photoAddBtn}
                  onPress={handlePickPhoto}
                  activeOpacity={0.7}
                >
                  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                    <Line x1="12" y1="5" x2="12" y2="19" stroke="#A0A5B1" strokeWidth={2} strokeLinecap="round" />
                    <Line x1="5" y1="12" x2="19" y2="12" stroke="#A0A5B1" strokeWidth={2} strokeLinecap="round" />
                  </Svg>
                  <Text style={styles.photoAddText}>Tambah Foto</Text>
                </TouchableOpacity>
              )}
            </View>
          </SectionCard>

          {/* ── Villa Information ── */}
          <SectionCard title="Informasi Tempat">
            {/* Jenis Tempat */}
            <View style={styles.jenisRow}>
              <Text style={styles.fieldLabel}>Jenis Tempat</Text>
              <View style={styles.jenisOptions}>
                {JENIS_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.jenisBtn, jenis === opt && styles.jenisBtnActive]}
                    onPress={() => { setJenis(opt); if (opt !== 'Lainnya') setJenisLainnya(''); }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.jenisBtnText, jenis === opt && styles.jenisBtnTextActive]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            {jenis === 'Lainnya' && (
              <>
                <View style={styles.divider} />
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>Sebutkan</Text>
                  <View style={styles.fieldInputWrap}>
                    <TextInput
                      style={styles.fieldInput}
                      value={jenisLainnya}
                      onChangeText={setJenisLainnya}
                      placeholder="Contoh: Hostel, Glamping..."
                      placeholderTextColor="#C4C8D0"
                    />
                  </View>
                </View>
              </>
            )}
            <View style={styles.divider} />
            <FieldRow
              label="Nama Tempat"
              value={name}
              onChangeText={setName}
              placeholder="Masukkan nama tempat"
            />
            <View style={styles.divider} />
            <FieldRow
              label="Harga per Malam"
              value={price}
              onChangeText={setPrice}
              placeholder="0"
              keyboardType="numeric"
              suffix="/ malam"
            />
            <View style={styles.divider} />
            <FieldRow
              label="Rating"
              value={rating}
              onChangeText={handleRatingChange}
              placeholder="1 – 5"
              keyboardType="decimal-pad"
            />
            <View style={styles.divider} />
            <FieldRow
              label="Lokasi"
              value={location}
              onChangeText={setLocation}
              placeholder="Kota, Negara"
            />
            <View style={styles.divider} />
            <FieldRow
              label="Kapasitas Tamu"
              value={capacity}
              onChangeText={setCapacity}
              placeholder="0"
              keyboardType="numeric"
              suffix="tamu"
            />
            <View style={styles.divider} />

            {/* Check-in */}
            <TouchableOpacity style={styles.dateRow} onPress={() => setShowCheckIn(true)} activeOpacity={0.7}>
              <Text style={styles.fieldLabel}>Check-in</Text>
              <Text style={[styles.dateValue, !checkIn && styles.datePlaceholder]}>
                {checkIn ? formatDate(checkIn) : 'Pilih tanggal'}
              </Text>
            </TouchableOpacity>
            <View style={styles.divider} />

            {/* Check-out */}
            <TouchableOpacity style={styles.dateRow} onPress={() => setShowCheckOut(true)} activeOpacity={0.7}>
              <Text style={styles.fieldLabel}>Check-out</Text>
              <Text style={[styles.dateValue, !checkOut && styles.datePlaceholder]}>
                {checkOut ? formatDate(checkOut) : 'Pilih tanggal'}
              </Text>
            </TouchableOpacity>

            {/* Pickers */}
            {showCheckIn && (
              <DateTimePicker
                value={checkIn ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={new Date()}
                onChange={(e: DateTimePickerEvent, date?: Date) => {
                  setShowCheckIn(false);
                  if (date) {
                    setCheckIn(date);
                    if (checkOut && date >= checkOut) {
                      const next = new Date(date);
                      next.setDate(date.getDate() + 1);
                      setCheckOut(next);
                    }
                  }
                }}
              />
            )}
            {showCheckOut && (
              <DateTimePicker
                value={checkOut ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={checkIn ? new Date(checkIn.getTime() + 86400000) : new Date()}
                onChange={(e: DateTimePickerEvent, date?: Date) => {
                  setShowCheckOut(false);
                  if (date) setCheckOut(date);
                }}
              />
            )}
          </SectionCard>

          {/* ── Spesifikasi ── */}
          <SectionCard title="Spesifikasi">
            <SpecRow
              label="Kamar Mandi"
              value={bathrooms}
              onChangeText={setBathrooms}
              placeholder="0"
            />
            <View style={styles.divider} />
            <SpecRow
              label="Kamar Tidur"
              value={bedrooms}
              onChangeText={setBedrooms}
              placeholder="0"
            />
            <View style={styles.divider} />

            {/* Pool toggle */}
            <View style={styles.specRow}>
              <View style={styles.specDot} />
              <Text style={styles.specLabel}>Kolam Renang</Text>
              <TouchableOpacity
                style={[styles.switchTrack, hasPool && styles.switchTrackActive]}
                onPress={() => setHasPool((p) => !p)}
                activeOpacity={0.9}
              >
                <View style={[styles.switchThumb, hasPool && styles.switchThumbActive]} />
              </TouchableOpacity>
            </View>

            {/* Custom specs */}
            {customSpecs.map((spec) => (
              <View key={spec.id}>
                <View style={styles.divider} />
                <View style={styles.customSpecRow}>
                  <View style={styles.specDot} />
                  <TextInput
                    style={styles.customLabelInput}
                    value={spec.label}
                    onChangeText={(t) => updateSpec(spec.id, 'label', t)}
                    placeholder="Nama spesifikasi"
                    placeholderTextColor="#C4C8D0"
                  />
                  <TextInput
                    style={styles.customValueInput}
                    value={spec.value}
                    onChangeText={(t) => updateSpec(spec.id, 'value', t)}
                    placeholder="Nilai"
                    placeholderTextColor="#C4C8D0"
                  />
                  <TouchableOpacity
                    onPress={() => removeSpec(spec.id)}
                    style={styles.specRemoveBtn}
                    hitSlop={8}
                  >
                    <Text style={styles.specRemoveIcon}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Add spec button */}
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.addSpecBtn}
              onPress={addCustomSpec}
              activeOpacity={0.7}
            >
              <Text style={styles.addSpecIcon}>+</Text>
              <Text style={styles.addSpecText}>Tambah Spesifikasi</Text>
            </TouchableOpacity>
          </SectionCard>

          {/* ── Save Button ── */}
          <TouchableOpacity
            style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
            onPress={isSaving ? undefined : handleSave}
            activeOpacity={0.85}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Simpan</Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF1F0',
  },
  flex: {
    flex: 1,
  },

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
  headerRight: {
    width: 40,
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16,
  },

  // Section Card
  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  sectionCardTitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#A0A5B1',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingTop: 16,
    paddingBottom: 4,
  },

  // Field Row
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  fieldLabel: {
    width: 130,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
  },
  fieldInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  fieldInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    textAlign: 'right',
  },
  fieldSuffix: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: '#F0F2F5',
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },

  // Spec Row
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
  },
  specDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#072E35',
  },
  specLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
  },
  specValueWrap: {
    alignItems: 'flex-end',
  },
  specInput: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    textAlign: 'right',
    minWidth: 60,
  },
  specRemoveBtn: {
    paddingHorizontal: 4,
  },
  specRemoveIcon: {
    fontSize: 22,
    color: '#A0A5B1',
    lineHeight: 24,
  },

  // Pool switch
  switchTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#D0D5DD',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  switchTrackActive: {
    backgroundColor: '#072E35',
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
  },

  // Custom spec row
  customSpecRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  customLabelInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E4E8',
    paddingBottom: 2,
  },
  customValueInput: {
    width: 80,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    textAlign: 'right',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E4E8',
    paddingBottom: 2,
  },

  // Add spec
  addSpecBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  addSpecIcon: {
    fontSize: 20,
    color: '#072E35',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    lineHeight: 22,
  },
  addSpecText: {
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#072E35',
  },

  // Loading overlay
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  // Save
  saveBtn: {
    height: 54,
    backgroundColor: '#072E35',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#FFFFFF',
  },

  // Jenis tempat
  jenisRow: {
    paddingVertical: 14,
    gap: 10,
  },
  jenisOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  jenisBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
    borderWidth: 1,
    borderColor: '#E0E4E8',
  },
  jenisBtnActive: {
    backgroundColor: '#072E35',
    borderColor: '#072E35',
  },
  jenisBtnText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#A0A5B1',
  },
  jenisBtnTextActive: {
    color: '#FFFFFF',
  },

  // Date
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  dateValue: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#1C1E22',
    textAlign: 'right',
  },
  datePlaceholder: {
    color: '#C4C8D0',
  },

  // Photos
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingVertical: 14,
  },
  photoThumb: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
  },
  photoImg: {
    width: '100%',
    height: '100%',
  },
  photoRemoveBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoRemoveIcon: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 18,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  photoAddBtn: {
    width: 90,
    height: 90,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D0D5DD',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  photoAddText: {
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: '#A0A5B1',
    textAlign: 'center',
  },
});
