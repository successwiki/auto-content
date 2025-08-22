import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    'https://blnevbarpjaagyxvqgbh.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsbmV2YmFycGphYWd5eHZxZ2JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzODc1MTUsImV4cCI6MjA3MDk2MzUxNX0.8ZQyQ-8_dlRN-lsTo48BHHc5-LohGZK2bGlVvUEDdFw',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 🔥 핵심: 세션 새로고침
  await supabase.auth.getUser()

  return supabaseResponse
}
