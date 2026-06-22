'use client'

import { useState } from 'react'

const categories = [
  { id: 'hr', label: 'مقابلة الموارد البشرية', icon: '👔', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { id: 'behavioral', label: 'الأسئلة السلوكية', icon: '🧠', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { id: 'technical', label: 'الأسئلة التقنية', icon: '💻', color: 'bg-green-50 border-green-200 text-green-700' },
  { id: 'star', label: 'منهجية STAR', icon: '⭐', color: 'bg-amber-50 border-amber-200 text-amber-700' },
  { id: 'salary', label: 'تفاوض الراتب', icon: '💰', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  { id: 'tips', label: 'نصائح المقابلات', icon: '💡', color: 'bg-rose-50 border-rose-200 text-rose-700' },
]

const content: Record<string, { questions?: { q: string; a: string; tip?: string }[]; guide?: { title: string; content: string }[] }> = {
  hr: {
    questions: [
      { q: 'أخبرني عن نفسك', a: 'ابدأ بالسياق المهني: مسماك الوظيفي، خبرتك، ثم ما يؤهلك لهذه الوظيفة. اجعلها من دقيقة إلى دقيقتين.', tip: '🎯 تدرب على هذه الإجابة حتى تصبح طبيعية وواثقة' },
      { q: 'ما هي نقاط قوتك الرئيسية الثلاث؟', a: 'اذكر 3 مهارات قابلة للقياس وادعمها بأمثلة. مثلاً: "القدرة على التحليل — ساعدت في تخفيض التكاليف بنسبة 20%"', tip: '📊 استخدم أرقاماً وإنجازات محددة' },
      { q: 'ما هي أبرز نقاط ضعفك وكيف تعمل على تحسينها؟', a: 'اذكر نقطة ضعف حقيقية لكن غير جوهرية، ثم أكد على الخطوات التي تتخذها لتحسينها.', tip: '⚠️ لا تقل "أعمل بجد أكثر مما ينبغي" — كلنا سمعناها' },
      { q: 'لماذا تريد مغادرة وظيفتك الحالية؟', a: 'ركز على البحث عن فرص جديدة وتحديات أكبر. تجنب انتقاد صاحب العمل السابق تماماً.', tip: '🤐 لا تتحدث سلباً عن صاحب العمل السابق أبداً' },
      { q: 'أين ترى نفسك بعد 5 سنوات؟', a: 'أظهر طموحاً يتماشى مع نمو الشركة. مثلاً: "أتطلع لتولي مسؤولية إدارة فريق في [مجالك]"', tip: '🔭 ربط طموحاتك بنجاح الشركة يُظهر ولاءك' },
      { q: 'لماذا يجب أن نختارك من بين المتقدمين؟', a: 'اجمع بين مهاراتك الفريدة وإنجازاتك القابلة للقياس والقيمة التي ستضيفها للفريق.', tip: '💪 هذه فرصتك للتميز — كن واثقاً ومحدداً' },
    ],
  },
  behavioral: {
    questions: [
      { q: 'أعطني مثالاً على موقف تعاملت فيه مع ضغط كبير في العمل', a: 'استخدم منهجية STAR: الموقف، المهمة، الإجراء، النتيجة. حدد المشكلة وكيف نظمت أولوياتك وحققت النتيجة المطلوبة.', tip: '⏱️ لا تتجاوز دقيقتين في إجابتك' },
      { q: 'حدثني عن وقت اختلفت مع زميل أو مدير. كيف تصرفت؟', a: 'أظهر مهارة التواصل والحل البناء. ركز على الاستماع الفعّال والتوصل لحل يخدم مصلحة الفريق.', tip: '🤝 أظهر أنك تُقدّم مصلحة الفريق على المواقف الشخصية' },
      { q: 'أعطني مثالاً على مبادرة قمت بها دون أن يُطلب منك ذلك', a: 'اذكر موقفاً محدداً أظهرت فيه المبادرة وريادة الفكر. ركز على الأثر الإيجابي الذي أحدثته.', tip: '🚀 الإجابات المحددة تترك أثراً أقوى من العامة' },
      { q: 'أخبرني عن وقت فشلت فيه. ماذا تعلمت؟', a: 'اختر موقفاً تعلمت منه وتطورت. أظهر النضج والقدرة على تحويل التحديات إلى دروس.', tip: '📚 الخطأ الذي تعلمت منه يكشف عن شخصيتك الحقيقية' },
      { q: 'كيف تتعامل مع أعضاء الفريق الصعبين؟', a: 'ركز على التواصل المباشر والإيجابي والبحث عن أرضية مشتركة. تجنب أي انتقاد شخصي.', tip: '💬 اذكر مثالاً حقيقياً يُثبت كلامك' },
    ],
  },
  technical: {
    questions: [
      { q: 'كيف تواجه مشكلة تقنية معقدة لأول مرة؟', a: 'أوضح منهجية منظمة: تحليل المشكلة، تقسيمها، البحث، التجريب، التوثيق. هذا يُظهر تفكيرك المنهجي.', tip: '🔍 أظهر منهجية واضحة لا مجرد حلول عشوائية' },
      { q: 'كيف تحافظ على تحديث مهاراتك التقنية؟', a: 'اذكر مصادرك: الدورات الإلكترونية، المؤتمرات، المشاريع الجانبية، المجتمعات التقنية. كن محدداً.', tip: '📖 اذكر مصادر وأدوات تعلم محددة تستخدمها' },
      { q: 'ما أصعب مشروع تقني عملت عليه؟', a: 'اشرح التحديات التقنية تحديداً، وقرارات التصميم التي اتخذتها، والنتائج المحققة. استخدم مصطلحات تقنية مناسبة.', tip: '🏗️ التحديات التقنية المحددة أكثر إقناعاً من العامة' },
    ],
  },
  star: {
    guide: [
      {
        title: 'S — الموقف (Situation)',
        content: 'صف السياق والموقف الذي كنت فيه. أجب على: متى؟ أين؟ مع من؟ ما كان التحدي؟\n\n✅ مثال: "كنت أعمل كمدير مشروع، وواجهنا تأخراً حاداً في تسليم مشروع حرج للعميل بسبب نقص مفاجئ في الفريق"',
      },
      {
        title: 'T — المهمة (Task)',
        content: 'وضح مسؤوليتك تحديداً والهدف المطلوب تحقيقه.\n\n✅ مثال: "كانت مهمتي إعادة جدولة المشروع وضمان التسليم في الموعد المحدد مع الحفاظ على الجودة"',
      },
      {
        title: 'A — الإجراء (Action)',
        content: 'اشرح بالتفصيل الخطوات التي اتخذتها أنت شخصياً. هذا هو أهم جزء.\n\n✅ مثال: "أعدت توزيع المهام وجندت موارد إضافية وعقدت اجتماعات يومية وتواصلت مع العميل بشفافية"',
      },
      {
        title: 'R — النتيجة (Result)',
        content: 'اذكر النتائج بأرقام قابلة للقياس كلما أمكن.\n\n✅ مثال: "سلمنا المشروع قبل الموعد بيومين، وحصلنا على تقييم 9.5/10 من العميل، مما أدى لتجديد العقد"',
      },
    ],
  },
  salary: {
    guide: [
      {
        title: '1. ابحث قبل المقابلة',
        content: 'اجمع بيانات من: LinkedIn Salary، Glassdoor، مجتمعات المجال المهني في السعودية. عرف متوسط الراتب للمنصب في مدينتك.',
      },
      {
        title: '2. حدد نطاقاً لا رقماً واحداً',
        content: 'قدم نطاقاً واقعياً: "أتوقع راتباً بين X وY ريال". ضع الرقم المستهدف في المنتصف السفلي من النطاق.',
      },
      {
        title: '3. لا تكن أول من يذكر الرقم',
        content: 'حاول دفع صاحب العمل لذكر الرقم أولاً: "ما هو نطاق الراتب المخصص لهذا المنصب؟"',
      },
      {
        title: '4. حوّل إلى حزمة متكاملة',
        content: 'الراتب الأساسي + الحوافز + الإجازات + التأمين + بدل السكن والمواصلات + التطوير المهني. كلها جزء من العرض.',
      },
      {
        title: '5. لا تقبل العرض فوراً',
        content: '"شكراً لهذا العرض، أود مراجعته بعناية وسأردّ خلال يوم أو يومين" — هذا موقف محترم وطبيعي.',
      },
    ],
  },
  tips: {
    guide: [
      {
        title: 'قبل المقابلة 📋',
        content: '• ابحث عن الشركة: رؤيتها، مشاريعها الأخيرة، ثقافتها\n• راجع الوصف الوظيفي وطابق مهاراتك معه\n• جهز 3-5 أسئلة تطرحها أنت على المحاور\n• جهز ملابسك وإمكانيات التوصل مسبقاً\n• نم جيداً ليلة المقابلة',
      },
      {
        title: 'أثناء المقابلة 🎯',
        content: '• احضر قبل الموعد بـ10-15 دقيقة\n• أظهر ثقة بالنفس والتواصل البصري\n• استمع جيداً للسؤال كاملاً قبل الإجابة\n• استخدم منهجية STAR للأسئلة السلوكية\n• لا تنتقد أصحاب العمل السابقين\n• أظهر اهتمامك الحقيقي بالدور',
      },
      {
        title: 'بعد المقابلة ✉️',
        content: '• أرسل رسالة شكر خلال 24 ساعة\n• راجع أداءك وسجّل ما يمكن تحسينه\n• تابع إذا لم تتلقَ رداً خلال أسبوع\n• سجّل نتائجك في لوحة التقدم',
      },
      {
        title: 'لغة الجسد 🤝',
        content: '• مصافحة الأيدي بثقة عند الدخول والخروج\n• الجلوس باستقامة مع الانحناء الطفيف للأمام\n• تجنب الإيماءات المشتتة كضرب الطاولة\n• الابتسام الطبيعي يعكس الثقة والإيجابية',
      },
    ],
  },
}

export default function PreparationPage() {
  const [activeCategory, setActiveCategory] = useState('hr')
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)
  const current = content[activeCategory]

  return (
    <div className="max-w-5xl mx-auto fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">مركز التحضير للمقابلات</h1>
        <p className="text-gray-500 text-lg">أسئلة شاملة وأدلة متخصصة لضمان نجاحك</p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-3 mb-8">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => { setActiveCategory(cat.id); setExpandedIndex(null) }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all ${
              activeCategory === cat.id ? cat.color + ' shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-4">
        {current.questions?.map((item, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <button
              onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
              className="w-full flex items-center justify-between p-5 text-right hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <span className="font-semibold text-gray-900 text-base">{item.q}</span>
              </div>
              <span className={`text-gray-400 transition-transform text-xl ${expandedIndex === i ? 'rotate-180' : ''}`}>▾</span>
            </button>
            {expandedIndex === i && (
              <div className="px-5 pb-5 slide-in">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-3">
                  <p className="text-sm font-semibold text-blue-800 mb-1">💬 كيف تجيب:</p>
                  <p className="text-gray-700 text-sm leading-relaxed">{item.a}</p>
                </div>
                {item.tip && (
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                    <p className="text-amber-800 text-sm">{item.tip}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {current.guide?.map((section, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-black text-gray-900 mb-3 flex items-center gap-2">
              <span className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white text-sm font-bold">{i + 1}</span>
              {section.title}
            </h3>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{section.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
