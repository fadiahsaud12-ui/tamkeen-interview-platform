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
    email: '', password: '', confirmPassword: '',
    full_name: '', phone: '', city: '',
    job_field: '', experience_years: '0', education_level: '',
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
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (signUpError) throw signUpError

      if (data.user && !data.session) {
        localStorage.setItem('pending_profile', JSON.stringify({
          full_name: form.full_name, phone: form.phone, city: form.city,
          job_field: form.job_field, experience_years: parseInt(form.experience_years),
          education_level: form.education_level,
        }))
        setStep('confirm' as unknown as Step)
        return
      }

      if (data.user && data.session) {
        await supabase.from('users').upsert({
          id: data.user.id, email: form.email, full_name: form.full_name,
          phone: form.phone, city: form.city, job_field: form.job_field,
          experience_years: parseInt(form.experience_years), education_level: form.education_level,
        })
        router.push('/dashboard')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ'
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) setError('تعذر الاتصال بالخادم')
      else if (msg.includes('already registered')) setError('هذا البريد مسجل — يمكنك تسجيل الدخول')
      else if (msg.includes('Password should be at least')) setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
      else if (msg.includes('over_email_send_rate_limit') || msg.includes('rate limit')) setError('انتظر دقيقة وأعد المحاولة')
      else setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function nextStep() {
    setError('')
    if (step === 1) {
      if (!form.email || !form.password || !form.confirmPassword) { setError('يرجى ملء جميع الحقول'); return }
      if (form.password !== form.confirmPassword) { setError('كلمتا المرور غير متطابقتين'); return }
      if (form.password.length < 6) { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return }
      setStep(2)
    } else if (step === 2) {
      if (!form.full_name) { setError('يرجى إدخال اسمك الكامل'); return }
      setStep(3)
    } else {
      handleRegister()
    }
  }

  const stepLabels = ['معلومات الحساب', 'البيانات الشخصية', 'المجال المهني']

  if ((step as unknown as string) === 'confirm') {
    return (
      <div className="min-h-screen brand-gradient-hero flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="brand-card p-10 text-center bg-white">
            <div className="w-20 h-20 brand-gradient rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-3">تحقق من بريدك الإلكتروني</h1>
            <p className="text-gray-500 mb-2 text-sm">أرسلنا رابط التأكيد إلى</p>
            <p className="font-bold text-purple-700 text-lg mb-6 ltr">{form.email}</p>
            <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 text-right mb-6">
              <p className="text-purple-800 text-sm font-bold mb-2">الخطوات التالية:</p>
              <ol className="text-purple-700 text-sm space-y-1">
                <li>١. افتح بريدك الإلكتروني</li>
                <li>٢. ابحث عن رسالة من تمكين</li>
                <li>٣. انقر على رابط التأكيد</li>
                <li>٤. ستُحوَّل تلقائياً للمنصة</li>
              </ol>
            </div>
            <p className="text-gray-400 text-xs mb-5">لم تصلك الرسالة؟ تحقق من مجلد Spam</p>
            <Link href="/auth/login" className="text-purple-700 text-sm font-bold hover:underline">
              العودة لتسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[42%] brand-gradient-hero text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="geo-shape w-48 h-32 bottom-24 left-4 opacity-25"></div>
          <div className="geo-shape w-72 h-48 bottom-8 left-16 opacity-15" style={{transform:'rotate(20deg)'}}></div>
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
            انطلق نحو<br />
            <span className="text-gold-gradient">وظيفة أحلامك</span>
          </h2>
          <p className="text-purple-200 text-sm leading-relaxed mb-8 max-w-xs">
            سجّل مجاناً واستفد من أدوات الذكاء الاصطناعي لتحضير مقابلاتك المهنية.
          </p>
          {/* Step progress */}
          <div className="space-y-4">
            {stepLabels.map((label, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                  step > i + 1 ? 'bg-yellow-400 text-gray-900' :
                  step === i + 1 ? 'bg-white text-purple-900' : 'bg-white/10 text-white/40'
                }`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className={`text-sm font-medium transition-all ${step === i + 1 ? 'text-white' : step > i + 1 ? 'text-yellow-300' : 'text-white/40'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-purple-400 text-xs relative z-10">© ٢٠٢٤ منصة تمكين — المملكة العربية السعودية</p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-black">ت</span>
            </div>
            <div className="font-black text-gray-900 text-lg">منصة تمكين</div>
          </div>
          {/* Mobile step indicator */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-8">
            {stepLabels.map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step > i + 1 ? 'bg-yellow-400 text-gray-900' :
                  step === i + 1 ? 'brand-gradient text-white shadow-md' : 'bg-gray-100 text-gray-400'
                }`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                {i < 2 && <div className={`w-6 h-0.5 transition-all ${step > i + 1 ? 'bg-yellow-400' : 'bg-gray-200'}`}></div>}
              </div>
            ))}
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-black text-gray-900 mb-1">إنشاء حساب جديد</h1>
            <p className="text-gray-500 text-sm">{stepLabels[(step as number) - 1]}</p>
          </div>

          <div className="space-y-5 fade-in">
            {step === 1 && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني *</label>
                  <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)}
                    placeholder="example@email.com" dir="ltr" className="brand-input text-right" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">كلمة المرور *</label>
                  <input type="password" value={form.password} onChange={(e) => updateForm('password', e.target.value)}
                    placeholder="6 أحرف على الأقل" dir="ltr" className="brand-input" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">تأكيد كلمة المرور *</label>
                  <input type="password" value={form.confirmPassword} onChange={(e) => updateForm('confirmPassword', e.target.value)}
                    placeholder="أعد إدخال كلمة المرور" dir="ltr" className="brand-input" />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">الاسم الكامل *</label>
                  <input type="text" value={form.full_name} onChange={(e) => updateForm('full_name', e.target.value)}
                    placeholder="محمد أحمد العتيبي" className="brand-input" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الجوال</label>
                  <input type="tel" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)}
                    placeholder="05xxxxxxxx" dir="ltr" className="brand-input text-right" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">المدينة</label>
                  <select value={form.city} onChange={(e) => updateForm('city', e.target.value)} className="brand-input bg-white">
                    <option value="">اختر مدينتك</option>
                    {CITIES_SA.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">المستوى التعليمي</label>
                  <select value={form.education_level} onChange={(e) => updateForm('education_level', e.target.value)} className="brand-input bg-white">
                    <option value="">اختر المستوى</option>
                    <option>دبلوم</option><option>بكالوريوس</option><option>ماجستير</option><option>دكتوراه</option>
                  </select>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">مجال العمل المستهدف *</label>
                  <select value={form.job_field} onChange={(e) => updateForm('job_field', e.target.value)} className="brand-input bg-white">
                    <option value="">اختر مجال عملك</option>
                    {JOB_FIELDS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">سنوات الخبرة</label>
                  <select value={form.experience_years} onChange={(e) => updateForm('experience_years', e.target.value)} className="brand-input bg-white">
                    <option value="0">بدون خبرة (خريج جديد)</option>
                    <option value="1">أقل من سنة</option>
                    <option value="2">١–٢ سنة</option>
                    <option value="3">٣–٥ سنوات</option>
                    <option value="7">٦–١٠ سنوات</option>
                    <option value="11">أكثر من ١٠ سنوات</option>
                  </select>
                </div>
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <p className="text-purple-700 text-sm">سنخصص المحتوى والأسئلة بناءً على هذه المعلومات لتجربة أكثر دقة وفائدة.</p>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {step > 1 && (
                <button onClick={() => setStep((s) => (s - 1) as Step)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold py-3.5 rounded-xl hover:bg-gray-50 transition-all text-sm">
                  ← السابق
                </button>
              )}
              <button onClick={nextStep} disabled={loading}
                className="flex-1 btn-primary py-3.5 text-sm disabled:opacity-60">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    جاري الإنشاء...
                  </span>
                ) : step === 3 ? 'إنشاء الحساب ✓' : 'التالي →'}
              </button>
            </div>

            <div className="text-center text-sm text-gray-500 pt-1">
              لديك حساب بالفعل؟{' '}
              <Link href="/auth/login" className="text-purple-700 font-bold hover:underline">تسجيل الدخول</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
