'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'
import type { User, InterviewSession } from '@/types'

interface AdminStats {
  totalUsers: number
  totalInterviews: number
  totalResumes: number
  avgScore: number
  recentUsers: User[]
  recentSessions: InterviewSession[]
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalInterviews: 0,
    totalResumes: 0,
    avgScore: 0,
    recentUsers: [],
    recentSessions: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      const [usersRes, interviewsRes, resumesRes, recentUsersRes, recentSessionsRes] = await Promise.all([
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('interview_sessions').select('id,overall_score', { count: 'exact' }).eq('status', 'completed'),
        supabase.from('resume_analyses').select('id', { count: 'exact', head: true }),
        supabase.from('users').select('*').order('created_at', { ascending: false }).limit(8),
        supabase.from('interview_sessions').select('*').eq('status', 'completed').order('created_at', { ascending: false }).limit(6),
      ])

      const interviews = interviewsRes.data || []
      const avgScore = interviews.length > 0
        ? Math.round(interviews.reduce((a, s) => a + (s.overall_score || 0), 0) / interviews.length)
        : 0

      setStats({
        totalUsers: usersRes.count || 0,
        totalInterviews: interviewsRes.count || 0,
        totalResumes: resumesRes.count || 0,
        avgScore,
        recentUsers: recentUsersRes.data || [],
        recentSessions: recentSessionsRes.data || [],
      })
      setLoading(false)
    }
    loadStats()
  }, [])

  async function exportData(type: string) {
    const { data } = await supabase.from(type === 'users' ? 'users' : 'interview_sessions').select('*')
    if (!data) return

    const headers = Object.keys(data[0] || {})
    const csv = [
      headers.join(','),
      ...data.map((row) => headers.map((h) => JSON.stringify(row[h as keyof typeof row] || '')).join(','))
    ].join('\n')

    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tamkeen-${type}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="spinner"></div></div>

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      {/* Admin Header */}
      <header className="gradient-bg text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white font-bold text-lg">ت</div>
            <div>
              <div className="font-black text-lg">لوحة إدارة تمكين</div>
              <div className="text-blue-200 text-xs">لوحة تحكم المنصة</div>
            </div>
          </div>
          <a href="/dashboard" className="text-blue-200 hover:text-white text-sm font-medium transition-colors">
            ← العودة للمنصة
          </a>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: '👥', label: 'إجمالي المستخدمين', value: stats.totalUsers.toLocaleString('ar-SA'), change: '+١٢٪', color: 'bg-blue-500', light: 'bg-blue-50 text-blue-700' },
            { icon: '🎯', label: 'المقابلات المنجزة', value: stats.totalInterviews.toLocaleString('ar-SA'), change: '+٢٣٪', color: 'bg-purple-500', light: 'bg-purple-50 text-purple-700' },
            { icon: '📄', label: 'السير المحللة', value: stats.totalResumes.toLocaleString('ar-SA'), change: '+١٨٪', color: 'bg-green-500', light: 'bg-green-50 text-green-700' },
            { icon: '⭐', label: 'متوسط الدرجات', value: `${stats.avgScore}/١٠٠`, change: '+٥ نقاط', color: 'bg-amber-500', light: 'bg-amber-50 text-amber-700' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className={`w-12 h-12 ${stat.light} rounded-xl flex items-center justify-center text-xl mb-4`}>
                {stat.icon}
              </div>
              <div className="text-3xl font-black text-gray-900 mb-1">{stat.value}</div>
              <div className="text-gray-500 text-sm mb-2">{stat.label}</div>
              <span className="text-xs text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-full">{stat.change} هذا الشهر</span>
            </div>
          ))}
        </div>

        {/* Export */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-xl font-black text-gray-900 mb-4">📤 تصدير التقارير</h2>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => exportData('users')}
              className="flex items-center gap-2 px-5 py-2.5 gradient-bg text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all text-sm">
              👥 تصدير بيانات المستخدمين (CSV)
            </button>
            <button onClick={() => exportData('sessions')}
              className="flex items-center gap-2 px-5 py-2.5 border-2 border-blue-200 text-blue-700 font-semibold rounded-xl hover:bg-blue-50 transition-all text-sm">
              🎯 تصدير بيانات المقابلات (CSV)
            </button>
          </div>
        </div>

        {/* Recent Data */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Users */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-black text-gray-900">آخر المستخدمين</h3>
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{stats.totalUsers} مستخدم</span>
            </div>
            <div className="divide-y divide-gray-50">
              {stats.recentUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 gradient-bg rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {user.full_name?.charAt(0) || 'م'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800 text-sm truncate">{user.full_name || 'مستخدم'}</div>
                    <div className="text-xs text-gray-400">{user.job_field || 'غير محدد'} • {user.city || 'غير محدد'}</div>
                  </div>
                  <div className="text-xs text-gray-400 flex-shrink-0">{formatDate(user.created_at)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Interviews */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-black text-gray-900">آخر المقابلات</h3>
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{stats.totalInterviews} مقابلة</span>
            </div>
            <div className="divide-y divide-gray-50">
              {stats.recentSessions.map((session) => (
                <div key={session.id} className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 ${
                    (session.overall_score || 0) >= 80 ? 'bg-green-100 text-green-700' :
                    (session.overall_score || 0) >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {session.overall_score || 0}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800 text-sm">
                      {session.interview_type === 'hr' ? 'مقابلة HR' :
                       session.interview_type === 'behavioral' ? 'سلوكية' :
                       session.interview_type === 'technical' ? 'تقنية' : 'شاملة'}
                    </div>
                    <div className="text-xs text-gray-400">{session.job_field || 'عام'}</div>
                  </div>
                  <div className="text-xs text-gray-400 flex-shrink-0">{formatDate(session.created_at)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Chart Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-black text-gray-900 text-lg mb-5">📊 ملخص الأداء حسب نوع المقابلة</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { type: 'مقابلات HR', count: stats.recentSessions.filter(s => s.interview_type === 'hr').length, color: 'bg-blue-500' },
              { type: 'سلوكية', count: stats.recentSessions.filter(s => s.interview_type === 'behavioral').length, color: 'bg-purple-500' },
              { type: 'تقنية', count: stats.recentSessions.filter(s => s.interview_type === 'technical').length, color: 'bg-green-500' },
            ].map((item) => (
              <div key={item.type} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <div className={`w-3 h-3 rounded-full ${item.color} flex-shrink-0`}></div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800 text-sm">{item.type}</div>
                  <div className="h-1.5 bg-gray-200 rounded-full mt-1.5 overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full`}
                      style={{ width: `${stats.totalInterviews > 0 ? (item.count / stats.totalInterviews) * 100 : 0}%` }}></div>
                  </div>
                </div>
                <span className="text-gray-500 text-sm font-bold flex-shrink-0">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
