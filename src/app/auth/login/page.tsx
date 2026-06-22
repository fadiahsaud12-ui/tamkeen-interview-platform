'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
      if (data.user) {
        // Try to get role — silently fall back if users table not set up yet
        let role = 'user'
        try {
          const { data: profile } = await supabase.from('users').select('role').eq('id', data.user.id).single()
          role = profile?.role ?? 'user'
        } catch { /* table not ready — treat as regular user */ }

        router.push(role === 'admin' ? '/admin' : '/dashboard')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ'
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        setError('تعذر الاتصال بالخادم — تحقق من اتصالك بالإنترنت')
      } else if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
      } else if (msg.includes('Email not confirmed') || msg.includes('email_not_confirmed')) {
        setError('يرجى تأكيد بريدك الإلكتروني أولاً — تحقق من صندوق الوارد أو Spam')
      } else if (msg.includes('Too many requests') || msg.includes('rate_limit')) {
        setError('محاولات كثيرة — انتظر دقيقة وأعد المحاولة')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg">ت</div>
            <div className="text-right">
              <div className="font-black text-gray-900 text-lg">منصة تمكين</div>
              <div className="text-xs text-gray-400">للمقابلات المهنية</div>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-gray-900">مرحباً بعودتك!</h1>
          <p className="text-gray-500 mt-1">سجل دخولك للمتابعة</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-right"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                dir="ltr"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-bg text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  جاري تسجيل الدخول...
                </span>
              ) : 'تسجيل الدخول'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            ليس لديك حساب؟{' '}
            <Link href="/auth/register" className="text-blue-700 font-bold hover:underline">
              إنشاء حساب جديد
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          بتسجيل دخولك، أنت توافق على شروط الاستخدام وسياسة الخصوصية
        </p>
      </div>
    </div>
  )
}
