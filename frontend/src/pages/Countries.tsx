import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useLocale } from '../context/LocaleContext';

type Country = { id: number; name: string; slug: string; description?: string };

export default function Countries() {
  const { locale } = useLocale();
  const t = locale === 'ru'
    ? { title: 'Страны и направления', fallback: 'Иммиграционные и инвестиционные программы.' }
    : { title: 'Countries and destinations', fallback: 'Immigration and investment programs.' };
  const [countries, setCountries] = useState<Country[]>([]);

  useEffect(() => {
    api.get('/countries').then((res) => setCountries(res.data)).catch(console.error);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-6">{t.title}</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {countries.map((c) => (
          <Link key={c.id} to={`/countries/${c.slug}`} className="card hover:-translate-y-1 transition">
            <h3 className="text-xl font-semibold mb-2">{locale === 'en' ? (c.name_en || c.name) : c.name}</h3>
            <p className="text-slate-600 text-sm">{locale === 'en' ? (c.description_en || c.description || t.fallback) : (c.description || t.fallback)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
