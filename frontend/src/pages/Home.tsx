import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import ApplicationForm from '../components/ApplicationForm';
import { useLocale } from '../context/LocaleContext';

type Country = { id: number; name: string; slug: string; description?: string };
type Program = { id: number; title: string; slug: string; summary?: string; country_id?: number; country?: Country };
type Page = { title: string; body: string; hero_image?: string; seo_title?: string; seo_description?: string } | null;

export default function Home() {
  const { locale } = useLocale();
  const [countries, setCountries] = useState<Country[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [hero, setHero] = useState<Page>(null);

  const t = locale === 'ru'
    ? {
        tagline: 'Путешествия и гражданство',
        defaultTitle: 'Оформим паспорт и откроем небо',
        defaultBody: 'Выберите маршрут, мы подготовим документы и проведём до посадки в страну вашей мечты.',
        ctaApply: 'Оставить заявку',
        ctaPrograms: 'Каталог программ',
        flightPlan: 'Маршрут полёта',
        steps: ['Брифинг: цели и бюджет', 'Подбор программы и проверка рисков', 'Документы и «посадочный талон»', 'Посадка: ВНЖ/паспорт в руки'],
        features: ['Прозрачный маршрут', 'Юридический контроль', 'Сроки фиксируем в договоре'],
        countriesTitle: 'Популярные направления',
        countriesTag: 'Маршруты для вашего паспорта',
        countryFallback: 'Комплексное сопровождение и прозрачные сроки.',
        programsTitle: 'Программы',
        programsLink: 'Все программы',
        applyTitle: 'Получите персональный план',
        applySubtitle: 'Оставьте контакты — вышлем чек-лист, сроки и бюджет под вашу цель.',
        applyList: ['Проверка на соответствие требованиям программы', 'Прозрачный бюджет с разбиением по этапам', 'Личный менеджер и контроль сроков'],
        building: 'Маршрут строится',
      }
    : {
        tagline: 'Travel and citizenship',
        defaultTitle: 'We’ll get your passport and open the skies',
        defaultBody: 'Pick a route, we’ll handle paperwork and guide you to touchdown in your dream country.',
        ctaApply: 'Apply now',
        ctaPrograms: 'Program catalog',
        flightPlan: 'Flight plan',
        steps: ['Briefing: goals and budget', 'Program fit and risk check', 'Documents and “boarding pass”', 'Landing: residence/passport in hand'],
        features: ['Transparent route', 'Legal oversight', 'Timelines fixed in contract'],
        countriesTitle: 'Popular destinations',
        countriesTag: 'Routes for your passport',
        countryFallback: 'Full support and clear timelines.',
        programsTitle: 'Programs',
        programsLink: 'All programs',
        applyTitle: 'Get a personal plan',
        applySubtitle: 'Leave contacts — we’ll send a checklist, timing, and budget for your goal.',
        applyList: ['Fit check for the program requirements', 'Transparent budget split by stages', 'Personal manager and timeline control'],
        building: 'Route is loading',
      };

  useEffect(() => {
    (async () => {
      try {
        const [c, p, h] = await Promise.all([
          api.get('/countries'),
          api.get('/programs'),
          api.get('/pages/home')
        ]);
        setCountries(c.data);
        setPrograms(p.data);
        setHero(h.data);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  return (
    <div className="bg-gradient-to-b from-sky-50 via-white to-sky-100 text-slate-900 scroll-smooth">
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500 via-sky-400 to-indigo-500 opacity-90" />
        <div className="absolute -right-24 -top-24 w-[480px] h-[480px] bg-white/20 blur-3xl rounded-full" />
        <div className="absolute left-6 top-10 text-6xl opacity-30">✈️</div>
        <div className="relative max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10 items-center text-white">
          <div>
            <p className="uppercase tracking-[0.2em] text-sky-100 text-sm mb-4">{t.tagline}</p>
            {(() => {
              const displayTitle = locale === 'en'
                ? hero?.title_en || t.defaultTitle
                : hero?.title || t.defaultTitle;
              const displayBody = locale === 'en'
                ? hero?.body_en || t.defaultBody
                : hero?.body || t.defaultBody;
              return (
                <>
                  <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">{displayTitle}</h1>
                  <p className="text-lg text-sky-100/90 mb-8 max-w-xl">{displayBody}</p>
                </>
              );
            })()}
            <div className="flex flex-wrap gap-4">
              <a href="#apply" className="btn-primary bg-white text-sky-700 hover:bg-slate-100 border-none">{t.ctaApply}</a>
              <a href="#programs" className="btn-ghost text-white border border-white/40 hover:bg-white hover:text-sky-700">{t.ctaPrograms}</a>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-white/30 blur-2xl rounded-3xl" />
            <div className="relative card bg-white/10 border border-white/20 overflow-hidden">
              {hero?.hero_image ? (
                <img src={hero.hero_image} alt="Путешествие" className="w-full h-64 object-cover" />
              ) : (
                <div className="w-full h-64 bg-gradient-to-br from-sky-200 to-indigo-200 flex items-center justify-center text-sky-800 text-xl font-semibold">
                  {t.building}
                </div>
              )}
              <div className="p-4 space-y-2 text-sm text-sky-900">
                <p className="font-semibold text-sky-950">{t.flightPlan}</p>
                <ol className="space-y-2 text-sky-800">
                  {t.steps.map((step, idx) => (
                    <li key={idx}>{idx + 1}) {step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="bg-white/70 border-b border-sky-100">
        <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-6 text-sm text-sky-900">
            {t.features.map((item) => (
              <div key={item} className="bg-white border border-sky-200 rounded-2xl p-4 shadow-lg shadow-sky-100">
                {item}
              </div>
            ))}
        </div>
      </section>

      <section id="countries" className="max-w-6xl mx-auto px-4 py-16 text-slate-900">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">{t.countriesTitle}</h2>
          <span className="text-sm text-sky-700">{t.countriesTag}</span>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
            {countries.map((c) => (
              <Link key={c.id} to={`/countries/${c.slug}`} className="card bg-white border border-sky-100 hover:border-sky-300 hover:-translate-y-1 transition text-slate-900 shadow-lg shadow-sky-100">
                <h3 className="text-xl font-semibold mb-2 text-sky-900">{locale === 'en' ? (c.name_en || c.name) : c.name}</h3>
                <p className="text-slate-700 text-sm leading-relaxed">{locale === 'en' ? (c.description_en || c.description || t.countryFallback) : (c.description || t.countryFallback)}</p>
              </Link>
            ))}
        </div>
      </section>

      <section id="programs" className="bg-sky-50 py-16 text-slate-900">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">{t.programsTitle}</h2>
            <Link to="/programs" className="btn-ghost border-sky-600 text-sky-700">{t.programsLink}</Link>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {programs.slice(0, 4).map((p) => (
                <Link key={p.id} to={`/programs/${p.slug}`} className="card flex flex-col gap-3 hover:-translate-y-1 transition border border-sky-100 bg-white shadow-lg shadow-sky-100">
                  <h3 className="text-2xl font-semibold text-sky-900">{locale === 'en' ? (p.title_en || p.title) : p.title}</h3>
                  <p className="text-slate-700 leading-relaxed">{locale === 'en' ? (p.summary_en || p.summary) : p.summary}</p>
                  <span className="text-sky-700 font-semibold">{locale === 'en' ? 'More →' : 'Подробнее →'}</span>
                </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="apply" className="max-w-6xl mx-auto px-4 py-16 text-slate-900">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-3xl font-bold mb-4">{t.applyTitle}</h2>
            <p className="text-slate-700 mb-6">{t.applySubtitle}</p>
            <ul className="space-y-3 text-slate-700">
              {t.applyList.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
          <div className="card bg-white text-slate-900 shadow-xl shadow-sky-100">
            <ApplicationForm />
          </div>
        </div>
      </section>
    </div>
  );
}
