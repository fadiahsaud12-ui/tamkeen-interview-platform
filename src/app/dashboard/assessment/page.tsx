'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { ReadinessAssessment } from '@/types'

const scoreAreas = [
  { key: 'overall_score', label: 'درجة الاستعداد الكلية', icon: '🎯', desc: 'مؤشر شامل يجمع كل جوانب استعدادك' },
  { key: 'communication_score', label: 'مهارات التواصل', icon: '💬', desc: 'قدرتك على التعبير والتواصل الفعّال' },
  { key: 'confidence_score', label: 'الثقة بالنفس', icon: '💪', desc: 'مستوى ثقتك وحضورك أثناء المقابلات' },
  { key: 'professionalism_score', label: 'الاحترافية', icon: '👔', desc: 'مظهرك المهني وأسلوبك في التعامل' },
  { key: 'technical_score', label: 'المعرفة التقنية', icon: '🔧', desc: 'عمق معرفتك بمجالك وتخصصك' },
  { key: 'resume_score', label: 'قوة السيرة الذاتية', icon: '📄', desc: 'جاذبية ومحتوى سيرتك الذاتية' },
]

function ScoreGauge({ score }: { score: number }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : score >= 40 ? '#f97316' : '#ef4444'
  const label = score >= 80 ? 'ممتاز' : score >= 60 ? 'جيد' : score >= 40 ? 'مقبول' : 'يحتاج تحسين'

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="10" />
          <circle
            cx="60" cy="60" r="50" fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={`${score * 3.14} 314`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black" style={{ color }}>{score}</span>
          <span className="text-gray-400 text-xs">/ ١٠٠</span>
        </div>
      </div>
      <span className="font-bold mt-2 text-sm" style={{ color }}>{label}</span>
    </div>
  )
}

export default function AssessmentPage() {
  const [assessment, setAssessment] = useState<ReadinessAssessment | null>(null)
  const [loading, setLoading] = useState(true)
  const [calculating, setCalculating] = useState(false)

  useEffect(() => {
    loadAssessment()
  }, [])

  async function loadAssessment() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('readiness_assessments')
      .select('*')
      .eq('user_id', user.id)
      .order('calculated_at', { ascending: false })
      .limit(1)
      .single()
    setAssessment(data)
    setLoading(false)
  }

  async function calculateAssessment() {
    setCalculating(true)
    try {
      const res = await fetch('/api/assessment', { method: 'POST' })
      const data = await res.json()
      setAssessment(data)
    } catch (err) {
      console.error(err)
    } finally {
      setCalculating(false)
    }
  }

  const readinessColors: Record<string, string> = {
    'مبتدئ': 'bg-red-50 border-red-200 text-red-700',
    'متوسط': 'bg-yellow-50 border-yellow-200 text-yellow-700',
    'متقدم': 'bg-blue-50 border-blue-200 text-blue-700',
    'جاهز للمقابلة': 'bg-green-50 border-green-200 text-green-700',
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">تقييم الاستعداد للمقابلة</h1>
        <p className="text-gray-500 text-lg">تحليل شامل لمستوى جاهزيتك للمقابلات الوظيفية</p>
      </div>

      {!assessment ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="text-6xl mb-5">📊</div>
          <h2 className="text-2xl font-black text-gray-900 mb-3">لم يتم حساب تقييمك بعد</h2>
          <p className="text-gray-500 mb-4 max-w-md mx-auto">
            سيقوم الذكاء الاصطناعي بتحليل أدائك في المقابلات والسيرة الذاتية لحساب درجة استعدادك الشاملة
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-right max-w-sm mx-auto">
            <p className="text-amber-800 text-sm font-semibold mb-1">💡 للحصول على تقييم أدق:</p>
            <ul className="text-amber-700 text-sm space-y-1">
              <li>• أجرِ مقابلة تجريبية واحدة على الأقل</li>
              <li>• حلّل سيرتك الذاتية</li>
            </ul>
          </div>
          <button onClick={calculateAssessment} disabled={calculating}
            className="gradient-bg text-white font-bold px-8 py-4 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-60 text-lg">
            {calculating ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                جاري الحساب...
              </span>
            ) : '🤖 احسب درجة استعدادي'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overall Score */}
          <div className="gradient-bg text-white rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="flex-shrink-0">
                <ScoreGauge score={assessment.overall_score || 0} />
              </div>
              <div className="text-center sm:text-right">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 text-sm font-bold mb-4 ${
                  readinessColors[assessment.readiness_level || ''] || 'bg-white/20 border-white/30 text-white'
                }`}>
                  {assessment.readiness_level}
                </div>
                <h2 className="text-2xl font-black mb-3">مستوى استعدادك: {assessment.readiness_level}</h2>
                <p className="text-blue-100 text-sm leading-relaxed max-w-lg">{assessment.ai_analysis}</p>
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {scoreAreas.slice(1).map((area) => {
              const score = assessment[area.key as keyof ReadinessAssessment] as number || 0
              return (
                <div key={area.key} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{area.icon}</span>
                    <span className="font-bold text-gray-800 text-sm">{area.label}</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">{area.desc}</span>
                    <span className={`text-lg font-black ${
                      score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>{score}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-700 ${
                      score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`} style={{ width: `${score}%` }}></div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Improvement Plan */}
          {assessment.improvement_plan && assessment.improvement_plan.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-black text-gray-900 text-lg mb-4">🗺️ خطة التحسين المخصصة</h3>
              <div className="space-y-3">
                {assessment.improvement_plan.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                    <span className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-gray-700 text-sm leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={calculateAssessment} disabled={calculating}
            className="w-full border-2 border-blue-200 text-blue-700 font-bold py-4 rounded-xl hover:bg-blue-50 transition-all">
            {calculating ? '⏳ جاري إعادة الحساب...' : '🔄 إعادة حساب التقييم'}
          </button>
        </div>
      )}
    </div>
  )
}
