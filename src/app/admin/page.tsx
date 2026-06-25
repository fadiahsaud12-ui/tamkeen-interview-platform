'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'

interface Stats {
  totalUsers: number
  totalSessions: number
  totalResumes: number
  avgScore: number
}

interface UserRow {
  id: string
  full_name: string | null
  email: string
  job_field: string | null
  experience_level: string | null
  role: string
  created_at: string
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalSessions: 0, totalResumes: 0, avgScore: 0 })
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function loadData() {
      const [usersRes, sessionsRes, resumesRes] = await Promise.all([
        supabase.from('users').select('*').order('created_at', { ascending: false }),
        supabase.from('interview_sessions').select('overall_score').eq('status', 'completed'),
        supabase.from('resume_analyses').select('id'),
      ])
      const sessions = sessionsRes.data || []
      const avgScore = sessions.length > 0
        ? Math.round(sessions.reduce((a, s) => a + (s.overall_score || 0), 0) / sessions.length)
        : 0
      setStats({
        totalUsers: usersRes.data?.length || 0,
        totalSessions: sessions.length,
        totalResumes: resumesRes.data?.length || 0,
        avgScore,
      })
      setUsers(usersRes.data || [])
      setLoading(false)
    }
    loadData()
  }, [])

  const filtered = users.filter(u =>
    search === '' ||
    (u.full_name || '').includes(search) ||
    u.email.includes(search) ||
    (u.job_field || '').includes(search)
  )

  async function toggleAdmin(userId: string, currentRole: string) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    await supabase.from('users').update({ role: newRole }).eq('id', userId)
    setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="spinner"></div></div>
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900">لوحة التحكم</h1>
        <p className="text-gray-500 text-sm mt-1">نظرة شاملة على أداء المنصة والمستخدمين</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'إجمالي المستخدمين', value: stats.totalUsers, color: 'text-purple-700', border: 'border-purple-100', bg: 'bg-purple-50' },
          { label: 'المقابلات المنجزة', value: stats.totalSessions, color: 'text-violet-700', border: 'border-violet-100', bg: 'bg-violet-50' },
          { label: 'تحليلات السيرة', value: stats.totalResumes, color: 'text-indigo-700', border: 'border-indigo-100', bg: 'bg-indigo-50' },
          { label: 'متوسط الدرجات', value: `${stats.avgScore}/١٠٠`, color: 'text-yellow-700', border: 'border-yellow-100', bg: 'bg-yellow-50' },
        ].map((stat) => (
          <div key={stat.label} className={`brand-card p-5 border ${stat.border}`}>
            <div className={`text-3xl font-black ${stat.color} mb-1`}>{stat.value}</div>
            <div className="text-gray-500 text-sm font-semibold mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div className="brand-card overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-wrap items-center gap-3 justify-between">
          <h2 className="font-black text-gray-900">المستخدمون ({filtered.length})</h2>
          <div className="relative">
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو البريد..."
              className="brand-input px-4 py-2.5 pr-10 text-sm w-64"
            />
            <svg className="absolute top-1/2 right-3 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold text-xs">
                <th className="px-5 py-3 text-right">المستخدم</th>
                <th className="px-5 py-3 text-right hidden md:table-cell">المجال</th>
                <th className="px-5 py-3 text-right hidden lg:table-cell">تاريخ التسجيل</th>
                <th className="px-5 py-3 text-right">الصلاحية</th>
                <th className="px-5 py-3 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((user) => {
                const initials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2) : user.email[0].toUpperCase()
                return (
                  <tr key={user.id} className="hover:bg-purple-50/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 brand-gradient rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {initials}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{user.full_name || '—'}</div>
                          <div className="text-xs text-gray-400">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600 hidden md:table-cell">
                      {user.job_field || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs hidden lg:table-cell">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge-${user.role === 'admin' ? 'purple' : 'gold'}`}>
                        {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button onClick={() => toggleAdmin(user.id, user.role)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                          user.role === 'admin'
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                        }`}>
                        {user.role === 'admin' ? 'إلغاء الإدارة' : 'منح الإدارة'}
                      </button>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400 text-sm">لا توجد نتائج</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
