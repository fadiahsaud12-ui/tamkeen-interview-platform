import { NextRequest, NextResponse } from 'next/server'
import { generateJSON } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    const conversationText = messages
      .map((m: { role: string; content: string }) =>
        `${m.role === 'interviewer' ? 'المحاور' : 'المرشح'}: ${m.content}`
      )
      .join('\n\n')

    const systemPrompt = `أنت خبير في تقييم أداء المرشحين في المقابلات الوظيفية. قيّم الأداء الكامل في هذه المقابلة.

قدم التقييم بصيغة JSON فقط:
{
  "overall_score": number (0-100),
  "communication_score": number (0-100),
  "confidence_score": number (0-100),
  "professionalism_score": number (0-100),
  "technical_score": number (0-100),
  "ai_feedback": string (تحليل شامل باللغة العربية، 3-4 جمل),
  "strengths": string[] (3-4 نقاط قوة محددة),
  "weaknesses": string[] (3-4 مجالات تحتاج تحسيناً),
  "recommendations": string[] (3-4 توصيات عملية قابلة للتطبيق)
}

معايير التقييم:
- overall_score: متوسط مرجح لجميع المعايير
- communication_score: وضوح الإجابات ومنطقيتها وتنظيمها
- confidence_score: الثقة الظاهرة في الإجابات وعدم التردد
- professionalism_score: اللغة المستخدمة والمظهر المهني
- technical_score: عمق المعرفة التخصصية والدقة التقنية`

    const raw = await generateJSON(systemPrompt, `قيّم هذه المقابلة:\n\n${conversationText}`)
    const result = JSON.parse(raw)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Complete interview error:', error)
    return NextResponse.json(
      {
        overall_score: 70,
        communication_score: 70,
        confidence_score: 70,
        professionalism_score: 70,
        technical_score: 70,
        ai_feedback: 'تم إنهاء المقابلة. حدث خطأ في التقييم التفصيلي.',
        strengths: ['شارك في المقابلة كاملاً'],
        weaknesses: ['يحتاج مزيداً من التدريب'],
        recommendations: ['استمر في التدريب المنتظم'],
      },
      { status: 200 }
    )
  }
}
