'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'

const jobFields = [
  'تقنية المعلومات', 'الهندسة', 'المالية والمحاسبة', 'الإدارة والأعمال',
  'الموارد البشرية', 'التسويق والمبيعات', 'الطب والرعاية الصحية', 'التعليم',
  'القانون', 'العلوم والبحث', 'الإعلام والاتصال', 'أخرى',
]
const experienceLevels = ['طالب/حديث تخرج', 'أقل من سنة', '١-٣ سنوات', '٣-٥ سنوات', '٥-١٠ سنوات', 'أكثر من ١٠ سنوات']

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [form, setForm] = useState({ full_name: '', phone: '', job_field: '', experience_level: '', target_role: '', bio: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return
      const { data } = await supabase.from('users').select('*').eq('id', authUser.id).single()
      if (data) {
        setUser(data)
        setForm({
          full_name: data.full_name || '',
          phone: data.phone || '',
          job_field: data.job_field || '',
          experience_level: data.experience_level || '',
          target_role: data.target_role || '',
          bio: data.bio || '',
        })
      } else {
        setUser({ id: authUser.id, email: authUser.email } as User)
      }
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return
    await supabase.from('users').upsert({ id: authUser.id, email: authUser.email ?? '', ...form, updated_at: new Date().toISOString() })
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="spinner"></div></div>
  }

  const initials = form.full_name ? form.full_name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'م'

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900">الملف الشخصي</h1>
        <p className="text-gray-500 text-sm mt-1">أكمل ملفك لتحصل على توصيات مخصصة</p>
      </div>

      {/* Avatar card */}
      <div className="brand-card p-6 flex items-center gap-5">
        <div className="w-20 h-20 brand-gradient rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg flex-shrink-0">
          {initials}
        </div>
        <div>
          <div className="font-black text-gray-900 text-lg">{form.full_name || 'المستخدم'}</div>
          <div className="text-gray-500 text-sm mt-0.5">{user?.email}</div>
          <div className="flex gap-2 mt-2 flex-wrap">
            {form.job_field && <span className="badge-purple">{form.job_field}</span>}
            {form.experience_level && <span className="badge-gold">{form.experience_level}</span>}
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="brand-card p-6 space-y-5">
        <h2 className="font-black text-gray-900 border-b border-purple-50 pb-3">المعلومات الشخصية</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">الاسم الكامل</label>
            <input type="text" value={form.full_name} onChange={e => setForm(f => ({...f, full_name: e.target.value}))}
              placeholder="أدخل اسمك الكامل" className="brand-input w-full px-4 py-3 text-sm"/>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">رقم الجوال</label>
            <input type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))}
              placeholder="05xxxxxxxx" className="brand-input w-full px-4 py-3 text-sm" dir="ltr"/>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">المجال الوظيفي</label>
            <select value={form.job_field} onChange={e => setForm(f => ({...f, job_field: e.target.value}))}
              className="brand-input w-full px-4 py-3 text-sm bg-white">
              <option value="">اختر المجال</option>
              {jobFields.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">مستوى الخبرة</label>
            <select value={form.experience_level} onChange={e => setForm(f => ({...f, experience_level: e.target.value}))}
              className="brand-input w-full px-4 py-3 text-sm bg-white">
              <option value="">اختر المستوى</option>
              {experienceLevels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">المسمى الوظيفي المستهدف</label>
          <input type="text" value={form.target_role} onChange={e => setForm(f => ({...f, target_role: e.target.value}))}
            placeholder="مثال: مهندس برمجيات أول، مدير تسويق..." className="brand-input w-full px-4 py-3 text-sm"/>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">نبذة شخصية</label>
          <textarea value={form.bio} onChange={e => setForm(f => ({...f, bio: e.target.value}))}
            placeholder="اكتب نبذة مختصرة عن نفسك وخبراتك..." rows={4}
            className="brand-input w-full px-4 py-3 text-sm resize-none"/>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary px-8 py-3 disabled:opacity-60">
            {saving ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                جاري الحفظ...
              </span>
            ) : 'حفظ التغييرات'}
          </button>
          {saved && (
            <span className="flex items-center gap-2 text-emerald-600 text-sm font-semibold fade-in">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
              تم الحفظ بنجاح
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
