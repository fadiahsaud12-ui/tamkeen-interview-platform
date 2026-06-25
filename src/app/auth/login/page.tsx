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
        let role = 'user'
        try {
          const { data: profile } = await supabase.from('users').select('role').eq('id', data.user.id).single()
          role = profile?.role ?? 'user'
        } catch { /* table not ready */ }
        router.push(role === 'admin' ? '/admin' : '/dashboard')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ'
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        setError('تعذر الاتصال بالخادم — تحقق من اتصالك بالإنترنت')
      } else if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
      } else if (msg.includes('Email not confirmed') || msg.includes('email_not_confirmed')) {
        setError('يرجى تأكيد بريدك الإلكتروني أولاً — تحقق من صندوق الوارد')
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
    <div className="min-h-screen flex">
      {/* Left Panel — Brand */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] brand-gradient-hero text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="geo-shape w-48 h-32 bottom-24 left-4 opacity-25"></div>
          <div className="geo-shape w-72 h-48 bottom-8 left-16 opacity-15" style={{transform:'rotate(20deg)'}}></div>
          <div className="geo-shape w-36 h-24 bottom-40 left-48 opacity-20" style={{transform:'rotate(8deg)'}}></div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-11 h-11 bg-white/15 border border-white/25 rounded-xl flex items-center justify-center">
            <span className="font-black text-xl">ت</span>
          </div>
          <div>
            <div className="font-black text-lg">منصة تمكين</div>
            <div className="text-purple-300 text-xs">للمقابلات المهنية</div>
          </div>
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-4 leading-tight">
            استعد لمقابلتك<br />
            <span className="text-gold-gradient">بثقة واحترافية</span>
          </h2>
          <p className="text-purple-200 text-sm leading-relaxed max-w-xs">
            منصة تمكين تساعد الباحثين عن عمل في المملكة على التحضير الكامل لمقابلاتهم المهنية.
          </p>
          <div className="mt-8 space-y-3">
            {['تحليل السيرة الذاتية بالذكاء الاصطناعي','محاكاة مقابلات واقعية','تقييم الاستعداد الوظيفي'].map((t) => (
              <div key={t} className="flex items-center gap-3 text-sm text-purple-200">
                <div className="w-5 h-5 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-yellow-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                </div>
                {t}
              </div>
            ))}
          </div>
        </div>
        <p className="text-purple-400 text-xs relative z-10">© ٢٠٢٤ منصة تمكين — المملكة العربية السعودية</p>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="flex lg:hidden items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-black">ت</span>
            </div>
            <div className="font-black text-gray-900 text-lg">منصة تمكين</div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900 mb-2">مرحباً بعودتك</h1>
            <p className="text-gray-500">سجّل دخولك للمتابعة من حيث توقفت</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com" required dir="ltr" className="brand-input text-right" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">كلمة المرور</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required dir="ltr" className="brand-input" />
            </div>

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full text-base py-4 disabled:opacity-60">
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
            <Link href="/auth/register" className="text-purple-700 font-bold hover:text-purple-900 transition-colors">
              إنشاء حساب جديد
            </Link>
          </div>
          <p className="text-center text-xs text-gray-400 mt-8">
            بتسجيل دخولك، أنت توافق على شروط الاستخدام وسياسة الخصوصية
          </p>
        </div>
      </div>
    </div>
  )
}
