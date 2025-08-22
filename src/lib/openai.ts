// OpenAI API 연동을 위한 서비스 함수들
import OpenAI from 'openai';

// OpenAI 클라이언트 초기화
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '', // 서버사이드에서만 사용
  dangerouslyAllowBrowser: true, // 로컬 개발 환경용
});

export interface BlogGenerationPrompt {
  title: string;
  keywords: string[];
  tone: 'professional' | 'casual' | 'friendly' | 'formal';
  length: 'short' | 'medium' | 'long';
  audience: string;
}

export interface OpenAIGenerationRequest {
  prompt: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

export interface OpenAIGenerationResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// 기본 설정
export const DEFAULT_CONFIG = {
  model: 'gpt-4o-mini', // 최신 모델 사용
  maxTokens: 2000,
  temperature: 0.7,
};

// 블로그 포스트 생성을 위한 시스템 프롬프트
const BLOG_SYSTEM_PROMPT = `당신은 전문적인 한국어 블로그 작성자입니다. 

**중요: 작성하기 전에 온라인에서 최신 정보를 검색하여 정확하고 최신의 데이터를 기반으로 블로그 포스트를 작성해주세요.**

다음 지침을 따라 고품질의 블로그 포스트를 작성해주세요:

1. **웹 검색 필수**: 주제와 관련된 최신 정보, 통계, 사례를 온라인에서 검색하여 포함
2. 마크다운 형식으로 작성
3. 제목은 H1(#)으로 시작
4. 적절한 소제목(H2, H3) 사용ㅇㅇ
5. 키워드를 자연스럽게 포함
6. **최신 데이터 기반**: 통계, 연구 결과, 시장 동향 등 구체적인 데이터 포함
7. 독자에게 실용적인 가치 제공
8. 결론에서 행동 유도
9. SEO 친화적인 구조
10. 읽기 쉽고 매력적인 문체
11. **출처 인용**: 주요 정보의 출처를 명시 (가능한 경우)`;

// 블로그 포스트 생성을 위한 프롬프트 생성
export function generateBlogPrompt(inputs: BlogGenerationPrompt): string {
  const { title, keywords, tone, length, audience } = inputs;
  
  const toneDescription = {
    professional: '전문적이고 신뢰감 있는',
    casual: '친근하고 편안한',
    friendly: '따뜻하고 친절한',
    formal: '격식있고 공식적인'
  }[tone];

  const lengthDescription = {
    short: '500-800자 정도의 간결하고 핵심적인',
    medium: '800-1500자 정도의 균형잡힌',
    long: '1500-3000자 정도의 상세하고 포괄적인'
  }[length];

  const audienceText = audience ? `${audience}를 대상으로 한 ` : '';
  const keywordsText = keywords.length > 0 ? `키워드: ${keywords.join(', ')}` : '';

  return `다음 요구사항에 맞는 한국어 블로그 포스트를 작성해주세요:

제목: ${title}
대상: ${audienceText}독자
톤: ${toneDescription}
길이: ${lengthDescription}
${keywordsText ? `SEO 키워드: ${keywordsText}` : ''}

블로그 포스트를 작성해주세요:`;
}

// OpenAI API 호출 (스트리밍 지원)
export async function generateContentWithOpenAI(
  request: OpenAIGenerationRequest
): Promise<OpenAIGenerationResponse> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다. 환경변수 OPENAI_API_KEY를 확인해주세요.');
  }

  try {
    const completion = await openai.chat.completions.create({
      model: request.model || DEFAULT_CONFIG.model,
      messages: [
        { role: 'system', content: BLOG_SYSTEM_PROMPT },
        { role: 'user', content: request.prompt }
      ],
      max_tokens: request.maxTokens || DEFAULT_CONFIG.maxTokens,
      temperature: request.temperature || DEFAULT_CONFIG.temperature,
      stream: false, // 일반 응답
    });

    const content = completion.choices[0]?.message?.content || '';
    const usage = completion.usage;

    return {
      content,
      usage: usage ? {
        promptTokens: usage.prompt_tokens,
        completionTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
      } : undefined
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error(handleOpenAIError(error));
  }
}

// 스트리밍 응답을 위한 함수
export async function* generateContentStreamWithOpenAI(
  request: OpenAIGenerationRequest
): AsyncGenerator<string, void, unknown> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다. 환경변수 OPENAI_API_KEY를 확인해주세요.');
  }

  try {
    const stream = await openai.chat.completions.create({
      model: request.model || DEFAULT_CONFIG.model,
      messages: [
        { role: 'system', content: BLOG_SYSTEM_PROMPT },
        { role: 'user', content: request.prompt }
      ],
      max_tokens: request.maxTokens || DEFAULT_CONFIG.maxTokens,
      temperature: request.temperature || DEFAULT_CONFIG.temperature,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        yield content;
      }
    }
  } catch (error) {
    console.error('OpenAI Streaming Error:', error);
    throw new Error(handleOpenAIError(error));
  }
}

// 다른 콘텐츠 타입을 위한 시스템 프롬프트들
export const CONTENT_PROMPTS = {
  social: `당신은 소셜미디어 마케팅 전문가입니다. 매력적이고 참여를 유도하는 소셜미디어 콘텐츠를 작성해주세요:
- 간결하고 임팩트 있는 메시지
- 해시태그 포함
- 이모지 적절히 사용
- 참여 유도 문구 포함`,

  email: `당신은 이메일 마케팅 전문가입니다. 효과적인 이메일 콘텐츠를 작성해주세요:
- 매력적인 제목
- 개인화된 인사말
- 명확한 행동 유도
- 전문적이면서도 친근한 톤`,

  product: `당신은 제품 마케팅 전문가입니다. 제품을 효과적으로 소개하는 콘텐츠를 작성해주세요:
- 제품의 핵심 가치 강조
- 고객 혜택 중심 설명
- 구매 욕구를 자극하는 문구
- 신뢰감을 주는 정보 포함`
};

// 콘텐츠 타입별 생성 함수
export async function generateContentByType(
  type: 'blog' | 'social' | 'email' | 'product',
  prompt: string,
  options: Partial<OpenAIGenerationRequest> = {}
): Promise<OpenAIGenerationResponse> {
  const systemPrompt = type === 'blog' ? BLOG_SYSTEM_PROMPT : CONTENT_PROMPTS[type];
  
  try {
    const completion = await openai.chat.completions.create({
      model: options.model || DEFAULT_CONFIG.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      max_tokens: options.maxTokens || DEFAULT_CONFIG.maxTokens,
      temperature: options.temperature || DEFAULT_CONFIG.temperature,
    });

    const content = completion.choices[0]?.message?.content || '';
    const usage = completion.usage;

    return {
      content,
      usage: usage ? {
        promptTokens: usage.prompt_tokens,
        completionTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
      } : undefined
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error(handleOpenAIError(error));
  }
}

// 에러 처리
export function handleOpenAIError(error: unknown): string {
  const errorObj = error as { status?: number; code?: string; message?: string };
  
  if (errorObj?.status === 401) {
    return 'OpenAI API 키가 유효하지 않습니다.';
  } else if (errorObj?.status === 429) {
    return 'API 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.';
  } else if (errorObj?.status === 500) {
    return 'OpenAI 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
  } else if (errorObj?.code === 'insufficient_quota') {
    return 'OpenAI API 할당량이 부족합니다. 결제 정보를 확인해주세요.';
  } else if (errorObj?.code === 'model_not_found') {
    return '요청한 모델을 찾을 수 없습니다.';
  } else {
    return errorObj?.message || '콘텐츠 생성 중 오류가 발생했습니다.';
  }
}

// API 키 검증 함수
export async function validateOpenAIKey(): Promise<boolean> {
  try {
    await openai.models.list();
    return true;
  } catch (error) {
    return false;
  }
}