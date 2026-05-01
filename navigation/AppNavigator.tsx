import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  LoginScreen,
  RegisterScreen,
  HomeScreen,
  ProfileScreen,
  VillaDetailScreen,
  VillaListScreen,
  HotelListScreen,
  LainnyaListScreen,
  AturAkunScreen,
  FaqScreen,
  ReportBugScreen,
  EditNoteScreen,
} from '../screens';
import { useAuth } from '../contexts/AuthContext';

// ─── Param Lists ──────────────────────────────────────────────────────────────

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainStackParamList = {
  Home: undefined;
  Profile: undefined;
  VillaDetail: { mode: 'new' | 'view'; id?: number };
  VillaList: undefined;
  HotelList: undefined;
  LainnyaList: undefined;
  AturAkun: undefined;
  Faq: undefined;
  ReportBug: undefined;
  NoteDetail: { id: string | null };
};

// Keep a combined type so existing navigation.navigate() calls still compile
export type RootStackParamList = AuthStackParamList & MainStackParamList;

// ─── Navigators ───────────────────────────────────────────────────────────────

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function MainNavigator() {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="Home" component={HomeScreen} />
      <MainStack.Screen name="Profile" component={ProfileScreen} />
      <MainStack.Screen name="VillaDetail" component={VillaDetailScreen} />
      <MainStack.Screen name="VillaList" component={VillaListScreen} />
      <MainStack.Screen name="HotelList" component={HotelListScreen} />
      <MainStack.Screen name="LainnyaList" component={LainnyaListScreen} />
      <MainStack.Screen name="AturAkun" component={AturAkunScreen} />
      <MainStack.Screen name="Faq" component={FaqScreen} />
      <MainStack.Screen name="ReportBug" component={ReportBugScreen} />
      <MainStack.Screen name="NoteDetail" component={EditNoteScreen} />
    </MainStack.Navigator>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function AppNavigator() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#072E35" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {session ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
