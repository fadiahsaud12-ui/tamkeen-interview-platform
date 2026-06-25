'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { ReadinessAssessment } from '@/types'

const scoreAreas = [
  { key: 'communication_score', label: 'مهارات التواصل', desc: 'قدرتك على التعبير والتواصل الفعّال' },
  { key: 'confidence_score', label: 'الثقة بالنفس', desc: 'مستوى ثقتك وحضورك أثناء المقابلات' },
  { key: 'professionalism_score', label: 'الاحترافية', desc: 'مظهرك المهني وأسلوبك في التعامل' },
  { key: 'technical_score', label: 'المعرفة التقنية', desc: 'عمق معرفتك بمجالك وتخصصك' },
  { key: 'resume_score', label: 'قوة السيرة الذاتية', desc: 'جاذبية ومحتوى سيرتك الذاتية' },
]

function ScoreRing({ score }: { score: number }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : score >= 40 ? '#F97316' : '#EF4444'
  const label = score >= 80 ? 'ممتاز' : score >= 60 ? 'جيد' : score >= 40 ? 'مقبول' : 'يحتاج تحسين'

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#EDE9FE" strokeWidth="10"/>
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={`${circ}`} strokeDashoffset={offset}
            strokeLinecap="round" style={{transition:'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)'}}/>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black text-gray-900">{score}</span>
          <span className="text-xs font-semibold" style={{color}}>{label}</span>
        </div>
      </div>
    </div>
  )
}

export default function AssessmentPage() {
  const [assessment, setAssessment] = useState<ReadinessAssessment | null>(null)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    async function loadLatest() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setFetching(false); return }
      const { data } = await supabase.from('readiness_assessments').select('*').eq('user_id', user.id).order('calculated_at', { ascending: false }).limit(1).single()
      if (data) setAssessment(data)
      setFetching(false)
    }
    loadLatest()
  }, [])

  async function runAssessment() {
    setLoading(true)
    try {
      const res = await fetch('/api/assessment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      const data = await res.json()
      setAssessment(data)
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('readiness_assessments').insert({
          user_id: user.id, ...data,
        })
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  if (fetching) {
    return <div className="flex items-center justify-center h-64"><div className="spinner"></div></div>
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">تقييم الاستعداد الوظيفي</h1>
          <p className="text-gray-500 text-sm mt-1">قيّم مستوى جاهزيتك للمقابلات بناءً على تحليل شامل</p>
        </div>
        <button onClick={runAssessment} disabled={loading} className="btn-primary text-sm px-6 py-3 disabled:opacity-60">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              جاري التقييم...
            </span>
          ) : assessment ? 'إعادة التقييم' : 'ابدأ التقييم'}
        </button>
      </div>

      {!assessment && !loading && (
        <div className="brand-card p-12 text-center">
          <div className="w-20 h-20 brand-gradient rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg opacity-70">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-3">اكتشف مستوى استعدادك</h2>
          <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
            يحلل الذكاء الاصطناعي بياناتك ويقدم تقريراً شاملاً عن مستوى جاهزيتك للمقابلات مع خطة تحسين مخصصة.
          </p>
          <button onClick={runAssessment} disabled={loading} className="btn-primary px-8 py-4">
            ابدأ تقييم الاستعداد
          </button>
        </div>
      )}

      {assessment && (
        <div className="space-y-5">
          {/* Overall score */}
          <div className="brand-card p-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <ScoreRing score={assessment.overall_score || 0} />
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h2 className="text-xl font-black text-gray-900">مستوى الاستعداد</h2>
                  <span className="badge-purple">{assessment.readiness_level}</span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed bg-purple-50 border border-purple-100 rounded-xl p-4">
                  {assessment.ai_analysis}
                </p>
              </div>
            </div>
          </div>

          {/* Score areas */}
          <div className="brand-card p-6">
            <h3 className="font-black text-gray-900 mb-5">تفاصيل التقييم</h3>
            <div className="space-y-4">
              {scoreAreas.map((area) => {
                const score = (assessment as unknown as Record<string, unknown>)[area.key] as number || 0
                const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : score >= 40 ? '#F97316' : '#EF4444'
                return (
                  <div key={area.key}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="text-sm font-bold text-gray-800">{area.label}</span>
                        <span className="text-xs text-gray-400 mr-2">— {area.desc}</span>
                      </div>
                      <span className="text-sm font-black" style={{color}}>{score}/١٠٠</span>
                    </div>
                    <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{width:`${score}%`,background:color}}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Improvement plan */}
          {assessment.improvement_plan && assessment.improvement_plan.length > 0 && (
            <div className="brand-card p-6">
              <h3 className="font-black text-gray-900 mb-5">خطة التحسين</h3>
              <div className="space-y-3">
                {assessment.improvement_plan.map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 bg-purple-50 rounded-xl border border-purple-100">
                    <div className="w-7 h-7 brand-gradient rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow">
                      {i + 1}
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
