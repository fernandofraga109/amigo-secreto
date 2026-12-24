import type { Metadata } from 'next';
import { Suspense } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { TopLoader } from '@/components/ui/TopLoader';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Amigo Secreto',
  description: 'Organize seu Amigo Secreto de forma simples e divertida!',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} data-theme="clean" suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        <NextIntlClientProvider messages={messages}>
          <Suspense>
            <TopLoader />
          </Suspense>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
