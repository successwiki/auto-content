'use client';

import React from 'react';
import { Layout } from '@/components/layout';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@/components/ui';
import { CONTENT_TYPE_INFO, PRICING_PLANS } from '@/constants';
import { useToast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/utils';
import Image from 'next/image';

const HomePage: React.FC = () => {
  const { showToast } = useToast();

  const handleGetStarted = () => {
    showToast('곧 출시 예정입니다!', 'info');
  };

  const handleTryFeature = (featureName: string) => {
    showToast(`${featureName} 기능은 곧 출시 예정입니다!`, 'info');
  };

  const testimonials = [
    {
      name: '김마케터',
      role: '디지털 마케팅 매니저',
      content: '콘텐츠 제작 시간이 80% 단축되었어요. 이제 전략에 더 집중할 수 있습니다.',
      avatar: '👩‍💼',
    },
    {
      name: '박블로거',
      role: '여행 블로거',
      content: 'AI가 만든 글도 정말 자연스럽고 매력적이에요. 독자들 반응도 훨씬 좋아졌습니다.',
      avatar: '✈️',
    },
    {
      name: '이커머스',
      role: '온라인 쇼핑몰 운영자',
      content: '상품 설명 작성이 이렇게 쉬울 줄 몰랐어요. 매출도 20% 늘었습니다!',
      avatar: '🛒',
    },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Text Content */}
            <div className="text-center lg:text-left">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                AI로 콘텐츠를{' '}
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  자동 생성하세요!
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl lg:max-w-none">
                블로그, 소셜미디어, 이메일, 상품설명까지 몇 초 만에 완성하세요.
                더 이상 빈 화면을 바라보며 고민하지 마세요.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button size="lg" onClick={handleGetStarted}>
                  무료로 시작하기
                </Button>
                <Button variant="outline" size="lg" onClick={handleGetStarted}>
                  데모 보기
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                신용카드 없이 무료로 시작 · 월 20회 무료 생성
              </p>
            </div>

            {/* Right Column - Hero Image */}
            <div className="relative">
              <div className="relative w-full h-[400px] lg:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                {/* Main Hero Image Container */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl">
                  {/* AI Content Generation Interface Mockup */}
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-2xl p-6">
                    {/* Browser Window Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="text-sm font-medium text-gray-700">AutoContent Pro</div>
                    </div>
                    
                    {/* Content Generation Form */}
                    <div className="space-y-6">
                      {/* Content Type Selection */}
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
                        <div className="text-sm font-semibold text-blue-900 mb-3">🎯 콘텐츠 타입 선택</div>
                        <div className="flex flex-wrap gap-2">
                          <div className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg font-medium shadow-md">📝 블로그 포스트</div>
                          <div className="px-4 py-2 bg-gray-200 text-gray-600 text-sm rounded-lg">📱 소셜미디어</div>
                          <div className="px-4 py-2 bg-gray-200 text-gray-600 text-sm rounded-lg">📧 이메일</div>
                          <div className="px-4 py-2 bg-gray-200 text-gray-600 text-sm rounded-lg">🛍️ 상품설명</div>
                        </div>
                      </div>

                      {/* AI Generation Process */}
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                            <span className="text-white text-lg font-bold">AI</span>
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-green-900">AI 콘텐츠 생성 중...</div>
                            <div className="text-xs text-green-600">최신 정보 검색 및 고품질 콘텐츠 생성</div>
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out animate-pulse" style={{width: '85%'}}></div>
                        </div>
                        
                        <div className="flex justify-between text-xs text-green-600 mt-2">
                          <span>🔍 정보 검색 완료</span>
                          <span>✍️ 콘텐츠 생성 중...</span>
                        </div>
                      </div>

                      {/* Generated Content Preview */}
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                        <div className="text-sm font-semibold text-purple-900 mb-3">✨ 생성된 콘텐츠 미리보기</div>
                        <div className="space-y-3">
                          <div className="h-3 bg-purple-200 rounded w-4/5"></div>
                          <div className="h-3 bg-purple-200 rounded w-full"></div>
                          <div className="h-3 bg-purple-200 rounded w-3/4"></div>
                          <div className="h-3 bg-purple-200 rounded w-2/3"></div>
                        </div>
                        <div className="mt-3 text-xs text-purple-600">
                          🎉 고품질 블로그 포스트가 완성되었습니다!
                        </div>
                      </div>

                      {/* Performance Stats */}
                      <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border border-orange-100">
                        <div className="text-sm font-semibold text-orange-900 mb-3">📊 생성 성능</div>
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <div className="text-lg font-bold text-orange-600">1,244</div>
                            <div className="text-xs text-orange-500">토큰</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-orange-600">3.2초</div>
                            <div className="text-xs text-orange-500">생성시간</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-orange-600">95%</div>
                            <div className="text-xs text-orange-500">품질점수</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Decorative Elements */}
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full opacity-20 animate-bounce"></div>
              <div className="absolute -bottom-8 -left-8 w-20 h-20 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute top-1/2 -right-12 w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full opacity-15 animate-ping"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              모든 콘텐츠를 한 곳에서
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              다양한 플랫폼과 목적에 맞는 콘텐츠를 AI가 자동으로 생성해드립니다.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Object.entries(CONTENT_TYPE_INFO).map(([key, info]) => (
              <Card key={key} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="text-center">
                  <div className={`w-12 h-12 ${info.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <span className="text-2xl">{info.icon}</span>
                  </div>
                  <CardTitle className="text-xl">{info.name}</CardTitle>
                  <CardDescription>{info.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => handleTryFeature(info.name)}
                  >
                    지금 시도해보기
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              간단하고 투명한 요금제
            </h2>
            <p className="text-xl text-gray-600">
              무료로 시작해서 필요할 때 업그레이드하세요.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {PRICING_PLANS.map((plan) => (
              <Card key={plan.id} className={`relative ${plan.isPopular ? 'ring-2 ring-blue-500 shadow-xl' : ''}`}>
                {plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge variant="premium">가장 인기</Badge>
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
                    onClick={handleGetStarted}
                  >
                    {plan.price === 0 ? '무료로 시작' : '업그레이드'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              고객들의 생생한 후기
            </h2>
            <p className="text-xl text-gray-600">
              이미 수천 명의 마케터들이 AutoContent Pro와 함께 성공하고 있습니다.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center mb-4">
                    <span className="text-3xl mr-3">{testimonial.avatar}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{testimonial.name}</h3>
                      <p className="text-sm text-gray-600">{testimonial.role}</p>
                    </div>
                  </div>
                  <p className="text-gray-700 italic">"{testimonial.content}"</p>
                  <div className="flex text-yellow-400 mt-4">
                    {'★'.repeat(5)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            지금 시작해서 콘텐츠 제작 혁신을 경험하세요
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            몇 분 만에 설정 완료, 바로 콘텐츠 생성 시작
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" onClick={handleGetStarted}>
              무료 체험 시작
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600" onClick={handleGetStarted}>
              영업팀 문의
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HomePage;


