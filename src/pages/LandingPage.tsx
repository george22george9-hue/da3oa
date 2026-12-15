import {
  CalendarPlus,
  Check,
  ChevronDown,
  Images,
  Languages,
  MapPin,
  MessageCircle,
  MousePointerClick,
  Music2,
  Palette,
  Share2,
  Sparkles,
  Timer,
  Users,
} from 'lucide-react';
import { BotanicalCrest } from '../components/BotanicalOrnament';
import { buildWhatsAppUrl, DEMO_PATH } from '../config/site';
import './LandingPage.css';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'ظرف ثلاثي الأبعاد',
    text: 'الضيف يفتح ظرفًا أنيقًا بختم شمعي، فيبدأ الاحتفال قبل ما يوصل لتفاصيل اليوم.',
  },
  {
    icon: Users,
    title: 'تأكيد حضور RSVP',
    text: 'الضيوف يؤكدون الحضور وعدد المرافقين ويتركون كلمة حلوة، وكل الردود تتجمع في مكان واحد.',
  },
  {
    icon: MapPin,
    title: 'المكان على الخريطة',
    text: 'عنوان مكتوب وزر مباشر لخرائط جوجل، عشان محدش يدوّر على القاعة يوم الفرح.',
  },
  {
    icon: Timer,
    title: 'عدّ تنازلي حي',
    text: 'الأيام والساعات والدقائق المتبقية لليوم الكبير، مع حالة شكر بعد انتهاء الزفاف.',
  },
  {
    icon: Images,
    title: 'صور ومعرض ذكريات',
    text: 'صورة العروسين ومعرض صور اختياري يحكي بداية الحكاية بشكل راقٍ.',
  },
  {
    icon: Music2,
    title: 'موسيقى من اختياركم',
    text: 'لحن هادئ يبدأ مع فتح الدعوة، مع زر واضح للتشغيل والإيقاف في أي وقت.',
  },
  {
    icon: Languages,
    title: 'عربي وإنجليزي',
    text: 'نسخة عربية كاملة ونسخة إنجليزية، والضيف يبدّل بينهما بضغطة واحدة.',
  },
  {
    icon: CalendarPlus,
    title: 'إضافة للتقويم ومشاركة',
    text: 'زر لحفظ الموعد في التقويم ومشاركة سهلة على واتساب وباقي التطبيقات.',
  },
];

const THEMES = [
  { name: 'العاجي والذهبي', english: 'Ivory & Gold', bg: '#FAF7F2', accent: '#C6A769', ink: '#2C221E' },
  { name: 'الأسود الملكي', english: 'Midnight Noir', bg: '#141210', accent: '#DFC080', ink: '#F5EFE6' },
  { name: 'الزمردي اللؤلؤي', english: 'Emerald Pearl', bg: '#F4F7F4', accent: '#8E7038', ink: '#1B2E24' },
  { name: 'الوردي الهادئ', english: 'Blush Rose', bg: '#FBF5F4', accent: '#B8867A', ink: '#362426' },
  { name: 'الأزرق الملكي', english: 'Royal Sapphire', bg: '#0F1826', accent: '#DFC286', ink: '#F4F1EA' },
  { name: 'الكتان والتيراكوتا', english: 'Terracotta Linen', bg: '#F6EFE9', accent: '#A9644F', ink: '#33211B' },
];

const LAYOUTS = [
  { name: 'كلاسيكي مؤطّر', text: 'إطار تحريري هادئ يناسب الدعوات الرسمية والفاخرة.' },
  { name: 'قوس ملكي', text: 'قوس معماري ناعم يبرز أسماء العروسين كلوحة واحدة.' },
  { name: 'مودرن بالمائية', text: 'تكوين عصري بحروف العروسين وتفاصيل خفيفة.' },
];

const PACKAGES = [
  {
    name: 'الأساسية',
    english: 'Basic',
    price: '800',
    description: 'بداية أنيقة وسريعة لدعوة رقمية متكاملة.',
    features: ['ثيم جاهز من الثيمات الستة', 'الأسماء والتاريخ والمكان', 'عدّ تنازلي وخريطة', 'عربي وإنجليزي', 'رابط خاص بالعروسين'],
  },
  {
    name: 'الكلاسيكية',
    english: 'Classic',
    price: '1,500',
    description: 'الأكثر توازنًا بين الشكل الفاخر وإدارة الضيوف.',
    featured: true,
    features: ['كل مزايا الأساسية', 'صورة العروسين ومعرض صور', 'تأكيد حضور RSVP', 'موسيقى من اختياركم', 'إضافة للتقويم ومشاركة واتساب'],
  },
  {
    name: 'الملكية',
    english: 'Premium',
    price: '3,000',
    description: 'تجربة مخصصة بتفاصيل أقرب لهوية يومكم.',
    features: ['كل مزايا الكلاسيكية', 'تخصيص أوسع للألوان والنصوص', 'ظرف وختم بتفاصيل مخصصة', 'نصوص RSVP مخصصة', 'أولوية في التعديلات قبل الإطلاق'],
  },
];

const PROCESS = [
  { title: 'اختاروا الشكل', text: 'شوفوا الديمو واختاروا الثيم والتخطيط الأقرب لذوقكم.' },
  { title: 'ابعتوا التفاصيل', text: 'الأسماء والتاريخ والقاعة والصور والموسيقى، كلها في رسالة واتساب واحدة.' },
  { title: 'راجعوا النسخة', text: 'تستلموا رابط معاينة وتراجعوا النصوص والتفاصيل قبل النشر.' },
  { title: 'شاركوا الرابط', text: 'رابط واحد أنيق يتبعت للضيوف على واتساب، وردود الحضور توصلكم منظمة.' },
];

const FAQS = [
  {
    question: 'الدعوة بتشتغل على الموبايل؟',
    answer: 'أيوه، الدعوة مصممة للموبايل أولًا وتشتغل من المتصفح مباشرة، من غير ما الضيف ينزّل أي تطبيق.',
  },
  {
    question: 'ممكن نغيّر الألوان أو النصوص؟',
    answer: 'فيه 6 ثيمات و3 تخطيطات جاهزة، والباقة الملكية تتيح تخصيصًا أوسع للألوان والنصوص والختم.',
  },
  {
    question: 'إزاي بنعرف مين أكد الحضور؟',
    answer: 'نموذج RSVP يجمع الاسم والحضور وعدد المرافقين والرسالة، وتقدر إدارة الدعوة تراجع الردود وتصدّرها في ملف CSV يفتح في Excel.',
  },
  {
    question: 'الأسعار دي نهائية؟',
    answer: 'الأسعار المعروضة أسعار بداية استرشادية. السعر النهائي يتأكد على واتساب حسب الباقة وكمية التخصيص والصور قبل بدء التنفيذ.',
  },
  {
    question: 'ممكن الدعوة تبقى عربي بس أو إنجليزي بس؟',
    answer: 'ممكن نختار اللغة الافتراضية عربي أو إنجليزي، والضيف يقدر يبدّل بين اللغتين من داخل الدعوة.',
  },
];

function orderUrl(packageName?: string): string {
  const message = packageName
    ? `مرحبًا، عايز أطلب دعوة زفاف رقمية من da3oa — باقة ${packageName}. ممكن تفاصيل التنفيذ والسعر النهائي؟`
    : 'مرحبًا، عايز أطلب دعوة زفاف رقمية من da3oa. ممكن تفاصيل الباقات والتنفيذ؟';
  return buildWhatsAppUrl(message);
}

export function LandingPage() {
  return (
    <div className="landing" dir="rtl" lang="ar">
      <a className="landing-skip" href="#landing-main">
        تخطي إلى المحتوى
      </a>

      <header className="landing-header">
        <a className="landing-brand" href="/" aria-label="da3oa — الصفحة الرئيسية">
          <span className="landing-brand-mark" aria-hidden="true">د</span>
          <span>
            <strong>da3oa</strong>
            <small>دعوات زفاف رقمية فاخرة</small>
          </span>
        </a>
        <nav className="landing-nav" aria-label="أقسام الصفحة">
          <a href="#features">المزايا</a>
          <a href="#themes">الثيمات</a>
          <a href="#packages">الباقات</a>
          <a href="#faq">الأسئلة</a>
        </nav>
        <a className="landing-header-cta" href={orderUrl()} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={17} aria-hidden="true" />
          اطلب دعوتك
        </a>
      </header>

      <main id="landing-main">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">دعوة تليق ببداية الحكاية</p>
            <h1 id="landing-title">
              فرحكم يبدأ
              <span>من أول ضغطة</span>
            </h1>
            <p className="landing-hero-text">
              دعوة زفاف رقمية فاخرة بظرف ثلاثي الأبعاد وختم شمعي، تجمع الأسماء والتاريخ
              والمكان والصور وتأكيد الحضور في رابط واحد أنيق يصل للضيوف على واتساب.
            </p>
            <div className="landing-hero-actions">
              <a className="landing-btn landing-btn-primary" href={DEMO_PATH}>
                <MousePointerClick size={18} aria-hidden="true" />
                جرّب الديمو الحي
              </a>
              <a
                className="landing-btn landing-btn-secondary"
                href={orderUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} aria-hidden="true" />
                اطلب على واتساب
              </a>
            </div>
            <ul className="landing-hero-points" aria-label="أهم مزايا الدعوة">
              <li><Check size={16} aria-hidden="true" /> من غير تطبيق</li>
              <li><Check size={16} aria-hidden="true" /> عربي وإنجليزي</li>
              <li><Check size={16} aria-hidden="true" /> تأكيد حضور منظم</li>
            </ul>
          </div>

          <div className="landing-hero-visual" aria-label="معاينة دعوة زفاف رقمية">
            <div className="landing-phone">
              <div className="landing-phone-notch" aria-hidden="true" />
              <img src="/og-invitation.png" alt="معاينة دعوة زفاف أحمد ومنة بالعاجي والذهبي" />
              <div className="landing-phone-caption">
                <span>ديمو حي</span>
                <a href={DEMO_PATH}>افتح الظرف بنفسك ←</a>
              </div>
            </div>
            <div className="landing-seal" aria-hidden="true">د</div>
            <div className="landing-float-card landing-float-rsvp">
              <Users size={18} aria-hidden="true" />
              <span><strong>RSVP</strong> ردود الحضور في مكان واحد</span>
            </div>
            <div className="landing-float-card landing-float-share">
              <Share2 size={18} aria-hidden="true" />
              <span><strong>رابط واحد</strong> للمشاركة على واتساب</span>
            </div>
          </div>
        </section>

        <div className="landing-crest" aria-hidden="true">
          <BotanicalCrest />
        </div>

        <section id="features" className="landing-section" aria-labelledby="features-title">
          <div className="landing-section-head">
            <p className="landing-eyebrow">كل تفاصيل اليوم</p>
            <h2 id="features-title">مش مجرد رابط… تجربة دعوة كاملة</h2>
            <p>من فتح الظرف لحد تأكيد الحضور، كل خطوة مصممة عشان الضيف يحس بقيمة اليوم.</p>
          </div>
          <div className="landing-feature-grid">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <article className="landing-feature" key={title}>
                <span className="landing-feature-icon"><Icon size={21} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="themes" className="landing-section landing-themes" aria-labelledby="themes-title">
          <div className="landing-section-head">
            <p className="landing-eyebrow"><Palette size={16} aria-hidden="true" /> 6 ثيمات × 3 تخطيطات</p>
            <h2 id="themes-title">اختاروا مزاج الدعوة</h2>
            <p>من العاجي الذهبي الهادئ للأسود الملكي والأزرق العميق، كل ثيم له ألوانه وختمه وحضوره.</p>
          </div>
          <div className="landing-theme-grid">
            {THEMES.map((theme) => (
              <article
                className="landing-theme-card"
                key={theme.english}
                style={{ backgroundColor: theme.bg, color: theme.ink, borderColor: theme.accent }}
              >
                <span className="landing-theme-seal" style={{ borderColor: theme.accent, color: theme.accent }}>د</span>
                <h3>{theme.name}</h3>
                <p dir="ltr">{theme.english}</p>
                <span className="landing-theme-line" style={{ backgroundColor: theme.accent }} />
              </article>
            ))}
          </div>
          <div className="landing-layout-grid">
            {LAYOUTS.map((layout, index) => (
              <article className="landing-layout-card" key={layout.name}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{layout.name}</h3>
                <p>{layout.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="packages" className="landing-section" aria-labelledby="packages-title">
          <div className="landing-section-head">
            <p className="landing-eyebrow">باقات واضحة</p>
            <h2 id="packages-title">ابدأوا بالمناسب ليومكم</h2>
            <p>الأسعار التالية أسعار بداية استرشادية، والسعر النهائي يتأكد قبل التنفيذ حسب التخصيص المطلوب.</p>
          </div>
          <div className="landing-package-grid">
            {PACKAGES.map((pkg) => (
              <article className={`landing-package${pkg.featured ? ' is-featured' : ''}`} key={pkg.english}>
                {pkg.featured && <span className="landing-package-badge">الأكثر توازنًا</span>}
                <p className="landing-package-english" dir="ltr">{pkg.english}</p>
                <h3>{pkg.name}</h3>
                <p className="landing-package-desc">{pkg.description}</p>
                <p className="landing-price">
                  <small>تبدأ من</small>
                  <strong>{pkg.price}</strong>
                  <span>جنيه</span>
                </p>
                <ul>
                  {pkg.features.map((feature) => (
                    <li key={feature}><Check size={16} aria-hidden="true" /> {feature}</li>
                  ))}
                </ul>
                <a
                  className={`landing-btn ${pkg.featured ? 'landing-btn-primary' : 'landing-btn-secondary'}`}
                  href={orderUrl(pkg.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  اطلب الباقة {pkg.name}
                </a>
              </article>
            ))}
          </div>
          <p className="landing-price-note">سعر البداية لا يشمل أي تخصيص إضافي خارج وصف الباقة؛ التأكيد النهائي يكون على واتساب قبل بدء العمل.</p>
        </section>

        <section className="landing-section landing-process" aria-labelledby="process-title">
          <div className="landing-section-head">
            <p className="landing-eyebrow">من الفكرة للرابط</p>
            <h2 id="process-title">أربع خطوات وبس</h2>
          </div>
          <ol className="landing-process-grid">
            {PROCESS.map((step, index) => (
              <li key={step.title}>
                <span>{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="landing-section landing-faq" aria-labelledby="faq-title">
          <div className="landing-section-head">
            <p className="landing-eyebrow">قبل ما تطلبوا</p>
            <h2 id="faq-title">أسئلة بتتكرر</h2>
          </div>
          <div className="landing-faq-list">
            {FAQS.map((faq) => (
              <details key={faq.question}>
                <summary>
                  {faq.question}
                  <ChevronDown size={19} aria-hidden="true" />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="landing-final" aria-labelledby="final-title">
          <BotanicalCrest />
          <h2 id="final-title">خلّوا أول انطباع عن فرحكم لا يُنسى</h2>
          <p>جرّبوا الديمو، اختاروا الثيم، وابعتوا التفاصيل. الباقي علينا.</p>
          <div className="landing-hero-actions">
            <a className="landing-btn landing-btn-primary" href={DEMO_PATH}>افتح الديمو الحي</a>
            <a className="landing-btn landing-btn-secondary" href={orderUrl()} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden="true" />
              كلّمنا على واتساب
            </a>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <strong dir="ltr">da3oa</strong>
        <span>دعوات زفاف رقمية فاخرة — صُنعت بحب في مصر</span>
        <a href={DEMO_PATH}>الديمو</a>
      </footer>
    </div>
  );
}
