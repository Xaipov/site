import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Countries from './pages/Countries';
import Country from './pages/Country';
import Programs from './pages/Programs';
import Program from './pages/Program';
import Admin from './pages/Admin';
import Login from './pages/Login';
import { LocaleProvider, useLocale } from './context/LocaleContext';

const navTexts = {
  ru: { directions: 'Направления', programs: 'Программы', admin: 'Админка', brand: 'AirPassport' },
  en: { directions: 'Destinations', programs: 'Programs', admin: 'Admin', brand: 'AirPassport' },
};

function Shell() {
  const { locale, toggleLocale } = useLocale();
  const t = navTexts[locale];
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-sky-100 text-slate-900">
      <header className="bg-white/90 backdrop-blur border-b border-sky-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-sky-700 drop-shadow">{t.brand}</Link>
          <nav className="flex items-center gap-4 text-sm font-semibold text-sky-800">
            <Link to="/countries" className="hover:text-sky-600 transition-colors">{t.directions}</Link>
            <Link to="/programs" className="hover:text-sky-600 transition-colors">{t.programs}</Link>
            <Link to="/admin" className="hover:text-sky-600 transition-colors">{t.admin}</Link>
            {location.pathname !== '/admin' && (
              <button onClick={toggleLocale} className="px-3 py-1 rounded-full border border-sky-200 text-sky-800 hover:bg-sky-50 transition-colors">
                {locale === 'ru' ? 'EN' : 'RU'}
              </button>
            )}
          </nav>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/countries" element={<Countries />} />
        <Route path="/countries/:slug" element={<Country />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/programs/:slug" element={<Program />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <Shell />
    </LocaleProvider>
  );
}
