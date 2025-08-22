import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://blnevbarpjaagyxvqgbh.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsbmV2YmFycGphYWd5eHZxZ2JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzODc1MTUsImV4cCI6MjA3MDk2MzUxNX0.8ZQyQ-8_dlRN-lsTo48BHHc5-LohGZK2bGlVvUEDdFw'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  },
  global: {
    headers: {
      'X-Client-Info': 'auto-content'
    }
  },
  db: {
    schema: 'public'
  }
})

// 데이터베이스 타입 정의
export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          name: string
          email: string
          plan: 'free' | 'premium'
          usage_count: number
          max_usage: number
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          email: string
          plan?: 'free' | 'premium'
          usage_count?: number
          max_usage?: number
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          plan?: 'free' | 'premium'
          usage_count?: number
          max_usage?: number
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      content_templates: {
        Row: {
          id: string
          name: string
          description: string
          type: 'blog' | 'social' | 'email' | 'product'
          is_premium: boolean
          icon: string
          created_at: string
        }
        Insert: {
          id: string
          name: string
          description: string
          type: 'blog' | 'social' | 'email' | 'product'
          is_premium?: boolean
          icon: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          type?: 'blog' | 'social' | 'email' | 'product'
          is_premium?: boolean
          icon?: string
          created_at?: string
        }
      }
      generated_contents: {
        Row: {
          id: string
          user_id: string
          type: 'blog' | 'social' | 'email' | 'product'
          template_id: string | null
          title: string
          content: string
          inputs: Record<string, unknown>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'blog' | 'social' | 'email' | 'product'
          template_id?: string | null
          title: string
          content: string
          inputs?: Record<string, unknown>
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'blog' | 'social' | 'email' | 'product'
          template_id?: string | null
          title?: string
          content?: string
          inputs?: Record<string, unknown>
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan: 'free' | 'premium'
          status: 'active' | 'cancelled' | 'expired'
          started_at: string
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan: 'free' | 'premium'
          status?: 'active' | 'cancelled' | 'expired'
          started_at?: string
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          plan?: 'free' | 'premium'
          status?: 'active' | 'cancelled' | 'expired'
          started_at?: string
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      usage_logs: {
        Row: {
          id: string
          user_id: string
          content_type: 'blog' | 'social' | 'email' | 'product'
          template_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content_type: 'blog' | 'social' | 'email' | 'product'
          template_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content_type?: 'blog' | 'social' | 'email' | 'product'
          template_id?: string | null
          created_at?: string
        }
      }
    }
  }
}
