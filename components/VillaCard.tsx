import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Svg, { Path } from 'react-native-svg';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export interface VillaItem {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  bath: number;
  bedrooms: number;
  guests: number;
  checkIn?: string;
  checkOut?: string;
  image?: ImageSourcePropType;
}

function IcRating({ size = 13, color = '#494F5A' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20.4252 16.4638C20.3607 16.3992 19.7225 15.7629 19.0326 15.0747C19.0644 14.8865 19.0871 14.6947 19.0862 14.4974C19.0862 14.1601 19.0617 13.8619 19.0253 13.5801C20.6325 12.9083 20.6325 11.1974 20.6325 10.6355C20.6325 10.0737 20.6325 8.36279 19.0117 7.68369C19.0626 7.40914 19.0871 7.11096 19.0871 6.77459C19.0871 5.89276 18.7581 5.07639 18.1581 4.47639C17.5582 3.87638 16.741 3.54547 15.8601 3.54547C15.5274 3.54547 15.2311 3.57001 14.9429 3.60638C14.2703 2 12.5604 2 11.9986 2C11.4369 2 9.72701 2 9.04343 3.62001C8.76618 3.57001 8.46984 3.54547 8.13714 3.54547C7.2554 3.54547 6.4391 3.87638 5.83915 4.47639C5.23921 5.0773 4.90923 5.89367 4.91014 6.77459C4.91014 7.11187 4.93469 7.41005 4.97105 7.69187C3.36391 8.3637 3.36391 10.0746 3.36391 10.6364C3.36391 11.1983 3.36391 12.9092 4.98468 13.5883C4.93378 13.8628 4.90923 14.161 4.90923 14.4974C4.90923 14.6938 4.93105 14.8856 4.96286 15.0747C4.26838 15.7674 3.63116 16.4029 3.57025 16.4638C2.34309 17.6911 1.69041 18.7411 2.14492 19.3111C2.63942 19.932 4.42836 19.5674 4.42836 19.5674C4.42836 19.5674 4.06567 21.3547 4.68471 21.8511C5.26738 22.3184 6.31457 21.6429 7.53174 20.4256C7.60628 20.3511 8.54256 19.4093 9.54248 18.402C10.3424 19.2574 11.545 19.2729 12.0005 19.2729C12.4559 19.2729 13.6521 19.2574 14.4575 18.4011C15.452 19.4029 16.391 20.3484 16.4683 20.4256C17.6854 21.6429 18.7326 22.3184 19.3153 21.8511C19.9343 21.3547 19.5716 19.5674 19.5716 19.5674C19.5716 19.5674 21.3597 19.932 21.8551 19.3111C22.3096 18.7411 21.6569 17.6911 20.4297 16.4638H20.4252ZM13.2631 16.9629C13.1922 17.1338 13.0576 17.4538 11.9959 17.4538C10.9342 17.4538 10.8006 17.1347 10.7287 16.9647C10.4379 16.2656 9.77428 15.8329 9.04888 15.8329C8.73255 15.8383 8.4853 15.9201 8.1326 15.9083C7.73627 15.9083 7.37721 15.7665 7.12087 15.5101C6.86452 15.2529 6.72272 14.8938 6.72272 14.4974C6.72272 14.2756 6.73817 14.0801 6.76908 13.9147C6.9227 13.0656 6.47001 12.2374 5.66735 11.9019C5.49646 11.8301 5.17739 11.6974 5.17739 10.6355C5.17739 9.57371 5.49646 9.44098 5.66735 9.36825C6.47001 9.03279 6.9227 8.2046 6.76817 7.35278C6.73817 7.19005 6.72272 6.99459 6.72272 6.77277C6.72272 6.3764 6.86361 6.01731 7.12087 5.76094C7.37721 5.50458 7.73718 5.36276 8.1326 5.36276C8.35258 5.36276 8.54893 5.37821 8.71437 5.40821C9.56611 5.56367 10.3924 5.11094 10.7278 4.3082C10.7987 4.13729 10.9333 3.81729 11.995 3.81729C13.0567 3.81729 13.1904 4.13638 13.2622 4.30639C13.5976 5.11185 14.4321 5.56549 15.2738 5.40821C15.4411 5.37821 15.6365 5.36276 15.8574 5.36276C16.2537 5.36276 16.6128 5.50458 16.8691 5.76094C17.1255 6.01822 17.2673 6.37731 17.2673 6.77368C17.2673 6.9955 17.2518 7.19096 17.2209 7.35641C17.0673 8.20551 17.52 9.0337 18.3226 9.36916C18.4935 9.44098 18.8126 9.57371 18.8126 10.6355C18.8126 11.6974 18.4935 11.8301 18.3226 11.9028C17.52 12.2383 17.0673 13.0665 17.2218 13.9183C17.2518 14.081 17.2673 14.2765 17.2673 14.4983C17.2673 14.8947 17.1264 15.2538 16.8691 15.5101C16.6128 15.7665 16.2528 15.9083 15.8574 15.9083C15.6374 15.9083 15.4411 15.8929 15.2756 15.8629C14.4248 15.7074 13.5976 16.1601 13.2622 16.9629H13.2631ZM15.2911 8.85279C14.4775 10.1246 13.3185 11.721 11.555 12.7792C11.4105 12.8656 11.2487 12.9092 11.0869 12.9092C10.9178 12.9092 10.7487 12.8619 10.6006 12.7683C9.64793 12.1655 8.93071 11.5165 8.34167 10.7246C8.04261 10.3219 8.12623 9.75189 8.52893 9.4528C8.93071 9.15279 9.50066 9.23734 9.80064 9.63916C10.1515 10.111 10.5697 10.5219 11.0951 10.9074C12.2686 10.0619 13.0958 8.91279 13.7594 7.8746C14.0303 7.45187 14.5939 7.32732 15.0147 7.59823C15.4383 7.86915 15.562 8.43097 15.292 8.8537L15.2911 8.85279Z"
        fill={color}
      />
    </Svg>
  );
}

function IcBed({ size = 13, color = '#494F5A' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M17.4167 9.8H4.5V4.275C4.5 3.57035 3.94083 3 3.25 3C2.55917 3 2 3.57035 2 4.275V18.725C2 19.4297 2.55917 20 3.25 20C3.94083 20 4.5 19.4297 4.5 18.725V17.45H19.5V18.725C19.5 19.4297 20.06 20 20.75 20C21.44 20 22 19.4297 22 18.725V14.475C22 11.897 19.9433 9.8 17.4167 9.8ZM4.5 14.9V12.35H17.4167C18.5658 12.35 19.5 13.3037 19.5 14.475V14.9H4.5Z"
        fill={color}
      />
    </Svg>
  );
}

function IcGuest({ size = 13, color = '#494F5A' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M16.9994 8.66667C18.8376 8.66667 20.3326 7.17167 20.3326 5.33333C20.3326 3.495 18.8376 2 16.9994 2C15.1611 2 13.6662 3.495 13.6662 5.33333C13.6662 7.17167 15.1611 8.66667 16.9994 8.66667ZM16.9994 3.66667C17.9185 3.66667 18.666 4.41417 18.666 5.33333C18.666 6.2525 17.9185 7 16.9994 7C16.0802 7 15.3328 6.2525 15.3328 5.33333C15.3328 4.41417 16.0802 3.66667 16.9994 3.66667ZM8.66639 11.1667C8.66639 13.005 10.1613 14.5 11.9996 14.5C13.8378 14.5 15.3328 13.005 15.3328 11.1667C15.3328 9.32833 13.8378 7.83333 11.9996 7.83333C10.1613 7.83333 8.66639 9.32833 8.66639 11.1667ZM11.9996 9.5C12.9187 9.5 13.6662 10.2475 13.6662 11.1667C13.6662 12.0858 12.9187 12.8333 11.9996 12.8333C11.0805 12.8333 10.333 12.0858 10.333 11.1667C10.333 10.2475 11.0805 9.5 11.9996 9.5ZM6.99979 8.66667C8.83805 8.66667 10.333 7.17167 10.333 5.33333C10.333 3.495 8.83805 2 6.99979 2C5.16153 2 3.6666 3.495 3.6666 5.33333C3.6666 7.17167 5.16153 8.66667 6.99979 8.66667ZM6.99979 3.66667C7.91892 3.66667 8.66639 4.41417 8.66639 5.33333C8.66639 6.2525 7.91892 7 6.99979 7C6.08066 7 5.33319 6.2525 5.33319 5.33333C5.33319 4.41417 6.08066 3.66667 6.99979 3.66667ZM21.1659 20.3333H16.9994C16.9994 17.5758 14.757 15.3333 11.9996 15.3333C9.2422 15.3333 6.99979 17.5758 6.99979 20.3333H2.8333C2.37248 20.3333 2 20.7058 2 21.1667C2 21.6275 2.37248 22 2.8333 22H21.1659C21.6267 22 21.9992 21.6275 21.9992 21.1667C21.9992 20.7058 21.6267 20.3333 21.1659 20.3333ZM11.9996 17C13.8378 17 15.3328 18.495 15.3328 20.3333H8.66639C8.66639 18.495 10.1613 17 11.9996 17ZM21.9992 15.3333C21.9992 15.7942 21.6267 16.1667 21.1659 16.1667C20.7051 16.1667 20.3326 15.7942 20.3326 15.3333C20.3326 13.7317 19.1868 12.2917 17.6668 11.9833C17.216 11.8917 16.9244 11.4517 17.016 11C17.1077 10.55 17.5435 10.2617 17.9993 10.3492C20.3167 10.8192 22 12.9158 22 15.3325L21.9992 15.3333ZM2 15.3333C2 12.9167 3.68326 10.82 6.00067 10.35C6.45898 10.265 6.89146 10.5508 6.98396 11.0008C7.07479 11.4525 6.78397 11.8917 6.33315 11.9842C4.81322 12.2917 3.66743 13.7325 3.66743 15.3342C3.66743 15.795 3.29495 16.1675 2.83413 16.1675C2.37332 16.1675 2.00083 15.795 2.00083 15.3342L2 15.3333Z"
        fill={color}
      />
    </Svg>
  );
}

function IcCamera({ size = 32, color = '#B0B7C3' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IcBath({ size = 13, color = '#494F5A' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21.375 12.8459C20.9008 12.3084 20.2175 12.0001 19.5008 12.0001H3.66674V5.73514C3.66674 5.03431 3.98342 4.34099 4.57761 3.96849C5.48515 3.39933 6.59353 3.67933 7.16689 4.44432L7.38273 4.73182L6.98021 7.04096C6.93188 7.31929 6.98938 7.60596 7.14189 7.84346C7.49607 8.39512 8.24444 8.53012 8.76862 8.13679L11.7738 5.88347C12.2463 5.52931 12.3654 4.86932 12.0463 4.37182L12.0354 4.35432C11.8379 4.04599 11.5021 3.85266 11.1362 3.83599L8.71446 3.72849L8.56945 3.53516C8.02109 2.80433 7.24189 2.25017 6.34519 2.07267C4.03342 1.61518 2 3.38016 2 5.61098C2 5.61098 2.00333 10.3693 2.005 12.2134C2.005 12.6934 2.03583 13.1676 2.095 13.6442C2.17917 14.3184 2.29251 15.2276 2.29251 15.2276C2.50169 16.8984 3.31172 18.3667 4.48844 19.425L4.10759 20.9667C3.99675 21.4133 4.26926 21.865 4.71595 21.9758C4.78345 21.9925 4.85012 22 4.91679 22C5.29098 22 5.63099 21.7458 5.72516 21.3667L5.956 20.4325C6.88021 20.9025 7.92276 21.1667 9.01947 21.1667H15.2006C16.2198 21.1667 17.1923 20.9392 18.0674 20.5292L18.2749 21.3667C18.3682 21.7458 18.7091 22 19.0832 22C19.1499 22 19.2166 21.9917 19.2841 21.9758C19.7308 21.865 20.0033 21.4133 19.8924 20.9667L19.5508 19.5834C20.8258 18.515 21.71 16.9834 21.9292 15.2284L21.9809 14.8109C22.0692 14.0992 21.8492 13.3842 21.3742 12.8467L21.375 12.8459ZM20.3275 14.6034L20.2758 15.0209C19.9566 17.5742 17.7748 19.5 15.2014 19.5H9.0203C6.44686 19.5 4.26593 17.5742 3.94675 15.0209L3.77758 13.6667H19.5008C19.7433 13.6667 19.9658 13.7667 20.1258 13.9484C20.2858 14.1309 20.3575 14.3626 20.3275 14.6034Z"
        fill={color}
      />
    </Svg>
  );
}

export default function VillaCard({ item }: { item: VillaItem }) {
  const navigation = useNavigation<NavProp>();
  const [liked, setLiked] = useState(false);

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={() => navigation.navigate('VillaDetail', { mode: 'view', id: Number(item.id) })}
    >
      {/* Photo — behind, sticks out at top */}
      <View style={styles.photoCard}>
        {item.image ? (
          <Image source={item.image} style={styles.photoImg} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <IcCamera size={36} color="#B0B7C3" />
            <Text style={styles.photoPlaceholderText}>Belum ada foto</Text>
          </View>
        )}
        <TouchableOpacity style={styles.favBtn} activeOpacity={0.8} onPress={() => setLiked((v) => !v)}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z"
              fill={liked ? '#e53e3e' : 'rgba(255,255,255,0.5)'}
            />
          </Svg>
        </TouchableOpacity>
      </View>

      {/* Content card — in front, overlaps photo */}
      <View style={styles.contentCard}>
        {item.checkIn && item.checkOut && (
          <Text style={styles.cardDate}>{item.checkIn} – {item.checkOut}</Text>
        )}
        <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardLocation}>{item.location}</Text>

        <View style={styles.cardMeta}>
          <View style={[styles.specLabel, styles.specLabelRow]}>
            <IcRating size={13} color="#494F5A" />
            <Text style={styles.specLabelText}> {item.rating}</Text>
          </View>
          <View style={[styles.specLabel, styles.specLabelRow]}>
            <IcBath size={13} color="#494F5A" />
            <Text style={styles.specLabelText}> {item.bath} Bath</Text>
          </View>
          <View style={[styles.specLabel, styles.specLabelRow]}>
            <IcBed size={13} color="#494F5A" />
            <Text style={styles.specLabelText}> {item.bedrooms} Kamar</Text>
          </View>
          <View style={[styles.specLabel, styles.specLabelRow]}>
            <IcGuest size={13} color="#494F5A" />
            <Text style={styles.specLabelText}> {item.guests} Tamu</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.cardPriceLabel}>Harga per malam</Text>
            <Text style={styles.cardPrice}>
              {`Rp ${item.price.toLocaleString('id-ID')}`}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.viewBtn}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('VillaDetail', { mode: 'view', id: Number(item.id) })}
          >
            <Text style={styles.viewBtnText}>Lihat Detail</Text>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={{ marginTop: 1 }}>
              <Path
                d="M9 18L15 12L9 6"
                stroke="#FFFFFF"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  photoCard: {
    height: 160,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#CCD5D7',
  },
  photoImg: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoPlaceholderText: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#B0B7C3',
  },
  favBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EDEDED',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
    marginTop: -32,
    elevation: 0,
  },
  cardDate: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_500Medium',
    color: '#A0A5B1',
    marginBottom: 4,
  },
  cardName: {
    fontSize: 17,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#1C1E22',
    marginBottom: 4,
  },
  cardLocation: {
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    marginBottom: 12,
  },
  cardMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  specLabel: {
    backgroundColor: '#F1F2F4',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  specLabelText: {
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#494F5A',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
    marginVertical: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardPriceLabel: {
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_400Regular',
    color: '#A0A5B1',
    marginBottom: 2,
  },
  cardPrice: {
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#072E35',
  },
  viewBtn: {
    backgroundColor: '#072E35',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewBtnText: {
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: '#FFFFFF',
  },
});
