/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { Printer, Download, ArrowLeft, Check, Sparkles, FileText } from 'lucide-react';
import { RegistrationRecord } from '../types';
import { exportRecordToWord } from '../utils/word';

interface FormPreviewProps {
  record: RegistrationRecord;
  onBack: () => void;
  onCompleteSubmit?: () => void;
  mode?: 'frontend' | 'backend';
}

export default function FormPreview({ record, onBack, onCompleteSubmit, mode = 'frontend' }: FormPreviewProps) {
  const printAreaRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    exportRecordToWord(record);
  };

  // Convert purpose type to display name
  const getPurposeDisplay = () => {
    switch (record.purpose.type) {
      case 'general':
        return '隨喜贊助';
      case 'scheme_1':
        return '2026 年功德主方案 (方案 1 - 吉星高照功德主)';
      case 'scheme_2':
        return '2026 年功德主方案 (方案 2 - 福慧圓滿功德主)';
      case 'scheme_3':
        return '2026 年功德主方案 (方案 3 - 華光自在總功德主)';
      case 'sutra':
        return '助印經書';
      case 'other':
        return `其他：${record.purpose.otherDetail || ''}`;
      default:
        return '';
    }
  };

  // Pre-fill empty rows to match the paper style (usually 4 rows minimum)
  const displayDedications = [...record.dedications];
  while (displayDedications.length < 4) {
    displayDedications.push({
      id: `placeholder-${displayDedications.length}`,
      name: '',
      age: '',
      address: '',
      wish: ''
    });
  }

  return (
    <div className="space-y-6" id="form-preview-container">
      {/* Action Banner */}
      {mode === 'backend' ? (
        <div className="bg-gradient-to-r from-slate-700 via-slate-800 to-indigo-900 p-6 rounded-2xl text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-300 fill-indigo-300" />
              <h2 className="text-lg font-bold font-sans">功德主歷史授權與報名紀錄預覽 (唯讀管理)</h2>
            </div>
            <p className="text-xs text-slate-200 mt-1">
              您正在以行政管理員權限查閱此筆授權書。可匯出「Word 表格檔」，亦可進行實體列印。
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 md:flex-none text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              id="btn-preview-back-backend"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回管理清單</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadWord}
              className="flex-1 md:flex-none text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 border border-blue-500 cursor-pointer"
              id="btn-preview-word-backend"
            >
              <FileText className="w-4 h-4" />
              <span>下載 Word 檔</span>
            </button>
            
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 md:flex-none text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-white px-3.5 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 border border-slate-600 cursor-pointer"
              id="btn-preview-print-backend"
            >
              <Printer className="w-4 h-4" />
              <span>列印紙本</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-6 rounded-2xl text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-200 fill-amber-200" />
              <h2 className="text-lg font-bold font-sans">2026 功德主報名與信用卡授權書 — 表格預覽與下載頁面</h2>
            </div>
            <p className="text-xs text-amber-100 mt-1">
              資料已自動整理為標準表格！您可在此頁面選擇「下載 Word 檔」匯出 Word 表格檔，或點擊「列印」列印紙本。
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 md:flex-none text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              id="btn-preview-back"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>修改內容</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadWord}
              className="flex-1 md:flex-none text-xs font-bold bg-blue-700 hover:bg-blue-600 text-white px-3.5 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              id="btn-preview-word"
            >
              <FileText className="w-4 h-4" />
              <span>下載 Word 檔</span>
            </button>
            
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 md:flex-none text-xs font-semibold bg-amber-700/50 hover:bg-amber-700 text-white px-3 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-amber-400/30"
              id="btn-preview-print"
            >
              <Printer className="w-4 h-4" />
              <span>列印</span>
            </button>
          </div>
        </div>
      )}

      {/* Printable Sheet Wrapper */}
      <div className="flex justify-center bg-slate-100 p-2 sm:p-6 rounded-2xl print:bg-white print:p-0">
        <div
          ref={printAreaRef}
          className="bg-white text-slate-900 shadow-xl print:shadow-none w-full max-w-[210mm] p-6 sm:p-10 font-serif border border-slate-200 print:border-none rounded-xl print:rounded-none printable-content"
          id="preview-form-printable"
        >
          {/* Header Title */}
          <div className="text-center mb-4 space-y-1">
            <h3 className="text-xs sm:text-sm font-bold text-amber-900 tracking-wider font-sans">
              燃燈雜誌社 2026 年（丙午年）
            </h3>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-widest text-slate-900 font-sans text-print-title">
              功德主報名與信用卡贊助授權書
            </h1>
          </div>

          {/* Form Content Border Table */}
          <div className="border border-slate-900 text-xs sm:text-sm text-print-body table-print">
            <div className="divide-y divide-slate-900">
              {/* 授權卡號 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-24 sm:w-36 flex-shrink-0 bg-slate-50 p-2 sm:p-2.5 font-bold font-sans flex items-center">授權卡號：</div>
                <div className="flex-1 p-2 sm:p-2.5 font-mono tracking-wider flex items-center justify-between flex-wrap gap-1">
                  <span>{record.cardInfo.cardNumber || '未填寫卡號'}</span>
                  <span className="text-[10px] sm:text-[11px] font-sans font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    {(record.cardInfo.cardNumber || '').replace(/\D/g, '').startsWith('4')
                      ? 'Visa'
                      : (record.cardInfo.cardNumber || '').replace(/\D/g, '').startsWith('5')
                      ? 'MasterCard'
                      : (record.cardInfo.cardNumber || '').replace(/\D/g, '').startsWith('35')
                      ? 'JCB'
                      : (record.cardInfo.cardNumber || '').replace(/\D/g, '').startsWith('34') || (record.cardInfo.cardNumber || '').replace(/\D/g, '').startsWith('37')
                      ? 'AMEX'
                      : record.cardInfo.cardType || 'Visa'}
                  </span>
                </div>
              </div>

              {/* 有效期限 & 末三碼 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-24 sm:w-36 flex-shrink-0 bg-slate-50 p-2 sm:p-2.5 font-bold font-sans flex items-center">有效期限 / 末三碼：</div>
                <div className="flex-1 p-2 sm:p-2.5 font-mono flex items-center justify-between flex-wrap gap-1">
                  <div>
                    <span>有效期限：</span>
                    <span className="font-bold">
                      {record.cardInfo.expirationMonth || (record.cardInfo as any).cardExpMonth || 'MM'} / {record.cardInfo.expirationYear || (record.cardInfo as any).cardExpYear || 'YY'}
                    </span>
                  </div>
                  <div>
                    <span>背面末三碼：</span>
                    <span className="font-bold">
                      {record.cardInfo.cvv || (record.cardInfo as any).cardCvc || '***'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 持卡人姓名 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-24 sm:w-36 flex-shrink-0 bg-slate-50 p-2 sm:p-2.5 font-bold font-sans flex items-center">持卡人姓名：</div>
                <div className="flex-1 p-2 sm:p-2.5 font-bold text-xs sm:text-base flex items-center justify-between flex-wrap gap-1">
                  <span>{record.cardInfo.cardholderName || '未填寫'}</span>
                  <span className="text-[11px] sm:text-xs font-normal text-slate-500 font-sans">
                    國家：{record.cardInfo.country}
                  </span>
                </div>
              </div>

              {/* 聯絡電話 & Email */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-24 sm:w-36 flex-shrink-0 bg-slate-50 p-2 sm:p-2.5 font-bold font-sans flex items-center">聯絡電話 / Email：</div>
                <div className="flex-1 p-2 sm:p-2.5 space-y-1 break-all">
                  <div>電話：<span className="font-mono">{record.cardInfo.phone || '未填寫'}</span></div>
                  <div>E-mail：<span className="font-mono text-slate-700">{record.cardInfo.email || '未填寫'}</span></div>
                </div>
              </div>

              {/* 通訊地址 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-24 sm:w-36 flex-shrink-0 bg-slate-50 p-2 sm:p-2.5 font-bold font-sans flex items-center">通訊地址：</div>
                <div className="flex-1 p-2 sm:p-2.5 break-all">{record.cardInfo.address || '未填寫'}</div>
              </div>

              {/* 捐款用途 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-24 sm:w-36 flex-shrink-0 bg-slate-50 p-2 sm:p-2.5 font-bold font-sans flex items-center">捐款用途：</div>
                <div className="flex-1 p-2 sm:p-2.5 font-bold text-amber-900 font-sans">{getPurposeDisplay()}</div>
              </div>

              {/* 扣款方式與金額 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-28 sm:w-36 bg-slate-50 p-2.5 font-bold font-sans flex items-center">扣款方式與金額：</div>
                <div className="flex-1 p-2.5 space-y-2 font-sans">
                  {/* Single payment */}
                  <div className="flex items-center gap-2">
                    <span className={`inline-block w-3.5 h-3.5 border border-slate-800 rounded-sm text-[10px] flex items-center justify-center font-bold ${!record.method.isInstallment ? 'bg-slate-200' : ''}`}>
                      {!record.method.isInstallment ? '✓' : ''}
                    </span>
                    <span>一次扣款：</span>
                    <span className="font-bold">{!record.method.isInstallment ? record.method.currency : '      '}</span>
                    <span>幣</span>
                    <span className="underline decoration-slate-400 font-bold px-3">{!record.method.isInstallment ? Number(record.method.amount).toLocaleString() : '           '}</span>
                    <span>元整</span>
                  </div>

                  {/* Installments */}
                  <div className="space-y-1 border-t border-dashed border-slate-200 pt-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-block w-3.5 h-3.5 border border-slate-800 rounded-sm text-[10px] flex items-center justify-center font-bold ${record.method.isInstallment ? 'bg-slate-200' : ''}`}>
                        {record.method.isInstallment ? '✓' : ''}
                      </span>
                      <span>分期扣款（共</span>
                      <span className="underline font-bold px-1.5">{record.method.isInstallment ? record.method.installmentPeriods : '  '}</span>
                      <span>期）：每個月扣款</span>
                      <span className="underline decoration-slate-400 font-bold px-1.5">{record.method.isInstallment ? record.method.currency : '      '}</span>
                      <span>幣</span>
                      <span className="underline decoration-slate-400 font-bold px-3">{record.method.isInstallment ? Number(record.method.installmentMonthlyAmount).toLocaleString() : '           '}</span>
                      <span>元整</span>
                    </div>
                    {record.method.isInstallment && (
                      <div className="text-[11px] text-slate-500 font-sans pl-5">
                        （自 西元 <span className="underline font-bold px-1">{record.method.installmentStartYear}</span> 年 <span className="underline font-bold px-1">{record.method.installmentStartMonth}</span> 月起扣款）
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 簽名日期 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-28 sm:w-36 bg-slate-50 p-2.5 font-bold font-sans flex items-center">簽名日期：</div>
                <div className="flex-1 p-2.5 font-sans font-medium flex items-center gap-1 text-sm sm:text-base">
                  <span>西元</span>
                  <span className="underline font-bold px-2">{record.signatureDate.year}</span>
                  <span>年</span>
                  <span className="underline font-bold px-2">{record.signatureDate.month}</span>
                  <span>月</span>
                  <span className="underline font-bold px-2">{record.signatureDate.day}</span>
                  <span>日</span>
                </div>
              </div>

              {/* 持卡人簽名 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-28 sm:w-36 bg-slate-50 p-2.5 font-bold font-sans flex items-center">持卡人簽名：</div>
                <div className="flex-1 p-2.5 bg-white min-h-[70px] flex items-center justify-center relative">
                  {record.signature ? (
                    <img
                      src={record.signature}
                      alt="持卡人簽名"
                      className="max-h-16 max-w-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-xs text-rose-500 font-sans font-semibold border border-rose-200 bg-rose-50 px-3 py-1 rounded">
                      ⚠️ 尚未簽名 (Required Signature)
                    </span>
                  )}
                </div>
              </div>

              {/* 收件人資料 */}
              <div className="flex divide-x divide-slate-900">
                <div className="w-28 sm:w-36 bg-slate-50 p-2.5 font-bold font-sans flex items-center">收件人資料：</div>
                <div className="flex-1 p-2.5 space-y-2 bg-white text-xs sm:text-sm">
                  {/* Option A: Needs */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-block w-3.5 h-3.5 border border-slate-800 rounded-sm text-[10px] flex items-center justify-center font-bold font-sans ${record.recipient.needed ? 'bg-slate-200' : ''}`}>
                        {record.recipient.needed ? '✓' : ''}
                      </span>
                      <span className="font-bold">需要寄雜誌，</span>
                      <span>收件人：</span>
                      <span className="underline font-bold px-2">{record.recipient.needed ? record.recipient.name : '               '}</span>
                      <span className="ml-2">手機號碼：</span>
                      <span className="underline font-bold px-2">{record.recipient.needed ? record.recipient.phone : '                  '}</span>
                    </div>
                    <div className="pl-5">
                      <span>地址：</span>
                      <span className="underline font-medium px-2">{record.recipient.needed ? record.recipient.address : '                                                                      '}</span>
                    </div>
                  </div>

                  {/* Option B: Does not need */}
                  <div className="flex items-center gap-1.5 pt-1 border-t border-dashed border-slate-100">
                    <span className={`inline-block w-3.5 h-3.5 border border-slate-800 rounded-sm text-[10px] flex items-center justify-center font-bold font-sans ${!record.recipient.needed ? 'bg-slate-200' : ''}`}>
                      {!record.recipient.needed ? '✓' : ''}
                    </span>
                    <span className="font-bold">不需要寄雜誌</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Spacer */}
          <div className="h-6 print:h-4"></div>

          {/* 2026年功德主迴向報名表 Title */}
          <div className="text-center mb-2">
            <h2 className="text-lg sm:text-xl font-bold tracking-widest text-slate-900 font-sans text-print-title">
              2026 年功德主迴向報名表
            </h2>
          </div>

          {/* Dedication Table */}
          <table className="w-full border-collapse border border-slate-900 text-xs sm:text-sm text-print-body table-print mb-4">
            <thead>
              <tr className="bg-slate-50 font-sans font-bold text-slate-900 text-center border-b border-slate-900">
                <th className="border-r border-slate-900 p-2 w-20">姓名</th>
                <th className="border-r border-slate-900 p-2 w-16">年齡</th>
                <th className="border-r border-slate-900 p-2">地址</th>
                <th className="p-2 w-52">祈願迴向</th>
              </tr>
            </thead>
            <tbody>
              {displayDedications.map((row) => (
                <tr key={row.id} className="border-b border-slate-900 h-10 text-center">
                  <td className="border-r border-slate-900 p-1.5 font-bold text-slate-900">
                    {row.name}
                  </td>
                  <td className="border-r border-slate-900 p-1.5 font-mono">
                    {row.age}
                  </td>
                  <td className="border-r border-slate-900 p-1.5 text-left text-slate-800 max-w-[200px] truncate">
                    {row.address}
                  </td>
                  <td className="p-1.5 text-left text-slate-800 max-w-[200px] truncate font-sans">
                    {row.wish}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer Guidelines */}
          <div className="space-y-3.5 text-slate-800 font-sans">
            <p className="text-[10px] sm:text-xs leading-relaxed text-justify indent-4 text-print-body">
              ●上列善信，一心頂禮，虔具供養，南摩華光自在佛蓮生聖尊諸佛菩薩，冀以佛光加持，延仗真佛密法，祈願迴向皆吉祥圓滿。
            </p>

            <div className="border-t border-slate-900 pt-3 flex flex-col items-center text-center text-[10px] sm:text-xs text-print-body space-y-1">
              <span className="font-bold text-slate-900 tracking-wider">燃燈雜誌社</span>
              <span className="font-mono text-slate-600">P.O.BOX 69 Jhongsing, Nantou, 54099, Taiwan R.O.C.</span>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-0.5">
                <span>傳真至：<span className="font-mono font-semibold">886-49-2350140</span></span>
                <span>網址：<span className="font-mono text-amber-700 underline">http://www.lighten.org.tw/light</span></span>
                <span>E-mail：<span className="font-mono text-amber-700 underline">tbs.lighten@gmail.com</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Bottom Download & Action Card */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden" id="bottom-download-bar">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>2026 功德主報名與信用卡授權書 — 檔案下載與處理</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            點擊下方按鈕將報名表格轉存為 Word (.docx) 表格檔案，或返回上一步修改。
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            id="btn-bottom-back"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回修改</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadWord}
            className="text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            id="btn-bottom-word"
          >
            <FileText className="w-4 h-4" />
            <span>下載 Word 檔</span>
          </button>
          
          <button
            type="button"
            onClick={handlePrint}
            className="text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            id="btn-bottom-print"
          >
            <Printer className="w-4 h-4" />
            <span>列印</span>
          </button>
        </div>
      </div>
    </div>
  );
}
