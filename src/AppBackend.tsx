/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * 後台行政管理系統 — 獨立頁面入口
 */

import React, { useState, useEffect } from 'react';
import {
  FileText,
  History,
  BookOpen,
  Heart,
  TrendingUp,
  LogOut,
} from 'lucide-react';
import { RegistrationRecord } from './types';
import FormPreview from './components/FormPreview';
import HistoryList from './components/HistoryList';
import AdminLogin from './components/AdminLogin';

// Local storage key (shared with frontend page)
const STORAGE_KEY = 'lighten_registration_records_2026';

export default function AppBackend() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('admin_auth_session') === 'true';
  });
  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<RegistrationRecord | null>(null);
  const [isViewingPreview, setIsViewingPreview] = useState(false);

  // Load records on mount if authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecords(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load records from localStorage', e);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth_session');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const saveRecordsToStorage = (updatedRecords: RegistrationRecord[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
      setRecords(updatedRecords);
    } catch (e) {
      console.error('Failed to save records to localStorage', e);
      alert('本機儲存空間已滿，部分資料可能未成功寫入。');
    }
  };

  const handleSelectRecord = (record: RegistrationRecord) => {
    setCurrentRecord(record);
    setIsViewingPreview(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloneRecord = (record: RegistrationRecord) => {
    // Redirect to frontend with a signal to clone
    const cloneData = {
      cardInfo: {
        ...record.cardInfo,
        cardNumber: '',
        cvv: '',
        expirationYear: '',
        expirationMonth: '',
        expirationDay: ''
      },
      recipient: record.recipient
    };
    sessionStorage.setItem('clone_data', JSON.stringify(cloneData));
    window.location.href = './index.html';
  };

  const handleDeleteRecord = (id: string) => {
    if (confirm('確定要刪除此筆報名與授權書紀錄嗎？此動作將無法復原。')) {
      const updated = records.filter((r) => r.id !== id);
      saveRecordsToStorage(updated);
    }
  };

  const handleImportRecords = (imported: RegistrationRecord[]) => {
    const existingIds = new Set(records.map((r) => r.id));
    const toAdd = imported.filter((r) => !existingIds.has(r.id));
    const updated = [...toAdd, ...records];
    saveRecordsToStorage(updated);
  };

  // Dashboard statistics
  const totalRegistrations = records.length;
  const totalDedications = records.reduce((sum, r) => sum + r.dedications.length, 0);
  const totalMagazines = records.filter((r) => r.recipient.needed).length;

  const currencySums: Record<string, number> = {};
  records.forEach((r) => {
    const curr = r.method.currency;
    let amt = 0;
    if (r.method.isInstallment) {
      amt = Number(r.method.installmentPeriods || 0) * Number(r.method.installmentMonthlyAmount || 0);
    } else {
      amt = Number(r.method.amount || 0);
    }
    currencySums[curr] = (currencySums[curr] || 0) + amt;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Nav Bar */}
      <div className="bg-slate-950 text-white py-2.5 px-4 flex items-center justify-between border-b border-slate-800 text-xs print:hidden">
        <div className="flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-semibold text-slate-300 tracking-wider">
            燃燈雜誌社 2026 年功德主登記與授權管理系統
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
          title="登出後台系統"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>登出系統</span>
        </button>
      </div>

      {/* Header */}
      <header className="bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 text-white border-b border-slate-900 shadow py-6 sm:py-8 px-4 relative overflow-hidden print:hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 relative">
          <div className="text-center md:text-left space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="bg-indigo-600/90 text-white font-bold px-2 py-0.5 rounded text-[10px] tracking-wider border border-indigo-500">
                後台管理端
              </span>
              <span className="text-[10px] text-indigo-200 tracking-widest font-mono font-medium">
                BACKEND ADMINISTRATION SYSTEM
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight mt-1 text-slate-100">
              功德主授權與迴向歷史管理系統
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              提供雜誌社行政人員檢索報名資料、查詢歷史紀錄、檢視統計資訊、備份匯出 JSON 與整批匯入管理。
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 text-xs text-slate-300">
            <p className="font-semibold flex items-center gap-1.5 text-indigo-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>系統已鎖定為唯讀安全模式</span>
            </p>
            <p className="mt-0.5 text-[10px] text-slate-400">歷史授權卡號已進行前端隱蔽安全防護</p>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 print:p-0">
        {isViewingPreview && currentRecord ? (
          <FormPreview
            record={currentRecord}
            onBack={() => { setIsViewingPreview(false); setCurrentRecord(null); }}
            onCompleteSubmit={() => {}}
            mode="backend"
          />
        ) : (
          <div className="space-y-6">
            {/* Executive Dashboard Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:hidden">
              {/* Stat 1 */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="p-3 bg-slate-100 rounded-xl text-slate-700">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">累計授權紀錄</span>
                  <span className="text-lg font-bold text-slate-800 font-mono">{totalRegistrations} 份</span>
                </div>
              </div>

              {/* Stat 2 */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
                  <Heart className="w-5 h-5 fill-rose-100" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">功德加持名單</span>
                  <span className="text-lg font-bold text-slate-800 font-mono">{totalDedications} 位</span>
                </div>
              </div>

              {/* Stat 3 */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">寄送雜誌數</span>
                  <span className="text-lg font-bold text-slate-800 font-mono">{totalMagazines} 份</span>
                </div>
              </div>

              {/* Stat 4 */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">累計贊助金額</span>
                  <span className="text-xs font-bold text-slate-800 truncate block">
                    {Object.keys(currencySums).length === 0 ? (
                      <span className="font-mono text-slate-400">NT$ 0</span>
                    ) : (
                      Object.entries(currencySums).map(([curr, sum]) => `${curr} $${sum.toLocaleString()}`).join(' / ')
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* History list */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h2 className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                  <History className="w-5 h-5 text-indigo-600" />
                  <span>歷史紀錄與授權書名冊 (歷史後台管理)</span>
                </h2>
                <span className="text-xs text-slate-400 font-mono">
                  DATABASE STATUS: ONLINE ({totalRegistrations} RECORDS)
                </span>
              </div>
              <HistoryList
                records={records}
                onSelectRecord={handleSelectRecord}
                onCloneRecord={handleCloneRecord}
                onDeleteRecord={handleDeleteRecord}
                onImportRecords={handleImportRecords}
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 text-center mt-12 print:hidden">
        <div className="max-w-6xl mx-auto px-4 space-y-1.5">
          <p className="font-medium text-slate-300">燃燈雜誌社 功德主與信用卡授權系統 © 2026</p>
          <p className="text-[11px] text-slate-500">
            P.O.BOX 69 Jhongsing, Nantou, 54099, Taiwan R.O.C. | 傳真至：886-49-2350140 | E-mail：tbs.lighten@gmail.com
          </p>
        </div>
      </footer>
    </div>
  );
}
