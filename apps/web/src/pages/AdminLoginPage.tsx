import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { login } from '../lib/api';
import { useAppStore } from '../store/app-store';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const setAuth = useAppStore((state) => state.setAuth);
  const setNotice = useAppStore((state) => state.setNotice);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const loginMutation = useMutation({
    mutationFn: () => login({ username, password }),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken);
      setNotice({ message: 'Xush kelibsiz, Admin!', tone: 'success' });
      navigate('/admin');
    },
    onError: (error: any) => {
      setNotice({ message: error.message || 'Kirishda xatolik', tone: 'danger' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    loginMutation.mutate();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="ambient ambient-left !opacity-20" />
      <div className="ambient ambient-right !opacity-20" />
      
      <div className="w-full max-w-[400px]">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-[40px] bg-[#121620] border border-[var(--purple)]/10 shadow-2xl overflow-hidden p-3 transition-transform hover:scale-105 duration-500">
             <img src="/images/logo.png" alt="Logo" className="h-full w-full object-contain filter drop-shadow-[0_0_15px_rgba(139,92,246,0.4)]" />
          </div>
          <h1 className="text-[32px] font-normal tracking-tight text-white">GCOS Admin</h1>
          <p className="mt-2 text-[15px] text-[#9CA3AF]">Tizimga kirish uchun ma'lumotlarni kiriting</p>
        </div>

        <form onSubmit={handleSubmit} className="surface-card p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Login</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="h-[58px] w-full rounded-[18px] border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-normal uppercase tracking-widest text-[#6B7280] ml-1">Parol</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-[58px] w-full rounded-[18px] border border-white/5 bg-[#0B0D13] px-5 text-white outline-none focus:border-[var(--purple-bright)] transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="h-[64px] w-full rounded-[22px] bg-[#7C3AED] text-[17px] font-normal text-white shadow-[0_0_40px_rgba(124,58,237,0.4)] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loginMutation.isPending ? 'Kirilmoqda...' : 'Tizimga kirish'}
          </button>
        </form>

        <p className="mt-8 text-center text-[12px] text-[#4B5563]">
          &copy; 2026 GameClub OS. All rights reserved.
        </p>
      </div>
    </div>
  );
}


