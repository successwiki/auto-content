'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Badge } from '@/components/ui';
import { APP_CONFIG, NAVIGATION_ITEMS } from '@/constants';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks';

const Header: React.FC = () => {
  const router = useRouter();
  const { user, profile, signOut, loading } = useAuth();
  const { showToast } = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleComingSoon = () => {
    showToast('곧 출시 예정입니다!', 'info');
  };

  const handleLogout = async () => {
    try {
      setIsMenuOpen(false); // 메뉴 닫기
      await signOut();
      showToast('로그아웃되었습니다.', 'success');
      
      // 강제로 홈페이지로 이동
      router.push('/');
      
      // 추가로 상태가 제대로 초기화되었는지 확인하고 필요시 다시 리다이렉션
      setTimeout(() => {
        if (window.location.pathname !== '/') {
          router.push('/');
        }
      }, 200);
    } catch (error: any) {
      console.error('Logout error:', error);
      showToast('로그아웃 중 오류가 발생했습니다.', 'error');
      // 에러가 발생해도 홈페이지로 이동
      router.push('/');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고 */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <span className="text-xl font-bold text-gray-900">{APP_CONFIG.name}</span>
          </Link>

          {/* 데스크톱 네비게이션 */}
          <nav className="hidden md:flex items-center space-x-8">
            {NAVIGATION_ITEMS.map((item) => {
              if ('requireAuth' in item && item.requireAuth && !user) return null;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  onClick={item.href !== '/' ? handleComingSoon : undefined}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* 우측 메뉴 */}
          <div className="flex items-center space-x-4">
            {user && profile ? (
              <>
                {/* 사용량 표시 */}
                <div className="hidden sm:flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {profile.usage_count}/{profile.max_usage === -1 ? '∞' : profile.max_usage}
                  </span>
                  <Badge variant={profile.plan === 'premium' ? 'premium' : 'default'}>
                    {profile.plan === 'premium' ? '프리미엄' : '무료'}
                  </Badge>
                </div>

                {/* 사용자 메뉴 */}
                <div className="relative">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
                  >
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium">{profile.name[0]}</span>
                    </div>
                    <span className="hidden sm:block text-sm font-medium">{profile.name}</span>
                  </button>

                  {/* 드롭다운 메뉴 */}
                  {isMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                      <Link
                        href="/dashboard"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={handleComingSoon}
                      >
                        대시보드
                      </Link>
                      <Link
                        href="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={handleComingSoon}
                      >
                        프로필 설정
                      </Link>
                      <hr className="my-1" />
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        로그아웃
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/auth">
                  <Button variant="ghost" size="sm">
                    로그인
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button size="sm">
                    무료 시작
                  </Button>
                </Link>
              </div>
            )}

            {/* 모바일 메뉴 버튼 */}
            <button
              className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-2">
              {NAVIGATION_ITEMS.map((item) => {
                if ('requireAuth' in item && item.requireAuth && !user) return null;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md"
                    onClick={item.href !== '/' ? handleComingSoon : undefined}
                  >
                    <span className="mr-2">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
              
              {user && profile && (
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="px-3 py-2 text-sm text-gray-500">
                    사용량: {profile.usage_count}/{profile.max_usage === -1 ? '∞' : profile.max_usage}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;

