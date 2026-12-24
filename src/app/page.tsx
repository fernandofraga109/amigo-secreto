import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Gift, Users, Link2, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function LandingPage() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  return <LandingContent />;
}

function LandingContent() {
  const t = useTranslations('landing');
  const tAuth = useTranslations('auth');

  const features = [
    { icon: Users, titleKey: 'feature1Title' as const, descKey: 'feature1Desc' as const },
    { icon: Link2, titleKey: 'feature2Title' as const, descKey: 'feature2Desc' as const },
    { icon: Sparkles, titleKey: 'feature3Title' as const, descKey: 'feature3Desc' as const },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-primary-light rounded-full flex items-center justify-center">
            <Gift className="w-10 h-10 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6 leading-tight">
          {t('hero')}
        </h1>
        <p className="text-xl text-muted max-w-2xl mx-auto mb-10">
          {t('subtitle')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="btn-primary text-lg px-8 py-4">
            {t('cta')}
          </Link>
          <Link href="/login" className="btn-secondary text-lg px-8 py-4">
            {tAuth('signInGoogle')}
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="card text-center">
                <div className="w-14 h-14 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t(feature.titleKey)}</h3>
                <p className="text-muted">{t(feature.descKey)}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-muted text-sm">
        <p>Amigo Secreto &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
