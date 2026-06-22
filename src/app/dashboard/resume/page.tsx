'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { getScoreColor, getScoreLabel } from '@/lib/utils'
import type { ResumeAnalysis } from '@/types'

export default function ResumePage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ResumeAnalysis | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)

  function handleFile(f: File) {
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(f.type)) {
      setError('يرجى رفع ملف PDF أو Word فقط')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('حجم الملف يجب أن يكون أقل من 5 ميجابايت')
      return
    }
    setFile(f)
    setError('')
    setResult(null)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  async function analyzeResume() {
    if (!file) return
    setLoading(true)
    setError('')
    setProgress(0)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('يرجى تسجيل الدخول')

      const interval = setInterval(() => {
        setProgress((p) => Math.min(p + 8, 85))
      }, 400)

      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/analyze-resume', {
        method: 'POST',
        body: formData,
      })
      clearInterval(interval)
      setProgress(95)

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'فشل التحليل')
      }

      const data = await res.json()
      setProgress(100)
      setResult(data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'حدث خطأ')
    } finally {
      setLoading(false)
    }
  }

  const tabs = ['النتائج العامة', 'نقاط القوة', 'نقاط الضعف', 'توصيات ATS', 'التوصيات']
  const [activeTab, setActiveTab] = useState(0)

  return (
    <div className="max-w-4xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">تحليل السيرة الذاتية</h1>
        <p className="text-gray-500 text-lg">ارفع سيرتك الذاتية واحصل على تحليل شامل بالذكاء الاصطناعي</p>
      </div>

      {/* Upload Area */}
      {!result && (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm mb-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
              dragging ? 'border-blue-500 bg-blue-50' :
              file ? 'border-green-400 bg-green-50' :
              'border-gray-200 hover:border-blue-400 hover:bg-blue-50'
            }`}
          >
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            {file ? (
              <div>
                <div className="text-5xl mb-4">✅</div>
                <p className="text-green-700 font-bold text-lg">{file.name}</p>
                <p className="text-green-600 text-sm mt-1">{(file.size / 1024).toFixed(0)} كيلوبايت — جاهز للتحليل</p>
              </div>
            ) : (
              <div>
                <div className="text-5xl mb-4">📂</div>
                <p className="text-gray-700 font-bold text-lg mb-2">اسحب ملفك هنا أو انقر للرفع</p>
                <p className="text-gray-400 text-sm">يدعم PDF و Word — الحجم الأقصى 5 ميجابايت</p>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>
          )}

          {loading && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">جاري تحليل سيرتك الذاتية بالذكاء الاصطناعي...</span>
                <span className="text-blue-700 font-bold">{progress}٪</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full gradient-bg rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-400">
                {progress < 30 && <span className="animate-pulse">📖 قراءة الملف...</span>}
                {progress >= 30 && progress < 60 && <span className="animate-pulse">🤖 تحليل المحتوى...</span>}
                {progress >= 60 && progress < 90 && <span className="animate-pulse">📊 حساب الدرجات...</span>}
                {progress >= 90 && <span className="animate-pulse">✍️ إعداد التقرير...</span>}
              </div>
            </div>
          )}

          {file && !loading && !result && (
            <button onClick={analyzeResume}
              className="w-full mt-5 gradient-bg text-white font-bold py-4 rounded-xl shadow-md hover:shadow-lg hover:opacity-90 transition-all text-lg">
              🤖 تحليل السيرة الذاتية بالذكاء الاصطناعي
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6 fade-in">
          {/* Score Overview */}
          <div className="gradient-bg text-white rounded-2xl p-7 shadow-lg">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-28 h-28 bg-white/20 backdrop-blur-sm border-4 border-white/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                <div className="text-center">
                  <div className="text-4xl font-black">{result.overall_score}</div>
                  <div className="text-blue-200 text-sm">من ١٠٠</div>
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-black mb-2">نتائج التحليل: {getScoreLabel(result.overall_score || 0)}</h2>
                <p className="text-blue-100 leading-relaxed text-sm max-w-lg">{result.ai_summary}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6">
              {[
                { label: 'درجة ATS', score: result.ats_score || 0 },
                { label: 'المحتوى', score: result.content_score || 0 },
                { label: 'التنسيق', score: result.format_score || 0 },
              ].map((item) => (
                <div key={item.label} className="glass-card p-4 text-center">
                  <div className="text-2xl font-black mb-1">{item.score}</div>
                  <div className="text-blue-200 text-xs">{item.label}</div>
                  <div className="mt-2 h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: `${item.score}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex overflow-x-auto border-b border-gray-100">
              {tabs.map((tab, i) => (
                <button key={i} onClick={() => setActiveTab(i)}
                  className={`flex-shrink-0 px-5 py-4 text-sm font-semibold transition-all border-b-2 ${
                    activeTab === i ? 'border-blue-600 text-blue-700 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}>
                  {tab}
                </button>
              ))}
            </div>
            <div className="p-6">
              {activeTab === 0 && (
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">✅ الكلمات المفتاحية الموجودة</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.keywords_found?.map((kw, i) => (
                        <span key={i} className="bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-1 rounded-full font-medium">{kw}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">❌ كلمات مفتاحية مفقودة</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.keywords_missing?.map((kw, i) => (
                        <span key={i} className="bg-red-50 text-red-700 border border-red-200 text-xs px-3 py-1 rounded-full font-medium">{kw}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 1 && (
                <div className="space-y-3">
                  {result.strengths?.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-green-50 rounded-xl border border-green-100">
                      <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                      <span className="text-gray-700 text-sm">{s}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 2 && (
                <div className="space-y-3">
                  {result.weaknesses?.map((w, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
                      <span className="text-red-500 mt-0.5 flex-shrink-0">✗</span>
                      <span className="text-gray-700 text-sm">{w}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 3 && (
                <div className="space-y-3">
                  {result.ats_improvements?.map((tip, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <span className="text-blue-600 font-bold flex-shrink-0 text-sm">{i + 1}</span>
                      <span className="text-gray-700 text-sm">{tip}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 4 && (
                <div className="space-y-3">
                  {result.recommendations?.map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
                      <span className="text-amber-600 text-lg flex-shrink-0">💡</span>
                      <span className="text-gray-700 text-sm">{rec}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button onClick={() => { setResult(null); setFile(null); setProgress(0) }}
            className="w-full border-2 border-blue-200 text-blue-700 font-bold py-3.5 rounded-xl hover:bg-blue-50 transition-all">
            📤 تحليل سيرة ذاتية أخرى
          </button>
        </div>
      )}
    </div>
  )
}
