import Link from 'next/link'

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'تحليل السيرة الذاتية',
    desc: 'تقييم شامل بالذكاء الاصطناعي مع درجة ATS وتوصيات مفصلة للتحسين',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
    title: 'محاكاة المقابلات',
    desc: 'محاور ذكي يطرح أسئلة واقعية ويقيّم إجاباتك بمعايير احترافية دقيقة',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    title: 'مكتبة التحضير',
    desc: 'مئات الأسئلة مع نماذج إجابة وفق منهجية STAR وأفضل استراتيجيات النجاح',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'لوحة التقدم',
    desc: 'تتبع تطورك عبر مؤشرات أداء تفصيلية وخطة تحسين مخصصة لمسيرتك',
  },
]

const stats = [
  { value: '+٥٠٠٠', label: 'متدرب استفاد' },
  { value: '٩٢٪', label: 'نجاح في المقابلات' },
  { value: '+١٠٠', label: 'سؤال في المكتبة' },
  { value: '٢٤/٧', label: 'متاح دائماً' },
]

const steps = [
  { num: '١', title: 'أنشئ حسابك مجاناً', desc: 'سجّل بياناتك ومجال عملك المستهدف في دقيقتين' },
  { num: '٢', title: 'حلّل سيرتك الذاتية', desc: 'ارفع سيرتك واحصل على تقرير فوري بالذكاء الاصطناعي' },
  { num: '٣', title: 'تدرب على المقابلة', desc: 'أجرِ جلسات محاكاة واقعية مع محاورنا الذكي' },
  { num: '٤', title: 'انطلق بثقة كاملة', desc: 'قيّم استعدادك واحصل على وظيفة أحلامك' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Tajawal', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-purple-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center shadow-md">
                <span className="text-white font-black text-lg">ت</span>
              </div>
              <div>
                <div className="font-black text-gray-900 text-base leading-tight">منصة تمكين</div>
                <div className="text-xs text-purple-500 font-medium">للمقابلات المهنية</div>
              </div>
            </div>
            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-7 text-sm font-semibold text-gray-500">
              <a href="#features" className="hover:text-purple-700 transition-colors">المميزات</a>
              <a href="#how" className="hover:text-purple-700 transition-colors">كيف تعمل</a>
              <a href="#stats" className="hover:text-purple-700 transition-colors">إحصائيات</a>
            </div>
            {/* CTA */}
            <div className="flex items-center gap-3">
              <Link href="/auth/login" className="hidden sm:block text-sm font-semibold text-purple-700 hover:text-purple-900 transition-colors">
                تسجيل الدخول
              </Link>
              <Link href="/auth/register" className="btn-primary text-sm px-5 py-2.5">
                ابدأ مجاناً
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="brand-gradient-hero text-white relative overflow-hidden py-24 md:py-36">
        {/* Geometric decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="geo-shape w-48 h-32 bottom-16 left-8 opacity-30"></div>
          <div className="geo-shape w-72 h-48 bottom-4 left-32 opacity-20" style={{transform:'rotate(20deg)'}}></div>
          <div className="geo-shape w-36 h-24 bottom-32 left-64 opacity-15" style={{transform:'rotate(10deg)'}}></div>
          <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-5"
            style={{background:'radial-gradient(circle, #7C3AED, transparent)', transform:'translate(30%,-30%)'}}></div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 border border-white/20 bg-white/10 backdrop-blur-sm rounded-full px-5 py-2 text-sm font-medium mb-10">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            مدعوم بالذكاء الاصطناعي — مخصص لسوق العمل في المملكة
          </div>

          <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
            استعد لمقابلتك القادمة
            <br />
            <span className="text-gold-gradient">بثقة واحترافية</span>
          </h1>

          <p className="text-lg md:text-xl text-purple-200 mb-12 max-w-2xl mx-auto leading-relaxed">
            منصة تمكين تجمع بين تحليل السيرة الذاتية بالذكاء الاصطناعي ومحاكاة المقابلات الواقعية لتضمن حصولك على وظيفتك المستهدفة
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="btn-gold text-base px-10 py-4">
              ابدأ رحلتك مجاناً ←
            </Link>
            <Link href="/auth/login" className="btn-outline text-base px-10 py-4">
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section id="stats" className="bg-white border-b border-gray-100 py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl md:text-4xl font-black text-brand-gradient mb-2">{s.value}</div>
                <div className="text-gray-500 text-sm font-semibold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24" style={{background:'#FAFAFF'}}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="badge-purple mb-4 inline-block">أدوات متكاملة</span>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-3 mb-4">كل ما تحتاجه في مكان واحد</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">أدوات ذكاء اصطناعي متكاملة تغطي كل جانب من جوانب التحضير للمقابلة</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div key={i} className="brand-card p-8 group">
                <div className="w-14 h-14 brand-gradient rounded-2xl flex items-center justify-center text-white mb-5 shadow-md group-hover:scale-110 transition-transform duration-300">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="badge-gold mb-4 inline-block">خطوات بسيطة</span>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mt-3 mb-4">كيف تعمل المنصة؟</h2>
            <p className="text-gray-500 text-lg">أربع خطوات نحو وظيفة أحلامك</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-5 group">
                <div className="flex-shrink-0">
                  <div className="w-13 h-13 brand-gradient rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg w-12 h-12 group-hover:scale-110 transition-transform">
                    {step.num}
                  </div>
                </div>
                <div className="pt-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-500 leading-relaxed text-sm">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="brand-gradient-hero text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="geo-shape w-64 h-40 bottom-8 right-8 opacity-20"></div>
          <div className="geo-shape w-96 h-64 bottom-0 right-24 opacity-10" style={{transform:'rotate(25deg)'}}></div>
        </div>
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-black mb-5">جاهز للانطلاق؟</h2>
          <p className="text-purple-200 text-lg mb-10">انضم لآلاف الباحثين عن عمل الذين حسّنوا فرصهم مع منصة تمكين</p>
          <Link href="/auth/register" className="btn-gold text-lg px-12 py-5 inline-block">
            ابدأ رحلتك المهنية الآن ←
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-950 text-gray-400 py-10 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-9 h-9 brand-gradient rounded-xl flex items-center justify-center shadow">
            <span className="text-white font-bold text-sm">ت</span>
          </div>
          <span className="font-bold text-white text-lg">منصة تمكين للمقابلات المهنية</span>
        </div>
        <p className="text-sm">© ٢٠٢٤ منصة تمكين — جميع الحقوق محفوظة | المملكة العربية السعودية</p>
      </footer>
    </div>
  )
}
