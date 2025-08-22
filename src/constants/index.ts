import { ContentTemplate, PricingPlan } from '@/types';

// 앱 상수
export const APP_CONFIG = {
  name: 'AutoContent Pro',
  description: 'AI로 콘텐츠를 자동 생성하세요!',
  version: '1.0.0',
  supportEmail: 'support@autocontent.pro',
} as const;

// 플랜 제한
export const PLAN_LIMITS = {
  free: {
    maxUsage: 20,
    features: ['기본 템플릿', '최근 10개 저장', '일반 속도'],
  },
  premium: {
    maxUsage: -1, // 무제한
    features: [
      '무제한 생성',
      '프리미엄 템플릿',
      '전체 히스토리',
      '빠른 생성 속도',
      '고급 AI 모델',
      '우선 지원',
    ],
  },
} as const;

// 콘텐츠 템플릿
export const CONTENT_TEMPLATES: ContentTemplate[] = [
  // 블로그 템플릿
  {
    id: 'blog-howto',
    name: '하우투 가이드',
    description: '단계별 가이드 형식의 블로그 포스트',
    type: 'blog',
    isPremium: false,
    icon: '📝',
  },
  {
    id: 'blog-listicle',
    name: '리스트 포스트',
    description: '목록 형태의 정보 전달 포스트',
    type: 'blog',
    isPremium: false,
    icon: '📋',
  },
  {
    id: 'blog-review',
    name: '제품 리뷰',
    description: '상품이나 서비스 리뷰 포스트',
    type: 'blog',
    isPremium: true,
    icon: '⭐',
  },
  {
    id: 'blog-news',
    name: '뉴스 분석',
    description: '최신 뉴스나 트렌드 분석 포스트',
    type: 'blog',
    isPremium: true,
    icon: '📰',
  },

  // 소셜미디어 템플릿
  {
    id: 'social-promo',
    name: '프로모션 캡션',
    description: '제품이나 서비스 홍보용 캡션',
    type: 'social',
    isPremium: false,
    icon: '📢',
  },
  {
    id: 'social-story',
    name: '스토리텔링',
    description: '감성적인 스토리 캡션',
    type: 'social',
    isPremium: false,
    icon: '📖',
  },
  {
    id: 'social-tips',
    name: '팁 공유',
    description: '유용한 팁이나 정보 공유 캡션',
    type: 'social',
    isPremium: true,
    icon: '💡',
  },
  {
    id: 'social-meme',
    name: '밈/재미',
    description: '재미있고 트렌디한 캡션',
    type: 'social',
    isPremium: true,
    icon: '😄',
  },

  // 이메일 템플릿
  {
    id: 'email-welcome',
    name: '환영 이메일',
    description: '새 고객 환영 이메일',
    type: 'email',
    isPremium: false,
    icon: '👋',
  },
  {
    id: 'email-newsletter',
    name: '뉴스레터',
    description: '정기 뉴스레터 이메일',
    type: 'email',
    isPremium: false,
    icon: '📧',
  },
  {
    id: 'email-sales',
    name: '세일즈 이메일',
    description: '판매 촉진용 이메일',
    type: 'email',
    isPremium: true,
    icon: '💰',
  },
  {
    id: 'email-followup',
    name: '팔로우업',
    description: '후속 연락용 이메일',
    type: 'email',
    isPremium: true,
    icon: '🔄',
  },

  // 상품 설명 템플릿
  {
    id: 'product-ecom',
    name: '이커머스 설명',
    description: '온라인 쇼핑몰용 상품 설명',
    type: 'product',
    isPremium: false,
    icon: '🛒',
  },
  {
    id: 'product-tech',
    name: '기술 제품',
    description: '기술 제품 전문 설명',
    type: 'product',
    isPremium: false,
    icon: '⚙️',
  },
  {
    id: 'product-luxury',
    name: '럭셔리 제품',
    description: '고급 제품용 프리미엄 설명',
    type: 'product',
    isPremium: true,
    icon: '💎',
  },
  {
    id: 'product-service',
    name: '서비스 설명',
    description: '서비스 상품 설명',
    type: 'product',
    isPremium: true,
    icon: '🎯',
  },
];

// 가격 플랜
export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: '무료 플랜',
    price: 0,
    period: 'month',
    maxUsage: 20,
    features: [
      '월 20회 콘텐츠 생성',
      '기본 템플릿 8개',
      '최근 10개 콘텐츠 저장',
      '일반 생성 속도',
      '커뮤니티 지원',
    ],
  },
  {
    id: 'premium',
    name: '프리미엄',
    price: 29000,
    period: 'month',
    maxUsage: -1,
    isPopular: true,
    features: [
      '무제한 콘텐츠 생성',
      '프리미엄 템플릿 16개',
      '전체 히스토리 영구 저장',
      '3배 빠른 생성 속도',
      '고급 AI 모델 (GPT-4)',
      '우선 고객 지원',
      '템플릿 커스터마이징',
      'API 접근 권한',
    ],
  },
];

// 네비게이션 메뉴
export const NAVIGATION_ITEMS = [
  { href: '/', label: '홈', icon: '🏠' },
  { href: '/dashboard', label: '대시보드', icon: '📊', requireAuth: true },
  { href: '/generate', label: '콘텐츠 생성', icon: '✨', requireAuth: true },
  { href: '/history', label: '내 콘텐츠', icon: '📚', requireAuth: true },
  { href: '/upgrade', label: '업그레이드', icon: '⭐', requireAuth: true },
] as const;

// 콘텐츠 타입별 정보
export const CONTENT_TYPE_INFO = {
  blog: {
    name: '블로그 포스트',
    description: 'SEO 최적화된 블로그 포스트를 자동 생성',
    icon: '📝',
    color: 'bg-blue-500',
  },
  social: {
    name: '소셜미디어',
    description: '인게이징한 소셜미디어 캡션 생성',
    icon: '📱',
    color: 'bg-pink-500',
  },
  email: {
    name: '이메일',
    description: '효과적인 마케팅 이메일 템플릿 생성',
    icon: '📧',
    color: 'bg-green-500',
  },
  product: {
    name: '상품 설명',
    description: '매력적인 상품 설명 자동 생성',
    icon: '🛒',
    color: 'bg-purple-500',
  },
} as const;

// 토스트 메시지 기본값
export const TOAST_MESSAGES = {
  success: {
    contentGenerated: '콘텐츠가 성공적으로 생성되었습니다!',
    contentSaved: '콘텐츠가 저장되었습니다.',
    loginSuccess: '로그인에 성공했습니다.',
    signupSuccess: '회원가입이 완료되었습니다.',
  },
  error: {
    contentFailed: '콘텐츠 생성에 실패했습니다.',
    usageLimitReached: '월 사용량을 초과했습니다. 프리미엄으로 업그레이드하세요.',
    loginFailed: '로그인에 실패했습니다.',
    networkError: '네트워크 오류가 발생했습니다.',
  },
  warning: {
    usageAlmostFull: '월 사용량이 거의 다 찼습니다.',
    premiumFeature: '프리미엄 전용 기능입니다.',
  },
  info: {
    comingSoon: '곧 출시 예정입니다.',
    featureInDevelopment: '기능 개발 중입니다.',
  },
} as const;

