import { NextRequest, NextResponse } from 'next/server'
import { generateChat, generateJSON, SYSTEM_PROMPTS } from '@/lib/gemini'
import { INTERVIEW_TYPES, DIFFICULTY_LEVELS } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const { interviewType, jobField, jobTitle, difficulty, messages, action } = await req.json()

    if (action === 'finish') {
      return NextResponse.json({ finished: true })
    }

    const typeLabel = INTERVIEW_TYPES[interviewType as keyof typeof INTERVIEW_TYPES] || interviewType
    const diffLabel = DIFFICULTY_LEVELS[difficulty as keyof typeof DIFFICULTY_LEVELS] || 'متوسط'

    const systemPrompt = `${SYSTEM_PROMPTS.interviewer}

معلومات المقابلة:
- نوع المقابلة: ${typeLabel}
- المجال الوظيفي: ${jobField || 'عام'}
- المسمى الوظيفي: ${jobTitle || 'غير محدد'}
- مستوى الصعوبة: ${diffLabel}

تعليمات إضافية:
- اطرح أسئلة متنوعة تناسب النوع المحدد
- إذا كانت المقابلة ${
  interviewType === 'behavioral' ? 'سلوكية، فالتزم بصياغة "أعطني مثالاً على..."' :
  interviewType === 'technical' ? 'تقنية، فاطرح أسئلة تقنية متعلقة بالمجال' :
  'موارد بشرية، فاطرح أسئلة عن الخلفية والتحفيز والملاءمة الوظيفية'}
- المستوى: ${diffLabel === 'صعب' ? 'اطرح أسئلة تفصيلية ومتعمقة' : diffLabel === 'سهل' ? 'اطرح أسئلة مباشرة وبسيطة' : 'اطرح أسئلة متوسطة المستوى'}`

    // Build Gemini chat history (alternating user/model, skip system)
    const history: { role: 'user' | 'model'; parts: { text: string }[] }[] = messages.map(
      (m: { role: string; content: string }) => ({
        role: m.role === 'interviewer' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })
    )

    const userMessage = action === 'start' ? 'ابدأ المقابلة' : 'استمر'
    const message = await generateChat(systemPrompt, history, userMessage)

    let score: number | undefined
    let feedback: string | undefined

    if (action === 'continue' && messages.length >= 2) {
      const lastQuestion = messages[messages.length - 2]?.content
      const lastAnswer = messages[messages.length - 1]?.content

      if (lastQuestion && lastAnswer) {
        const evalRaw = await generateJSON(
          SYSTEM_PROMPTS.answerEvaluator,
          `السؤال: ${lastQuestion}\n\nالإجابة: ${lastAnswer}`
        )
        const evalData = JSON.parse(evalRaw)
        score = evalData.score
        feedback = evalData.feedback
      }
    }

    return NextResponse.json({ message, score, feedback })
  } catch (error) {
    console.error('Interview error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'فشل المقابلة' },
      { status: 500 }
    )
  }
}
