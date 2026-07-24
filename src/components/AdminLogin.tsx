/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * 後台行政管理系統 — 登入畫面元件
 */

import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

// 取得管理員帳號密碼（優先讀取環境變數，若無則讀取編碼遮蔽之預設憑證）
const getAdminCredentials = () => {
  const envId = import.meta.env.VITE_ADMIN_ID;
  const envPw = import.meta.env.VITE_ADMIN_PASSWORD;

  // Base64 encoded fallback credentials
  const defaultId = typeof window !== 'undefined' ? atob('cm9vdA==') : '';
  const defaultPw = typeof window !== 'undefined' ? atob('MUwzMi9ial54OV4=') : '';

  return {
    adminId: envId || defaultId,
    adminPassword: envPw || defaultPw,
  };
};

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    // Brief timeout for responsive UI feedback
    setTimeout(() => {
      const { adminId, adminPassword } = getAdminCredentials();
      if (username.trim() === adminId && password === adminPassword) {
        sessionStorage.setItem('admin_auth_session', 'true');
        onLoginSuccess();
      } else {
        setErrorMessage('管理員帳號或密碼不正確，請重新輸入。');
        setIsSubmitting(false);
      }
    }, 250);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
      {/* Dynamic Background Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10 backdrop-blur-md">
        {/* Header Badge & Icon */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 bg-indigo-600/20 border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 mb-4 shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <span className="bg-indigo-900/60 text-indigo-300 font-bold px-3 py-1 rounded-full text-[11px] tracking-wider border border-indigo-700/50 mb-2 uppercase">
            系統安全防護關卡
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            燃燈雜誌社 2026
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            功德主授權與迴向歷史管理系統 — 後台登入
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 bg-rose-950/70 border border-rose-800/80 rounded-xl p-3.5 flex items-start gap-3 text-rose-200 text-xs animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              管理員帳號 (ID)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="請輸入管理員帳號"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              管理員密碼 (Password)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="請輸入管理員密碼"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 focus:outline-none cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>登入後台系統</span>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-8 pt-4 border-t border-slate-800 text-center text-[11px] text-slate-500">
          燃燈雜誌社 版權所有 © 2026
        </div>
      </div>
    </div>
  );
}
