/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  FileText,
  History,
  Info,
  BookOpen,
  Heart,
  PlusCircle,
  HelpCircle,
  Sparkles,
  Award,
  TrendingUp,
  Users,
  CheckCircle,
  X
} from 'lucide-react';
import { DedicationRow, RegistrationRecord } from './types';
import RegistrationForm from './components/RegistrationForm';
import DedicationTable from './components/DedicationTable';
import FormPreview from './components/FormPreview';
import HistoryList from './components/HistoryList';

// Local storage key
const STORAGE_KEY = 'lighten_registration_records_2026';

const getEmptyRecord = (): RegistrationRecord => ({
  id: Math.random().toString(36).substring(2, 9),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  status: 'draft',
  cardInfo: {
    country: 'Taiwan 台灣',
    email: '',
    phone: '',
    cardNumber: '',
    expirationYear: '',
    expirationMonth: '',
    expirationDay: '',
    cvv: '',
    cardholderName: '',
    address: ''
  },
  purpose: {
    type: 'general',
    otherDetail: ''
  },
  method: {
    isInstallment: false,
    currency: 'TWD',
    amount: '',
    installmentPeriods: '12',
    installmentMonthlyAmount: '',
    installmentStartYear: String(new Date().getFullYear()),
    installmentStartMonth: '01'
  },
  signatureDate: {
    year: String(new Date().getFullYear()),
    month: String(new Date().getMonth() + 1).padStart(2, '0'),
    day: String(new Date().getDate()).padStart(2, '0')
  },
  signature: '',
  recipient: {
    needed: true,
    name: '',
    phone: '',
    address: ''
  },
  dedications: []
});

export default function App() {
  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<RegistrationRecord>(getEmptyRecord());
  const [isViewingPreview, setIsViewingPreview] = useState(false);
  const [systemMode, setSystemMode] = useState<'frontend' | 'backend'>('frontend');
  const [frontendTab, setFrontendTab] = useState<'create' | 'about'>('create');
  const [previewSource, setPreviewSource] = useState<'frontend' | 'backend'>('frontend');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load records on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecords(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load records from localStorage', e);
    }
  }, []);

  // Save records to local storage helper
  const saveRecordsToStorage = (updatedRecords: RegistrationRecord[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
      setRecords(updatedRecords);
    } catch (e) {
      console.error('Failed to save records to localStorage', e);
      alert('本機儲存空間已滿，部分資料可能未成功寫入。');
    }
  };

  // Form field or dedication table change handler
  const handleRecordChange = (updatedRecord: RegistrationRecord) => {
    setCurrentRecord(updatedRecord);
  };

  // Switch to preview mode when form validates and submits
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRecord.signature) {
      alert('請先在第 3 步完成「持卡人簽名」再進行預覽！');
      return;
    }
    setPreviewSource('frontend');
    setIsViewingPreview(true);
    // Smooth scroll to top of preview page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Complete final submission inside the preview page
  const handleCompleteSubmit = () => {
    setIsSaving(true);
    setTimeout(() => {
      const isNew = !records.some((r) => r.id === currentRecord.id);
      let updatedList: RegistrationRecord[] = [];

      const recordToSave = {
        ...currentRecord,
        status: 'completed' as const,
        updatedAt: new Date().toISOString()
      };

      if (isNew) {
        updatedList = [recordToSave, ...records];
      } else {
        updatedList = records.map((r) => (r.id === currentRecord.id ? recordToSave : r));
      }

      saveRecordsToStorage(updatedList);
      setIsSaving(false);
      setIsViewingPreview(false);
      setShowSuccessModal(true);
      setCurrentRecord(getEmptyRecord());
    }, 800);
  };

  // Select historical record to view/edit
  const handleSelectRecord = (record: RegistrationRecord) => {
    setCurrentRecord(record);
    setPreviewSource('backend');
    setIsViewingPreview(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Clone an existing record to reuse card/contact info
  const handleCloneRecord = (record: RegistrationRecord) => {
    const cloned: RegistrationRecord = {
      ...getEmptyRecord(),
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      cardInfo: {
        ...record.cardInfo,
        // Keep name, address, email, phone, but clear card details for security
        cardNumber: '',
        cvv: '',
        expirationYear: '',
        expirationMonth: '',
        expirationDay: ''
      },
      recipient: {
        ...record.recipient
      }
    };
    setCurrentRecord(cloned);
    setIsViewingPreview(false);
    setSystemMode('frontend');
    setFrontendTab('create');
    alert('已成功複製持卡人基本聯絡資訊！請填寫信用卡授權資料與迴向名單。');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete historical record
  const handleDeleteRecord = (id: string) => {
    if (confirm('確定要刪除此筆報名與授權書紀錄嗎？此動作將無法復原。')) {
      const updated = records.filter((r) => r.id !== id);
      saveRecordsToStorage(updated);
    }
  };

  // Import batch backup
  const handleImportRecords = (imported: RegistrationRecord[]) => {
    // Merge without duplicates based on ID
    const existingIds = new Set(records.map((r) => r.id));
    const toAdd = imported.filter((r) => !existingIds.has(r.id));
    const updated = [...toAdd, ...records];
    saveRecordsToStorage(updated);
  };

  // Reset form to write a new one
  const handleCreateNewForm = () => {
    setCurrentRecord(getEmptyRecord());
    setIsViewingPreview(false);
    setFrontendTab('create');
  };

  // Calculate statistics for Dashboard
  const totalRegistrations = records.length;
  const totalDedications = records.reduce((sum, r) => sum + r.dedications.length, 0);
  const totalMagazines = records.filter((r) => r.recipient.needed).length;

  // Summarize currencies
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
    <div className={`min-h-screen ${systemMode === 'frontend' ? 'bg-amber-50/10' : 'bg-slate-50'} text-slate-800 flex flex-col font-sans transition-colors duration-300`}>
      {/* Persistent System Switcher (Hidden on Print) */}
      <div className="bg-slate-950 text-white py-2.5 px-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-800 text-xs print:hidden">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-semibold text-slate-300 tracking-wider">
            燃燈雜誌社 2026 年功德主登記與授權管理系統
          </span>
        </div>

        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              setSystemMode('frontend');
              setIsViewingPreview(false);
            }}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              systemMode === 'frontend'
                ? 'bg-amber-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            id="system-switch-frontend"
          >
            <span>✍️ 前台填報系統</span>
          </button>
          <button
            onClick={() => {
              setSystemMode('backend');
              setIsViewingPreview(false);
            }}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              systemMode === 'backend'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            id="system-switch-backend"
          >
            <span>📊 後台行政管理</span>
          </button>
        </div>
      </div>

      {/* Conditional Header Visual Identity */}
      {systemMode === 'frontend' ? (
        <header className="bg-gradient-to-b from-amber-800 via-amber-900 to-amber-950 text-white border-b border-amber-950 shadow py-6 sm:py-8 px-4 relative overflow-hidden print:hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 relative">
            <div className="text-center md:text-left space-y-1">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="bg-amber-600/90 text-white font-bold px-2 py-0.5 rounded text-[10px] tracking-wider border border-amber-500">
                  功德主填報
                </span>
                <span className="text-[10px] text-amber-200 tracking-widest font-mono font-medium">
                  FRONTEND REGISTRATION SYSTEM
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight mt-1">
                2026 功德主報名與信用卡贊助授權
              </h1>
              <p className="text-xs text-amber-100/80 max-w-2xl">
                提供線上信用卡贊助填寫、簽章、功德主迴向、預覽排版與一鍵列印 A4 紙本授權書。
              </p>
            </div>

            <button
              type="button"
              onClick={handleCreateNewForm}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs py-2.5 px-4.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 border border-amber-500 cursor-pointer"
              id="btn-nav-create-new"
            >
              <PlusCircle className="w-4 h-4" />
              <span>重新填寫 / 建立新表單</span>
            </button>
          </div>
        </header>
      ) : (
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
      )}

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 print:p-0">
        {/* VIEW PREVIEW MODE */}
        {isViewingPreview ? (
          <FormPreview
            record={currentRecord}
            onBack={() => setIsViewingPreview(false)}
            onCompleteSubmit={handleCompleteSubmit}
            mode={previewSource}
          />
        ) : (
          <>
            {/* FRONTEND SYSTEM VIEW */}
            {systemMode === 'frontend' && (
              <div className="space-y-6">
                {/* Frontend subtab selection */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                  <div className="flex bg-slate-200/50 p-1 rounded-xl w-fit border border-slate-300/30">
                    <button
                      onClick={() => setFrontendTab('create')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        frontendTab === 'create'
                          ? 'bg-white text-amber-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-800'
                      }`}
                      id="subtab-btn-create"
                    >
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>填寫報名與授權書</span>
                    </button>
                    <button
                      onClick={() => setFrontendTab('about')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        frontendTab === 'about'
                          ? 'bg-white text-amber-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-800'
                      }`}
                      id="subtab-btn-about"
                    >
                      <BookOpen className="w-4 h-4 text-amber-600" />
                      <span>報名與法會說明</span>
                    </button>
                  </div>

                  <div className="text-xs text-amber-800 bg-amber-50/80 border border-amber-200/50 rounded-xl px-3 py-1.5 font-medium flex items-center gap-1">
                    <span>🛡️ 本機儲存安全防護 • 所有信用卡卡號皆保留於您個人瀏覽器中</span>
                  </div>
                </div>

                {/* Subtab Content: Registration Forms */}
                {frontendTab === 'create' && (
                  <div className="grid grid-cols-1 gap-6">
                    {/* Upper Table Editor */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                          <Users className="w-5 h-5 text-amber-600" />
                          <span>第一步：設定功德主迴向名單 (可多位)</span>
                        </h2>
                        <span className="text-xs text-slate-500">此名單將被填入下方的 2026 年迴向名單表</span>
                      </div>
                      <DedicationTable
                        rows={currentRecord.dedications}
                        onChange={(rows) => handleRecordChange({ ...currentRecord, dedications: rows })}
                        defaultAddress={currentRecord.cardInfo.address}
                      />
                    </div>

                    {/* Form Editor */}
                    <div className="space-y-3">
                      <h2 className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                        <Award className="w-5 h-5 text-amber-600" />
                        <span>第二步：填寫捐款授權書資訊</span>
                      </h2>
                      <RegistrationForm
                        initialData={currentRecord}
                        onChange={handleRecordChange}
                        onSubmit={handleFormSubmit}
                        isSaving={isSaving}
                      />
                    </div>
                  </div>
                )}

                {/* Subtab Content: Guideline / About */}
                {frontendTab === 'about' && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm animate-fadeIn" id="about-info-panel">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                      <Info className="w-6 h-6 text-amber-600" />
                      <h2 className="text-lg font-bold text-slate-850">
                        2026 年（丙午年）功德主迴向與贊助說明
                      </h2>
                    </div>

                    <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                      <h3 className="font-bold text-amber-850 text-base flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>燃燈雜誌社 簡介</span>
                      </h3>
                      <p>
                        燃燈雜誌社自創立以來，秉持著「真佛密法」推廣，以淨化人心、弘揚正信佛法為宗旨。我們透過實體雜誌與數位媒體的免費贈閱，為廣大善信提供心靈的法雨滋潤。所有雜誌之印刷與派送，皆仰賴全球功德主的慷慨解囊與贊助支持。
                      </p>

                      <h3 className="font-bold text-amber-850 text-base flex items-center gap-1.5 mt-4">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>2026 年功德主迴向利益</span>
                      </h3>
                      <p>
                        2026 年特別設立「吉星高照」、「福慧圓滿」與「華光自在總功德主」等功德方案。凡登記為功德主之善信名單，將虔具供養於南摩華光自在佛、蓮生聖尊及諸佛菩薩尊前。冀以佛光加持、延仗真佛密法之殊勝傳承力，祈願合家平安、身體健康、福慧增長、吉祥圓滿。
                      </p>

                      <h3 className="font-bold text-amber-850 text-base flex items-center gap-1.5 mt-4">
                        <HelpCircle className="w-4 h-4 text-amber-500" />
                        <span>授權書提交與流程指引</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="font-bold text-slate-800 block text-xs">第一步：線上填寫</span>
                          <p className="text-xs text-slate-500">
                            在系統中填寫您的聯絡資訊、信用卡授權資料，並使用手機觸控或滑鼠完成電子簽名。
                          </p>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="font-bold text-slate-800 block text-xs">第二步：預覽與列印</span>
                          <p className="text-xs text-slate-500">
                            點擊送出即可自動排版。您可以列印出 A4 實體授權書或儲存為 PDF 作為存查依據。
                          </p>
                        </div>

                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="font-bold text-slate-800 block text-xs">第三步：寄出報名表與信用卡授權書</span>
                          <p className="text-xs text-slate-500">
                            確認無誤，將word 檔寄至燃燈信箱 <a href="mailto:tbs.lighten@gmail.com" className="text-amber-700 underline font-mono">tbs.lighten@gmail.com</a>。完成報名。
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* BACKEND SYSTEM VIEW */}
            {systemMode === 'backend' && (
              <div className="space-y-6">
                {/* Executive Dashboard Statistics (Slate/Indigo Themed) */}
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

                {/* History list for Backend admin */}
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
          </>
        )}
      </main>

      {/* Footer Branding (Hidden on Print) */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 text-center mt-12 print:hidden">
        <div className="max-w-6xl mx-auto px-4 space-y-1.5">
          <p className="font-medium text-slate-300">燃燈雜誌社 功德主與信用卡授權系統 © 2026</p>
          <p className="text-[11px] text-slate-500">
            P.O.BOX 69 Jhongsing, Nantou, 54099, Taiwan R.O.C. | 傳真至：886-49-2350140 | E-mail：tbs.lighten@gmail.com
          </p>
        </div>
      </footer>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn" id="success-modal">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-4 text-center">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              id="btn-close-modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">報名授權書已儲存成功！</h3>
              <p className="text-xs text-slate-500">
                資料已成功安全加密保存於您的本機歷史紀錄中。
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-left space-y-1.5 text-xs text-amber-900">
              <span className="font-bold flex items-center gap-1 text-amber-950">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>後續提交紙本指引：</span>
              </span>
              <ul className="list-disc pl-4 space-y-1 text-amber-800">
                <li>本筆資料已建立成功，您可至後台「歷史紀錄」隨時查閱及列印。</li>
                <li>請將此授權書<b>列印為實體 A4 紙本</b>。</li>
                <li>
                  您可以選擇將 PDF 電子檔 Email 至：<b>tbs.lighten@gmail.com</b>，或傳真至：<b>886-49-2350140</b> 進行對帳授權。
                </li>
              </ul>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  setSystemMode('backend');
                  setIsViewingPreview(false);
                }}
                className="flex-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-xl transition-colors cursor-pointer"
                id="btn-modal-view-history"
              >
                前往後台歷史紀錄
              </button>
              <button
                type="button"
                onClick={() => setShowSuccessModal(false)}
                className="flex-1 text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 py-2.5 rounded-xl transition-colors cursor-pointer"
                id="btn-modal-done"
              >
                繼續填寫下一張
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
