import React, { useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Svg, { Path } from 'react-native-svg';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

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

interface FaqItem {
  q: string;
  a: string;
}

interface FaqSection {
  emoji: string;
  title: string;
  items: FaqItem[];
}

const FAQ_DATA: FaqSection[] = [
  {
    emoji: '🔰',
    title: 'General',
    items: [
      {
        q: 'What is Vaygo?',
        a: 'Vaygo is a social travel app where you can track and share your stay experiences—only when you\'re actually there.',
      },
      {
        q: 'How is Vaygo different from other apps?',
        a: 'Unlike typical social media, Vaygo focuses on real-time stays. No fake throwbacks—only moments from places you actually visit.',
      },
      {
        q: 'Who is Vaygo for?',
        a: 'For travelers, staycation lovers, and anyone who wants to capture real memories—not just aesthetic posts.',
      },
    ],
  },
  {
    emoji: '📍',
    title: 'Usage',
    items: [
      {
        q: 'How do I post on Vaygo?',
        a: 'You can upload photos only when you\'re at a location (or during your stay). This keeps everything authentic.',
      },
      {
        q: 'Can I upload old travel photos?',
        a: 'No. Vaygo is built for real-time sharing, not past uploads.',
      },
      {
        q: 'Do I need to turn on location?',
        a: 'Yes, to verify your stay and unlock posting features.',
      },
      {
        q: 'Can I make my profile private?',
        a: 'Yes. You can choose who sees your stays and posts.',
      },
    ],
  },
  {
    emoji: '📸',
    title: 'Content',
    items: [
      {
        q: 'What kind of content can I share?',
        a: 'Photos from your stay—hotels, villas, cafés, beaches, or anywhere you\'re visiting.',
      },
      {
        q: 'Can I edit my photos?',
        a: 'Yes, simple edits and filters are available to keep your vibe consistent.',
      },
    ],
  },
  {
    emoji: '🔐',
    title: 'Account & Security',
    items: [
      {
        q: 'I forgot my password, what should I do?',
        a: 'Tap "Forgot password" and follow the instructions to reset it.',
      },
      {
        q: 'Is my data safe?',
        a: 'Yes. Your data and location are protected and only used to improve your experience.',
      },
    ],
  },
  {
    emoji: '🚀',
    title: 'Vision',
    items: [
      {
        q: 'Why does Vaygo exist?',
        a: 'To make travel memories more real, more honest, and more meaningful—one stay at a time.',
      },
    ],
  },
];

function FaqRow({ q, a }: FaqItem) {
  const [open, setOpen] = useState(false);

  function toggle() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((v) => !v);
  }

  return (
    <TouchableOpacity onPress={toggle} activeOpacity={0.75} style={styles.faqRow}>
      <View style={styles.faqRowTop}>
        <Text style={styles.faqQ}>{q}</Text>
        <View style={[styles.chevronWrap, open && styles.chevronWrapOpen]}>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <Path
              d="M6 9L12 15L18 9"
              stroke={open ? '#072E35' : '#A0A5B1'}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      </View>
      {open && (
        <Text style={styles.faqA}>{a}</Text>
      )}
    </TouchableOpacity>
  );
}

export default function FaqScreen() {
  const navigation = useNavigation<NavProp>();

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
        <Text style={styles.headerTitle}>FAQ</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.pageSubtitle}>Pertanyaan yang sering ditanyakan tentang Vaygo.</Text>

        {FAQ_DATA.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionEmoji}>{section.emoji}</Text>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <View style={styles.card}>
              {section.items.map((item, index) => (
                <View key={item.q}>
                  <FaqRow q={item.q} a={item.a} />
                  {index < section.items.length - 1 && <View style={styles.rowDivider} />}
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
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

  pageSubtitle: {
    fontSize: 20,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 28,
    lineHeight: 24,
  },

  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionEmoji: {
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#A0A5B1',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 20,
  },

  faqRow: {
    paddingVertical: 16,
  },
  faqRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  faqQ: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#1C1E22',
    lineHeight: 20,
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F1F2F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronWrapOpen: {
    backgroundColor: '#E0EAEC',
    transform: [{ rotate: '180deg' }],
  },
  faqA: {
    marginTop: 10,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#6B7280',
    lineHeight: 20,
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
  },
});
