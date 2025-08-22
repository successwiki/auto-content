'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/layout';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Input } from '@/components/ui';
import { CONTENT_TYPE_INFO, CONTENT_TEMPLATES } from '@/constants';
import { useToast } from '@/components/ui/Toast';
import { formatRelativeTime, truncateText } from '@/lib/utils';
import { ContentType } from '@/types';
import { useAuth, useContent } from '@/hooks';

const HistoryPage: React.FC = () => {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const { contents, deleteContent, loading: contentLoading, fetchContents } = useContent();
  const { showToast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<ContentType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'type'>('newest');
  const [selectedContent, setSelectedContent] = useState<string | null>(null);

  // 인증되지 않은 사용자 리디렉션
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
  }, [user, authLoading, router]);

  // 콘텐츠 데이터 로드
  useEffect(() => {
    console.log('HistoryPage useEffect triggered:', {
      hasUser: !!user,
      userId: user?.id,
      contentLoading,
      contentsLength: contents.length
    });
    
    if (user && contents.length === 0 && !contentLoading) {
      console.log('HistoryPage: Fetching contents for user:', user.id);
      fetchContents();
    }
  }, [user?.id]); // fetchContents와 contentLoading 제거하여 무한 루프 방지

  // 디버깅을 위한 로그
  useEffect(() => {
    console.log('HistoryPage: Contents state updated:', {
      contentsLength: contents.length,
      contentLoading,
      user: user?.id,
      profile: profile?.plan,
      contents: contents
    });
  }, [contents, contentLoading, user, profile]);

  // 로딩 중이거나 사용자 정보가 없으면 로딩 표시
  if (authLoading || !user || !profile) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">로딩 중...</div>
          </div>
        </div>
      </Layout>
    );
  }

  // 무료 사용자는 최근 10개만 볼 수 있음
  const displayContent = profile.plan === 'free' ? contents.slice(0, 10) : contents;

  // 필터링 및 정렬
  const filteredContent = displayContent
    .filter(content => {
      const matchesSearch = content.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           content.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || content.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'type':
          return a.type.localeCompare(b.type);
        default:
          return 0;
      }
    });

  const handleViewContent = (contentId: string) => {
    setSelectedContent(selectedContent === contentId ? null : contentId);
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content);
    showToast('콘텐츠가 클립보드에 복사되었습니다!', 'success');
  };

  const handleDeleteContent = async (contentId: string) => {
    try {
      await deleteContent(contentId);
      showToast('콘텐츠가 삭제되었습니다.', 'success');
      // 선택된 콘텐츠가 삭제된 경우 선택 해제
      if (selectedContent === contentId) {
        setSelectedContent(null);
      }
    } catch (error: any) {
      console.error('Delete error:', error);
      showToast(error.message || '삭제 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleUpgrade = () => {
    router.push('/upgrade');
  };

  const handleCreateNew = () => {
    router.push('/generate');
  };

  // 콘텐츠 통계
  const contentStats = {
    total: contents.length,
    byType: Object.fromEntries(
      Object.keys(CONTENT_TYPE_INFO).map(type => [
        type, 
        contents.filter(c => c.type === type).length
      ])
    ),
    thisMonth: contents.filter(c => {
      const contentDate = new Date(c.created_at);
      const now = new Date();
      return contentDate.getMonth() === now.getMonth() && 
             contentDate.getFullYear() === now.getFullYear();
    }).length
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                📚 내 콘텐츠 히스토리
              </h1>
              <p className="text-gray-600">
                지금까지 생성한 모든 콘텐츠를 관리하고 재사용하세요.
              </p>
            </div>
            <Button 
              onClick={() => fetchContents()} 
              disabled={contentLoading}
              variant="outline"
            >
              {contentLoading ? '새로고침 중...' : '🔄 새로고침'}
            </Button>
          </div>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {contentStats.total}
                </div>
                <p className="text-sm text-gray-600">총 생성 콘텐츠</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-1">
                  {contentStats.thisMonth}
                </div>
                <p className="text-sm text-gray-600">이번 달 생성</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-1">
                  {profile.usage_count}
                </div>
                <p className="text-sm text-gray-600">총 사용량</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-1">
                  {profile.plan === 'premium' ? '∞' : profile.max_usage - profile.usage_count}
                </div>
                <p className="text-sm text-gray-600">
                  {profile.plan === 'premium' ? '무제한' : '남은 사용량'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 무료 플랜 제한 알림 */}
        {profile.plan === 'free' && contents.length > 10 && (
          <Card className="mb-6 bg-yellow-50 border-yellow-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <h3 className="font-medium text-yellow-800">무료 플랜 제한</h3>
                    <p className="text-sm text-yellow-700">
                      무료 플랜에서는 최근 10개 콘텐츠만 확인할 수 있습니다. 
                      모든 히스토리를 보려면 프리미엄으로 업그레이드하세요.
                    </p>
                  </div>
                </div>
                <Button onClick={handleUpgrade}>업그레이드</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 필터 및 검색 */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-4 gap-4">
              {/* 검색 */}
              <div className="md:col-span-2">
                <Input
                  placeholder="제목이나 내용으로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* 타입 필터 */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as ContentType | 'all')}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">모든 타입</option>
                {Object.entries(CONTENT_TYPE_INFO).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.icon} {info.name} ({contentStats.byType[key] || 0})
                  </option>
                ))}
              </select>

              {/* 정렬 */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'type')}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">최신순</option>
                <option value="oldest">오래된순</option>
                <option value="type">타입별</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* 콘텐츠 목록 */}
        <div className="space-y-6">
          {filteredContent.length > 0 ? (
            filteredContent.map((content) => {
              const typeInfo = CONTENT_TYPE_INFO[content.type];
              const template = content.template_id ? 
                CONTENT_TEMPLATES.find(t => t.id === content.template_id) : null;
              
              return (
                <Card key={content.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start space-x-4">
                      {/* 타입 아이콘 */}
                      <div className={`w-12 h-12 ${typeInfo.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white text-lg">{typeInfo.icon}</span>
                      </div>

                      {/* 콘텐츠 정보 */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-lg font-medium text-gray-900 truncate">
                            {content.title}
                          </h3>
                          <Badge variant="secondary" size="sm">
                            {typeInfo.name}
                          </Badge>
                          {template && (
                            <Badge variant="outline" size="sm">
                              {template.name}
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-gray-600 mb-3 line-clamp-2">
                          {truncateText(content.content, 200)}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-500">
                            {formatRelativeTime(new Date(content.created_at))}
                          </p>
                          
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewContent(content.id)}
                            >
                              {selectedContent === content.id ? '접기' : '상세보기'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCopyContent(content.content)}
                            >
                              복사
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteContent(content.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              삭제
                            </Button>
                          </div>
                        </div>

                        {/* 상세 내용 (접기/펼치기) */}
                        {selectedContent === content.id && (
                          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                            <div className="prose prose-sm max-w-none">
                              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono bg-white p-3 rounded border">
                                {content.content}
                              </pre>
                            </div>
                            {content.inputs && (
                              <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                                <h4 className="font-medium text-blue-900 mb-2">생성 설정</h4>
                                <pre className="text-xs text-blue-800">
                                  {JSON.stringify(content.inputs, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🔍</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  검색 결과가 없습니다
                </h3>
                <p className="text-gray-600 mb-4">
                  다른 검색어나 필터를 시도해보세요.
                </p>
                <Button variant="outline" onClick={() => { setSearchTerm(''); setFilterType('all'); }}>
                  필터 초기화
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 빈 상태 */}
        {contents.length === 0 && !contentLoading && (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                아직 생성된 콘텐츠가 없습니다
              </h3>
              <p className="text-gray-600 mb-4">
                첫 번째 콘텐츠를 만들어서 히스토리를 시작해보세요!
              </p>
              <Button onClick={handleCreateNew}>
                콘텐츠 생성하기
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 로딩 상태 */}
        {contentLoading && (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">콘텐츠를 불러오는 중...</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default HistoryPage;

