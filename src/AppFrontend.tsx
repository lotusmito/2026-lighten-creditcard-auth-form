/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * 前台填報系統 — 獨立頁面入口
 */

import React, { useState, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import {
  FileText,
  Info,
  BookOpen,
  PlusCircle,
  HelpCircle,
  Sparkles,
  Award,
  Users,
  CheckCircle,
  X,
  Loader2,
  MailCheck,
  MailX,
  Download,
} from 'lucide-react';
import { RegistrationRecord } from './types';
import { EMAILJS_CONFIG } from './emailjs.config';
import { exportRecordToWord } from './utils/word';
import RegistrationForm from './components/RegistrationForm';
import DedicationTable from './components/DedicationTable';
import FormPreview from './components/FormPreview';

type EmailStatus = 'idle' | 'sending' | 'success' | 'error';

// Local storage key (shared with backend page)
const STORAGE_KEY = 'lighten_registration_records_2026';

const getEmptyRecord = (): RegistrationRecord => ({
  id: Math.random().toString(36).substring(2, 9),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  status: 'draft',
  cardInfo: {
    cardholderName: '',
    country: '台灣',
    phone: '',
    email: '',
    address: '',
    cardType: 'VISA',
    cardNumber: '',
    expirationMonth: '',
    expirationYear: '',
    expirationDay: '',
    cvv: '',
  },
  purpose: {
    type: 'scheme_1',
    otherDetail: '',
  },
  method: {
    currency: 'TWD',
    isInstallment: false,
    amount: '16800',
    installmentMonthlyAmount: '1000',
    installmentPeriods: '12',
    installmentStartYear: '2026',
    installmentStartMonth: '01',
  },
  signature: '',
  signatureDate: {
    year: new Date().getFullYear().toString(),
    month: String(new Date().getMonth() + 1).padStart(2, '0'),
    day: String(new Date().getDate()).padStart(2, '0'),
  },
  recipient: {
    needed: true,
    name: '',
    phone: '',
    address: '',
  },
  dedications: [
    {
      id: Math.random().toString(36).substring(2, 9),
      name: '',
      age: '',
      address: '',
      wish: '合家平安、身體健康',
    },
  ],
});

export default function AppFrontend() {
  const [currentRecord, setCurrentRecord] = useState<RegistrationRecord>(getEmptyRecord());
  const [isViewingPreview, setIsViewingPreview] = useState(false);
  const [frontendTab, setFrontendTab] = useState<'create' | 'about'>('create');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailStatus>('idle');
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');

  // Handle send email notification via EmailJS
  const handleSendEmail = async (recordToSend: RegistrationRecord) => {
    if (!recordToSend.cardInfo.email) return;

    setEmailStatus('sending');
    setEmailErrorMsg('');

    try {
      const templateParams = {
        to_email: recordToSend.cardInfo.email,
        to_name: recordToSend.cardInfo.cardholderName || '功德主',
        record_id: recordToSend.id,
        cardholder_name: recordToSend.cardInfo.cardholderName,
        phone: recordToSend.cardInfo.phone,
        email: recordToSend.cardInfo.email,
        date: new Date(recordToSend.createdAt).toLocaleString('zh-TW'),
      };

      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        templateParams,
        EMAILJS_CONFIG.PUBLIC_KEY
      );

      setEmailStatus('success');
    } catch (err: any) {
      console.error('EmailJS error:', err);
      setEmailStatus('error');
      setEmailErrorMsg(err?.text || err?.message || '傳送失敗，請稍後再試。');
    }
  };

  // Save current record to localStorage
  const saveRecordToStorage = (recordToSave: RegistrationRecord) => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      let records: RegistrationRecord[] = existing ? JSON.parse(existing) : [];
      const index = records.findIndex((r) => r.id === recordToSave.id);
      if (index >= 0) {
        records[index] = recordToSave;
      } else {
        records.unshift(recordToSave);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      console.error('Failed to save records to localStorage', e);
    }
  };

  const handleRecordChange = (updated: RegistrationRecord) => {
    const recordWithUpdate = {
      ...updated,
      updatedAt: new Date().toISOString(),
    };
    setCurrentRecord(recordWithUpdate);
    saveRecordToStorage(recordWithUpdate);
  };

  const handleFormSubmit = (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    setIsSaving(true);
    saveRecordToStorage(currentRecord);
    setIsSaving(false);
    setIsViewingPreview(true);
  };

  const handleCompleteSubmit = () => {
    saveRecordToStorage(currentRecord);
    setShowSuccessModal(true);
    if (currentRecord.cardInfo.email) {
      handleSendEmail(currentRecord);
    }
  };

  const handleCreateNewForm = () => {
    const newRec = getEmptyRecord();
    setCurrentRecord(newRec);
    setIsViewingPreview(false);
    setFrontendTab('create');
  };

  return (
    <div className="min-h-screen bg-amber-50/10 text-slate-800 flex flex-col font-sans">
      {/* Top Nav Bar */}
      <div className="bg-slate-950 text-white py-2.5 px-4 flex items-center gap-3 border-b border-slate-800 text-xs print:hidden">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="font-semibold text-slate-300 tracking-wider">
          燃燈雜誌社 2026 年功德主授權管理系統
        </span>
      </div>

      {/* Header */}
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
              2026 功德主報名與信用卡授權書
            </h1>
            <p className="text-xs text-amber-100/80 max-w-2xl">
              提供線上信用卡贊助填寫與簽章、功德主迴向預覽，及一鍵輸出 Word 檔與列印紙本。
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateNewForm}
            className="w-full md:w-auto justify-center bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-md flex items-center gap-1.5 border border-amber-500 cursor-pointer"
            id="btn-nav-create-new"
          >
            <PlusCircle className="w-4 h-4" />
            <span>重新填寫 / 建立新表單</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-6 space-y-6 print:p-0">
        {isViewingPreview ? (
          <FormPreview
            record={currentRecord}
            onBack={() => setIsViewingPreview(false)}
            onCompleteSubmit={handleCompleteSubmit}
            mode="frontend"
          />
        ) : (
          <div className="space-y-6">
            {/* Frontend subtab selection */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
              <div className="flex bg-slate-200/50 p-1 rounded-xl w-full sm:w-fit border border-slate-300/30">
                <button
                  onClick={() => setFrontendTab('create')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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

              <div className="text-[11px] sm:text-xs text-amber-800 bg-amber-50/80 border border-amber-200/50 rounded-xl px-3 py-1.5 font-medium flex items-center gap-1">
                <span>🛡️ 本機儲存安全防護 • 所有信用卡卡號皆保留於您個人瀏覽器中</span>
              </div>
            </div>

            {/* Create tab */}
            {frontendTab === 'create' && (
              <div className="grid grid-cols-1 gap-6">
                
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

            {/* About tab */}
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
                    燃燈雜誌社自創立以來，秉持著「真佛密法」推廣，以淨化人心、弘揚正信佛法為宗旨。我們透過實體雜誌與數位媒體的免費贈閱，為廣大善信提供心靈的法雨滋潤。所有雜誌之印刷與派送，皆仰賴全功德主的慷慨解囊與贊助支持。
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
                      <span className="font-bold text-slate-800 block text-xs">第二步：確認與預覽</span>
                      <p className="text-xs text-slate-500">
                        點擊「預覽並下載 Word 檔」檢查授權書內容與迴向名單，確認資料無誤。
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
      </main>

      {/* Footer */}
      <footer className="bg-amber-950 text-amber-200/60 text-xs py-6 border-t border-amber-900/50 text-center mt-12 print:hidden">
        <div className="max-w-6xl mx-auto px-4 space-y-1.5">
          <p className="font-medium text-amber-100">燃燈雜誌社 功德主信用卡授權系統 © 2026</p>
          <p className="text-[11px] text-amber-200/40">
            P.O.BOX 69 Jhongsing, Nantou, 54099, Taiwan R.O.C. | 電話：886-49-2350140 | E-mail：tbs.lighten@gmail.com
          </p>
        </div>
      </footer>

      {/* Success / Error Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl text-center space-y-5 border border-slate-100">
            {emailStatus === 'sending' && (
              <div className="py-8 space-y-4">
                <Loader2 className="w-10 h-10 text-amber-600 animate-spin mx-auto" />
                <p className="text-sm font-semibold text-slate-700">正在傳送通知郵件，請稍候...</p>
              </div>
            )}

            {emailStatus === 'success' && (
              <>
                <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <MailCheck className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-800">授權書已成功送出！</h3>
                  <p className="text-xs text-slate-500">
                    感謝您的護持，系統已同時寄送確認信件至您的 Email。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setShowSuccessModal(false); setEmailStatus('idle'); }}
                  className="w-full text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 py-2.5 rounded-xl transition-colors cursor-pointer"
                  id="btn-modal-close-success"
                >
                  確認關閉
                </button>
              </>
            )}

            {emailStatus === 'error' && (
              <>
                <div className="mx-auto w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                  <MailX className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-red-700">郵件寄送失敗</h3>
                  <p className="text-xs text-slate-500">授權書資料已保存，但通知信未能成功寄出。</p>
                </div>
                {emailErrorMsg && (
                  <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-xs text-red-700 text-left break-all">
                    {emailErrorMsg}
                  </div>
                )}
                <p className="text-xs text-slate-500">
                  您可改以手動方式將授權書寄至：<br />
                  <span className="font-bold text-slate-700 select-all">tbs.lighten@gmail.com</span>
                </p>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSendEmail(currentRecord)}
                    className="flex-1 text-xs font-bold text-white bg-red-500 hover:bg-red-400 py-2.5 rounded-xl transition-colors cursor-pointer"
                    id="btn-modal-retry"
                  >
                    🔄 重新嘗試寄送
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowSuccessModal(false); setEmailStatus('idle'); }}
                    className="flex-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-xl transition-colors cursor-pointer"
                    id="btn-modal-close-error"
                  >
                    關閉
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
