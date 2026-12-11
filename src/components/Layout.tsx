import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { isSupabaseConfigured } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { StatusAlert } from './StatusAlert';

export function Layout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-navy-950">
      <Navbar />
      {!isSupabaseConfigured && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <StatusAlert variant="warning" title={t.common.configWarningTitle}>
            {t.common.configWarningBody}
          </StatusAlert>
        </div>
      )}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
        {children}
      </main>
      <Footer />
    </div>
  );
}
