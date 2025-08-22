import { type EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  console.log('🔗 Email confirmation request received:', request.url);
  
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = searchParams.get('next') ?? '/auth?verified=true'

  console.log('📋 Confirmation params:', { token_hash: token_hash ? 'present' : 'missing', type, next });

  if (token_hash && type) {
    try {
      console.log('🔐 Attempting OTP verification...');
      
      const { data, error } = await supabase.auth.verifyOtp({
        type,
        token_hash,
      })
      
      console.log('✅ OTP verification result:', { 
        success: !error, 
        user: data?.user?.id, 
        session: data?.session ? 'created' : 'not created',
        error: error?.message 
      });
      
      if (!error) {
        // 성공적으로 확인됨
        console.log('🎉 Email verification successful, redirecting to auth page');
        return NextResponse.redirect(new URL('/auth?verified=true', request.url))
      } else {
        console.error('❌ Email verification failed:', error)
      }
    } catch (err) {
      console.error('💥 Exception during verification:', err);
    }
  } else {
    console.error('❌ Missing required parameters:', { token_hash: !!token_hash, type: !!type });
  }

  // 오류가 발생한 경우 오류 페이지로 리디렉션
  console.log('🔄 Redirecting to error page');
  return NextResponse.redirect(new URL('/auth?error=verification_failed', request.url))
}
