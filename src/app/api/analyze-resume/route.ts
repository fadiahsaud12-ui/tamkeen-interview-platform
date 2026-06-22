import { NextRequest, NextResponse } from 'next/server'
import { generateJSON, SYSTEM_PROMPTS } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    if (!file) {
      return NextResponse.json({ error: 'لم يتم رفع ملف' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    let text = buffer.toString('utf-8').replace(/[^\x20-\x7E؀-ۿ\s]/g, ' ').substring(0, 8000)

    if (!text || text.trim().length < 50) {
      text = `[تعذر استخراج النص الكامل من الملف: ${file.name}] يرجى التحليل العام.`
    }

    const raw = await generateJSON(
      SYSTEM_PROMPTS.resumeAnalyzer,
      `قم بتحليل هذه السيرة الذاتية:\n\n${text}`
    )

    const analysis = JSON.parse(raw)

    return NextResponse.json({
      ...analysis,
      file_name: file.name,
      created_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Resume analysis error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'فشل تحليل السيرة الذاتية' },
      { status: 500 }
    )
  }
}
