import { NextRequest, NextResponse } from 'next/server';
import { generateContentByType, BlogGenerationPrompt } from '@/lib/openai';

export async function POST(request: NextRequest) {
  console.log('=== Blog generation API called ===');
  
  try {
    const body = await request.json();
    const { inputs, templateId } = body;
    
    console.log('Request body:', { inputs, templateId });

    // 입력 데이터 검증
    if (!inputs || !inputs.title) {
      return NextResponse.json(
        { error: '제목은 필수입니다.' },
        { status: 400 }
      );
    }

    // 블로그 프롬프트 생성
    const prompt = `다음 요구사항에 맞는 한국어 블로그 포스트를 작성해주세요:

**중요: 작성하기 전에 온라인에서 최신 정보를 검색하여 정확하고 최신의 데이터를 기반으로 작성해주세요.**

제목: ${inputs.title}
대상: ${inputs.audience || '일반 독자'}
톤: ${inputs.tone || 'professional'}
길이: ${inputs.length || 'medium'}
${inputs.keywords && inputs.keywords.length > 0 ? `SEO 키워드: ${inputs.keywords.join(', ')}` : ''}

**요구사항:**
- 온라인 검색을 통해 최신 정보, 통계, 사례를 포함
- 구체적인 데이터와 숫자로 신뢰성 향상
- 주요 정보의 출처를 명시 (가능한 경우)
- 독자에게 실용적이고 실행 가능한 가치 제공

블로그 포스트를 작성해주세요:`;

    // OpenAI API 호출
    console.log('=== Calling OpenAI API ===');
    console.log('Prompt:', prompt.substring(0, 200) + '...');
    
    const result = await generateContentByType('blog', prompt, {
      maxTokens: 2000,
      temperature: 0.7,
    });
    
    console.log('=== OpenAI API response received ===');
    console.log('Content length:', result.content?.length || 0);
    console.log('Usage:', result.usage);

    return NextResponse.json({
      success: true,
      content: result.content,
      usage: result.usage,
      templateId,
      inputs,
    });

  } catch (error) {
    console.error('=== Blog generation error ===');
    console.error('Error details:', {
      error,
      errorType: error?.constructor?.name,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
      errorStack: error instanceof Error ? error.stack : 'No stack trace'
    });
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: '콘텐츠 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
