'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Layout } from '@/components/layout';
import { Button, Input, Card, CardContent } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks';
import { isValidEmail, getPasswordStrength } from '@/lib/utils';

const AuthPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, signIn, signUp, loading } = useAuth();
  const { showToast } = useToast();
  
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // 이메일 확인 완료 처리
  useEffect(() => {
    const verified = searchParams?.get('verified');
    const error = searchParams?.get('error');
    
    if (verified === 'true') {
      showToast('이메일 인증이 완료되었습니다! 로그인해주세요.', 'success');
      setIsLogin(true);
      // URL에서 파라미터 제거
      router.replace('/auth');
    } else if (error === 'verification_failed') {
      showToast('이메일 인증에 실패했습니다. 링크가 만료되었거나 잘못되었을 수 있습니다.', 'error');
      // URL에서 파라미터 제거
      router.replace('/auth');
    }
  }, [searchParams, showToast, router]);

  // 이미 로그인된 경우 대시보드로 리디렉션
  useEffect(() => {
    if (user && !loading) {
      console.log('User already logged in, redirecting to dashboard...');
      // 약간의 지연을 두어 상태가 완전히 설정된 후 리디렉션
      const timer = setTimeout(() => {
        router.push('/dashboard');
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [user, loading, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // 실시간 에러 제거
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // 이메일 검증
    if (!formData.email) {
      newErrors.email = '이메일을 입력해주세요.';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다.';
    }

    // 비밀번호 검증
    if (!formData.password) {
      newErrors.password = '비밀번호를 입력해주세요.';
    } else if (formData.password.length < 8) {
      newErrors.password = '비밀번호는 8자 이상이어야 합니다.';
    }

    // 회원가입 추가 검증
    if (!isLogin) {
      if (!formData.name) {
        newErrors.name = '이름을 입력해주세요.';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = '비밀번호 확인을 입력해주세요.';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = '비밀번호가 일치하지 않습니다.';
      }

      const passwordStrength = getPasswordStrength(formData.password);
      if (passwordStrength.score < 3) {
        newErrors.password = passwordStrength.feedback;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      if (isLogin) {
        // 로그인
        const result = await signIn(formData.email, formData.password);
        showToast('로그인에 성공했습니다!', 'success');
        
        // 로그인 성공 후 즉시 대시보드로 이동
        if (result.session) {
          router.push('/dashboard');
        }
      } else {
        // 회원가입
        console.log('🔥 Starting signup with:', { email: formData.email, name: formData.name });
        
        const result = await signUp(formData.email, formData.password, formData.name);
        
        console.log('🎯 Signup result:', result);
        console.log('🎯 User object:', result.user);
        console.log('🎯 Session object:', result.session);
        
        if (result.user && !result.session) {
          // 이메일 확인 필요한 경우
          console.log('📧 Email confirmation needed');
          showToast('회원가입이 완료되었습니다! 이메일을 확인하여 계정을 활성화해주세요.', 'success');
          setIsLogin(true);
          setFormData({
            email: formData.email, // 이메일은 유지해서 로그인 시 편의성 제공
            password: '',
            confirmPassword: '',
            name: '',
          });
        } else if (result.user && result.session) {
          // 즉시 로그인된 경우 (이메일 확인이 비활성화된 경우)
          console.log('✅ Immediate login successful with session');
          showToast('회원가입이 완료되었습니다! 대시보드로 이동합니다.', 'success');
          
          // 즉시 대시보드로 이동
          router.push('/dashboard');
        } else {
          // 예상치 못한 상황
          console.warn('⚠️ Unexpected signup result:', result);
          showToast('회원가입이 완료되었습니다! 이메일을 확인해주세요.', 'success');
          setIsLogin(true);
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      
      // 사용자 친화적인 오류 메시지 처리
      let errorMessage = '오류가 발생했습니다. 다시 시도해주세요.';
      
      if (error.message) {
        if (error.message.includes('User already registered')) {
          errorMessage = '이미 가입된 이메일입니다. 로그인을 시도해주세요.';
        } else if (error.message.includes('Invalid login credentials')) {
          errorMessage = '이메일 또는 비밀번호가 올바르지 않습니다.';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = '이메일 인증이 필요합니다. 이메일을 확인해주세요.';
        } else if (error.message.includes('Password should be at least')) {
          errorMessage = '비밀번호는 최소 6자 이상이어야 합니다.';
        } else if (error.message.includes('Signup requires a valid password')) {
          errorMessage = '유효한 비밀번호를 입력해주세요. (최소 6자 이상)';
        } else if (error.message.includes('Unable to validate email address')) {
          errorMessage = '유효하지 않은 이메일 주소입니다.';
        } else if (error.message.includes('User not found')) {
          errorMessage = '등록되지 않은 이메일입니다. 회원가입을 먼저 해주세요.';
        } else {
          errorMessage = error.message;
        }
      }
      
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <Layout showFooter={false}>
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">A</span>
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            {isLogin ? '계정에 로그인' : '새 계정 만들기'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {isLogin ? '계정이 없으신가요?' : '이미 계정이 있으신가요?'}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              {isLogin ? '회원가입' : '로그인'}
            </button>
          </p>
          
          {!isLogin && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-blue-400 text-lg">📧</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">이메일 인증 필요</h3>
                  <div className="mt-1 text-sm text-blue-700">
                    회원가입 후 이메일로 전송되는 인증 링크를 클릭하여 계정을 활성화해주세요.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <Card>
            <CardContent className="py-8 px-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {!isLogin && (
                  <Input
                    label="이름"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    error={errors.name}
                    required
                  />
                )}

                <Input
                  label="이메일"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={errors.email}
                  required
                />

                <Input
                  label="비밀번호"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  error={errors.password}
                  helperText={!isLogin ? "8자 이상, 대소문자, 숫자, 특수문자 포함" : undefined}
                  required
                />

                {!isLogin && (
                  <Input
                    label="비밀번호 확인"
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    error={errors.confirmPassword}
                    required
                  />
                )}

                <Button
                  type="submit"
                  className="w-full"
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  {isLogin ? '로그인' : '회원가입'}
                </Button>




              </form>

              {isLogin && (
                <div className="mt-6 text-center">
                  <Link
                    href="/forgot-password"
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    비밀번호를 잊으셨나요?
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-8 text-center text-xs text-gray-500">
            계속 진행하시면{' '}
            <Link href="/terms" className="text-blue-600 hover:text-blue-500">
              이용약관
            </Link>{' '}
            및{' '}
            <Link href="/privacy" className="text-blue-600 hover:text-blue-500">
              개인정보처리방침
            </Link>
            에 동의하는 것으로 간주됩니다.
          </div>
        </div>
      </div>
    </Layout>
  );
};

// Suspense로 감싸는 래퍼 컴포넌트
const AuthPageWrapper: React.FC = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthPage />
    </Suspense>
  );
};

export default AuthPageWrapper;

