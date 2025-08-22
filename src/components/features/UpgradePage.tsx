'use client';

import React from 'react';
import { Layout } from '@/components/layout';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, ProgressBar } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { PRICING_PLANS, PLAN_LIMITS } from '@/constants';
import { formatPrice, getUsageStatus } from '@/lib/utils';

// 임시 사용자 데이터
const mockUser = {
  plan: 'free' as const,
  usageCount: 18,
  maxUsage: 20,
};

const UpgradePage: React.FC = () => {
  const { showToast } = useToast();
  const usageStatus = getUsageStatus(mockUser.usageCount, mockUser.maxUsage);

  const handleUpgrade = (planId: string) => {
    showToast(`${planId} 플랜 업그레이드 기능은 곧 출시 예정입니다!`, 'info');
  };

  const handleContactSales = () => {
    showToast('영업팀 문의 기능은 곧 출시 예정입니다!', 'info');
  };

  const comparisonFeatures = [
    {
      category: '기본 기능',
      features: [
        { name: '월 콘텐츠 생성 횟수', free: '20회', premium: '무제한' },
        { name: '사용 가능한 템플릿', free: '8개 기본', premium: '16개 전체' },
        { name: '콘텐츠 히스토리', free: '최근 10개', premium: '전체 영구 보관' },
        { name: '생성 속도', free: '일반', premium: '3배 빠름' },
      ]
    },
    {
      category: 'AI 기능',
      features: [
        { name: 'AI 모델', free: 'GPT-3.5', premium: 'GPT-4 Turbo' },
        { name: '콘텐츠 품질', free: '기본', premium: '프리미엄' },
        { name: '다국어 지원', free: '한국어', premium: '10개 언어' },
        { name: '콘텐츠 커스터마이징', free: '기본', premium: '고급 설정' },
      ]
    },
    {
      category: '지원 & 기타',
      features: [
        { name: '고객 지원', free: '커뮤니티', premium: '1:1 우선 지원' },
        { name: 'API 접근', free: '✗', premium: '✓' },
        { name: '팀 협업', free: '✗', premium: '✓' },
        { name: '브랜드 커스터마이징', free: '✗', premium: '✓' },
      ]
    }
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ⭐ 프리미엄으로 업그레이드
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            더 많은 기능과 무제한 생성으로 콘텐츠 제작의 새로운 차원을 경험하세요
          </p>
        </div>

        {/* 현재 상태 */}
        <Card className="mb-12 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="pt-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">현재 플랜 현황</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">현재 플랜:</span>
                    <Badge variant="default">무료 플랜</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">이번 달 사용량:</span>
                    <span className="font-medium">{mockUser.usageCount}/{mockUser.maxUsage}회</span>
                  </div>
                  <ProgressBar
                    progress={usageStatus.percentage}
                    color={usageStatus.status === 'danger' ? 'red' : 'blue'}
                    showLabel={false}
                  />
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">업그레이드 혜택</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    무제한 콘텐츠 생성
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    프리미엄 템플릿 사용
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    3배 빠른 생성 속도
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    고급 AI 모델 (GPT-4)
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 가격 플랜 */}
        <div className="grid md:grid-cols-2 gap-8 mb-16 max-w-4xl mx-auto">
          {PRICING_PLANS.map((plan) => (
            <Card key={plan.id} className={`relative ${plan.isPopular ? 'ring-2 ring-purple-500 shadow-xl scale-105' : ''}`}>
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge variant="premium">추천 플랜</Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    {plan.price === 0 ? '무료' : formatPrice(plan.price)}
                  </span>
                  {plan.price > 0 && <span className="text-gray-600">/{plan.period === 'month' ? '월' : '년'}</span>}
                </div>
                {plan.price > 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    부가세 포함 · 언제든 취소 가능
                  </p>
                )}
              </CardHeader>

              <CardContent>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-3 mt-1">✓</span>
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className="w-full" 
                  variant={plan.isPopular ? 'primary' : 'outline'}
                  size="lg"
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={plan.id === 'free' && mockUser.plan === 'free'}
                >
                  {plan.id === 'free' ? '현재 플랜' : '지금 업그레이드'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 상세 기능 비교 */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-2xl text-center">상세 기능 비교</CardTitle>
            <CardDescription className="text-center">
              무료 플랜과 프리미엄 플랜의 모든 기능을 자세히 비교해보세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            {comparisonFeatures.map((category, categoryIndex) => (
              <div key={categoryIndex} className="mb-8 last:mb-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                  {category.category}
                </h3>
                <div className="space-y-4">
                  {category.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="grid grid-cols-3 gap-4 py-3 border-b border-gray-100 last:border-b-0">
                      <div className="font-medium text-gray-900">
                        {feature.name}
                      </div>
                      <div className="text-center">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          feature.free === '✗' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {feature.free}
                        </span>
                      </div>
                      <div className="text-center">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          feature.premium === '✓' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {feature.premium}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-2xl text-center">자주 묻는 질문</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">언제든지 취소할 수 있나요?</h3>
                <p className="text-gray-600">네, 언제든지 취소하실 수 있습니다. 취소 시점까지 이용한 기간에 대해서만 요금이 부과됩니다.</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">무료 플랜에서 생성한 콘텐츠는 어떻게 되나요?</h3>
                <p className="text-gray-600">기존에 생성한 모든 콘텐츠는 그대로 유지되며, 프리미엄 업그레이드 시 더 많은 히스토리를 볼 수 있습니다.</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">프리미엄 기능을 먼저 체험해볼 수 있나요?</h3>
                <p className="text-gray-600">곧 무료 체험 기간을 제공할 예정입니다. 지금은 무료 플랜으로 기본 기능을 충분히 이용해보세요.</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">팀 요금제는 없나요?</h3>
                <p className="text-gray-600">팀 및 기업용 요금제를 준비 중입니다. 자세한 내용은 영업팀에 문의해주세요.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            아직 궁금한 점이 있으신가요?
          </h2>
          <p className="text-gray-600 mb-6">
            저희 영업팀이 직접 상담해드립니다
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => handleUpgrade('premium')}>
              지금 프리미엄 시작하기
            </Button>
            <Button variant="outline" size="lg" onClick={handleContactSales}>
              영업팀 상담 예약
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default UpgradePage;


