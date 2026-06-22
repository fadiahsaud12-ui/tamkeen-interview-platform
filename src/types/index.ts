export interface User {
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

export interface ResumeAnalysis {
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

export interface InterviewSession {
  id: string
  user_id: string
  interview_type: 'hr' | 'behavioral' | 'technical' | 'mixed' | 'salary_negotiation'
  job_field: string | null
  job_title: string | null
  difficulty_level: 'easy' | 'medium' | 'hard'
  status: 'active' | 'completed' | 'abandoned'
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

export interface InterviewMessage {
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

export interface ReadinessAssessment {
  id: string
  user_id: string
  overall_score: number | null
  communication_score: number | null
  confidence_score: number | null
  professionalism_score: number | null
  technical_score: number | null
  resume_score: number | null
  readiness_level: string | null
  ai_analysis: string | null
  improvement_plan: string[]
  calculated_at: string
}

export interface DashboardStats {
  total_interviews: number
  avg_score: number
  total_resumes: number
  readiness_score: number
  recent_sessions: InterviewSession[]
  progress_trend: { date: string; score: number }[]
}
