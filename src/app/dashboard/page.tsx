'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatDate, getScoreColor, getScoreLabel } from '@/lib/utils'
import type { User, InterviewSession, ResumeAnalysis } from '@/types'

const quickActions = [
  { href: '/dashboard/resume', icon: '📄', title: 'تحليل سيرتك الذاتية', desc: 'احصل على تقييم فوري', color: 'bg-blue-50 border-blue-200 hover:border-blue-400' },
  { href: '/dashboard/interview', icon: '🎯', title: 'ابدأ مقابلة تجريبية', desc: 'تدرب مع الذكاء الاصطناعي', color: 'bg-purple-50 border-purple-200 hover:border-purple-400' },
  { href: '/dashboard/preparation', icon: '📚', title: 'مركز التحضير', desc: 'أسئلة ونصائح المقابلات', color: 'bg-green-50 border-green-200 hover:border-green-400' },
  { href: '/dashboard/assessment', icon: '📊', title: 'تقييم استعدادك', desc: 'قيّم مستوى جاهزيتك', color: 'bg-amber-50 border-amber-200 hover:border-amber-400' },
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
    <div className="max-w-6xl mx-auto space-y-8 fade-in">
      {/* Welcome */}
      <div className="gradient-bg text-white rounded-2xl p-7 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-16 -translate-y-16"></div>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-8 translate-y-8"></div>
        <div className="relative z-10">
          <p className="text-blue-200 text-sm mb-1">{greeting}،</p>
          <h1 className="text-3xl font-black mb-2">{user?.full_name || 'أهلاً بك'} 👋</h1>
          <p className="text-blue-100 text-base">
            {sessions.length === 0
              ? 'ابدأ رحلتك اليوم وتدرب على مقابلتك القادمة'
              : `أجريت ${sessions.length} مقابلة تجريبية. متوسط درجاتك ${avgScore}/١٠٠`}
          </p>
          {sessions.length === 0 && (
            <Link href="/dashboard/interview" className="inline-flex items-center gap-2 mt-5 bg-white text-blue-700 font-bold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
              🎯 ابدأ أول مقابلة تجريبية
            </Link>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: '🎯', label: 'المقابلات المنجزة', value: sessions.length.toString(), color: 'bg-blue-50 text-blue-600', iconBg: 'bg-blue-100' },
          { icon: '⭐', label: 'متوسط الدرجات', value: sessions.length > 0 ? `${avgScore}/١٠٠` : '—', color: 'bg-purple-50 text-purple-600', iconBg: 'bg-purple-100' },
          { icon: '📄', label: 'تقييمات السيرة', value: resumes.length.toString(), color: 'bg-green-50 text-green-600', iconBg: 'bg-green-100' },
          { icon: '📈', label: 'درجة السيرة', value: latestResume?.overall_score ? `${latestResume.overall_score}/١٠٠` : '—', color: 'bg-amber-50 text-amber-600', iconBg: 'bg-amber-100' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all">
            <div className={`w-11 h-11 ${stat.iconBg} rounded-xl flex items-center justify-center text-xl mb-3`}>{stat.icon}</div>
            <div className={`text-2xl font-black ${stat.color.split(' ')[1]} mb-1`}>{stat.value}</div>
            <div className="text-gray-500 text-xs font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-black text-gray-900 mb-4">ماذا تريد أن تفعل اليوم؟</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}
              className={`block rounded-2xl border-2 p-5 transition-all hover:-translate-y-1 hover:shadow-md ${action.color}`}>
              <div className="text-3xl mb-3">{action.icon}</div>
              <div className="font-bold text-gray-900 text-sm mb-1">{action.title}</div>
              <div className="text-gray-500 text-xs">{action.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Interviews & Resume */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Interviews */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-gray-900">آخر المقابلات</h3>
            <Link href="/dashboard/progress" className="text-sm text-blue-600 hover:underline font-medium">عرض الكل</Link>
          </div>
          {sessions.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3">🎯</div>
              <p className="text-gray-500 text-sm">لا توجد مقابلات بعد</p>
              <Link href="/dashboard/interview" className="inline-block mt-3 text-blue-600 text-sm font-semibold hover:underline">
                ابدأ الآن ←
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 4).map((session) => (
                <div key={session.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                    (session.overall_score || 0) >= 80 ? 'bg-green-100 text-green-700' :
                    (session.overall_score || 0) >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {session.overall_score || 0}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800 text-sm truncate">
                      {session.interview_type === 'hr' ? 'مقابلة HR' :
                       session.interview_type === 'behavioral' ? 'سلوكية' :
                       session.interview_type === 'technical' ? 'تقنية' : 'شاملة'}
                    </div>
                    <div className="text-xs text-gray-400">{formatDate(session.created_at)}</div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    (session.overall_score || 0) >= 80 ? 'bg-green-100 text-green-700' :
                    (session.overall_score || 0) >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {getScoreLabel(session.overall_score || 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Resume Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-gray-900">تقييم السيرة الذاتية</h3>
            <Link href="/dashboard/resume" className="text-sm text-blue-600 hover:underline font-medium">
              {latestResume ? 'إعادة التحليل' : 'ارفع الآن'}
            </Link>
          </div>
          {!latestResume ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3">📄</div>
              <p className="text-gray-500 text-sm mb-4">لم تقم بتحليل سيرتك الذاتية بعد</p>
              <Link href="/dashboard/resume"
                className="inline-block gradient-bg text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all">
                ارفع سيرتك الذاتية
              </Link>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-4 mb-5">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black border-4 ${
                  (latestResume.overall_score || 0) >= 80 ? 'border-green-500 bg-green-50 text-green-700' :
                  (latestResume.overall_score || 0) >= 60 ? 'border-yellow-500 bg-yellow-50 text-yellow-700' :
                  'border-red-500 bg-red-50 text-red-700'
                }`}>
                  {latestResume.overall_score}
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-sm">{latestResume.file_name}</div>
                  <div className={`text-lg font-black ${getScoreColor(latestResume.overall_score || 0)}`}>
                    {getScoreLabel(latestResume.overall_score || 0)}
                  </div>
                  <div className="text-xs text-gray-400">{formatDate(latestResume.created_at)}</div>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: 'درجة ATS', score: latestResume.ats_score || 0 },
                  { label: 'درجة المحتوى', score: latestResume.content_score || 0 },
                  { label: 'درجة التنسيق', score: latestResume.format_score || 0 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs text-gray-600 mb-1 font-medium">
                      <span>{item.label}</span><span>{item.score}/١٠٠</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-700 ${
                        item.score >= 80 ? 'bg-green-500' : item.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`} style={{ width: `${item.score}%` }}></div>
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
