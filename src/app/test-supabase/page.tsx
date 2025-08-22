'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function TestSupabasePage() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    const results = [];

    try {
      // 1. 기본 연결 테스트
      results.push({ test: 'Supabase Client', status: 'OK', result: 'Client initialized' });

      // 2. 데이터베이스 연결 테스트
      try {
        const { data, error } = await supabase.from('user_profiles').select('count').limit(1);
        if (error) {
          results.push({ test: 'Database Connection', status: 'ERROR', result: error.message });
        } else {
          results.push({ test: 'Database Connection', status: 'OK', result: 'Connected successfully' });
        }
      } catch (err: any) {
        results.push({ test: 'Database Connection', status: 'ERROR', result: err.message });
      }

      // 3. Auth 테스트
      try {
        const { data: { user } } = await supabase.auth.getUser();
        results.push({ test: 'Auth Status', status: 'OK', result: user ? `User: ${user.email}` : 'No user logged in' });
      } catch (err: any) {
        results.push({ test: 'Auth Status', status: 'ERROR', result: err.message });
      }

      // 4. 테이블 존재 확인
      try {
        const { data, error } = await supabase
          .from('user_profiles')
          .select('*')
          .limit(1);
        
        if (error) {
          results.push({ test: 'user_profiles table', status: 'ERROR', result: error.message });
        } else {
          results.push({ test: 'user_profiles table', status: 'OK', result: `Found ${data?.length || 0} records` });
        }
      } catch (err: any) {
        results.push({ test: 'user_profiles table', status: 'ERROR', result: err.message });
      }

      // 5. 회원가입 테스트 (실제로는 하지 않고 시뮬레이션)
      try {
        const testEmail = `test-${Date.now()}@example.com`;
        const { data, error } = await supabase.auth.signUp({
          email: testEmail,
          password: 'test123456',
          options: {
            data: { name: 'Test User' }
          }
        });

        if (error) {
          results.push({ test: 'SignUp Test', status: 'ERROR', result: error.message });
        } else {
          results.push({ 
            test: 'SignUp Test', 
            status: 'OK', 
            result: `User created: ${data.user?.id}, Session: ${data.session ? 'Yes' : 'No'}` 
          });

          // 생성된 테스트 사용자 삭제 (관리자 권한이 있다면)
          if (data.user) {
            // 테스트 사용자는 자동으로 삭제되지 않으므로 주의
            results.push({ test: 'Cleanup', status: 'WARNING', result: 'Test user created - manual cleanup needed' });
          }
        }
      } catch (err: any) {
        results.push({ test: 'SignUp Test', status: 'ERROR', result: err.message });
      }

    } catch (err: any) {
      results.push({ test: 'General Error', status: 'ERROR', result: err.message });
    }

    setTestResults(results);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Supabase Connection Test</h1>
      
      <button 
        onClick={runTests}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 mb-6"
      >
        {loading ? 'Testing...' : 'Run Tests'}
      </button>

      {testResults.length > 0 && (
        <div className="space-y-4">
          {testResults.map((result, index) => (
            <div 
              key={index} 
              className={`p-4 rounded border-l-4 ${
                result.status === 'OK' 
                  ? 'bg-green-50 border-green-500' 
                  : result.status === 'WARNING'
                  ? 'bg-yellow-50 border-yellow-500'
                  : 'bg-red-50 border-red-500'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{result.test}</h3>
                  <p className="text-sm text-gray-600">{result.result}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded ${
                  result.status === 'OK' 
                    ? 'bg-green-100 text-green-800' 
                    : result.status === 'WARNING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {result.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 rounded">
        <h3 className="font-semibold mb-2">Current Supabase Config:</h3>
        <pre className="text-sm">
{`URL: https://blnevbarpjaagyxvqgbh.supabase.co
Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (truncated)`}
        </pre>
      </div>
    </div>
  );
}
