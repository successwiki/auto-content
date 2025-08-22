import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    'https://blnevbarpjaagyxvqgbh.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsbmV2YmFycGphYWd5eHZxZ2JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzODc1MTUsImV4cCI6MjA3MDk2MzUxNX0.8ZQyQ-8_dlRN-lsTo48BHHc5-LohGZK2bGlVvUEDdFw',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}
