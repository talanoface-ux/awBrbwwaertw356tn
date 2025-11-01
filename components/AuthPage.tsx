

import React, { useState } from 'react';
import { Page, User } from '../types';
import { ArrowRightIcon } from './icons';

interface AuthPageProps {
  navigate: (page: Page) => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthPage: React.FC<AuthPageProps> = ({ navigate, users, setUsers, setCurrentUser }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLoginMode) {
      // Handle Login
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        setCurrentUser(user);
        navigate('landing');
      } else {
        setError('ایمیل یا رمز عبور نامعتبر است.');
      }
    } else {
      // Handle Sign Up
      if (users.some(u => u.email === email)) {
        setError('کاربری با این ایمیل از قبل وجود دارد.');
        return;
      }
      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        password, // In a real app, hash this password!
        balance: 0,
      };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      navigate('landing');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <div className="relative w-full max-w-md p-8 space-y-6 bg-slate-900 rounded-lg shadow-md">
        <button
            onClick={() => navigate('landing')}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-700 transition"
            aria-label="بازگشت به صفحه اصلی"
        >
            <ArrowRightIcon className="w-6 h-6 text-slate-300" />
        </button>
        <h2 className="text-2xl font-bold text-center text-white">
          {isLoginMode ? 'ورود به حساب کاربری' : 'ایجاد حساب کاربری'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email-auth" className="text-sm font-medium text-slate-300">ایمیل</label>
            <input
              id="email-auth"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 mt-1 bg-slate-700 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-rose-500 focus:border-rose-500"
            />
          </div>
          <div>
            <label htmlFor="password-auth" className="text-sm font-medium text-slate-300">رمز عبور</label>
            <input
              id="password-auth"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 mt-1 bg-slate-700 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-rose-500 focus:border-rose-500"
            />
          </div>
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}
          <button type="submit" className="w-full py-2 px-4 font-semibold text-white bg-rose-600 rounded-md hover:bg-rose-700 transition-colors">
            {isLoginMode ? 'ورود' : 'ثبت‌نام'}
          </button>
        </form>
        <div className="text-center">
          <button onClick={() => setIsLoginMode(!isLoginMode)} className="text-sm text-slate-400 hover:text-rose-400">
            {isLoginMode ? 'حساب کاربری ندارید؟ ثبت‌نام کنید' : 'از قبل حساب دارید؟ وارد شوید'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;