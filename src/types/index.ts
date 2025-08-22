// 사용자 관련 타입 (Supabase와 호환)
export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'premium';
  usage_count: number;
  max_usage: number;
  created_at: string;
  updated_at: string;
  avatar_url?: string | null;
}

// 콘텐츠 타입
export type ContentType = 'blog' | 'social' | 'email' | 'product';

export interface ContentTemplate {
  id: string;
  name: string;
  description: string;
  type: ContentType;
  isPremium: boolean;
  icon: string;
}

// 콘텐츠 생성 요청
export interface ContentRequest {
  type: ContentType;
  templateId: string;
  inputs: Record<string, unknown>;
}

// 생성된 콘텐츠 (Supabase와 호환)
export interface GeneratedContent {
  id: string;
  user_id: string;
  type: ContentType;
  template_id: string | null;
  title: string;
  content: string;
  inputs: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// 블로그 포스트 입력
export interface BlogInputs {
  title: string;
  keywords: string[];
  tone: 'professional' | 'casual' | 'friendly' | 'formal';
  length: 'short' | 'medium' | 'long';
  audience: string;
}

// 소셜미디어 입력
export interface SocialInputs {
  topic: string;
  platform: 'instagram' | 'twitter' | 'facebook' | 'linkedin';
  mood: 'engaging' | 'informative' | 'funny' | 'inspirational';
  hashtags: boolean;
  length: number;
}

// 이메일 입력
export interface EmailInputs {
  purpose: 'marketing' | 'newsletter' | 'announcement' | 'personal';
  audience: string;
  tone: 'professional' | 'friendly' | 'urgent' | 'casual';
  subjectLine: string;
  mainMessage: string;
}

// 상품 설명 입력
export interface ProductInputs {
  productName: string;
  category: string;
  features: string[];
  targetAudience: string;
  tone: 'persuasive' | 'informative' | 'luxury' | 'friendly';
  length: 'short' | 'medium' | 'detailed';
}

// UI 상태
export interface LoadingState {
  isLoading: boolean;
  message?: string;
}

export interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

// 플랜 정보
export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: 'month' | 'year';
  features: string[];
  isPopular?: boolean;
  maxUsage: number;
}

