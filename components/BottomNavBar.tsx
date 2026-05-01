import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { IcHomepage, IcProfile } from './index';
import Svg, { Path } from 'react-native-svg';

function IcVaygoLogo({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18.643 4L22 4.00341C21.7881 4.68675 21.5387 5.35271 21.3026 6.02757C19.6733 10.6848 17.793 15.2815 16.142 19.9281C16.0062 20.0276 15.9181 19.9937 15.7207 19.9971C14.8141 19.9596 13.8116 19.9706 12.8968 19.9645C12.1411 18.0954 11.2505 16.6065 9.31266 15.7477C8.5763 17.1398 7.81615 18.5447 7.18598 19.9873C6.06611 19.9926 4.91482 19.9637 3.79269 19.948C5.16747 17.4517 5.1748 15.627 8.58259 15.411C6.33383 14.9289 5.03126 15.1874 2.92064 16.0398C2.61969 15.0217 2.34365 14.1627 2 13.1508C4.75382 11.8376 7.0809 11.7198 9.96878 12.6055C9.00025 9.78524 7.63164 6.84127 6.63384 4.0093C7.75738 4.00283 8.88091 4.00283 10.0044 4.00936C11.0353 6.54428 11.913 9.17611 12.9397 11.7179C13.4816 13.0596 13.9242 14.4476 14.4846 15.7823C15.7611 11.8117 17.2864 7.94314 18.643 4Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const NAV_TABS = [
  { id: 'home',    label: 'Beranda' },
  { id: 'explore', label: 'Upload' },
  { id: 'profile', label: 'Profil'  },
];

interface Props {
  activeTab: 'home' | 'explore' | 'profile';
}

export default function BottomNavBar({ activeTab }: Props) {
  const navigation = useNavigation<NavProp>();

  function handlePress(id: string) {
    if (id === 'home')    navigation.navigate('Home');
    if (id === 'explore') navigation.navigate('VillaDetail', { mode: 'new' });
    if (id === 'profile') navigation.navigate('Profile');
  }

  return (
    <View style={[styles.bottomNav, { bottom: 12 }]}>
      {NAV_TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        const isExplore = tab.id === 'explore';

        if (isExplore) {
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.navTab}
              onPress={() => handlePress(tab.id)}
              activeOpacity={0.8}
            >
              <View style={styles.exploreCircle}>
                <IcVaygoLogo size={22} />
              </View>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.navTab}
            onPress={() => handlePress(tab.id)}
            activeOpacity={0.7}
          >
            {tab.id === 'home' ? (
              <IcHomepage active={isActive} size={24} />
            ) : (
              <IcProfile active={isActive} size={24} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: 'absolute',
    left: 24,
    right: 24,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 999,
    paddingTop: 12,
    paddingBottom: 12,
    shadowColor: '#072E35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 16,
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  exploreCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#072E35',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 10,
    color: '#A0A5B1',
    fontFamily: 'PlusJakartaSans_500Medium',
    marginTop: 3,
  },
  navLabelActive: {
    color: '#072E35',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
});
