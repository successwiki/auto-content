'use client';

import React from 'react';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button } from '@/components/ui';
import { CONTENT_TYPE_INFO } from '@/constants';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const GeneratePage: React.FC = () => {
  const router = useRouter();
  const { user, profile } = useAuth();

  const handleGenerateContent = (type: keyof typeof CONTENT_TYPE_INFO) => {
    if (!user) {
      router.push('/auth');
      return;
    }
    
    router.push(`/generate/${type}`);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">콘텐츠 생성</h1>
          <p className="text-gray-600">AI가 다양한 유형의 콘텐츠를 생성해드립니다.</p>
          
          {profile && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                현재 사용량: <span className="font-semibold">{profile.usage_count}/{profile.max_usage === -1 ? '무제한' : profile.max_usage}</span> 
                ({profile.plan} 플랜)
              </p>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  onClick={() => handleGenerateContent(key as keyof typeof CONTENT_TYPE_INFO)}
                >
                  생성하기
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default GeneratePage;