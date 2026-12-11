import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { Profile, UserRole } from '../types/database';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useLanguage } from './LanguageContext';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  role: UserRole;
  loading: boolean;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState<boolean>(true);
  const { setLanguage } = useLanguage();
  const { setTheme } = useTheme();

  const loadUserMeta = useCallback(
    async (userId: string) => {
      if (!isSupabaseConfigured) return;

      const [{ data: profileData }, { data: roleData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
      ]);

      if (profileData) {
        const typed = profileData as Profile;
        setProfile(typed);
        // Sync saved preference only if user hasn't explicitly switched in current session
        if (!localStorage.getItem('aaa_lang_manual') && typed.preferred_language) {
          void setLanguage(typed.preferred_language);
        }
        if (typed.theme_preference) {
          setTheme(typed.theme_preference);
        }
      }

      if (roleData?.role) {
        setRole(roleData.role as UserRole);
      } else {
        setRole('student');
      }
    },
    [setLanguage, setTheme]
  );

  const refreshProfile = useCallback(async () => {
    if (user?.id) {
      await loadUserMeta(user.id);
    }
  }, [user?.id, loadUserMeta]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        loadUserMeta(data.session.user.id).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void loadUserMeta(nextSession.user.id);
      } else {
        setProfile(null);
        setRole('student');
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserMeta]);

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setRole('student');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role,
        loading,
        isAdmin: role === 'admin' || role === 'super_admin',
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
