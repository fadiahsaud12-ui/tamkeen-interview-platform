'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'

const navItems = [
  { href: '/dashboard', icon: '🏠', label: 'الرئيسية' },
  { href: '/dashboard/resume', icon: '📄', label: 'تحليل السيرة الذاتية' },
  { href: '/dashboard/preparation', icon: '📚', label: 'مركز التحضير' },
  { href: '/dashboard/interview', icon: '🎯', label: 'محاكاة المقابلة' },
  { href: '/dashboard/assessment', icon: '📊', label: 'تقييم الاستعداد' },
  { href: '/dashboard/progress', icon: '📈', label: 'تتبع التقدم' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) {
        router.push('/auth/login')
        return
      }

      // Flush any pending profile data saved before email confirmation
      const pending = localStorage.getItem('pending_profile')
      if (pending) {
        try {
          const profile = JSON.parse(pending)
          await supabase.from('users').upsert({
            id: authUser.id,
            email: authUser.email ?? '',
            ...profile,
          })
          localStorage.removeItem('pending_profile')
        } catch {
          // Table might not exist yet — silently ignore
        }
      }

      const { data, error } = await supabase.from('users').select('*').eq('id', authUser.id).single()
      if (error && error.code !== 'PGRST116') {
        // PGRST116 = row not found (table exists, user row not yet created by trigger)
        console.warn('users table error:', error.message)
      }
      setUser(data ?? { id: authUser.id, email: authUser.email, full_name: null, role: 'user' } as User)
      setLoading(false)
    }
    loadUser()
  }, [router])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-500">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 right-0 h-full w-72 bg-white border-l border-gray-100 shadow-xl z-30 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:shadow-none lg:border-l ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="w-11 h-11 gradient-bg rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">ت</div>
              <div>
                <div className="font-black text-gray-900">منصة تمكين</div>
                <div className="text-xs text-gray-400">للمقابلات المهنية</div>
              </div>
            </Link>
          </div>

          {/* User Info */}
          <div className="px-5 py-4 bg-blue-50 mx-4 mt-4 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 gradient-bg rounded-full flex items-center justify-center text-white font-bold text-sm shadow">
                {user?.full_name?.charAt(0) || 'م'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 text-sm truncate">{user?.full_name || 'المستخدم'}</div>
                <div className="text-xs text-gray-500 truncate">{user?.job_field || 'غير محدد'}</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-2">القائمة الرئيسية</p>
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                    isActive
                      ? 'bg-blue-700 text-white shadow-md shadow-blue-200'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                  {isActive && <span className="mr-auto w-1.5 h-1.5 bg-white rounded-full"></span>}
                </Link>
              )
            })}
          </nav>

          {/* Bottom */}
          <div className="p-4 border-t border-gray-100 space-y-2">
            <Link href="/dashboard/profile" onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 transition-all text-sm font-medium">
              <span>⚙️</span><span>إعدادات الحساب</span>
            </Link>
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all text-sm font-medium">
              <span>🚪</span><span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-100 px-4 sm:px-6 h-16 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex-1">
            <p className="text-gray-400 text-sm hidden sm:block">
              {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">
              <span className="text-xl">🔔</span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full"></span>
            </button>
            <div className="w-9 h-9 gradient-bg rounded-full flex items-center justify-center text-white font-bold text-sm shadow cursor-pointer">
              {user?.full_name?.charAt(0) || 'م'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
