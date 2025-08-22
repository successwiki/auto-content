'use client';

import React from 'react';
import { Layout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';

const SocialGeneratorPage: React.FC = () => {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">소셜미디어 포스트 생성</h1>
          <p className="text-gray-600">AI가 매력적인 소셜미디어 콘텐츠를 생성해드립니다.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>🚧 개발 중</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              소셜미디어 포스트 생성 기능은 현재 개발 중입니다. 곧 출시 예정입니다!
            </p>
            <Button variant="outline" onClick={() => window.history.back()}>
              돌아가기
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SocialGeneratorPage;