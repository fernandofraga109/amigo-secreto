import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Set locale cookie from user profile
      const { data: { user } } = await supabase.auth.getUser();
      const response = NextResponse.redirect(`${origin}${next}`);
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('locale')
          .eq('id', user.id)
          .single();
        if (profile?.locale) {
          response.cookies.set('locale', profile.locale, {
            path: '/',
            maxAge: 60 * 60 * 24 * 365,
            sameSite: 'lax',
          });
        }
      }
      return response;
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
