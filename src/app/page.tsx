import Link from 'next/link'

const features = [
  {
    icon: '📄',
    title: 'تحليل السيرة الذاتية',
    desc: 'رفع السيرة الذاتية وتلقي تقييم شامل بالذكاء الاصطناعي مع درجة ATS وتوصيات محددة للتحسين',
    color: 'bg-blue-50 border-blue-100',
    iconBg: 'bg-blue-100',
  },
  {
    icon: '🎯',
    title: 'محاكاة المقابلات',
    desc: 'تدرب مع محاور ذكي يطرح أسئلة واقعية ويقيّم إجاباتك ويوجهك نحو الأداء الاحترافي',
    color: 'bg-purple-50 border-purple-100',
    iconBg: 'bg-purple-100',
  },
  {
    icon: '📚',
    title: 'مكتبة الأسئلة',
    desc: 'مئات الأسئلة الشائعة في المقابلات مع نماذج إجابات وأفضل الاستراتيجيات للنجاح',
    color: 'bg-green-50 border-green-100',
    iconBg: 'bg-green-100',
  },
  {
    icon: '📊',
    title: 'لوحة التقدم',
    desc: 'تتبع تحسنك المستمر عبر مؤشرات الأداء التفصيلية وخطة تطوير مخصصة لك',
    color: 'bg-amber-50 border-amber-100',
    iconBg: 'bg-amber-100',
  },
]

const stats = [
  { value: '+٥٠٠٠', label: 'متدرب استفاد' },
  { value: '٩٢٪', label: 'نجحوا في المقابلات' },
  { value: '+١٠٠', label: 'سؤال في المكتبة' },
  { value: '٢٤/٧', label: 'متاح دائماً' },
]

const steps = [
  { num: '١', title: 'أنشئ حسابك', desc: 'سجل مجاناً وأضف معلوماتك ومجال عملك المستهدف' },
  { num: '٢', title: 'حلّل سيرتك الذاتية', desc: 'ارفع سيرتك واحصل على تقييم فوري مع توصيات تحسين' },
  { num: '٣', title: 'تدرب على المقابلة', desc: 'أجرِ مقابلات تجريبية واقعية مع ذكائنا الاصطناعي' },
  { num: '٤', title: 'انطلق بثقة', desc: 'حضّر نفسك كاملاً واحصل على وظيفة أحلامك' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-md">
                ت
              </div>
              <div>
                <div className="font-bold text-gray-900 text-base leading-tight">منصة تمكين</div>
                <div className="text-xs text-gray-400">للمقابلات المهنية</div>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
              <a href="#features" className="hover:text-blue-700 transition-colors">المميزات</a>
              <a href="#how" className="hover:text-blue-700 transition-colors">كيف تعمل</a>
              <a href="#stats" className="hover:text-blue-700 transition-colors">إحصائيات</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/auth/login" className="text-blue-700 font-semibold text-sm hover:underline hidden sm:block">
                تسجيل الدخول
              </Link>
              <Link href="/auth/register" className="gradient-bg text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg hover:opacity-90 transition-all">
                ابدأ مجاناً
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="gradient-bg text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-5 py-2 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            مدعوم بالذكاء الاصطناعي — مخصص لسوق العمل السعودي
          </div>
          <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
            استعد لمقابلتك القادمة
            <br />
            <span className="text-yellow-300">بثقة واحترافية</span>
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            منصة تمكين تجمع بين تحليل السيرة الذاتية بالذكاء الاصطناعي ومحاكاة المقابلات الواقعية لتضمن حصولك على وظيفة أحلامك في المملكة العربية السعودية
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="bg-white text-blue-700 font-bold text-lg px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
              🚀 ابدأ التحضير مجاناً
            </Link>
            <Link href="/auth/login" className="border-2 border-white/50 text-white font-semibold text-lg px-8 py-4 rounded-2xl hover:bg-white/10 transition-all">
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="bg-white border-b border-gray-100 py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl md:text-4xl font-black text-blue-700 mb-1">{s.value}</div>
                <div className="text-gray-500 text-sm font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 max-w-6xl mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">كل ما تحتاجه في مكان واحد</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">أدوات ذكية متكاملة تساعدك على التحضير الكامل لمقابلات العمل</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.title} className={`rounded-2xl border p-8 ${f.color} hover:shadow-md transition-all`}>
              <div className={`w-14 h-14 ${f.iconBg} rounded-2xl flex items-center justify-center text-2xl mb-5`}>
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
              <p className="text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="bg-white py-20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">كيف تعمل المنصة؟</h2>
            <p className="text-gray-500 text-lg">أربع خطوات بسيطة نحو وظيفة أحلامك</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-5">
                <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center text-white font-black text-lg flex-shrink-0 shadow-md">
                  {step.num}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-black mb-6">جاهز للانطلاق؟</h2>
          <p className="text-blue-100 text-lg mb-10">انضم إلى آلاف الباحثين عن عمل الذين حسّنوا فرصهم مع منصة تمكين</p>
          <Link href="/auth/register" className="bg-white text-blue-700 font-bold text-xl px-10 py-5 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all inline-block">
            ابدأ رحلتك المهنية الآن ←
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-9 h-9 gradient-bg rounded-xl flex items-center justify-center text-white font-bold shadow">ت</div>
          <span className="font-bold text-white text-lg">منصة تمكين للمقابلات المهنية</span>
        </div>
        <p className="text-sm">© ٢٠٢٤ منصة تمكين — جميع الحقوق محفوظة | المملكة العربية السعودية</p>
      </footer>
    </div>
  )
}
