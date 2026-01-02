import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../lib/api';
import { useLocale } from '../context/LocaleContext';

type Country = { id: number; name: string; slug: string; description?: string; seo_title?: string; seo_description?: string };
type Program = { id: number; title: string; slug: string; summary?: string };

export default function CountryPage() {
  const { slug } = useParams();
  const [country, setCountry] = useState<Country | null>(null);
  const [programs, setPrograms] = useState<Program[]>([]);
  const { locale } = useLocale();
  const t = locale === 'ru'
    ? { notFound: 'Страна не найдена' }
    : { notFound: 'Country not found' };

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      api.get(`/countries/${slug}`),
      api.get(`/programs/country/${slug}`)
    ])
      .then(([c, p]) => {
        setCountry(c.data);
        setPrograms(p.data);
      })
      .catch(console.error);
  }, [slug]);

  if (!country) return <div className="max-w-6xl mx-auto px-4 py-12">{t.notFound}</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold">{locale === 'en' ? (country.name_en || country.name) : country.name}</h1>
      <p className="text-lg text-slate-700 mb-6">{locale === 'en' ? (country.description_en || country.description) : country.description}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {programs.map((p) => (
          <Link key={p.id} to={`/programs/${p.slug}`} className="card hover:-translate-y-1 transition">
            <h3 className="text-xl font-semibold">{p.title}</h3>
            <p className="text-slate-600">{p.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
