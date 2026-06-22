import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
}

// Singleton — prevents "Multiple GoTrueClient instances" warning in dev HMR
const globalKey = '__supabase_client__'
type G = typeof globalThis & { [globalKey]?: SupabaseClient }

function getClient(): SupabaseClient {
  const g = globalThis as G
  if (!g[globalKey]) {
    g[globalKey] = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return g[globalKey]!
}

export const supabase = getClient()

// Server-only admin client — only instantiated when SERVICE_ROLE_KEY is set
export function getSupabaseAdmin() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey || serviceKey === 'REPLACE_WITH_SERVICE_ROLE_KEY') {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set — required for admin operations')
  }
  return createClient(supabaseUrl, serviceKey)
}

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          city: string | null
          job_field: string | null
          experience_years: number
          education_level: string | null
          linkedin_url: string | null
          avatar_url: string | null
          role: 'user' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      resume_analyses: {
        Row: {
          id: string
          user_id: string
          file_name: string
          file_url: string | null
          overall_score: number | null
          ats_score: number | null
          content_score: number | null
          format_score: number | null
          strengths: string[]
          weaknesses: string[]
          recommendations: string[]
          ats_improvements: string[]
          keywords_found: string[]
          keywords_missing: string[]
          raw_text: string | null
          ai_summary: string | null
          created_at: string
        }
      }
      interview_sessions: {
        Row: {
          id: string
          user_id: string
          interview_type: string
          job_field: string | null
          job_title: string | null
          difficulty_level: string
          status: string
          total_questions: number
          answered_questions: number
          overall_score: number | null
          communication_score: number | null
          confidence_score: number | null
          professionalism_score: number | null
          technical_score: number | null
          ai_feedback: string | null
          strengths: string[]
          weaknesses: string[]
          recommendations: string[]
          duration_minutes: number | null
          started_at: string
          completed_at: string | null
          created_at: string
        }
      }
      interview_messages: {
        Row: {
          id: string
          session_id: string
          user_id: string
          role: 'interviewer' | 'candidate'
          content: string
          question_type: string | null
          answer_score: number | null
          answer_feedback: string | null
          answer_strengths: string[]
          answer_improvements: string[]
          created_at: string
        }
      }
    }
  }
}
