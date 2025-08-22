'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/layout';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, ProgressBar } from '@/components/ui';
import { CONTENT_TYPE_INFO, CONTENT_TEMPLATES } from '@/constants';
import { useToast } from '@/components/ui/Toast';
import { getUsageStatus, formatRelativeTime } from '@/lib/utils';
import { useAuth, useContent } from '@/hooks';

const DashboardPage: React.FC = () => {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const { contents, getRecentContents, loading: contentLoading } = useContent();
  const { showToast } = useToast();

  // 인증되지 않은 사용자 리디렉션
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
  }, [user, authLoading, router]);

  // 로딩 중이거나 사용자 정보가 없으면 로딩 표시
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

  const usageStatus = getUsageStatus(profile.usage_count, profile.max_usage);
  const recentContent = getRecentContents(3);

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
        showToast('지원하지 않는 콘텐츠 타입입니다.', 'error');
    }
  };

  const handleUpgrade = () => {
    showToast('업그레이드 페이지로 이동합니다!', 'info');
  };

  const handleViewContent = (contentId: string) => {
    showToast(`콘텐츠 상세보기는 곧 출시 예정입니다! (ID: ${contentId})`, 'info');
  };

  const handleViewAllContent = () => {
    showToast('전체 콘텐츠 페이지로 이동합니다!', 'info');
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 환영 메시지 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            안녕하세요, {profile.name}님! 👋
          </h1>
          <p className="text-gray-600">
            오늘도 멋진 콘텐츠를 만들어보세요.
          </p>
        </div>

        {/* 상태 카드들 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* 사용량 현황 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">이번 달 사용량</CardTitle>
              <CardDescription>
                {profile.max_usage === -1 ? '무제한' : `${profile.max_usage}회 중 ${profile.usage_count}회 사용`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressBar
                progress={usageStatus.percentage}
                color={usageStatus.status === 'danger' ? 'red' : usageStatus.status === 'warning' ? 'yellow' : 'green'}
                showLabel={false}
                className="mb-4"
              />
              {usageStatus.status === 'danger' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-700">
                    사용량이 거의 다 찼습니다. 프리미엄으로 업그레이드하세요!
                  </p>
                  <Button size="sm" className="mt-2" onClick={handleUpgrade}>
                    업그레이드
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 플랜 정보 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">현재 플랜</CardTitle>
              <CardDescription>
                {profile.plan === 'premium' ? '프리미엄' : '무료'} 플랜을 사용 중입니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge variant={profile.plan === 'premium' ? 'premium' : 'default'} size="md">
                  {profile.plan === 'premium' ? '프리미엄' : '무료 플랜'}
                </Badge>
                {profile.plan === 'free' && (
                  <Button size="sm" onClick={handleUpgrade}>
                    업그레이드
                  </Button>
                )}
              </div>
              {profile.plan === 'free' && (
                <p className="text-sm text-gray-600 mt-3">
                  프리미엄으로 업그레이드하면 무제한 생성, 고급 템플릿, 빠른 속도를 이용할 수 있습니다.
                </p>
              )}
            </CardContent>
          </Card>

          {/* 생성된 콘텐츠 수 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">총 생성 콘텐츠</CardTitle>
              <CardDescription>지금까지 생성한 모든 콘텐츠</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {contents.length}
              </div>
              <p className="text-sm text-gray-600">
                이번 달에 {profile.usage_count}개 생성
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 빠른 생성 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">콘텐츠 바로 생성하기</CardTitle>
            <CardDescription>
              원하는 콘텐츠 타입을 선택해서 바로 시작하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(CONTENT_TYPE_INFO).map(([key, info]) => (
                <Button
                  key={key}
                  variant="outline"
                  className="h-20 flex-col gap-2 hover:shadow-md transition-all duration-200"
                  onClick={() => handleGenerateContent(key as keyof typeof CONTENT_TYPE_INFO)}
                >
                  <span className="text-2xl">{info.icon}</span>
                  <span className="text-sm font-medium">{info.name}</span>
                </Button>
              ))}
            </div>
            
            {/* 전체 생성 페이지로 이동 */}
            <div className="mt-6 text-center">
              <Button 
                onClick={() => router.push('/generate')}
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
              >
                🎨 모든 콘텐츠 타입 보기
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 최근 생성한 콘텐츠 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">최근 생성한 콘텐츠</CardTitle>
                <CardDescription>
                  최근에 만든 콘텐츠들을 확인하고 관리하세요
                </CardDescription>
              </div>
              <Button variant="outline" onClick={handleViewAllContent}>
                전체 보기
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentContent.length > 0 ? recentContent.map((content) => {
                const typeInfo = CONTENT_TYPE_INFO[content.type as keyof typeof CONTENT_TYPE_INFO];
                if (!typeInfo) return null; // 타입이 일치하지 않으면 렌더링하지 않음
                
                return (
                  <div
                    key={content.id}
                    className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleViewContent(content.id)}
                  >
                    <div className={`w-10 h-10 ${typeInfo.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-lg">{typeInfo.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {content.title}
                        </h3>
                        <Badge variant="secondary" size="sm">
                          {typeInfo.name}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {content.content}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        {formatRelativeTime(new Date(content.created_at))}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      보기
                    </Button>
                  </div>
                );
              }) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-4xl mb-4">📝</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">아직 생성된 콘텐츠가 없습니다</h3>
                  <p className="text-gray-600 mb-4">첫 번째 콘텐츠를 생성해보세요!</p>
                  <Button onClick={() => router.push('/generate/blog')}>
                    블로그 포스트 생성하기
                  </Button>
                </div>
              )}
            </div>


          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default DashboardPage;
