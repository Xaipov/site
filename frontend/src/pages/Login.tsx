import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const rawApi = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000';
  const apiBase = rawApi.replace(/\/+$/, '');
  const authBase = apiBase.endsWith('/api') ? apiBase : `${apiBase}/api`;

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${authBase}/auth/request-code`, { email });
      setStep('code');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка при запросе кода');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${authBase}/auth/verify-code`, { code });
      const { access_token, user_id, email: user_email, role } = response.data;
      login(access_token, user_id, user_email, role);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка верификации кода');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Вход в админку</h1>
        
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleRequestCode}>
            <p className="text-gray-600 text-center mb-6">
              Введите ваш email для получения кода
            </p>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !email}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition duration-200"
            >
              {loading ? 'Отправка...' : 'Получить код'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode}>
            <p className="text-gray-600 text-center mb-6">
              Код отправлен в Telegram <br />
              <span className="text-sm text-gray-500">({email})</span>
            </p>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                Код подтверждения
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ABC12345"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest"
                disabled={loading}
                maxLength={8}
                autoFocus
              />
              <p className="text-gray-500 text-sm mt-2">Код действует 10 минут</p>
            </div>

            <button
              type="submit"
              disabled={loading || !code}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition duration-200 mb-3"
            >
              {loading ? 'Проверка...' : 'Войти'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('email');
                setEmail('');
                setCode('');
                setError('');
              }}
              className="w-full text-blue-600 hover:text-blue-800 font-medium"
            >
              Вернуться
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
