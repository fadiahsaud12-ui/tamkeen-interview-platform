'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { JOB_FIELDS, CITIES_SA } from '@/lib/utils'
import type { User } from '@/types'

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    city: '',
    job_field: '',
    experience_years: '0',
    education_level: '',
    linkedin_url: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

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
          city: data.city || '',
          job_field: data.job_field || '',
          experience_years: data.experience_years?.toString() || '0',
          education_level: data.education_level || '',
          linkedin_url: data.linkedin_url || '',
        })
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
    await supabase.from('users').update({
      ...form,
      experience_years: parseInt(form.experience_years),
    }).eq('id', authUser.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="spinner"></div></div>

  return (
    <div className="max-w-2xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">إعدادات الحساب</h1>
        <p className="text-gray-500">تحديث بياناتك الشخصية والمهنية</p>
      </div>

      {/* Avatar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 gradient-bg rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg">
            {form.full_name?.charAt(0) || 'م'}
          </div>
          <div>
            <div className="font-black text-gray-900 text-xl">{form.full_name || 'المستخدم'}</div>
            <div className="text-gray-400">{user?.email}</div>
            <div className="text-sm text-blue-600 font-medium mt-1">{form.job_field || 'لم يتم تحديد المجال'}</div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
        <h2 className="font-black text-gray-900 text-lg border-b border-gray-100 pb-3">البيانات الشخصية</h2>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">الاسم الكامل</label>
            <input type="text" value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">رقم الجوال</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              dir="ltr" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-right" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">المدينة</label>
            <select value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">اختر مدينتك</option>
              {CITIES_SA.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">المستوى التعليمي</label>
            <select value={form.education_level} onChange={(e) => setForm((p) => ({ ...p, education_level: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">اختر المستوى</option>
              <option>دبلوم</option><option>بكالوريوس</option><option>ماجستير</option><option>دكتوراه</option>
            </select>
          </div>
        </div>

        <h2 className="font-black text-gray-900 text-lg border-b border-gray-100 pb-3 pt-2">المعلومات المهنية</h2>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">مجال العمل</label>
            <select value={form.job_field} onChange={(e) => setForm((p) => ({ ...p, job_field: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">اختر مجالك</option>
              {JOB_FIELDS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">سنوات الخبرة</label>
            <select value={form.experience_years} onChange={(e) => setForm((p) => ({ ...p, experience_years: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="0">بدون خبرة</option>
              <option value="1">أقل من سنة</option>
              <option value="2">١–٢ سنة</option>
              <option value="3">٣–٥ سنوات</option>
              <option value="7">٦–١٠ سنوات</option>
              <option value="11">+١٠ سنوات</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">رابط LinkedIn</label>
            <input type="url" value={form.linkedin_url} onChange={(e) => setForm((p) => ({ ...p, linkedin_url: e.target.value }))}
              placeholder="https://linkedin.com/in/..." dir="ltr"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-right" />
          </div>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm font-medium">
            ✅ تم حفظ التغييرات بنجاح
          </div>
        )}

        <button type="submit" disabled={saving}
          className="w-full gradient-bg text-white font-bold py-4 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-60">
          {saving ? '⏳ جاري الحفظ...' : '💾 حفظ التغييرات'}
        </button>
      </form>
    </div>
  )
}
