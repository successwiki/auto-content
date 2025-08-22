'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/layout';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, ProgressBar } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { CONTENT_TEMPLATES } from '@/constants';
import { BlogInputs } from '@/types';
import { useAuth, useContent } from '@/hooks';
import { generateBlogPrompt, handleOpenAIError } from '@/lib/openai';

const BlogGeneratorPage: React.FC = () => {
  const router = useRouter();
  const { user, profile, loading: authLoading, incrementUsage } = useAuth();
  const { createContent, templates, loading: contentLoading } = useContent();
  const { showToast } = useToast();
  
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [formData, setFormData] = useState<BlogInputs>({
    title: '',
    keywords: [],
    tone: 'professional',
    length: 'medium',
    audience: '',
  });
  const [keywordInput, setKeywordInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);
  
  // authStateUpdated 이벤트 리스너 추가
  useEffect(() => {
    const handleAuthStateUpdate = (event: CustomEvent) => {
      console.log('Auth state updated event received:', event.detail);
      if (event.detail.usageCount !== undefined && profile) {
        // profile 상태 즉시 업데이트
        profile.usage_count = event.detail.usageCount;
        // 강제 리렌더링
        setForceUpdate(prev => prev + 1);
        console.log('Profile updated immediately:', profile.usage_count);
      }
    };
    
    window.addEventListener('authStateUpdated', handleAuthStateUpdate as EventListener);
    
    return () => {
      window.removeEventListener('authStateUpdated', handleAuthStateUpdate as EventListener);
    };
  }, [profile]);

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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">로딩 중...</div>
          </div>
        </div>
      </Layout>
    );
  }

  const blogTemplates = CONTENT_TEMPLATES.filter(t => t.type === 'blog');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, keywordInput.trim()]
      }));
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) {
      showToast('템플릿을 선택해주세요.', 'warning');
      return;
    }

    if (!formData.title.trim()) {
      showToast('제목을 입력해주세요.', 'warning');
      return;
    }

    // 사용량 체크 (프리미엄은 무제한, 무료는 20회 제한)
    if (profile.plan === 'free' && profile.usage_count >= profile.max_usage) {
      showToast('무료 플랜의 사용량 한도(20회)를 모두 소진했습니다. 프리미엄으로 업그레이드하거나 다음 달까지 기다려주세요.', 'error');
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');
    setShowPreview(false);
    
    try {
      // 실제 OpenAI API 호출
      console.log('=== Starting OpenAI API call ===');
      console.log('Request data:', { inputs: formData, templateId: selectedTemplate });
      
      // AbortController로 타임아웃 설정 (30초)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30초 타임아웃
      
      const response = await fetch('/api/generate/blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: formData,
          templateId: selectedTemplate,
        }),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId); // 타임아웃 클리어

      console.log('=== API Response received ===');
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error response:', errorData);
        throw new Error(errorData.error || '콘텐츠 생성에 실패했습니다.');
      }

      const result = await response.json();
      console.log('=== API Result parsed ===');
      console.log('Result:', result);
      
      if (result.success) {
        setGeneratedContent(result.content);
        setShowPreview(true);
        
                   // 즉시 사용량 차감 (콘텐츠 생성 시점)
           console.log('=== About to increment usage ===');
           let newUsageCount = profile.usage_count; // 기본값 설정
           
           try {
             console.log('Calling incrementUsage...');
             newUsageCount = await incrementUsage();
             console.log('Usage incremented successfully after content generation:', newUsageCount);
             
             // UI 즉시 업데이트 - profile 객체 직접 수정
             if (profile) {
               profile.usage_count = newUsageCount;
               // 강제로 리렌더링
               setForceUpdate(prev => prev + 1);
             }
           } catch (error: any) {
             console.error('Usage increment error:', error);
             showToast(`사용량 차감에 실패했습니다: ${error.message || '알 수 없는 오류'}`, 'error');
             // 사용량 차감 실패 시에도 콘텐츠는 저장됨
           }
        
        // 로딩 상태 해제 (콘텐츠 생성 완료)
        setIsGenerating(false);
        
        // 자동으로 Supabase에 저장
        try {
          const savedContent = await createContent(
            'blog',
            selectedTemplate,
            formData.title,
            result.content,
            formData
          );

          showToast('블로그 포스트가 성공적으로 생성되고 자동 저장되었습니다!', 'success');
          
          // 히스토리 페이지로 자동 리디렉션 (3초 후)
          setTimeout(() => {
            router.push('/history');
          }, 3000);
          
        } catch (error: any) {
          console.error('Auto-save error:', {
            error,
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            errorStack: error instanceof Error ? error.stack : 'No stack trace',
            errorType: error?.constructor?.name || 'Unknown',
            errorKeys: error ? Object.keys(error) : []
          });
          
          const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류';
          showToast(`콘텐츠 생성은 성공했지만 자동 저장에 실패했습니다: ${errorMessage}`, 'error');
        }
      } else {
        throw new Error(result.error || '콘텐츠 생성에 실패했습니다.');
      }
      
    } catch (error: any) {
      console.error('Generation error:', error);
      
      let errorMessage = '알 수 없는 오류가 발생했습니다.';
      
      if (error.name === 'AbortError') {
        errorMessage = '요청 시간이 초과되었습니다. 다시 시도해주세요.';
      } else if (error instanceof Error) {
        errorMessage = handleOpenAIError(error);
      } else {
        errorMessage = '콘텐츠 생성 중 오류가 발생했습니다.';
      }
      
      showToast(errorMessage, 'error');
    } finally {
      console.log('=== Finally block executed ===');
      // 로딩 상태가 아직 true인 경우에만 해제
      if (isGenerating) {
        console.log('Setting isGenerating to false');
        setIsGenerating(false);
        console.log('isGenerating set to false');
      } else {
        console.log('isGenerating already false, skipping');
      }
    }
  };



  const handleRegenerate = () => {
    setGeneratedContent('');
    setShowPreview(false);
    handleGenerate();
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                📝 블로그 포스트 생성
              </h1>
              <p className="text-gray-600">
                AI가 SEO 최적화된 매력적인 블로그 포스트를 자동으로 생성해드립니다.
              </p>
            </div>
            
            {/* 사용량 정보 */}
            <div className="text-right">
              <div className="text-sm text-gray-600 mb-1">
                현재 사용량
              </div>
                         <div className="text-2xl font-bold text-blue-600">
             {profile.usage_count}
             <span className="text-lg text-gray-500">
               /{profile.max_usage === -1 ? '∞' : profile.max_usage}
             </span>
             {/* forceUpdate로 강제 리렌더링 */}
             <span className="hidden">{forceUpdate}</span>
           </div>
              <div className="text-xs text-gray-500">
                {profile.plan === 'premium' ? '프리미엄 플랜' : '무료 플랜'}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 왼쪽: 입력 폼 */}
          <div className="space-y-6">
            {/* 템플릿 선택 */}
            <Card>
              <CardHeader>
                <CardTitle>1. 템플릿 선택</CardTitle>
                <CardDescription>
                  원하는 블로그 포스트 스타일을 선택하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {blogTemplates.map((template) => (
                    <div
                      key={template.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedTemplate === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{template.icon}</span>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-gray-900">{template.name}</h3>
                            {template.isPremium && <Badge variant="premium" size="sm">프리미엄</Badge>}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 콘텐츠 설정 */}
            <Card>
              <CardHeader>
                <CardTitle>2. 콘텐츠 설정</CardTitle>
                <CardDescription>
                  생성할 블로그 포스트의 상세 정보를 입력하세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 제목 */}
                <Input
                  label="블로그 포스트 제목"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="예: 효과적인 마케팅 전략 수립하는 방법"
                  required
                />

                {/* 키워드 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SEO 키워드
                  </label>
                  <div className="flex space-x-2 mb-3">
                    <Input
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      placeholder="키워드 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                    />
                    <Button onClick={handleAddKeyword} variant="outline">
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.keywords.map((keyword, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="cursor-pointer hover:bg-red-100"
                        onClick={() => handleRemoveKeyword(keyword)}
                      >
                        {keyword} ✕
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Enter를 누르거나 추가 버튼을 클릭해서 키워드를 추가하세요
                  </p>
                </div>

                {/* 타겟 독자 */}
                <Input
                  label="타겟 독자"
                  name="audience"
                  value={formData.audience}
                  onChange={handleInputChange}
                  placeholder="예: 스타트업 창업자, 마케팅 담당자"
                />

                {/* 톤 & 매너 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    글의 톤 & 매너
                  </label>
                  <select
                    name="tone"
                    value={formData.tone}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="professional">전문적이고 신뢰감 있는</option>
                    <option value="casual">친근하고 편안한</option>
                    <option value="friendly">따뜻하고 친절한</option>
                    <option value="formal">격식있고 공식적인</option>
                  </select>
                </div>

                {/* 글 길이 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    글 길이
                  </label>
                  <select
                    name="length"
                    value={formData.length}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="short">짧게 (500-800자)</option>
                    <option value="medium">보통 (800-1500자)</option>
                    <option value="long">길게 (1500-3000자)</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* 생성 버튼 */}
            <div className="flex justify-end space-x-4">
              <Button variant="outline" onClick={() => router.push('/dashboard')}>
                대시보드로
              </Button>
              <Button
                onClick={handleGenerate}
                isLoading={isGenerating}
                disabled={!selectedTemplate || !formData.title.trim()}
                size="lg"
              >
                {isGenerating ? '생성 중...' : '블로그 포스트 생성하기'}
              </Button>
            </div>
          </div>

          {/* 오른쪽: 생성된 콘텐츠 미리보기 */}
          <div className="space-y-6">
            {isGenerating && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">AI가 블로그 포스트를 생성하고 있습니다</h3>
                    <p className="text-gray-600">잠시만 기다려주세요...</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {showPreview && generatedContent && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>생성된 블로그 포스트</CardTitle>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={handleRegenerate}>
                        다시 생성
                      </Button>
                      <div className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg flex items-center">
                        ✅ 자동 저장됨
                      </div>
                    </div>
                  </div>
                  <CardDescription>
                    생성된 콘텐츠를 확인하고 필요시 수정한 후 저장하세요
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <div className="bg-gray-50 p-4 rounded-lg border">
                      <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                        {generatedContent}
                      </pre>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 미리보기 정보 */}
            {selectedTemplate && formData.title && !showPreview && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                  <h3 className="font-medium text-blue-900 mb-2">생성 미리보기</h3>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p><strong>템플릿:</strong> {blogTemplates.find(t => t.id === selectedTemplate)?.name}</p>
                    <p><strong>제목:</strong> {formData.title}</p>
                    <p><strong>키워드:</strong> {formData.keywords.join(', ') || '없음'}</p>
                    <p><strong>톤:</strong> {formData.tone}</p>
                    <p><strong>길이:</strong> {formData.length}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BlogGeneratorPage;

