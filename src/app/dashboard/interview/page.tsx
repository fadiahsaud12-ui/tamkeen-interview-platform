'use client'

import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { INTERVIEW_TYPES, DIFFICULTY_LEVELS, JOB_FIELDS, formatDateTime } from '@/lib/utils'

type Stage = 'setup' | 'active' | 'completed'

interface Message {
  id: string
  role: 'interviewer' | 'candidate'
  content: string
  score?: number
  feedback?: string
}

interface SessionResult {
  overall_score: number
  communication_score: number
  confidence_score: number
  professionalism_score: number
  technical_score: number
  ai_feedback: string
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
}

export default function InterviewPage() {
  const [stage, setStage] = useState<Stage>('setup')
  const [interviewType, setInterviewType] = useState('hr')
  const [jobField, setJobField] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [sessionId, setSessionId] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [questionCount, setQuestionCount] = useState(0)
  const [evaluatingIndex, setEvaluatingIndex] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function startInterview() {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('يرجى تسجيل الدخول')

      const { data: session } = await supabase.from('interview_sessions').insert({
        user_id: user.id,
        interview_type: interviewType,
        job_field: jobField || null,
        job_title: jobTitle || null,
        difficulty_level: difficulty,
        status: 'active',
      }).select().single()

      if (!session) throw new Error('فشل إنشاء الجلسة')
      setSessionId(session.id)

      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          interviewType,
          jobField,
          jobTitle,
          difficulty,
          messages: [],
          action: 'start',
        }),
      })
      const data = await res.json()
      if (!data.message) throw new Error('فشل بدء المقابلة')

      const firstMsg: Message = { id: Date.now().toString(), role: 'interviewer', content: data.message }
      setMessages([firstMsg])
      await supabase.from('interview_messages').insert({
        session_id: session.id,
        user_id: user.id,
        role: 'interviewer',
        content: data.message,
      })

      setStage('active')
      setQuestionCount(1)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function sendAnswer() {
    if (!input.trim() || loading) return
    const answer = input.trim()
    setInput('')
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const candidateMsg: Message = { id: Date.now().toString(), role: 'candidate', content: answer }
    setMessages((prev) => [...prev, candidateMsg])
    setEvaluatingIndex(messages.length + 1)

    try {
      // Save candidate answer
      await supabase.from('interview_messages').insert({
        session_id: sessionId,
        user_id: user.id,
        role: 'candidate',
        content: answer,
      })

      // Get next question + evaluate answer
      const allMessages = [...messages, candidateMsg]
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          interviewType,
          jobField,
          messages: allMessages.map((m) => ({ role: m.role === 'interviewer' ? 'assistant' : 'user', content: m.content })),
          action: questionCount >= 8 ? 'finish' : 'continue',
        }),
      })
      const data = await res.json()

      setEvaluatingIndex(null)

      if (data.finished) {
        // Complete session
        const completeRes = await fetch('/api/interview/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, messages: allMessages }),
        })
        const completeData = await completeRes.json()
        setResult(completeData)

        await supabase.from('interview_sessions').update({
          status: 'completed',
          total_questions: questionCount,
          answered_questions: questionCount,
          overall_score: completeData.overall_score,
          communication_score: completeData.communication_score,
          confidence_score: completeData.confidence_score,
          professionalism_score: completeData.professionalism_score,
          technical_score: completeData.technical_score,
          ai_feedback: completeData.ai_feedback,
          strengths: completeData.strengths,
          weaknesses: completeData.weaknesses,
          recommendations: completeData.recommendations,
          completed_at: new Date().toISOString(),
        }).eq('id', sessionId)

        setStage('completed')
      } else if (data.message) {
        const interviewerMsg: Message = {
          id: Date.now().toString(),
          role: 'interviewer',
          content: data.message,
          score: data.score,
          feedback: data.feedback,
        }
        setMessages((prev) => [...prev, interviewerMsg])
        setQuestionCount((c) => c + 1)

        await supabase.from('interview_messages').insert({
          session_id: sessionId,
          user_id: user.id,
          role: 'interviewer',
          content: data.message,
          answer_score: data.score || null,
          answer_feedback: data.feedback || null,
        })
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setEvaluatingIndex(null)
      inputRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendAnswer()
    }
  }

  // Setup Screen
  if (stage === 'setup') {
    return (
      <div className="max-w-2xl mx-auto fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2">محاكاة المقابلة الوظيفية</h1>
          <p className="text-gray-500 text-lg">تدرب مع محاور ذكي يقيّم إجاباتك في الوقت الفعلي</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">نوع المقابلة *</label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(INTERVIEW_TYPES).map(([key, label]) => (
                <button key={key} onClick={() => setInterviewType(key)}
                  className={`p-3.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                    interviewType === key
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">مجال العمل</label>
            <select value={jobField} onChange={(e) => setJobField(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">عام (جميع المجالات)</option>
              {JOB_FIELDS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">المسمى الوظيفي</label>
            <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}
              placeholder="مثال: مهندس برمجيات أول، محاسب مالي..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">مستوى الصعوبة</label>
            <div className="flex gap-3">
              {Object.entries(DIFFICULTY_LEVELS).map(([key, label]) => (
                <button key={key} onClick={() => setDifficulty(key)}
                  className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                    difficulty === key
                      ? key === 'easy' ? 'border-green-500 bg-green-50 text-green-700' :
                        key === 'medium' ? 'border-yellow-500 bg-yellow-50 text-yellow-700' :
                        'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-blue-800 text-sm font-semibold mb-2">💡 ماذا ستحصل في هذه المقابلة؟</p>
            <ul className="text-blue-700 text-sm space-y-1">
              <li>• ٨ أسئلة مخصصة بناءً على تخصصك</li>
              <li>• تقييم فوري لكل إجابة بمنهجية STAR</li>
              <li>• تقرير شامل عند الانتهاء مع توصيات للتحسين</li>
            </ul>
          </div>

          <button onClick={startInterview} disabled={loading}
            className="w-full gradient-bg text-white font-bold py-4 rounded-xl shadow-md hover:shadow-lg hover:opacity-90 transition-all text-lg disabled:opacity-60">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                جاري الإعداد...
              </span>
            ) : '🎯 ابدأ المقابلة الآن'}
          </button>
        </div>
      </div>
    )
  }

  // Active Interview
  if (stage === 'active') {
    return (
      <div className="max-w-3xl mx-auto fade-in">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-3 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="font-bold text-gray-900">مقابلة جارية</span>
            <span className="text-sm text-gray-500">— {INTERVIEW_TYPES[interviewType as keyof typeof INTERVIEW_TYPES]}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>السؤال</span>
            <span className="font-bold text-blue-700">{questionCount}</span>
            <span>/ ٨</span>
          </div>
        </div>

        {/* Messages */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-4 overflow-hidden">
          <div className="h-[420px] overflow-y-auto p-5 space-y-5">
            {messages.map((msg, i) => (
              <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'candidate' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  msg.role === 'interviewer' ? 'gradient-bg text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {msg.role === 'interviewer' ? '🤖' : 'أنت'}
                </div>
                <div>
                  <div className={msg.role === 'interviewer' ? 'chat-bubble-interviewer' : 'chat-bubble-candidate'}>
                    <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.score !== undefined && msg.role === 'interviewer' && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                        msg.score >= 80 ? 'bg-green-100 text-green-700' :
                        msg.score >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>
                        تقييم إجابتك: {msg.score}/١٠٠
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {(loading || evaluatingIndex !== null) && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center flex-shrink-0">🤖</div>
                <div className="chat-bubble-interviewer">
                  <div className="flex gap-1.5 items-center">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 p-4">
            <div className="flex gap-3 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="اكتب إجابتك هنا... (Enter للإرسال، Shift+Enter لسطر جديد)"
                rows={3}
                disabled={loading}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm disabled:opacity-50"
              />
              <button
                onClick={sendAnswer}
                disabled={!input.trim() || loading}
                className="w-12 h-12 gradient-bg text-white rounded-xl flex items-center justify-center shadow-md hover:shadow-lg disabled:opacity-40 transition-all flex-shrink-0"
              >
                <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">اضغط Enter للإرسال • Shift+Enter لسطر جديد</p>
          </div>
        </div>
      </div>
    )
  }

  // Completed
  if (stage === 'completed' && result) {
    return (
      <div className="max-w-3xl mx-auto fade-in space-y-6">
        {/* Score Banner */}
        <div className="gradient-bg text-white rounded-2xl p-8 text-center shadow-lg">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-3xl font-black mb-2">انتهت المقابلة!</h1>
          <div className="text-7xl font-black my-5">{result.overall_score}</div>
          <p className="text-blue-200 text-lg">من ١٠٠ نقطة</p>
        </div>

        {/* Scores Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'التواصل', score: result.communication_score },
            { label: 'الثقة', score: result.confidence_score },
            { label: 'الاحترافية', score: result.professionalism_score },
            { label: 'المعرفة التقنية', score: result.technical_score },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-2xl border border-gray-100 p-5 text-center shadow-sm">
              <div className={`text-3xl font-black mb-1 ${
                item.score >= 80 ? 'text-green-600' : item.score >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>{item.score}</div>
              <div className="text-gray-500 text-xs font-medium">{item.label}</div>
              <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${
                  item.score >= 80 ? 'bg-green-500' : item.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`} style={{ width: `${item.score}%` }}></div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Feedback */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-black text-gray-900 text-lg mb-4">🤖 تحليل الذكاء الاصطناعي</h3>
          <p className="text-gray-600 leading-relaxed">{result.ai_feedback}</p>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-bold text-green-700 mb-3">✅ نقاط القوة</h3>
            <ul className="space-y-2">
              {result.strengths.map((s, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">•</span>{s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-bold text-red-700 mb-3">⚠️ مجالات التحسين</h3>
            <ul className="space-y-2">
              {result.weaknesses.map((w, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">•</span>{w}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-3">💡 توصيات للتحسين</h3>
          <ul className="space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="text-sm text-gray-600 flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
                <span className="text-amber-500 font-bold flex-shrink-0">{i + 1}.</span>{r}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-4">
          <button onClick={() => { setStage('setup'); setMessages([]); setResult(null); setQuestionCount(0) }}
            className="flex-1 gradient-bg text-white font-bold py-4 rounded-xl shadow-md hover:shadow-lg transition-all">
            🔄 مقابلة جديدة
          </button>
          <a href="/dashboard/progress" className="flex-1 border-2 border-blue-200 text-blue-700 font-bold py-4 rounded-xl hover:bg-blue-50 transition-all text-center">
            📊 عرض التقدم
          </a>
        </div>
      </div>
    )
  }

  return null
}
