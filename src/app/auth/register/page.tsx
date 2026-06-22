'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { JOB_FIELDS, CITIES_SA } from '@/lib/utils'

type Step = 1 | 2 | 3

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    phone: '',
    city: '',
    job_field: '',
    experience_years: '0',
    education_level: '',
  })

  function updateForm(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleRegister() {
    setLoading(true)
    setError('')
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: { full_name: form.full_name },
          // Supabase will redirect here after email confirmation
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (signUpError) throw signUpError

      if (data.user && !data.session) {
        // Email confirmation required — save profile to localStorage,
        // the dashboard will pick it up after the user confirms and logs in
        localStorage.setItem('pending_profile', JSON.stringify({
          full_name: form.full_name,
          phone: form.phone,
          city: form.city,
          job_field: form.job_field,
          experience_years: parseInt(form.experience_years),
          education_level: form.education_level,
        }))
        setStep('confirm' as unknown as Step)
        return
      }

      if (data.user && data.session) {
        // Email autoconfirm is on — save profile and go to dashboard
        await supabase.from('users').upsert({
          id: data.user.id,
          email: form.email,
          full_name: form.full_name,
          phone: form.phone,
          city: form.city,
          job_field: form.job_field,
          experience_years: parseInt(form.experience_years),
          education_level: form.education_level,
        })
        router.push('/dashboard')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ'
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        setError('تعذر الاتصال بالخادم — تحقق من اتصالك بالإنترنت وإعدادات .env.local')
      } else if (msg.includes('already registered') || msg.includes('User already registered')) {
        setError('هذا البريد الإلكتروني مسجل مسبقاً — يمكنك تسجيل الدخول')
      } else if (msg.includes('Password should be at least')) {
        setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
      } else if (msg.includes('invalid') && msg.includes('email')) {
        setError('صيغة البريد الإلكتروني غير صحيحة')
      } else if (msg.includes('email_address_invalid')) {
        setError('البريد الإلكتروني غير مقبول — استخدم بريداً حقيقياً')
      } else if (msg.includes('over_email_send_rate_limit') || msg.includes('rate limit')) {
        setError('تم إرسال كثير من الرسائل مؤخراً — انتظر دقيقة وأعد المحاولة')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  function nextStep() {
    setError('')
    if (step === 1) {
      if (!form.email || !form.password || !form.confirmPassword) {
        setError('يرجى ملء جميع الحقول المطلوبة')
        return
      }
      if (form.password !== form.confirmPassword) {
        setError('كلمتا المرور غير متطابقتين')
        return
      }
      if (form.password.length < 6) {
        setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
        return
      }
      setStep(2)
    } else if (step === 2) {
      if (!form.full_name) {
        setError('يرجى إدخال اسمك الكامل')
        return
      }
      setStep(3)
    } else {
      handleRegister()
    }
  }

  const stepLabels = ['معلومات الحساب', 'البيانات الشخصية', 'المجال المهني']

  // Flag placeholder config — real projects have a project ref, not generic strings
  const isPlaceholderConfig =
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('abcdefghijklmno') ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('xyzcompany') ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === 'REPLACE_WITH_ANON_KEY'

  // Email confirmation screen shown after successful signUp with email confirmation required
  if ((step as unknown as string) === 'confirm') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-10">
            <div className="text-6xl mb-5">📧</div>
            <h1 className="text-2xl font-black text-gray-900 mb-3">تحقق من بريدك الإلكتروني</h1>
            <p className="text-gray-500 mb-2">
              أرسلنا رابط التأكيد إلى:
            </p>
            <p className="font-bold text-blue-700 text-lg mb-6 ltr">{form.email}</p>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-right mb-6">
              <p className="text-blue-800 text-sm font-semibold mb-2">📋 الخطوات التالية:</p>
              <ol className="text-blue-700 text-sm space-y-1">
                <li>١. افتح بريدك الإلكتروني</li>
                <li>٢. ابحث عن رسالة من Supabase أو تمكين</li>
                <li>٣. انقر على رابط التأكيد</li>
                <li>٤. ستُحوَّل تلقائياً للمنصة</li>
              </ol>
            </div>
            <p className="text-gray-400 text-xs mb-4">لم تصلك الرسالة؟ تحقق من مجلد Spam</p>
            <Link href="/auth/login" className="text-blue-600 text-sm font-semibold hover:underline">
              العودة لتسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Setup Warning Banner */}
        {isPlaceholderConfig && (
          <div className="mb-6 bg-amber-50 border-2 border-amber-300 rounded-2xl p-4">
            <p className="font-bold text-amber-800 text-sm mb-2">⚠️ إعداد مطلوب قبل التسجيل</p>
            <p className="text-amber-700 text-sm mb-3">
              ملف <code className="bg-amber-100 px-1 rounded font-mono">.env.local</code> يحتوي على مفاتيح وهمية.
              التسجيل لن يعمل حتى تضيف مفاتيح Supabase الحقيقية.
            </p>
            <ol className="text-amber-700 text-sm space-y-1 list-decimal list-inside">
              <li>اذهب إلى <span className="font-mono font-bold">supabase.com</span> وأنشئ مشروعاً جديداً</li>
              <li>انسخ الـ <strong>Project URL</strong> و <strong>anon key</strong> من Settings → API</li>
              <li>ضعهما في <code className="bg-amber-100 px-1 rounded font-mono">tamkeen/.env.local</code></li>
              <li>أعد تشغيل الخادم: <code className="bg-amber-100 px-1 rounded font-mono">npm run dev</code></li>
            </ol>
          </div>
        )}
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg">ت</div>
            <div className="text-right">
              <div className="font-black text-gray-900 text-lg">منصة تمكين</div>
              <div className="text-xs text-gray-400">للمقابلات المهنية</div>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-gray-900">إنشاء حساب جديد</h1>
          <p className="text-gray-500 mt-1">ابدأ رحلتك نحو وظيفة أحلامك</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {stepLabels.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step > i + 1 ? 'bg-green-500 text-white' :
                  step === i + 1 ? 'gradient-bg text-white shadow-md' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${step === i + 1 ? 'text-blue-700' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
              {i < 2 && <div className={`w-8 h-0.5 mb-4 transition-all ${step > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`}></div>}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">

          {step === 1 && (
            <div className="space-y-5 fade-in">
              <h2 className="text-lg font-bold text-gray-800 mb-5">معلومات الحساب</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني *</label>
                <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)}
                  placeholder="example@email.com" dir="ltr"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-right" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">كلمة المرور *</label>
                <input type="password" value={form.password} onChange={(e) => updateForm('password', e.target.value)}
                  placeholder="6 أحرف على الأقل" dir="ltr"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">تأكيد كلمة المرور *</label>
                <input type="password" value={form.confirmPassword} onChange={(e) => updateForm('confirmPassword', e.target.value)}
                  placeholder="أعد إدخال كلمة المرور" dir="ltr"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 fade-in">
              <h2 className="text-lg font-bold text-gray-800 mb-5">البيانات الشخصية</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">الاسم الكامل *</label>
                <input type="text" value={form.full_name} onChange={(e) => updateForm('full_name', e.target.value)}
                  placeholder="محمد أحمد العتيبي"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الجوال</label>
                <input type="tel" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)}
                  placeholder="05xxxxxxxx" dir="ltr"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-right" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">المدينة</label>
                <select value={form.city} onChange={(e) => updateForm('city', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white">
                  <option value="">اختر مدينتك</option>
                  {CITIES_SA.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">المستوى التعليمي</label>
                <select value={form.education_level} onChange={(e) => updateForm('education_level', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white">
                  <option value="">اختر المستوى</option>
                  <option>دبلوم</option>
                  <option>بكالوريوس</option>
                  <option>ماجستير</option>
                  <option>دكتوراه</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 fade-in">
              <h2 className="text-lg font-bold text-gray-800 mb-5">المجال المهني المستهدف</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">مجال العمل المستهدف *</label>
                <select value={form.job_field} onChange={(e) => updateForm('job_field', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white">
                  <option value="">اختر مجال عملك</option>
                  {JOB_FIELDS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">سنوات الخبرة</label>
                <select value={form.experience_years} onChange={(e) => updateForm('experience_years', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white">
                  <option value="0">بدون خبرة (خريج جديد)</option>
                  <option value="1">أقل من سنة</option>
                  <option value="2">١–٢ سنة</option>
                  <option value="3">٣–٥ سنوات</option>
                  <option value="7">٦–١٠ سنوات</option>
                  <option value="11">أكثر من ١٠ سنوات</option>
                </select>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-blue-700 text-sm">
                  🎯 سنخصص أسئلة المقابلة والتقييمات بناءً على هذه المعلومات لتحصل على تجربة أكثر دقة وفائدة.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              ⚠️ {error}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            {step > 1 && (
              <button onClick={() => setStep((s) => (s - 1) as Step)}
                className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-all">
                ← السابق
              </button>
            )}
            <button onClick={nextStep} disabled={loading}
              className="flex-1 gradient-bg text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-60">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  جاري إنشاء الحساب...
                </span>
              ) : step === 3 ? 'إنشاء الحساب ✓' : 'التالي →'}
            </button>
          </div>

          <div className="mt-5 text-center text-sm text-gray-500">
            لديك حساب بالفعل؟{' '}
            <Link href="/auth/login" className="text-blue-700 font-bold hover:underline">تسجيل الدخول</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
