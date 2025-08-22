'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function DebugPage() {
  const [authUsers, setAuthUsers] = useState<any[]>([])
  const [userProfiles, setUserProfiles] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkData()
  }, [])

  const checkData = async () => {
    try {
      console.log('🔍 Checking current session...')
      
      // 현재 세션 확인
      const { data: session, error: sessionError } = await supabase.auth.getSession()
      console.log('📱 Current session:', session, sessionError)
      setCurrentUser(session?.session?.user || null)

      // user_profiles 테이블 확인
      console.log('🔍 Checking user_profiles...')
      const { data: profiles, error: profilesError } = await supabase
        .from('user_profiles')
        .select('*')
      
      console.log('👤 User profiles:', profiles, profilesError)
      setUserProfiles(profiles || [])

      // auth.users는 직접 접근 불가하지만 현재 유저 정보로 확인
      if (session?.session?.user) {
        console.log('🔑 Current auth user:', session.session.user)
      }

    } catch (error) {
      console.error('❌ Debug error:', error)
    } finally {
      setLoading(false)
    }
  }

  const createTestProfile = async () => {
    if (!currentUser) {
      alert('로그인이 필요합니다!')
      return
    }

    try {
      console.log('🚀 Creating test profile for user:', currentUser.id)
      
      const { data, error } = await supabase
        .from('user_profiles')
        .insert([{
          id: currentUser.id,
          email: currentUser.email,
          name: currentUser.user_metadata?.name || 'Test User',
          plan: 'free',
          usage_count: 0,
          is_premium: false
        }])
        .select()
        .single()

      if (error) {
        console.error('❌ Profile creation error:', error)
        alert(`프로필 생성 실패: ${error.message}`)
      } else {
        console.log('✅ Profile created:', data)
        alert('프로필이 성공적으로 생성되었습니다!')
        checkData() // 다시 확인
      }
    } catch (err) {
      console.error('❌ Unexpected error:', err)
      alert(`예상치 못한 오류: ${err}`)
    }
  }

  if (loading) return <div className="p-8">로딩 중...</div>

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">🔍 Supabase 데이터베이스 디버그</h1>
      
      <div className="space-y-6">
        {/* 현재 세션 정보 */}
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">📱 현재 세션</h2>
          {currentUser ? (
            <div>
              <p><strong>User ID:</strong> {currentUser.id}</p>
              <p><strong>Email:</strong> {currentUser.email}</p>
              <p><strong>Email Confirmed:</strong> {currentUser.email_confirmed_at ? '✅' : '❌'}</p>
              <p><strong>Created At:</strong> {currentUser.created_at}</p>
            </div>
          ) : (
            <p>로그인되지 않음</p>
          )}
        </div>

        {/* User Profiles 테이블 */}
        <div className="bg-blue-100 p-4 rounded">
          <h2 className="text-lg font-semibold mb-2">👤 User Profiles ({userProfiles.length}개)</h2>
          {userProfiles.length > 0 ? (
            <div className="space-y-2">
              {userProfiles.map((profile, index) => (
                <div key={profile.id} className="bg-white p-3 rounded border">
                  <p><strong>ID:</strong> {profile.id}</p>
                  <p><strong>Email:</strong> {profile.email}</p>
                  <p><strong>Name:</strong> {profile.name}</p>
                  <p><strong>Plan:</strong> {profile.plan}</p>
                  <p><strong>Usage:</strong> {profile.usage_count}</p>
                </div>
              ))}
            </div>
          ) : (
            <p>프로필이 없습니다.</p>
          )}
        </div>

        {/* 액션 버튼들 */}
        <div className="space-x-4">
          <button 
            onClick={checkData}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            🔄 데이터 새로고침
          </button>
          
          {currentUser && (
            <button 
              onClick={createTestProfile}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              ➕ 테스트 프로필 생성
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
