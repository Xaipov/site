import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useLocale } from '../context/LocaleContext';

type Program = { id: number; title: string; slug: string; summary?: string };

export default function Programs() {
  const { locale } = useLocale();
  const t = locale === 'ru'
    ? { title: 'Программы', countries: 'Страны' }
    : { title: 'Programs', countries: 'Countries' };
  const [programs, setPrograms] = useState<Program[]>([]);

  useEffect(() => {
    api.get('/programs').then((res) => setPrograms(res.data)).catch(console.error);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">{t.title}</h1>
        <Link to="/countries" className="btn-ghost">{t.countries}</Link>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {programs.map((p) => (
          <Link key={p.id} to={`/programs/${p.slug}`} className="card hover:-translate-y-1 transition">
            <h3 className="text-2xl font-semibold mb-2">{locale === 'en' ? (p.title_en || p.title) : p.title}</h3>
            <p className="text-slate-600">{locale === 'en' ? (p.summary_en || p.summary) : p.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
