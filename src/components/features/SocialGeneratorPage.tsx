'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { CONTENT_TEMPLATES } from '@/constants';
import { SocialInputs } from '@/types';

const SocialGeneratorPage: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [formData, setFormData] = useState<SocialInputs>({
    topic: '',
    platform: 'instagram',
    mood: 'engaging',
    hashtags: true,
    length: 280,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const { showToast } = useToast();

  const socialTemplates = CONTENT_TEMPLATES.filter(t => t.type === 'social');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              name === 'length' ? parseInt(value) : value
    }));
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) {
      showToast('템플릿을 선택해주세요.', 'warning');
      return;
    }

    if (!formData.topic.trim()) {
      showToast('주제를 입력해주세요.', 'warning');
      return;
    }

    setIsGenerating(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));
      showToast('소셜미디어 캡션이 성공적으로 생성되었습니다!', 'success');
    } catch (error) {
      showToast('생성 중 오류가 발생했습니다.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const platformLimits = {
    instagram: { max: 2200, recommended: 150 },
    twitter: { max: 280, recommended: 250 },
    facebook: { max: 8000, recommended: 500 },
    linkedin: { max: 3000, recommended: 1300 },
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            📱 소셜미디어 캡션 생성
          </h1>
          <p className="text-gray-600">
            각 플랫폼에 최적화된 매력적인 소셜미디어 캡션을 AI가 자동으로 생성해드립니다.
          </p>
        </div>

        <div className="space-y-8">
          {/* 템플릿 선택 */}
          <Card>
            <CardHeader>
              <CardTitle>1. 캡션 스타일 선택</CardTitle>
              <CardDescription>
                원하는 소셜미디어 캡션 스타일을 선택하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {socialTemplates.map((template) => (
                  <div
                    key={template.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'border-pink-500 bg-pink-50'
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
              <CardTitle>2. 캡션 설정</CardTitle>
              <CardDescription>
                생성할 소셜미디어 캡션의 상세 정보를 입력하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 주제 */}
              <Input
                label="주제 또는 내용"
                name="topic"
                value={formData.topic}
                onChange={handleInputChange}
                placeholder="예: 새로운 제품 출시, 일상 공유, 이벤트 홍보"
                required
              />

              {/* 플랫폼 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  플랫폼 선택
                </label>
                <select
                  name="platform"
                  value={formData.platform}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="instagram">인스타그램</option>
                  <option value="twitter">트위터</option>
                  <option value="facebook">페이스북</option>
                  <option value="linkedin">링크드인</option>
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  권장 길이: {platformLimits[formData.platform].recommended}자 이하 
                  (최대 {platformLimits[formData.platform].max}자)
                </p>
              </div>

              {/* 분위기 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  캡션 분위기
                </label>
                <select
                  name="mood"
                  value={formData.mood}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="engaging">흥미롭고 매력적인</option>
                  <option value="informative">정보 제공형</option>
                  <option value="funny">재미있고 유머러스한</option>
                  <option value="inspirational">영감을 주는</option>
                </select>
              </div>

              {/* 길이 설정 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  캡션 길이: {formData.length}자
                </label>
                <input
                  type="range"
                  name="length"
                  min="50"
                  max={platformLimits[formData.platform].max}
                  value={formData.length}
                  onChange={handleInputChange}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>짧게 (50자)</span>
                  <span>적당히 ({Math.floor(platformLimits[formData.platform].max / 2)}자)</span>
                  <span>길게 ({platformLimits[formData.platform].max}자)</span>
                </div>
              </div>

              {/* 해시태그 포함 */}
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  name="hashtags"
                  checked={formData.hashtags}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                />
                <label className="text-sm font-medium text-gray-700">
                  관련 해시태그 포함
                </label>
              </div>
            </CardContent>
          </Card>

          {/* 생성 버튼 */}
          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={() => window.history.back()}>
              이전으로
            </Button>
            <Button
              onClick={handleGenerate}
              isLoading={isGenerating}
              disabled={!selectedTemplate || !formData.topic.trim()}
              size="lg"
            >
              {isGenerating ? '생성 중...' : '소셜미디어 캡션 생성하기'}
            </Button>
          </div>

          {/* 미리보기 정보 */}
          {selectedTemplate && formData.topic && (
            <Card className="bg-pink-50 border-pink-200">
              <CardContent className="pt-6">
                <h3 className="font-medium text-pink-900 mb-2">생성 미리보기</h3>
                <div className="text-sm text-pink-800 space-y-1">
                  <p><strong>스타일:</strong> {socialTemplates.find(t => t.id === selectedTemplate)?.name}</p>
                  <p><strong>주제:</strong> {formData.topic}</p>
                  <p><strong>플랫폼:</strong> {formData.platform}</p>
                  <p><strong>분위기:</strong> {formData.mood}</p>
                  <p><strong>목표 길이:</strong> {formData.length}자</p>
                  <p><strong>해시태그:</strong> {formData.hashtags ? '포함' : '미포함'}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SocialGeneratorPage;


