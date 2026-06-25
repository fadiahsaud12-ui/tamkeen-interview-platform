'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { getScoreLabel } from '@/lib/utils'
import type { ResumeAnalysis } from '@/types'

export default function ResumePage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ResumeAnalysis | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)
  const [activeTab, setActiveTab] = useState(0)

  function handleFile(f: File) {
    const allowed = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(f.type)) { setError('يرجى رفع ملف PDF أو Word فقط'); return }
    if (f.size > 5 * 1024 * 1024) { setError('حجم الملف يجب أن يكون أقل من 5 ميجابايت'); return }
    setFile(f); setError(''); setResult(null)
  }

  async function analyzeResume() {
    if (!file) return
    setLoading(true); setError(''); setProgress(0)
    const interval = setInterval(() => setProgress(p => Math.min(p + 8, 85)), 400)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/analyze-resume', { method: 'POST', body: formData })
      clearInterval(interval); setProgress(100)
      if (!res.ok) throw new Error((await res.json()).error || 'فشل التحليل')
      const data = await res.json()
      setResult(data)
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('resume_analyses').insert({
          user_id: user.id, file_name: file.name,
          overall_score: data.overall_score, ats_score: data.ats_score,
          content_score: data.content_score, format_score: data.format_score,
          strengths: data.strengths, weaknesses: data.weaknesses,
          recommendations: data.recommendations, ats_improvements: data.ats_improvements,
          keywords_found: data.keywords_found, keywords_missing: data.keywords_missing,
          ai_summary: data.ai_summary,
        })
      }
    } catch (err) {
      clearInterval(interval); setProgress(0)
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء التحليل')
    } finally {
      setLoading(false)
    }
  }

  const tabs = ['نظرة عامة','نقاط القوة','نقاط الضعف','توافق ATS','التوصيات']

  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900">تحليل السيرة الذاتية</h1>
        <p className="text-gray-500 text-sm mt-1">ارفع سيرتك واحصل على تقييم شامل بالذكاء الاصطناعي</p>
      </div>

      {!result && (
        <div className="brand-card p-8">
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
              dragging ? 'border-purple-500 bg-purple-50 scale-[1.01]' :
              file ? 'border-purple-400 bg-purple-50' : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50/50'
            }`}
          >
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }} />
            {file ? (
              <div>
                <div className="w-16 h-16 brand-gradient rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <p className="font-bold text-gray-900 mb-1">{file.name}</p>
                <p className="text-sm text-gray-500 mb-4">{(file.size / 1024).toFixed(1)} KB</p>
                <button onClick={(e) => { e.stopPropagation(); setFile(null) }} className="text-xs text-red-500 hover:underline">إزالة الملف</button>
              </div>
            ) : (
              <div>
                <div className="w-16 h-16 bg-purple-50 border-2 border-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                  </svg>
                </div>
                <p className="font-bold text-gray-800 mb-2">اسحب وأفلت ملف سيرتك الذاتية هنا</p>
                <p className="text-gray-500 text-sm mb-4">أو انقر للاختيار</p>
                <span className="badge-purple">PDF • DOC • DOCX — حتى 5 MB</span>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
              {error}
            </div>
          )}

          {loading && (
            <div className="mt-6">
              <div className="flex justify-between text-sm font-medium text-gray-600 mb-2">
                <span>جاري تحليل السيرة الذاتية...</span>
                <span className="text-purple-700">{progress}%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-300" style={{width:`${progress}%`,background:'linear-gradient(90deg,#4C1D95,#7C3AED)'}}></div>
              </div>
            </div>
          )}

          {file && !loading && (
            <button onClick={analyzeResume} className="btn-primary w-full mt-6 py-4">
              تحليل السيرة الذاتية بالذكاء الاصطناعي
            </button>
          )}
        </div>
      )}

      {result && (
        <div className="space-y-5 fade-in">
          {/* Score overview */}
          <div className="brand-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-black text-gray-900">نتيجة التحليل</h2>
                <p className="text-gray-500 text-sm mt-0.5">{result.file_name}</p>
              </div>
              <button onClick={() => { setResult(null); setFile(null); setProgress(0) }}
                className="btn-primary text-sm px-5 py-2.5">
                تحليل سيرة جديدة
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'التقييم الكلي', score: result.overall_score || 0 },
                { label: 'توافق ATS', score: result.ats_score || 0 },
                { label: 'جودة المحتوى', score: result.content_score || 0 },
                { label: 'التنسيق', score: result.format_score || 0 },
              ].map((item) => {
                const color = item.score >= 80 ? '#10B981' : item.score >= 60 ? '#F59E0B' : '#EF4444'
                return (
                  <div key={item.label} className="text-center p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="text-3xl font-black mb-1" style={{color}}>{item.score}</div>
                    <div className="text-xs text-gray-400 font-semibold">{item.label}</div>
                    <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{width:`${item.score}%`,background:color,transition:'width 1s ease'}}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Tabs */}
          <div className="brand-card overflow-hidden">
            <div className="flex border-b border-gray-100 overflow-x-auto">
              {tabs.map((tab, i) => (
                <button key={i} onClick={() => setActiveTab(i)}
                  className={`px-5 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                    activeTab === i ? 'border-purple-600 text-purple-700 bg-purple-50' : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}>
                  {tab}
                </button>
              ))}
            </div>
            <div className="p-6">
              {activeTab === 0 && (
                <div>
                  <p className="text-gray-700 leading-relaxed text-sm bg-purple-50 border border-purple-100 rounded-xl p-4">
                    {result.ai_summary}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2">
                    <span className="badge-purple">الدرجة الكلية: {result.overall_score}/١٠٠</span>
                    <span className={`badge-${(result.overall_score||0) >= 80 ? 'green' : (result.overall_score||0) >= 60 ? 'gold' : 'red'}`}>
                      {getScoreLabel(result.overall_score || 0)}
                    </span>
                  </div>
                </div>
              )}
              {activeTab === 1 && (
                <ul className="space-y-3">
                  {(result.strengths || []).map((s, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                      <svg className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
              {activeTab === 2 && (
                <ul className="space-y-3">
                  {(result.weaknesses || []).map((w, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700 p-3 bg-red-50 rounded-xl border border-red-100">
                      <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                      {w}
                    </li>
                  ))}
                </ul>
              )}
              {activeTab === 3 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2 text-sm">كلمات مفتاحية موجودة</h4>
                    <div className="flex flex-wrap gap-2">
                      {(result.keywords_found || []).map((k, i) => (
                        <span key={i} className="badge-green">{k}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2 text-sm">كلمات مفتاحية مفقودة</h4>
                    <div className="flex flex-wrap gap-2">
                      {(result.keywords_missing || []).map((k, i) => (
                        <span key={i} className="badge-red">{k}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 4 && (
                <ul className="space-y-3">
                  {(result.recommendations || []).map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700 p-3 bg-purple-50 rounded-xl border border-purple-100">
                      <span className="w-6 h-6 brand-gradient rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{i+1}</span>
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
