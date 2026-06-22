'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { formatDate, getScoreColor, getScoreLabel, INTERVIEW_TYPES } from '@/lib/utils'
import type { InterviewSession } from '@/types'

export default function ProgressPage() {
  const [sessions, setSessions] = useState<InterviewSession[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('interview_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
      setSessions(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const filtered = filter === 'all' ? sessions : sessions.filter((s) => s.interview_type === filter)
  const avgScore = filtered.length > 0
    ? Math.round(filtered.reduce((a, s) => a + (s.overall_score || 0), 0) / filtered.length)
    : 0
  const bestScore = filtered.length > 0 ? Math.max(...filtered.map((s) => s.overall_score || 0)) : 0

  if (loading) return <div className="flex items-center justify-center h-64"><div className="spinner"></div></div>

  return (
    <div className="max-w-5xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">تتبع التقدم</h1>
        <p className="text-gray-500 text-lg">رحلتك نحو الاحتراف في المقابلات الوظيفية</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: '🎯', label: 'إجمالي المقابلات', value: sessions.length.toString() },
          { icon: '⭐', label: 'متوسط الدرجات', value: sessions.length > 0 ? `${avgScore}/١٠٠` : '—' },
          { icon: '🏆', label: 'أفضل درجة', value: sessions.length > 0 ? `${bestScore}/١٠٠` : '—' },
          { icon: '📈', label: 'التحسن', value: sessions.length >= 2 ? `+${Math.max(0, (sessions[0]?.overall_score || 0) - (sessions[sessions.length - 1]?.overall_score || 0))}` : '—' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm text-center">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-black text-gray-900 mb-1">{stat.value}</div>
            <div className="text-gray-400 text-xs font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${filter === 'all' ? 'gradient-bg text-white border-transparent' : 'bg-white border-gray-200 text-gray-600'}`}>
          الكل ({sessions.length})
        </button>
        {Object.entries(INTERVIEW_TYPES).map(([key, label]) => {
          const count = sessions.filter((s) => s.interview_type === key).length
          if (count === 0) return null
          return (
            <button key={key} onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${filter === key ? 'gradient-bg text-white border-transparent' : 'bg-white border-gray-200 text-gray-600'}`}>
              {label} ({count})
            </button>
          )
        })}
      </div>

      {/* Sessions List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm">
          <div className="text-5xl mb-4">📊</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">لا توجد مقابلات بعد</h2>
          <p className="text-gray-500 mb-5">ابدأ أول مقابلة تجريبية لتتبع تقدمك</p>
          <a href="/dashboard/interview" className="inline-block gradient-bg text-white font-bold px-7 py-3 rounded-xl shadow-md hover:shadow-lg transition-all">
            🎯 ابدأ مقابلة الآن
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((session, i) => (
            <div key={session.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                {/* Score */}
                <div className={`w-16 h-16 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border-2 ${
                  (session.overall_score || 0) >= 80 ? 'border-green-400 bg-green-50' :
                  (session.overall_score || 0) >= 60 ? 'border-yellow-400 bg-yellow-50' : 'border-red-400 bg-red-50'
                }`}>
                  <span className={`text-xl font-black ${getScoreColor(session.overall_score || 0)}`}>
                    {session.overall_score || 0}
                  </span>
                  <span className="text-xs text-gray-400">/١٠٠</span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">
                        {INTERVIEW_TYPES[session.interview_type as keyof typeof INTERVIEW_TYPES] || session.interview_type}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {session.job_field && `${session.job_field} — `}{formatDate(session.created_at)}
                      </p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full flex-shrink-0 ${
                      (session.overall_score || 0) >= 80 ? 'bg-green-100 text-green-700' :
                      (session.overall_score || 0) >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {getScoreLabel(session.overall_score || 0)}
                    </span>
                  </div>

                  {/* Sub Scores */}
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {[
                      { label: 'التواصل', val: session.communication_score },
                      { label: 'الثقة', val: session.confidence_score },
                      { label: 'الاحترافية', val: session.professionalism_score },
                      { label: 'التقني', val: session.technical_score },
                    ].map((item) => (
                      <div key={item.label} className="text-center">
                        <div className={`text-sm font-black ${getScoreColor(item.val || 0)}`}>{item.val || '—'}</div>
                        <div className="text-xs text-gray-400">{item.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Progress Bar (score) */}
                  <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${
                      (session.overall_score || 0) >= 80 ? 'bg-green-500' :
                      (session.overall_score || 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`} style={{ width: `${session.overall_score || 0}%` }}></div>
                  </div>
                </div>
              </div>

              {session.ai_feedback && (
                <div className="mt-4 bg-gray-50 rounded-xl p-3 text-sm text-gray-600 leading-relaxed border border-gray-100">
                  {session.ai_feedback}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
