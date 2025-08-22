'use client';

import { useEffect, useState, useCallback, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'

type UserProfile = Database['public']['Tables']['user_profiles']['Row']

interface AuthState {
  user: User | null
  profile: UserProfile | null
  loading: boolean
}

// 전역 상태로 인증 상태 관리
let globalAuthState: AuthState = {
  user: null,
  profile: null,
  loading: true
};

let globalListeners: Set<(state: AuthState) => void> = new Set();

// 전역 상태 업데이트 함수
const updateGlobalAuthState = (newState: AuthState) => {
  console.log('Updating global auth state:', { 
    from: { user: globalAuthState.user?.id, profile: globalAuthState.profile?.id, loading: globalAuthState.loading },
    to: { user: newState.user?.id, profile: newState.profile?.id, loading: newState.loading }
  });
  
  globalAuthState = { ...newState };
  
  // 모든 리스너에게 상태 변경 알림
  globalListeners.forEach(listener => {
    try {
      listener(globalAuthState);
    } catch (error) {
      console.error('Error in auth state listener:', error);
    }
  });
};

// localStorage에서 상태 복원
const getInitialAuthState = (): AuthState => {
  if (typeof window === 'undefined') {
    return { user: null, profile: null, loading: true };
  }

  try {
    const saved = localStorage.getItem('auth_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      // 저장된 시간이 4시간 이내인지 확인 (더 오래 유지)
      if (parsed.timestamp && Date.now() - parsed.timestamp < 4 * 60 * 60 * 1000) {
        return { ...parsed.state, loading: false };
      }
    }
  } catch (e) {
    console.log('Failed to parse saved auth state');
  }

  return { user: null, profile: null, loading: true };
};

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(() => {
    // 초기 상태를 전역 상태나 localStorage에서 가져오기
    if (globalAuthState.user || globalAuthState.profile) {
      return globalAuthState;
    }
    return getInitialAuthState();
  });

  const isInitialized = useRef(false);
  const isMounted = useRef(true);

  // 전역 리스너 등록
  useEffect(() => {
    const listener = (state: AuthState) => {
      if (isMounted.current) {
        console.log('Auth state listener triggered:', { 
          current: authState.user?.id, 
          new: state.user?.id,
          loading: state.loading 
        });
        setAuthState(state);
      }
    };

    globalListeners.add(listener);
    
    // 컴포넌트 마운트 시 전역 상태와 동기화
    if (!isInitialized.current && globalAuthState.user) {
      console.log('Initializing with existing global auth state');
      setAuthState(globalAuthState);
      isInitialized.current = true;
    }

    return () => {
      globalListeners.delete(listener);
    };
  }, []);

  // 컴포넌트 언마운트 시 플래그 설정
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // 사용자 프로필 가져오기 함수
  const fetchUserProfile = useCallback(async (userId: string, userEmail: string) => {
    try {
      console.log('Fetching profile for user:', userId);
      
      const { data: initialProfile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile:', profileError)
        return null;
      }

      // 프로필이 없으면 생성
      let finalProfile = initialProfile;
      if (!initialProfile && userEmail) {
        console.log('Creating new profile for user:', userId);
        
        const { data: newProfile, error: createError } = await supabase
          .from('user_profiles')
          .insert({
            id: userId,
            email: userEmail,
            name: userEmail.split('@')[0],
            plan: 'free',
            usage_count: 0,
            max_usage: 20
          })
          .select()
          .single()

        if (createError) {
          console.error('Error creating profile:', createError)
          return null;
        } else {
          finalProfile = newProfile;
          console.log('Profile created successfully:', newProfile.id);
        }
      }

      return finalProfile;
    } catch (error) {
      console.error('Error in fetchUserProfile:', error)
      return null;
    }
  }, []);

  // 인증 상태 업데이트 함수
  const updateAuthState = useCallback(async (session: any) => {
    try {
      if (session?.user) {
        // 현재 상태와 동일한 사용자인지 확인 (중복 업데이트 방지)
        if (globalAuthState.user?.id === session.user.id && globalAuthState.profile && !globalAuthState.loading) {
          console.log('User already authenticated, skipping update');
          return;
        }
        
        console.log('Updating auth state for user:', session.user.id);
        
        const profile = await fetchUserProfile(session.user.id, session.user.email!)
        
        // 상태 업데이트 전에 유효성 검사 및 변경 여부 확인
        if (profile && session.user.id === profile.id) {
          const newState = {
            user: session.user,
            profile,
            loading: false
          };
          
          // 전역 상태 업데이트
          updateGlobalAuthState(newState);
          
          // localStorage에 저장
          if (typeof window !== 'undefined') {
            localStorage.setItem('auth_state', JSON.stringify({
              state: newState,
              timestamp: Date.now()
            }));
          }
          
          console.log('Auth state updated successfully');
        } else {
          console.error('Profile validation failed');
          const newState = { user: null, profile: null, loading: false };
          updateGlobalAuthState(newState);
          
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_state');
          }
        }
      } else {
        console.log('No session, clearing auth state');
        const newState = { user: null, profile: null, loading: false };
        updateGlobalAuthState(newState);
        
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_state');
        }
      }
    } catch (error) {
      console.error('Error in updateAuthState:', error);
      const newState = { user: null, profile: null, loading: false };
      updateGlobalAuthState(newState);
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_state');
      }
    }
  }, [fetchUserProfile]);

  useEffect(() => {
    let isEffectMounted = true;
    
    // 현재 세션 가져오기
    const getSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting session:', error)
          if (isEffectMounted) {
            updateGlobalAuthState({ user: null, profile: null, loading: false });
          }
          return
        }

        if (isEffectMounted) {
          await updateAuthState(session)
        }
      } catch (error) {
        console.error('Error in getSession:', error)
        if (isEffectMounted) {
          updateGlobalAuthState({ user: null, profile: null, loading: false });
        }
      }
    }

    getSession()

    // 인증 상태 변경 리스너
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event, session?.user?.id)
        
        if (!isEffectMounted) return;
        
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          await updateAuthState(session)
        } else if (event === 'SIGNED_OUT') {
          // 로그아웃 시 즉시 상태 초기화
          console.log('SIGNED_OUT event received, clearing auth state...');
          updateGlobalAuthState({ user: null, profile: null, loading: false });
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_state');
          }
        } else if (event === 'USER_UPDATED') {
          // 사용자 정보 업데이트 시 상태 동기화
          await updateAuthState(session)
        } else if (event === 'INITIAL_SESSION') {
          // 초기 세션 로드 시 상태 업데이트
          await updateAuthState(session)
        }
      }
    )

    // 주기적으로 세션 상태 확인 (백업) - 더 긴 간격으로 조정
    const intervalId = setInterval(async () => {
      if (!isEffectMounted) return;
      
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        // 현재 상태와 비교하여 불일치가 있을 때만 업데이트
        if (session?.user && (!globalAuthState.user || session.user.id !== globalAuthState.user.id)) {
          console.log('Session state mismatch detected, updating...')
          await updateAuthState(session)
        } else if (!session?.user && globalAuthState.user) {
          // 세션이 없는데 사용자 상태가 있는 경우 (토큰 만료 등)
          console.log('Session expired, clearing auth state...')
          updateGlobalAuthState({ user: null, profile: null, loading: false });
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_state');
          }
        }
      } catch (error) {
        console.error('Session check error:', error)
      }
    }, 120000) // 2분마다 확인 (너무 자주 체크하지 않음)

    return () => {
      isEffectMounted = false;
      subscription.unsubscribe()
      clearInterval(intervalId)
    }
  }, [updateAuthState])

  // 로그인
  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error;
      
      // 로그인 성공 시 즉시 상태 업데이트
      if (data.session) {
        console.log('Login successful, updating auth state...');
        await updateAuthState(data.session);
      }
      
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // 회원가입
  const signUp = async (email: string, password: string, name: string) => {
    console.log('🚀 Starting signUp process:', { email, name });
    
    // 개발 환경에서는 이메일 확인 비활성화
    const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name
        },
        // 개발 환경에서는 이메일 리다이렉트 제거
        ...(isDevelopment ? {} : { emailRedirectTo: `${window.location.origin}/auth/confirm` })
      }
    })

    console.log('📧 SignUp response:', { data, error });
    console.log('🔧 Development mode:', isDevelopment);
    
    if (error) {
      console.error('❌ SignUp error:', error);
      throw error;
    }

    if (data.user) {
      console.log('✅ User created:', data.user.id, 'Email confirmed:', data.user.email_confirmed_at);
      console.log('📧 Session:', data.session ? 'Created immediately' : 'Waiting for confirmation');
      
      // 개발 환경에서는 프로필을 바로 생성
      if (isDevelopment && data.session) {
        try {
          const { data: existingProfile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (!existingProfile) {
            const { data: newProfile, error: profileError } = await supabase
              .from('user_profiles')
              .insert([{
                id: data.user.id,
                email: data.user.email!,
                name: name,
                plan: 'free',
                usage_count: 0,
                is_premium: false
              }])
              .select()
              .single();

            if (profileError) {
              console.error('❌ Profile creation error:', profileError);
            } else {
              console.log('✅ Profile created automatically:', newProfile);
            }
          }
        } catch (profileErr) {
          console.error('❌ Auto profile creation failed:', profileErr);
        }
      }
    }

    return data
  }

  // 로그아웃
  const signOut = async () => {
    try {
      console.log('Starting logout process...');
      
      // 먼저 Supabase 로그아웃 실행
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('Supabase logout error:', error);
        throw error;
      }
      
      console.log('Supabase logout successful, clearing local state...');
      
      // 로그아웃 성공 후 전역 상태 초기화
      updateGlobalAuthState({ user: null, profile: null, loading: false });
      
      // localStorage도 정리
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_state');
        console.log('Local storage cleared');
      }
      
      console.log('Logout process completed successfully');
      
    } catch (error) {
      console.error('Logout error:', error)
      
      // 에러가 발생해도 강제로 상태 초기화
      console.log('Force clearing auth state due to error...');
      updateGlobalAuthState({ user: null, profile: null, loading: false });
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_state');
      }
      
      throw error
    }
  }

  // 사용량 증가 (콘텐츠 생성 시 즉시 차감)
  const incrementUsage = async () => {
    console.log('=== incrementUsage function called ===');
    
    if (!authState.user || !authState.profile) {
      console.error('Cannot increment usage: user or profile not found', {
        hasUser: !!authState.user,
        hasProfile: !!authState.profile,
        user: authState.user,
        profile: authState.profile
      });
      throw new Error('사용자 또는 프로필을 찾을 수 없습니다.');
    }

    try {
      const newUsageCount = authState.profile.usage_count + 1;
      
      console.log('Incrementing usage:', { 
        userId: authState.user.id, 
        currentUsage: authState.profile.usage_count, 
        newUsage: newUsageCount,
        plan: authState.profile.plan,
        maxUsage: authState.profile.max_usage
      });

      // Supabase에서 사용량 업데이트 (Context7 최신 권장사항 적용)
      console.log('Updating usage in Supabase...');
      
      try {
        // 1단계: 현재 세션 상태 확인
        console.log('Step 1: Checking current session...');
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session check failed:', sessionError);
          throw new Error(`세션 확인 실패: ${sessionError.message}`);
        }
        
        if (!session) {
          console.error('No active session found');
          throw new Error('활성 세션이 없습니다.');
        }
        
        console.log('Session confirmed:', !!session, 'User ID:', session.user.id);
        
        // 2단계: 간단한 SELECT로 연결 테스트
        console.log('Step 2: Testing connection with SELECT...');
        const { data: testData, error: testError } = await supabase
          .from('user_profiles')
          .select('id, usage_count')
          .eq('id', authState.user.id)
          .single();
        
        if (testError) {
          console.error('SELECT test failed:', testError);
          throw new Error(`연결 테스트 실패: ${testError.message}`);
        }
        
        console.log('SELECT test successful, current usage:', testData.usage_count);
        
        // 3단계: UPDATE 실행 (타임아웃 없이)
        console.log('Step 3: Executing UPDATE...');
        const { data, error } = await supabase
          .from('user_profiles')
          .update({ 
            usage_count: newUsageCount,
            updated_at: new Date().toISOString()
          })
          .eq('id', authState.user.id)
          .select();
        
        if (error) {
          console.error('UPDATE failed:', error);
          throw error;
        }
        
        console.log('UPDATE successful:', data);
        
                 // 4단계: 로컬 상태 업데이트
         console.log('Step 4: Updating local state...');
         
         const newState = {
           ...authState,
           profile: authState.profile ? {
             ...authState.profile,
             usage_count: newUsageCount
           } : null
         };
         
         // 전역 상태 업데이트
         updateGlobalAuthState(newState);
         
         // 5단계: localStorage 업데이트
         if (typeof window !== 'undefined') {
           localStorage.setItem('auth_state', JSON.stringify({
             state: newState,
             timestamp: Date.now()
           }));
           console.log('localStorage updated');
         }
         
         // 6단계: 모든 useAuth 인스턴스에 즉시 반영
         console.log('Step 6: Triggering immediate UI update...');
         // 강제로 리렌더링을 위한 이벤트 발생
         if (typeof window !== 'undefined') {
           window.dispatchEvent(new CustomEvent('authStateUpdated', { 
             detail: { usageCount: newUsageCount } 
           }));
         }
        
        console.log('=== incrementUsage completed successfully ===');
        
        return newUsageCount; // 성공 시 새로운 사용량 반환
        
      } catch (error: any) {
        console.error('Usage update failed:', error);
        throw error;
      }
    } catch (error: any) {
      console.error('Failed to increment usage:', error);
      throw error; // 에러를 상위로 전파하여 처리
    }
  }

  // 플랜 업그레이드
  const upgradePlan = async (plan: 'free' | 'premium') => {
    if (!authState.user) return

    const { error } = await supabase
      .from('user_profiles')
      .update({ 
        plan,
        max_usage: plan === 'premium' ? -1 : 20 // -1은 무제한을 의미
      })
      .eq('id', authState.user.id)

    if (error) {
      console.error('Error upgrading plan:', error)
      return
    }

    // 로컬 상태 업데이트
    const newState = {
      ...authState,
      profile: authState.profile ? {
        ...authState.profile,
        plan,
        max_usage: plan === 'premium' ? -1 : 20
      } : null
    };
    
    updateGlobalAuthState(newState);
    
    // localStorage 업데이트
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_state', JSON.stringify({
        state: newState,
        timestamp: Date.now()
      }));
    }
  }

  return {
    ...authState,
    signIn,
    signUp,
    signOut,
    incrementUsage,
    upgradePlan
  }
}
