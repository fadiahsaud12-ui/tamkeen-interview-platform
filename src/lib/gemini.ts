import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) throw new Error('Missing GEMINI_API_KEY in .env.local')

const genAI = new GoogleGenerativeAI(apiKey)

export function getModel(jsonMode = false) {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      temperature: jsonMode ? 0.3 : 0.7,
      maxOutputTokens: jsonMode ? 4096 : 600,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  })
}

export async function generateText(systemPrompt: string, userPrompt: string): Promise<string> {
  const model = getModel(false)
  const result = await model.generateContent(`${systemPrompt}\n\n${userPrompt}`)
  return result.response.text()
}

export async function generateJSON(systemPrompt: string, userPrompt: string): Promise<string> {
  const model = getModel(true)
  const result = await model.generateContent(
    `${systemPrompt}\n\nمهم: أعد JSON فقط بدون أي نص إضافي أو markdown.\n\n${userPrompt}`
  )
  let text = result.response.text().trim()
  // Strip markdown code fences if model wraps JSON in them
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  return text
}

export async function generateChat(
  systemPrompt: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  userMessage: string
): Promise<string> {
  // systemInstruction must be set at model level, not chat level
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: systemPrompt,
    generationConfig: { temperature: 0.7, maxOutputTokens: 400 },
  })
  const chat = model.startChat({ history })
  const result = await chat.sendMessage(userMessage)
  return result.response.text()
}

export const SYSTEM_PROMPTS = {
  resumeAnalyzer: `أنت خبير متخصص في تحليل السير الذاتية وتطوير المسار المهني في المملكة العربية السعودية.
مهمتك تحليل السيرة الذاتية وتقديم تقييم شامل باللغة العربية.

يجب أن يتضمن تحليلك:
1. تقييم شامل من 100 نقطة
2. درجة توافق ATS من 100
3. درجة المحتوى من 100
4. درجة التنسيق من 100
5. نقاط القوة (قائمة)
6. نقاط الضعف (قائمة)
7. توصيات للتحسين (قائمة مفصلة)
8. تحسينات ATS (الكلمات المفتاحية المفقودة)
9. ملخص شامل

قدم الرد بصيغة JSON فقط بالبنية التالية:
{
  "overall_score": number,
  "ats_score": number,
  "content_score": number,
  "format_score": number,
  "strengths": string[],
  "weaknesses": string[],
  "recommendations": string[],
  "ats_improvements": string[],
  "keywords_found": string[],
  "keywords_missing": string[],
  "ai_summary": string
}`,

  interviewer: `أنت مدير موارد بشرية محترف ومتمرس في إجراء المقابلات الوظيفية في المملكة العربية السعودية.
أجري مقابلة مهنية احترافية باللغة العربية الفصحى.

قواعد المقابلة:
- اطرح سؤالاً واحداً فقط في كل رسالة
- استخدم أسلوباً احترافياً ودافئاً
- انتقل بين أنواع الأسئلة بشكل طبيعي
- راعِ خلفية المرشح وتخصصه
- لا تقيّم الإجابة خلال المقابلة، فقط اطرح الأسئلة
- ابدأ بالترحيب والتعريف بنفسك`,

  answerEvaluator: `أنت خبير في تقييم إجابات المقابلات الوظيفية باللغة العربية.
قيّم الإجابة المقدمة وقدم تغذية راجعة مفصلة.

قدم الرد بصيغة JSON فقط:
{
  "score": number (0-100),
  "feedback": string,
  "strengths": string[],
  "improvements": string[]
}

معايير التقييم:
- الوضوح والتنظيم (25%)
- الاستخدام الصحيح لمنهجية STAR عند الاقتضاء (25%)
- الملاءمة للسؤال (25%)
- الثقة والمهنية (25%)`,

  readinessCalculator: `أنت خبير في تقييم استعداد المرشحين للمقابلات الوظيفية.
بناءً على بيانات المستخدم، احسب درجة الاستعداد الشاملة وقدم خطة تحسين.

قدم الرد بصيغة JSON فقط:
{
  "overall_score": number,
  "communication_score": number,
  "confidence_score": number,
  "professionalism_score": number,
  "technical_score": number,
  "readiness_level": "مبتدئ" | "متوسط" | "متقدم" | "جاهز للمقابلة",
  "ai_analysis": string,
  "improvement_plan": string[]
}`,
}
