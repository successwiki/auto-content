'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/layout';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@/components/ui';
import { CONTENT_TYPE_INFO, CONTENT_TEMPLATES } from '@/constants';
import { useAuth } from '@/hooks';

const GeneratePage: React.FC = () => {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();

  // 인증되지 않은 사용자 리디렉션
  if (authLoading || !user || !profile) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">로딩 중...</div>
          </div>
        </div>
      </Layout>
    );
  }

  const handleGenerateContent = (type: keyof typeof CONTENT_TYPE_INFO) => {
    // 각 콘텐츠 타입에 맞는 페이지로 이동
    switch (type) {
      case 'blog':
        router.push('/generate/blog');
        break;
      case 'social':
        router.push('/generate/social');
        break;
      case 'email':
        router.push('/generate/email');
        break;
      case 'product':
        router.push('/generate/product');
        break;
      default:
        console.error('지원하지 않는 콘텐츠 타입:', type);
    }
  };

  const getTemplatesByType = (type: keyof typeof CONTENT_TYPE_INFO) => {
    return CONTENT_TEMPLATES.filter(template => template.type === type);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ✨ 콘텐츠 생성
          </h1>
          <p className="text-gray-600">
            AI가 도와주는 다양한 콘텐츠를 생성해보세요.
          </p>
        </div>

        {/* 콘텐츠 타입 선택 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">콘텐츠 타입 선택</CardTitle>
            <CardDescription>
              생성하고 싶은 콘텐츠의 종류를 선택하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(CONTENT_TYPE_INFO).map(([key, info]) => {
                const templates = getTemplatesByType(key as keyof typeof CONTENT_TYPE_INFO);
                const freeTemplates = templates.filter(t => !t.is_premium).length;
                const premiumTemplates = templates.filter(t => t.is_premium).length;
                
                return (
                  <div
                    key={key}
                    className="group relative bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 hover:shadow-lg transition-all duration-200 cursor-pointer"
                    onClick={() => handleGenerateContent(key as keyof typeof CONTENT_TYPE_INFO)}
                  >
                    {/* 아이콘 */}
                    <div className={`w-16 h-16 ${info.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                      <span className="text-3xl text-white">{info.icon}</span>
                    </div>

                    {/* 제목 */}
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {info.name}
                    </h3>

                    {/* 설명 */}
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {info.description}
                    </p>

                    {/* 템플릿 정보 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>무료 템플릿</span>
                        <span className="font-medium text-green-600">{freeTemplates}개</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>프리미엄</span>
                        <span className="font-medium text-purple-600">{premiumTemplates}개</span>
                      </div>
                    </div>

                    {/* 사용량 체크 */}
                    {profile.plan === 'free' && profile.max_usage !== -1 && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">남은 사용량</span>
                          <span className="font-medium text-blue-600">
                            {profile.max_usage - profile.usage_count}회
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${((profile.max_usage - profile.usage_count) / profile.max_usage) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* 시작하기 버튼 */}
                    <Button 
                      className="w-full mt-4 group-hover:bg-blue-600 transition-colors duration-200"
                      size="lg"
                    >
                      시작하기 →
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* 사용량 및 플랜 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 현재 사용량 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">현재 사용량</CardTitle>
              <CardDescription>
                이번 달 생성한 콘텐츠 수
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {profile.usage_count}
                </div>
                <p className="text-gray-600">
                  {profile.max_usage === -1 ? '무제한' : `${profile.max_usage}회 중`}
                </p>
                {profile.plan === 'free' && profile.max_usage !== -1 && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-3"
                    onClick={() => router.push('/upgrade')}
                  >
                    프리미엄으로 업그레이드
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 최근 생성된 콘텐츠 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">빠른 액세스</CardTitle>
              <CardDescription>
                자주 사용하는 기능들
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push('/history')}
                >
                  📚 내 콘텐츠 히스토리
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push('/dashboard')}
                >
                  📊 대시보드로 돌아가기
                </Button>
                {profile.plan === 'free' && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => router.push('/upgrade')}
                  >
                    ⭐ 프리미엄 업그레이드
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default GeneratePage;
