import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../lib/api';
import { useLocale } from '../context/LocaleContext';

type Program = {
  id: number;
  title: string;
  slug: string;
  summary?: string;
  requirements?: string;
  timeline?: string;
  cost?: string;
  body?: string;
  seo_title?: string;
  seo_description?: string;
  country_id?: number;
};

export default function ProgramPage() {
  const { slug } = useParams();
  const [program, setProgram] = useState<Program | null>(null);
  const { locale } = useLocale();
  const t = locale === 'ru'
    ? {
        notFound: 'Программа не найдена',
        back: 'Программы',
        timeline: 'Сроки',
        budget: 'Бюджет',
        requirements: 'Требования',
        help: 'Как мы помогаем',
        timelineFallback: 'Индивидуально',
        budgetFallback: 'По запросу',
        reqFallback: 'Уточним на консультации',
        calc: 'Получить расчёт',
      }
    : {
        notFound: 'Program not found',
        back: 'Programs',
        timeline: 'Timeline',
        budget: 'Budget',
        requirements: 'Requirements',
        help: 'How we help',
        timelineFallback: 'Case by case',
        budgetFallback: 'On request',
        reqFallback: 'We’ll clarify on a call',
        calc: 'Get a quote',
      };

  useEffect(() => {
    if (!slug) return;
    api.get(`/programs/${slug}`).then((res) => setProgram(res.data)).catch(console.error);
  }, [slug]);

  if (!program) return <div className="max-w-6xl mx-auto px-4 py-12">{t.notFound}</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-6">
      <div className="flex items-center gap-4 text-sm text-slate-500">
        <Link to="/programs">{t.back}</Link>
      </div>
      <h1 className="text-4xl font-bold">{locale === 'en' ? (program.title_en || program.title) : program.title}</h1>
      <p className="text-lg text-slate-700">{locale === 'en' ? (program.summary_en || program.summary) : program.summary}</p>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="font-semibold mb-2">{t.timeline}</h3>
          <p className="text-slate-600">{locale === 'en' ? (program.timeline_en || program.timeline || t.timelineFallback) : (program.timeline || t.timelineFallback)}</p>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-2">{t.budget}</h3>
          <p className="text-slate-600">{locale === 'en' ? (program.cost_en || program.cost || t.budgetFallback) : (program.cost || t.budgetFallback)}</p>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-2">{t.requirements}</h3>
          <p className="text-slate-600">{locale === 'en' ? (program.requirements_en || program.requirements || t.reqFallback) : (program.requirements || t.reqFallback)}</p>
        </div>
      </div>
      <div className="card">
        <h3 className="text-2xl font-semibold mb-3">{t.help}</h3>
        <p className="text-slate-700 whitespace-pre-line">{locale === 'en' ? (program.body_en || program.body) : program.body}</p>
        <Link to="/#apply" className="btn-primary mt-6 inline-block">{t.calc}</Link>
      </div>
    </div>
  );
}
