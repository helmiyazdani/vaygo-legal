import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User, AuthError } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SignUpParams {
  email: string;
  password: string;
  fullName?: string;
}

interface SignInParams {
  email: string;
  password: string;
}

interface AuthResult {
  error: AuthError | null;
}

interface UpdateProfileParams {
  full_name?: string;
  avatar_url?: string | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signUp: (params: SignUpParams) => Promise<AuthResult>;
  signIn: (params: SignInParams) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  updateProfile: (params: UpdateProfileParams) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Hydrate session from AsyncStorage on mount
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setIsLoading(false);
    });

    // Listen to auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signUp({ email, password, fullName }: SignUpParams): Promise<AuthResult> {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName ?? '' },
      },
    });
    return { error };
  }

  async function signIn({ email, password }: SignInParams): Promise<AuthResult> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  }

  async function signOut(): Promise<AuthResult> {
    const { error } = await supabase.auth.signOut();
    return { error };
  }

  async function updateProfile({ full_name, avatar_url }: UpdateProfileParams): Promise<AuthResult> {
    const { data: updated, error } = await supabase.auth.updateUser({
      data: { full_name, avatar_url },
    });
    if (updated?.user) setUser(updated.user);
    return { error };
  }

  async function deleteAccount(): Promise<AuthResult> {
    const { error } = await supabase.rpc('delete_user');
    if (!error) await supabase.auth.signOut();
    return { error };
  }

  return (
    <AuthContext.Provider value={{ session, user, isLoading, signUp, signIn, signOut, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
