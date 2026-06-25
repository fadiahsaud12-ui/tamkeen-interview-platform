'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatDate, getScoreLabel } from '@/lib/utils'
import type { User, InterviewSession, ResumeAnalysis } from '@/types'

const quickActions = [
  { href: '/dashboard/resume', label: 'تحليل السيرة الذاتية', desc: 'احصل على تقييم فوري بالذكاء الاصطناعي', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
    </svg>
  )},
  { href: '/dashboard/interview', label: 'مقابلة تجريبية', desc: 'تدرب مع المحاور الذكي الآن', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
    </svg>
  )},
  { href: '/dashboard/preparation', label: 'مركز التحضير', desc: 'أسئلة ونصائح المقابلات', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
    </svg>
  )},
  { href: '/dashboard/assessment', label: 'تقييم الاستعداد', desc: 'قيّم مستوى جاهزيتك الوظيفية', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
    </svg>
  )},
]

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [sessions, setSessions] = useState<InterviewSession[]>([])
  const [resumes, setResumes] = useState<ResumeAnalysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return
      const [userRes, sessionsRes, resumesRes] = await Promise.all([
        supabase.from('users').select('*').eq('id', authUser.id).single(),
        supabase.from('interview_sessions').select('*').eq('user_id', authUser.id).eq('status', 'completed').order('created_at', { ascending: false }).limit(5),
        supabase.from('resume_analyses').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }).limit(1),
      ])
      setUser(userRes.data)
      setSessions(sessionsRes.data || [])
      setResumes(resumesRes.data || [])
      setLoading(false)
    }
    loadData()
  }, [])

  const avgScore = sessions.length > 0
    ? Math.round(sessions.reduce((a, s) => a + (s.overall_score || 0), 0) / sessions.length)
    : 0
  const latestResume = resumes[0]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    )
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'صباح الخير' : hour < 17 ? 'مساء الخير' : 'مساء النور'

  return (
    <div className="max-w-6xl mx-auto space-y-6 fade-in">
      {/* Welcome Banner */}
      <div className="brand-gradient-hero text-white rounded-2xl p-7 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="geo-shape w-32 h-20 bottom-4 left-4 opacity-20"></div>
          <div className="geo-shape w-48 h-32 bottom-0 left-20 opacity-10" style={{transform:'rotate(20deg)'}}></div>
          <div className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-5" style={{background:'radial-gradient(circle,#7C3AED,transparent)',transform:'translate(-30%,-30%)'}}></div>
        </div>
        <div className="relative z-10">
          <p className="text-purple-300 text-sm mb-1 font-medium">{greeting}،</p>
          <h1 className="text-2xl md:text-3xl font-black mb-2">{user?.full_name || 'أهلاً بك'} 👋</h1>
          <p className="text-purple-200 text-sm">
            {sessions.length === 0
              ? 'ابدأ رحلتك اليوم وتدرب على مقابلتك القادمة'
              : `أجريت ${sessions.length} مقابلة تجريبية — متوسط درجاتك ${avgScore}/١٠٠`}
          </p>
          {sessions.length === 0 && (
            <Link href="/dashboard/interview"
              className="inline-flex items-center gap-2 mt-5 btn-gold text-sm px-6 py-3">
              ابدأ أول مقابلة تجريبية ←
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'المقابلات المنجزة', value: sessions.length.toString(), sub: 'جلسة تدريبية', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-100' },
          { label: 'متوسط الدرجات', value: sessions.length > 0 ? `${avgScore}` : '—', sub: 'من ١٠٠', color: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-100' },
          { label: 'تحليلات السيرة', value: resumes.length.toString(), sub: 'تحليل', color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-100' },
          { label: 'درجة السيرة', value: latestResume?.overall_score ? `${latestResume.overall_score}` : '—', sub: 'من ١٠٠', color: 'text-yellow-700', bg: 'bg-yellow-50', border: 'border-yellow-100' },
        ].map((stat) => (
          <div key={stat.label} className={`brand-card p-5 border ${stat.border}`}>
            <div className={`text-3xl font-black ${stat.color} mb-1`}>{stat.value}</div>
            <div className="text-xs text-gray-400 font-medium">{stat.sub}</div>
            <div className="text-gray-600 text-sm font-semibold mt-2">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-black text-gray-900 mb-4">ماذا تريد أن تفعل اليوم؟</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}
              className="brand-card p-5 group cursor-pointer">
              <div className="w-12 h-12 brand-gradient rounded-xl flex items-center justify-center text-white mb-4 shadow-md group-hover:scale-110 transition-transform duration-300">
                {action.icon}
              </div>
              <div className="font-bold text-gray-900 text-sm mb-1">{action.label}</div>
              <div className="text-gray-500 text-xs">{action.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent + Resume */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="brand-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-gray-900">آخر المقابلات</h3>
            <Link href="/dashboard/progress" className="text-sm text-purple-600 hover:text-purple-800 font-semibold transition-colors">عرض الكل ←</Link>
          </div>
          {sessions.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 brand-gradient rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg opacity-60">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                </svg>
              </div>
              <p className="text-gray-500 text-sm mb-3">لا توجد مقابلات بعد</p>
              <Link href="/dashboard/interview" className="text-purple-600 text-sm font-bold hover:underline">ابدأ الآن ←</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 4).map((session) => {
                const score = session.overall_score || 0
                const scoreClass = score >= 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : score >= 60 ? 'bg-yellow-50 text-yellow-700 border-yellow-100'
                  : 'bg-red-50 text-red-700 border-red-100'
                return (
                  <div key={session.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm border ${scoreClass} flex-shrink-0`}>{score}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-800 text-sm truncate">
                        {session.interview_type === 'hr' ? 'مقابلة الموارد البشرية'
                          : session.interview_type === 'behavioral' ? 'مقابلة سلوكية'
                          : session.interview_type === 'technical' ? 'مقابلة تقنية' : 'مقابلة شاملة'}
                      </div>
                      <div className="text-xs text-gray-400">{formatDate(session.created_at)}</div>
                    </div>
                    <span className={`badge-${score >= 80 ? 'green' : score >= 60 ? 'gold' : 'red'}`}>
                      {getScoreLabel(score)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="brand-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-gray-900">تقييم السيرة الذاتية</h3>
            <Link href="/dashboard/resume" className="text-sm text-purple-600 hover:text-purple-800 font-semibold transition-colors">
              {latestResume ? 'إعادة التحليل' : 'ارفع الآن'}
            </Link>
          </div>
          {!latestResume ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 brand-gradient rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg opacity-60">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
              <p className="text-gray-500 text-sm mb-4">لم تقم بتحليل سيرتك الذاتية بعد</p>
              <Link href="/dashboard/resume" className="btn-primary text-sm px-5 py-2.5 inline-block">
                ارفع سيرتك الذاتية
              </Link>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-4 mb-5 p-4 rounded-xl bg-purple-50 border border-purple-100">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-xl font-black border-2 flex-shrink-0 ${
                  (latestResume.overall_score || 0) >= 80 ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                    : (latestResume.overall_score || 0) >= 60 ? 'border-yellow-400 bg-yellow-50 text-yellow-700'
                    : 'border-red-400 bg-red-50 text-red-700'
                }`}>
                  {latestResume.overall_score}
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-sm truncate max-w-[160px]">{latestResume.file_name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{formatDate(latestResume.created_at)}</div>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'توافق ATS', score: latestResume.ats_score || 0 },
                  { label: 'جودة المحتوى', score: latestResume.content_score || 0 },
                  { label: 'التنسيق', score: latestResume.format_score || 0 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1.5">
                      <span>{item.label}</span><span className="text-purple-700">{item.score}/١٠٠</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="score-bar-fill" style={{width:`${item.score}%`}}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
