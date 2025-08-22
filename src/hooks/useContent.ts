'use client';

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'
import { useAuth } from './useAuth'

type GeneratedContent = Database['public']['Tables']['generated_contents']['Row']
type ContentTemplate = Database['public']['Tables']['content_templates']['Row']
type UsageLog = Database['public']['Tables']['usage_logs']['Row']

export function useContent() {
  const { user } = useAuth()
  const [contents, setContents] = useState<GeneratedContent[]>([])
  const [templates, setTemplates] = useState<ContentTemplate[]>([])
  const [loading, setLoading] = useState(false)

  // 사용자의 콘텐츠 가져오기
  const fetchContents = useCallback(async () => {
    console.log('fetchContents function called with user:', user?.id);
    
    if (!user) {
      console.log('fetchContents: No user, returning early');
      return;
    }

    console.log('fetchContents: Starting fetch for user:', user.id);
    setLoading(true);
    
    try {
      console.log('fetchContents: Executing Supabase query...');
      
      // 간단한 연결 테스트
      console.log('fetchContents: Testing connection...');
      
      try {
        const { data: testData, error: testError } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('id', user.id)
          .limit(1);
        
        if (testError) {
          console.error('Connection test failed:', testError);
          throw new Error(`연결 테스트 실패: ${testError.message}`);
        }
        
        console.log('fetchContents: Connection confirmed');
      } catch (testError) {
        console.error('Connection test error:', testError);
        throw new Error('Supabase 연결을 확인할 수 없습니다.');
      }
      
      const { data, error } = await supabase
        .from('generated_contents')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      console.log('fetchContents: Supabase response received:', { 
        hasData: !!data, 
        dataLength: data?.length || 0, 
        error: error?.message || null,
        errorCode: error?.code || null
      });

      if (error) {
        console.error('fetchContents: Supabase error:', error);
        throw error;
      }

      console.log('fetchContents: Successfully fetched contents:', data?.length || 0);
      if (data && data.length > 0) {
        console.log('fetchContents: First content item:', data[0]);
      }
      
      setContents(data || []);
    } catch (error) {
      console.error('fetchContents: Caught error:', error);
      setContents([]);
    } finally {
      console.log('fetchContents: Setting loading to false');
      setLoading(false);
    }
  }, [user]);

  // 템플릿 가져오기
  const fetchTemplates = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('content_templates')
        .select('*')
        .order('type', { ascending: true })

      if (error) throw error
      setTemplates(data || [])
    } catch (error) {
      console.error('Error fetching templates:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // 콘텐츠 생성
  const createContent = async (
    type: 'blog' | 'social' | 'email' | 'product',
    templateId: string,
    title: string,
    content: string,
    inputs: any
  ) => {
    if (!user) throw new Error('User not authenticated')

    console.log('createContent called with:', {
      type,
      templateId,
      title: title?.substring(0, 50) + '...',
      contentLength: content?.length || 0,
      userId: user.id
    });

    try {
      // Supabase 연결 상태 확인 (Context7 최신 권장사항 적용)
      console.log('Checking Supabase connection...');
      
      // 1단계: 세션 상태 확인
      console.log('Step 1: Checking session status...');
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session check failed:', sessionError);
        throw new Error(`세션 확인 실패: ${sessionError.message}`);
      }
      
      if (!session) {
        console.error('No active session found');
        throw new Error('활성 세션이 없습니다.');
      }
      
      console.log('Session confirmed:', !!session, 'User ID:', session.user.id);
      
      // 2단계: 간단한 연결 테스트
      console.log('Step 2: Testing database connection...');
      try {
        const { data: testData, error: testError } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('id', user.id)
          .limit(1);
        
        if (testError) {
          console.error('Connection test failed:', testError);
          throw new Error(`연결 테스트 실패: ${testError.message}`);
        }
        
        console.log('Database connection confirmed');
      } catch (testError) {
        console.error('Connection test error:', testError);
        throw new Error('데이터베이스 연결을 확인할 수 없습니다.');
      }

      // 1. 콘텐츠 저장
      console.log('Step 1: Inserting content into generated_contents table...');
      
      const insertData = {
        user_id: user.id,
        type,
        template_id: templateId,
        title,
        content,
        inputs
      };
      
      console.log('Insert data:', insertData);
      
      // Supabase 쿼리 실행
      console.log('Executing Supabase insert query...');
      
      const { data, error } = await supabase
        .from('generated_contents')
        .insert(insertData)
        .select()
        .single()

      console.log('Supabase response:', { data, error, hasData: !!data, hasError: !!error });

      if (error) {
        console.error('Supabase insert error:', error);
        throw new Error(`콘텐츠 저장 실패: ${error.message || '알 수 없는 오류'}`);
      }

      console.log('Content inserted successfully:', data);

      // 2. 사용량 로그 기록 (콘텐츠 생성 시점에 기록)
      console.log('Step 2: Inserting usage log...');
      
      const { error: usageError } = await supabase
        .from('usage_logs')
        .insert({
          user_id: user.id,
          content_type: type,
          template_id: templateId,
          created_at: new Date().toISOString()
        })

      if (usageError) {
        console.error('Usage log error:', usageError);
        // 사용량 로그 실패해도 콘텐츠는 저장됨
      } else {
        console.log('Usage log inserted successfully');
      }

      // 3. 로컬 상태 업데이트
      console.log('Step 3: Updating local state...');
      setContents(prev => [data, ...prev])

      console.log('Content created successfully:', { id: data.id, type, title });
      return data
    } catch (error) {
      console.error('Error creating content:', {
        error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        errorStack: error instanceof Error ? error.stack : 'No stack trace',
        errorType: error?.constructor?.name || 'Unknown',
        errorKeys: error ? Object.keys(error) : [],
        userId: user?.id,
        type,
        templateId,
        title: title?.substring(0, 50) + '...'
      });
      
      // 에러를 다시 throw하기 전에 더 구체적인 정보 제공
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(`콘텐츠 생성 중 알 수 없는 오류: ${JSON.stringify(error)}`);
      }
    }
  }

  // 콘텐츠 업데이트
  const updateContent = async (id: string, updates: Partial<GeneratedContent>) => {
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('generated_contents')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    // 로컬 상태 업데이트
    setContents(prev => 
      prev.map(content => 
        content.id === id ? { ...content, ...data } : content
      )
    )

    return data
  }

  // 콘텐츠 삭제
  const deleteContent = async (id: string) => {
    if (!user) throw new Error('User not authenticated')

    const { error } = await supabase
      .from('generated_contents')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw error

    // 로컬 상태 업데이트
    setContents(prev => prev.filter(content => content.id !== id))
  }

  // 특정 타입의 콘텐츠 가져오기
  const getContentsByType = (type: 'blog' | 'social' | 'email' | 'product') => {
    return contents.filter(content => content.type === type)
  }

  // 최근 콘텐츠 가져오기
  const getRecentContents = (limit: number = 5) => {
    return contents.slice(0, limit)
  }

  // 사용량 통계 가져오기
  const getUsageStats = async () => {
    if (!user) return null

    try {
      const { data, error } = await supabase
        .from('usage_logs')
        .select('content_type, created_at')
        .eq('user_id', user.id)
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // 최근 30일

      if (error) throw error

      // 타입별 사용량 집계
      const stats = data?.reduce((acc, log) => {
        acc[log.content_type] = (acc[log.content_type] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      return stats
    } catch (error) {
      console.error('Error fetching usage stats:', error)
      return null
    }
  }

  useEffect(() => {
    console.log('useContent useEffect triggered:', { 
      hasUser: !!user, 
      userId: user?.id, 
      fetchContentsExists: !!fetchContents
    });
    
    if (user && contents.length === 0 && !loading) {
      console.log('useContent: User detected, fetching contents...', user.id);
      fetchContents();
    } else if (!user) {
      console.log('useContent: No user, clearing contents');
      setContents([]);
    }
  }, [user?.id, contents.length, loading, fetchContents]);

  useEffect(() => {
    console.log('useContent: Fetching templates...');
    fetchTemplates();
  }, [fetchTemplates]); // fetchTemplates를 의존성에 추가

  return {
    contents,
    templates,
    loading,
    fetchContents,
    fetchTemplates,
    createContent,
    updateContent,
    deleteContent,
    getContentsByType,
    getRecentContents,
    getUsageStats
  }
}
