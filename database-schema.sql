-- ========================================
-- Tamkeen Interview Platform
-- Database Schema - PostgreSQL / Supabase
-- ========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- Table: users
-- ========================================
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  city TEXT,
  job_field TEXT,
  experience_years INTEGER DEFAULT 0,
  education_level TEXT,
  linkedin_url TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Table: resume_analyses
-- ========================================
CREATE TABLE public.resume_analyses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT,
  overall_score INTEGER CHECK (overall_score BETWEEN 0 AND 100),
  ats_score INTEGER CHECK (ats_score BETWEEN 0 AND 100),
  content_score INTEGER CHECK (content_score BETWEEN 0 AND 100),
  format_score INTEGER CHECK (format_score BETWEEN 0 AND 100),
  strengths JSONB DEFAULT '[]',
  weaknesses JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  ats_improvements JSONB DEFAULT '[]',
  keywords_found JSONB DEFAULT '[]',
  keywords_missing JSONB DEFAULT '[]',
  raw_text TEXT,
  ai_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Table: interview_sessions
-- ========================================
CREATE TABLE public.interview_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  interview_type TEXT NOT NULL CHECK (interview_type IN (
    'hr', 'behavioral', 'technical', 'mixed', 'salary_negotiation'
  )),
  job_field TEXT,
  job_title TEXT,
  difficulty_level TEXT DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  total_questions INTEGER DEFAULT 0,
  answered_questions INTEGER DEFAULT 0,
  overall_score INTEGER,
  communication_score INTEGER,
  confidence_score INTEGER,
  professionalism_score INTEGER,
  technical_score INTEGER,
  ai_feedback TEXT,
  strengths JSONB DEFAULT '[]',
  weaknesses JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  duration_minutes INTEGER,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Table: interview_messages
-- ========================================
CREATE TABLE public.interview_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.interview_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('interviewer', 'candidate')),
  content TEXT NOT NULL,
  question_type TEXT,
  answer_score INTEGER CHECK (answer_score BETWEEN 0 AND 100),
  answer_feedback TEXT,
  answer_strengths JSONB DEFAULT '[]',
  answer_improvements JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Table: interview_questions
-- ========================================
CREATE TABLE public.interview_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN (
    'hr', 'behavioral', 'technical', 'situational', 'competency'
  )),
  job_field TEXT,
  question_ar TEXT NOT NULL,
  sample_answer_ar TEXT,
  tips_ar TEXT,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  tags JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Table: readiness_assessments
-- ========================================
CREATE TABLE public.readiness_assessments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  overall_score INTEGER CHECK (overall_score BETWEEN 0 AND 100),
  communication_score INTEGER CHECK (communication_score BETWEEN 0 AND 100),
  confidence_score INTEGER CHECK (confidence_score BETWEEN 0 AND 100),
  professionalism_score INTEGER CHECK (professionalism_score BETWEEN 0 AND 100),
  technical_score INTEGER CHECK (technical_score BETWEEN 0 AND 100),
  resume_score INTEGER CHECK (resume_score BETWEEN 0 AND 100),
  readiness_level TEXT,
  ai_analysis TEXT,
  improvement_plan JSONB DEFAULT '[]',
  calculated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Table: user_progress
-- ========================================
CREATE TABLE public.user_progress (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  interviews_count INTEGER DEFAULT 0,
  avg_score DECIMAL(5,2),
  practice_time_minutes INTEGER DEFAULT 0,
  questions_answered INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- ========================================
-- Table: notifications
-- ========================================
CREATE TABLE public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- Row Level Security (RLS)
-- ========================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.readiness_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "admins_select_all_users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- Resume analyses policies
CREATE POLICY "resume_analyses_own" ON public.resume_analyses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Interview sessions policies
CREATE POLICY "interview_sessions_own" ON public.interview_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Interview messages policies
CREATE POLICY "interview_messages_own" ON public.interview_messages
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Readiness assessments policies
CREATE POLICY "readiness_assessments_own" ON public.readiness_assessments
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User progress policies
CREATE POLICY "user_progress_own" ON public.user_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Notifications policies
CREATE POLICY "notifications_own" ON public.notifications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Interview questions are public read
CREATE POLICY "interview_questions_public_read" ON public.interview_questions
  FOR SELECT USING (TRUE);

-- ========================================
-- Function and Trigger: updated_at
-- ========================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ========================================
-- Function and Trigger: auto-create user row on signup
-- ========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- Seed: interview_questions
-- ========================================
INSERT INTO public.interview_questions
  (category, job_field, question_ar, sample_answer_ar, tips_ar, difficulty, tags)
VALUES

('hr', NULL,
 'Tell me about yourself',
 'I am [name], holding a [degree] in [field]. I worked at [company] for [period] where I achieved [key accomplishments]. I am passionate about [field] and always seek professional growth.',
 'Focus on professional skills not personal details. Keep it to two minutes. Start with your career.',
 'easy',
 '["hr","introduction","common"]'),

('hr', NULL,
 'What are your main strengths?',
 'Among my key strengths are: the ability to solve complex problems, work under pressure, and communicate effectively with cross-functional teams.',
 'Name 3 strengths and back each with a real example from your experience.',
 'easy',
 '["hr","strengths","common"]'),

('hr', NULL,
 'What is your biggest weakness?',
 'I used to find it difficult to delegate tasks, but I have worked on building trust in my team and now delegate much more effectively.',
 'Name a real weakness and show how you are actively improving it.',
 'medium',
 '["hr","weakness","common"]'),

('hr', NULL,
 'Why do you want to work at our company?',
 'I admire your company direction in [field] and the values you uphold. I want to join a team that believes in [goals] because it aligns with my professional ambitions.',
 'Research the company thoroughly before the interview. Mention their projects and achievements.',
 'medium',
 '["hr","motivation","common"]'),

('hr', NULL,
 'Where do you see yourself in 5 years?',
 'I aspire to be in a leadership position in [specialization], leading a team and contributing to the company long-term strategy.',
 'Be ambitious but realistic. Link your goals to the company growth.',
 'medium',
 '["hr","future","common"]'),

('hr', NULL,
 'What is your salary expectation?',
 'Based on my market research and [X] years of experience, I expect a salary in the range of [X] to [Y] SAR. Does that align with the budget for this role?',
 'Research average salaries in your field beforehand. Give a range not a single number.',
 'medium',
 '["hr","salary","negotiation"]'),

('behavioral', NULL,
 'Give me an example of a time you dealt with significant pressure at work.',
 'On project [description], deadlines were very tight. I focused on prioritizing tasks and organizing my time precisely, which led to completing the project on time with high quality.',
 'Use the STAR method: Situation, Task, Action, Result.',
 'medium',
 '["behavioral","pressure","STAR"]'),

('behavioral', NULL,
 'Tell me about a time you failed and how you handled it.',
 'In [situation], I made a decision that proved to be wrong. I learned from that mistake that [lesson learned] and applied that learning to improve my future performance.',
 'Show maturity in learning from mistakes. Do not blame others.',
 'medium',
 '["behavioral","failure","learning"]'),

('behavioral', NULL,
 'Give me an example of leading a team toward a difficult goal.',
 'On project [description], I led a team of [number] people to achieve [goal]. I organized weekly meetings, distributed tasks according to each person strengths, and we achieved [result].',
 'Focus on your leadership role and how you motivated the team.',
 'hard',
 '["behavioral","leadership","teamwork"]'),

('technical', 'Information Technology',
 'Explain the concept of a RESTful API.',
 'A RESTful API is an architectural pattern for designing web services that relies on HTTP. It uses verbs such as GET to retrieve data, POST to add it, PUT to update it, and DELETE to remove it.',
 'Mention its advantages and provide a practical example from your experience.',
 'medium',
 '["technical","API","programming"]'),

('technical', 'Information Technology',
 'What is the difference between SQL and NoSQL?',
 'SQL: relational databases with structured schemas, suited for structured data with complex relationships. NoSQL: non-relational flexible databases, better for large-scale or unstructured data.',
 'Give examples: MySQL for SQL, MongoDB for NoSQL.',
 'medium',
 '["technical","databases"]'),

('technical', 'Accounting and Finance',
 'Explain the cash flow statement and its importance.',
 'The cash flow statement shows sources and uses of cash over a specific period, divided into: operating activities, investing activities, and financing activities. It is a key indicator of a company liquidity.',
 'Link it to the balance sheet and the income statement.',
 'hard',
 '["technical","finance","accounting"]');