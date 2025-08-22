'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { CONTENT_TEMPLATES } from '@/constants';
import { ProductInputs } from '@/types';

const ProductGeneratorPage: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [formData, setFormData] = useState<ProductInputs>({
    productName: '',
    category: '',
    features: [],
    targetAudience: '',
    tone: 'persuasive',
    length: 'medium',
  });
  const [featureInput, setFeatureInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { showToast } = useToast();

  const productTemplates = CONTENT_TEMPLATES.filter(t => t.type === 'product');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddFeature = () => {
    if (featureInput.trim() && !formData.features.includes(featureInput.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, featureInput.trim()]
      }));
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter(f => f !== feature)
    }));
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) {
      showToast('템플릿을 선택해주세요.', 'warning');
      return;
    }

    if (!formData.productName.trim()) {
      showToast('상품명을 입력해주세요.', 'warning');
      return;
    }

    if (formData.features.length === 0) {
      showToast('상품 특징을 최소 1개 이상 추가해주세요.', 'warning');
      return;
    }

    setIsGenerating(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 3200));
      showToast('상품 설명이 성공적으로 생성되었습니다!', 'success');
    } catch (error) {
      showToast('생성 중 오류가 발생했습니다.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🛒 상품 설명 생성
          </h1>
          <p className="text-gray-600">
            매력적이고 설득력 있는 상품 설명을 AI가 자동으로 생성해드립니다.
          </p>
        </div>

        <div className="space-y-8">
          {/* 템플릿 선택 */}
          <Card>
            <CardHeader>
              <CardTitle>1. 상품 설명 스타일 선택</CardTitle>
              <CardDescription>
                상품 유형에 맞는 설명 스타일을 선택하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {productTemplates.map((template) => (
                  <div
                    key={template.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'border-purple-500 bg-purple-50'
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

          {/* 상품 정보 */}
          <Card>
            <CardHeader>
              <CardTitle>2. 상품 정보</CardTitle>
              <CardDescription>
                생성할 상품 설명의 기본 정보를 입력하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 상품명 */}
              <Input
                label="상품명"
                name="productName"
                value={formData.productName}
                onChange={handleInputChange}
                placeholder="예: 무선 블루투스 이어폰 ProMax"
                required
              />

              {/* 카테고리 */}
              <Input
                label="상품 카테고리"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                placeholder="예: 전자제품, 패션, 홈&리빙, 뷰티"
              />

              {/* 상품 특징 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  주요 특징 및 기능 <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-2 mb-3">
                  <Input
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="특징 입력 (예: 노이즈 캔슬링)"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
                  />
                  <Button onClick={handleAddFeature} variant="outline">
                    추가
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.features.map((feature, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer hover:bg-red-100"
                      onClick={() => handleRemoveFeature(feature)}
                    >
                      {feature} ✕
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-gray-500">
                  상품의 주요 특징, 기능, 장점 등을 추가하세요
                </p>
              </div>

              {/* 타겟 고객 */}
              <Input
                label="타겟 고객"
                name="targetAudience"
                value={formData.targetAudience}
                onChange={handleInputChange}
                placeholder="예: 음악을 사랑하는 직장인, 운동을 즐기는 사람"
                helperText="어떤 고객에게 어필하고 싶은지 명시하면 더 효과적인 설명이 생성됩니다"
              />

              {/* 톤 & 스타일 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  설명 톤 & 스타일
                </label>
                <select
                  name="tone"
                  value={formData.tone}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="persuasive">설득력 있고 판매 지향적</option>
                  <option value="informative">정보 제공 중심</option>
                  <option value="luxury">고급스럽고 프리미엄</option>
                  <option value="friendly">친근하고 접근하기 쉬운</option>
                </select>
              </div>

              {/* 설명 길이 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  설명 길이
                </label>
                <select
                  name="length"
                  value={formData.length}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="short">간결하게 (100-200자)</option>
                  <option value="medium">적당히 (200-400자)</option>
                  <option value="detailed">상세하게 (400-800자)</option>
                </select>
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
              disabled={!selectedTemplate || !formData.productName.trim() || formData.features.length === 0}
              size="lg"
            >
              {isGenerating ? '생성 중...' : '상품 설명 생성하기'}
            </Button>
          </div>

          {/* 미리보기 정보 */}
          {selectedTemplate && formData.productName && formData.features.length > 0 && (
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="pt-6">
                <h3 className="font-medium text-purple-900 mb-2">생성 미리보기</h3>
                <div className="text-sm text-purple-800 space-y-1">
                  <p><strong>스타일:</strong> {productTemplates.find(t => t.id === selectedTemplate)?.name}</p>
                  <p><strong>상품명:</strong> {formData.productName}</p>
                  <p><strong>카테고리:</strong> {formData.category || '미지정'}</p>
                  <p><strong>주요 특징:</strong> {formData.features.join(', ')}</p>
                  <p><strong>타겟:</strong> {formData.targetAudience || '일반 고객'}</p>
                  <p><strong>톤:</strong> {formData.tone}</p>
                  <p><strong>길이:</strong> {formData.length}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ProductGeneratorPage;


