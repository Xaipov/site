import { useState } from 'react';
import api from '../lib/api';
import { useLocale } from '../context/LocaleContext';

export default function ApplicationForm() {
  const { locale } = useLocale();
  const t = locale === 'ru'
    ? {
        name: 'Имя',
        email: 'Email',
        phone: 'Телефон',
        interest: 'Страна / программа',
        interestPh: 'Например: Паспорт Турции',
        comment: 'Комментарий',
        required: 'Имя и контакт обязательны',
        sent: 'Заявка отправлена. Мы свяжемся с вами.',
        send: 'Отправить',
        sending: 'Отправка...',
      }
    : {
        name: 'Name',
        email: 'Email',
        phone: 'Phone',
        interest: 'Country / program',
        interestPh: 'Example: Turkey passport',
        comment: 'Comment',
        required: 'Name and contact are required',
        sent: 'Application sent. We will contact you.',
        send: 'Send',
        sending: 'Sending...',
      };
  const [form, setForm] = useState({ name: '', email: '', phone: '', interest: '', comment: '' });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setMessage(null);
    if (!form.name || (!form.email && !form.phone)) {
      setError(t.required);
      return;
    }
    setLoading(true);
    try {
      const combinedComment = [form.interest, form.comment].filter(Boolean).join('\n');
      const payload: any = {
        name: form.name,
        comment: combinedComment || null
      };
      if (form.email) payload.email = form.email;
      if (form.phone) payload.phone = form.phone;
      await api.post('/applications', payload);
      setMessage(t.sent);
      setForm({ name: '', email: '', phone: '', interest: '', comment: '' });
    } catch (e: any) {
      setError(e?.response?.data?.detail || (locale === 'ru' ? 'Ошибка отправки' : 'Submit error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold mb-1">{t.name}</label>
        <input className="w-full border rounded-lg px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">{t.email}</label>
          <input className="w-full border rounded-lg px-3 py-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">{t.phone}</label>
          <input className="w-full border rounded-lg px-3 py-2" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">{t.interest}</label>
        <input className="w-full border rounded-lg px-3 py-2" value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} placeholder={t.interestPh} />
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">{t.comment}</label>
        <textarea className="w-full border rounded-lg px-3 py-2" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} rows={3} />
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {message && <p className="text-green-700 text-sm">{message}</p>}
      <button type="button" onClick={submit} className="btn-primary w-full" disabled={loading}>{loading ? t.sending : t.send}</button>
    </div>
  );
}
