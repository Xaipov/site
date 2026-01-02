import { useEffect, useState, FormEvent } from 'react';
import api, { setAuthToken } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

type Application = {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  status: string;
  comment?: string;
  admin_note?: string;
};

type Country = {
  id: number;
  name: string;
  name_en?: string;
  slug: string;
  description?: string;
  description_en?: string;
  seo_title?: string;
  seo_description?: string;
  seo_title_en?: string;
  seo_description_en?: string;
};

type Program = {
  id: number;
  title: string;
  title_en?: string;
  slug: string;
  summary?: string;
  summary_en?: string;
  requirements?: string;
  requirements_en?: string;
  timeline?: string;
  timeline_en?: string;
  cost?: string;
  cost_en?: string;
  body?: string;
  body_en?: string;
  seo_title?: string;
  seo_description?: string;
  seo_title_en?: string;
  seo_description_en?: string;
  country_id: number;
};

type Page = {
  id: number;
  key: string;
  title: string;
  title_en?: string;
  body: string;
  body_en?: string;
  hero_image?: string;
  seo_title?: string;
  seo_description?: string;
  seo_title_en?: string;
  seo_description_en?: string;
};

export default function Admin() {
  const { user, logout, token } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  const loadData = async () => {
    if (!user) return;
    setError(null);
    setLoading(true);
    try {
      const [apps, cs, ps, pg] = await Promise.all([
        api.get('/applications'),
        api.get('/countries'),
        api.get('/programs'),
        api.get('/pages/home')
      ]);
      setApplications(apps.data);
      setCountries(cs.data);
      setPrograms(ps.data);
      setPage(pg.data);
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);



  const updateApplication = async (id: number, status: string, admin_note?: string) => {
    await api.patch(`/applications/${id}`, { status, admin_note });
    loadData();
  };

  const createCountry = async (payload: Partial<Country>) => {
    await api.post('/countries', payload);
    loadData();
  };

  const createProgram = async (payload: Partial<Program>) => {
    await api.post('/programs', payload);
    loadData();
  };

  const deleteCountry = async (id: number) => {
    setError(null);
    try {
      await api.delete(`/countries/${id}`);
      loadData();
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Не удалось удалить страну');
    }
  };

  const updatePage = async (payload: Partial<Page>) => {
    await api.put('/pages/home', payload);
    loadData();
  };

  if (!user) {
    window.location.href = '/login';
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <p className="text-center">Перенаправление на страницу входа...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Админ-панель</h1>
          <p className="text-slate-600">{user.email}</p>
        </div>
        <button onClick={logout} className="btn-ghost">Выйти</button>
      </div>

      {error && (
        <div className="border border-red-200 bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <section className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Заявки</h2>
          {loading && <span className="text-sm text-slate-500">Загрузка…</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="py-2">Клиент</th>
                <th>Контакты</th>
                <th>Комментарий</th>
                <th>Статус</th>
                <th>Заметка</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {applications.map((a) => (
                <tr key={a.id} className="align-top">
                  <td className="py-3 font-semibold">{a.name}</td>
                  <td className="py-3 text-slate-600">{a.email || a.phone}</td>
                  <td className="py-3 text-slate-600 max-w-xs">{a.comment}</td>
                  <td className="py-3">
                    <select value={a.status} onChange={(e) => updateApplication(a.id, e.target.value)} className="border rounded-lg px-2 py-1">
                      {[['NEW', 'Новая'], ['IN_PROGRESS', 'В работе'], ['APPROVED', 'Одобрена'], ['REJECTED', 'Отклонена']].map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3">
                    <textarea defaultValue={a.admin_note || ''} onBlur={(e) => updateApplication(a.id, a.status, e.target.value)} className="border rounded-lg px-2 py-1 w-full" rows={2} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-xl font-semibold mb-2">Добавить страну</h3>
          <CountryForm onSubmit={createCountry} />
        </div>
        <div>
          <h3 className="text-xl font-semibold mb-2">Добавить программу</h3>
          <ProgramForm countries={countries} onSubmit={createProgram} />
        </div>
      </section>

      <section className="card">
        <h3 className="text-xl font-semibold mb-3">Страны</h3>
        <div className="space-y-2">
          {countries.length === 0 && <p className="text-sm text-slate-500">Пока нет стран</p>}
          {countries.map((c) => (
            <div key={c.id} className="flex items-center justify-between border rounded-lg px-3 py-2">
              <div>
                <p className="font-semibold">{c.name}{c.name_en ? ` / ${c.name_en}` : ''}</p>
                <p className="text-xs text-slate-500">slug: {c.slug}</p>
              </div>
              <button className="text-red-600 text-sm" onClick={() => deleteCountry(c.id)}>Удалить</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="text-xl font-semibold mb-4">Редактирование главной страницы</h3>
        {page && <PageForm page={page} onSubmit={updatePage} />}
      </section>
    </div>
  );
}

function CountryForm({ onSubmit }: { onSubmit: (payload: Partial<Country>) => Promise<void> }) {
  const [form, setForm] = useState({
    name: '',
    name_en: '',
    slug: '',
    description: '',
    description_en: '',
    seo_title: '',
    seo_description: '',
    seo_title_en: '',
    seo_description_en: ''
  });
  const [saving, setSaving] = useState(false);

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit(form);
    setForm({
      name: '',
      name_en: '',
      slug: '',
      description: '',
      description_en: '',
      seo_title: '',
      seo_description: '',
      seo_title_en: '',
      seo_description_en: ''
    });
    setSaving(false);
  };

  return (
    <form className="space-y-3" onSubmit={handle}>
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Название" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Название (EN)" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Описание" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Описание (EN)" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO заголовок" value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO заголовок (EN)" value={form.seo_title_en} onChange={(e) => setForm({ ...form, seo_title_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO описание" value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO описание (EN)" value={form.seo_description_en} onChange={(e) => setForm({ ...form, seo_description_en: e.target.value })} />
      <button className="btn-primary" disabled={saving}>{saving ? 'Сохранение…' : 'Сохранить'}</button>
    </form>
  );
}

function ProgramForm({ countries, onSubmit }: { countries: Country[]; onSubmit: (payload: Partial<Program>) => Promise<void> }) {
  const [form, setForm] = useState({
    title: '',
    title_en: '',
    slug: '',
    summary: '',
    summary_en: '',
    requirements: '',
    requirements_en: '',
    timeline: '',
    timeline_en: '',
    cost: '',
    cost_en: '',
    body: '',
    body_en: '',
    seo_title: '',
    seo_description: '',
    seo_title_en: '',
    seo_description_en: '',
    country_id: ''
  });
  const [saving, setSaving] = useState(false);

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit({ ...form, country_id: form.country_id ? Number(form.country_id) : undefined });
    setForm({
      title: '',
      title_en: '',
      slug: '',
      summary: '',
      summary_en: '',
      requirements: '',
      requirements_en: '',
      timeline: '',
      timeline_en: '',
      cost: '',
      cost_en: '',
      body: '',
      body_en: '',
      seo_title: '',
      seo_description: '',
      seo_title_en: '',
      seo_description_en: '',
      country_id: ''
    });
    setSaving(false);
  };

  return (
    <form className="space-y-3" onSubmit={handle}>
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Название" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Название (EN)" value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Кратко" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Кратко (EN)" value={form.summary_en} onChange={(e) => setForm({ ...form, summary_en: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Требования" value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Требования (EN)" value={form.requirements_en} onChange={(e) => setForm({ ...form, requirements_en: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Сроки" value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Сроки (EN)" value={form.timeline_en} onChange={(e) => setForm({ ...form, timeline_en: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Стоимость" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Стоимость (EN)" value={form.cost_en} onChange={(e) => setForm({ ...form, cost_en: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Описание" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" placeholder="Описание (EN)" value={form.body_en} onChange={(e) => setForm({ ...form, body_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO заголовок" value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO заголовок (EN)" value={form.seo_title_en} onChange={(e) => setForm({ ...form, seo_title_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO описание" value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO описание (EN)" value={form.seo_description_en} onChange={(e) => setForm({ ...form, seo_description_en: e.target.value })} />
      <select className="w-full border rounded-lg px-3 py-2" value={form.country_id} onChange={(e) => setForm({ ...form, country_id: e.target.value })} required>
        <option value="">Страна</option>
        {countries.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <button className="btn-primary" disabled={saving}>{saving ? 'Сохранение…' : 'Сохранить'}</button>
    </form>
  );
}

function PageForm({ page, onSubmit }: { page: Page; onSubmit: (payload: Partial<Page>) => Promise<void> }) {
  const [form, setForm] = useState(page);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setUploadError(null);
    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await api.post('/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm({ ...form, hero_image: res.data.url });
    } catch (e: any) {
      setUploadError(e?.response?.data?.detail || 'Ошибка загрузки PNG');
    } finally {
      setUploading(false);
    }
  };

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit(form);
    setSaving(false);
  };

  return (
    <form className="space-y-3" onSubmit={handle}>
      <input className="w-full border rounded-lg px-3 py-2" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="Заголовок (EN)" value={form.title_en || ''} onChange={(e) => setForm({ ...form, title_en: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" rows={3} value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      <textarea className="w-full border rounded-lg px-3 py-2" rows={3} placeholder="Текст (EN)" value={form.body_en || ''} onChange={(e) => setForm({ ...form, body_en: e.target.value })} />
      <div className="space-y-2">
        <label className="block text-sm font-semibold">Обложка (PNG)</label>
        {form.hero_image && <img src={form.hero_image} alt="hero" className="w-full h-40 object-cover rounded-lg border" />}
        <input type="file" accept="image/png" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0])} />
        {uploadError && <p className="text-red-600 text-sm">{uploadError}</p>}
        {uploading && <p className="text-sm text-slate-500">Загрузка...</p>}
      </div>
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO заголовок" value={form.seo_title || ''} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO заголовок (EN)" value={form.seo_title_en || ''} onChange={(e) => setForm({ ...form, seo_title_en: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO описание" value={form.seo_description || ''} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} />
      <input className="w-full border rounded-lg px-3 py-2" placeholder="SEO описание (EN)" value={form.seo_description_en || ''} onChange={(e) => setForm({ ...form, seo_description_en: e.target.value })} />
      <button className={clsx('btn-primary', saving && 'opacity-70')} disabled={saving}>{saving ? 'Сохранение…' : 'Сохранить'}</button>
    </form>
  );
}
