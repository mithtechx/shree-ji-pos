"use client";

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  History,
  LogOut,
  Lock,
  User,
  TrendingUp,
  Receipt,
  Wallet,
  Award,
  MessageSquare,
  Settings,
  BookOpen,

} from 'lucide-react';
import { fetchAppSettings } from './lib/settings';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [appTheme, setAppTheme] = useState('midnight-violet');

  useEffect(() => {
    const sessionToken = sessionStorage.getItem('shree_ji_auth');
    if (sessionToken === 'active') {
      setIsAuthenticated(true);
    }

    const loadTheme = async () => {
      const savedLocal = localStorage.getItem('shree_ji_theme');
      if (savedLocal) {
        setAppTheme(savedLocal);
        document.documentElement.setAttribute('data-theme', savedLocal);
      }
      const settings = await fetchAppSettings();
      if (settings.app_theme) {
        setAppTheme(settings.app_theme);
        localStorage.setItem('shree_ji_theme', settings.app_theme);
        document.documentElement.setAttribute('data-theme', settings.app_theme);
      }
    };

    loadTheme();

    const handleThemeEvent = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail) {
        setAppTheme(custom.detail);
        localStorage.setItem('shree_ji_theme', custom.detail);
        document.documentElement.setAttribute('data-theme', custom.detail);
      }
    };

    window.addEventListener('shreeji-theme-change', handleThemeEvent);
    return () => window.removeEventListener('shreeji-theme-change', handleThemeEvent);
  }, []);

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'shreeji123') {
      sessionStorage.setItem('shree_ji_auth', 'active');
      setIsAuthenticated(true);
    } else {
      alert('Invalid Store Credentials!');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('shree_ji_auth');
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
    router.push('/');
  };

 const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Billing', path: '/billing', icon: ShoppingBag },
  { name: 'Bill History', path: '/history', icon: History },
  { name: 'Sales Track', path: '/sales-track', icon: TrendingUp },
  { name: 'Galla', path: '/galla', icon: Wallet },
  { name: 'Expenses', path: '/expenses', icon: Receipt },
  { name: 'Credits', path: '/credits', icon: BookOpen },
  { name: 'Commission', path: '/commission', icon: Award },
  { name: 'Broadcast', path: '/broadcast', icon: MessageSquare },
];

  const isLightSidebar = appTheme === 'light-clean';

  if (!isAuthenticated) {
    return (
      <html lang="en" data-theme={appTheme}>
        <body className="bg-slate-900 flex items-center justify-center min-h-screen p-4 font-sans antialiased">
          <div className="bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div
                className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-white font-bold text-2xl"
                style={{ backgroundColor: 'var(--accent-bg)' }}
              >
                🏪
              </div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">SHREE JI COLLECTION</h2>
              <p className="text-xs text-slate-500 mt-1 font-bold">POS Terminal Authorization System</p>
            </div>

            <form onSubmit={handleFormLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Operator ID</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username..."
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl text-sm font-semibold text-black"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl text-sm font-semibold text-black"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 text-white font-bold rounded-xl shadow-md transition text-sm tracking-wide mt-2"
                style={{ backgroundColor: 'var(--accent-bg)' }}
              >
                AUTHORIZE & LOG IN
              </button>
            </form>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" data-theme={appTheme}>
      <body
        className="font-sans antialiased"
        style={{ backgroundColor: 'var(--app-bg)', color: 'var(--app-fg)' }}
      >
        <div className="flex min-h-screen print:bg-white">
          <aside
            className="w-64 flex flex-col justify-between p-4 border-r print:hidden shrink-0"
            style={{
              backgroundColor: 'var(--sidebar-bg)',
              borderColor: 'var(--sidebar-border)',
              color: 'var(--sidebar-text)',
            }}
          >
            <div>
              <div
                className="py-4 border-b mb-6 px-2"
                style={{ borderColor: 'var(--sidebar-border)' }}
              >
                <h2
                  className={`text-lg font-black tracking-wider uppercase ${
                    isLightSidebar ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  SHREE JI COLLECTION
                </h2>
                <p className="text-[10px] font-bold tracking-tight mt-0.5" style={{ color: 'var(--sidebar-muted)' }}>
                  Billing Software v1.3
                </p>
                <p className="text-[10px] font-bold tracking-tight mt-0.5" style={{ color: 'var(--sidebar-muted)' }}>
                  Made by MithTechX
                </p>
              </div>

              <nav className="space-y-1.5">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => router.push(item.path)}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                        isActive
                          ? 'text-white shadow-md'
                          : isLightSidebar
                          ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
                          : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
                      }`}
                      style={isActive ? { backgroundColor: 'var(--accent-bg)' } : undefined}
                    >
                      <Icon className="w-4 h-4" />
                      {item.name}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 pt-4 border-t" style={{ borderColor: 'var(--sidebar-border)' }}>
              <button
                onClick={() => router.push('/settings')}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  pathname === '/settings'
                    ? 'text-white shadow-md'
                    : isLightSidebar
                    ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
                    : 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
                style={pathname === '/settings' ? { backgroundColor: 'var(--accent-bg)' } : undefined}
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-bold bg-red-900/30 text-red-400 hover:bg-red-600 hover:text-white transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>

          <main className="flex-1 min-w-0 p-8 print:p-0">{children}</main>
        </div>
      </body>
    </html>
  );
}
