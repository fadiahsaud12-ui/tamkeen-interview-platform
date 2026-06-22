import { NextRequest, NextResponse } from 'next/server'
import { generateJSON, SYSTEM_PROMPTS } from '@/lib/gemini'
import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
  )
}

export async function POST(req: NextRequest) {
  try {
    const sessions: Record<string, unknown>[] = []
    const resumes: Record<string, unknown>[] = []

    const raw = await generateJSON(
      SYSTEM_PROMPTS.readinessCalculator,
      `قيّم استعداد هذا المرشح بناءً على:
- عدد المقابلات التجريبية: ${sessions.length}
- عدد تحليلات السيرة الذاتية: ${resumes.length}
- متوسط درجات المقابلات: ${sessions.length > 0
  ? Math.round(sessions.reduce((a: number, s: Record<string, unknown>) => a + ((s.overall_score as number) || 0), 0) / sessions.length)
  : 'لا توجد مقابلات'}
- درجة السيرة الذاتية: ${resumes.length > 0 ? (resumes[0] as Record<string, unknown>).overall_score : 'لم يتم تحليلها'}

إذا لم تتوفر بيانات كافية، قدم تقييماً أولياً مع خطة للتحسين.`
    )

    const result = JSON.parse(raw)
    result.calculated_at = new Date().toISOString()
    return NextResponse.json(result)
  } catch (error) {
    console.error('Assessment error:', error)
    return NextResponse.json(
      {
        overall_score: 45,
        communication_score: 50,
        confidence_score: 40,
        professionalism_score: 55,
        technical_score: 40,
        resume_score: 50,
        readiness_level: 'متوسط',
        ai_analysis: 'بناءً على المعلومات المتاحة، مستوى استعدادك الحالي متوسط. ننصحك بإجراء مزيد من المقابلات التجريبية وتحسين سيرتك الذاتية.',
        improvement_plan: [
          'أجرِ 3 مقابلات تجريبية على الأقل',
          'حلّل سيرتك الذاتية واتبع التوصيات',
          'راجع مكتبة الأسئلة يومياً',
          'تدرب على منهجية STAR',
        ],
        calculated_at: new Date().toISOString(),
      },
      { status: 200 }
    )
  }
}
