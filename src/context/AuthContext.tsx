import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { ProfileRecord, UserRole } from '../types';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: ProfileRecord | null;
  role: UserRole | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ role: UserRole | null; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchProfile(userId: string): Promise<ProfileRecord | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, phone, nip, nis, avatar_url, is_active, created_at')
    .eq('id', userId)
    .single();

  if (error || !data) return null;
  return {
    id: String(data.id),
    email: String(data.email),
    fullName: String(data.full_name),
    role: data.role as UserRole,
    phone: (data.phone as string) ?? null,
    nip: (data.nip as string) ?? null,
    nis: (data.nis as string) ?? null,
    avatarUrl: (data.avatar_url as string) ?? null,
    isActive: Boolean(data.is_active),
    createdAt: String(data.created_at),
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const loadSessionAndProfile = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    setUser(nextSession?.user ?? null);
    if (nextSession?.user) {
      const prof = await fetchProfile(nextSession.user.id);
      if (prof && !prof.isActive) {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        setProfile(null);
      } else {
        setProfile(prof);
      }
    } else {
      setProfile(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        void loadSessionAndProfile(data.session);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        void loadSessionAndProfile(nextSession);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadSessionAndProfile]);

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return {
        role: null,
        error:
          'Supabase belum dikonfigurasi. Salin .env.example menjadi .env.local lalu isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      const msg =
        error?.message === 'Invalid login credentials'
          ? 'Email atau kata sandi salah.'
          : error?.message || 'Gagal masuk ke sistem.';
      return { role: null, error: msg };
    }

    const prof = await fetchProfile(data.user.id);
    if (!prof) {
      await supabase.auth.signOut();
      return {
        role: null,
        error: 'Profil pengguna belum tersedia di database. Hubungi administrator.',
      };
    }
    if (!prof.isActive) {
      await supabase.auth.signOut();
      return {
        role: null,
        error: 'Akun Anda sedang dinonaktifkan oleh administrator.',
      };
    }

    setSession(data.session);
    setUser(data.user);
    setProfile(prof);
    return { role: prof.role };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase belum dikonfigurasi.' };
    }
    const redirectTo = `${window.location.origin}/login`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) {
      return { error: error.message };
    }
    return {};
  };

  const refreshProfile = async () => {
    if (!user || !isSupabaseConfigured) return;
    const prof = await fetchProfile(user.id);
    setProfile(prof);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role: profile?.role ?? null,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signOut,
        resetPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
