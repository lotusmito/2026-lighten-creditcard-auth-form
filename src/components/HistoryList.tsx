/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Calendar, FileText, Trash2, Edit3, Copy, Printer, CheckCircle, Info, Download, Upload } from 'lucide-react';
import { RegistrationRecord } from '../types';
import { exportRecordToWord, exportRecordsListToWord } from '../utils/word';

interface HistoryListProps {
  records: RegistrationRecord[];
  onSelectRecord: (record: RegistrationRecord) => void;
  onCloneRecord: (record: RegistrationRecord) => void;
  onDeleteRecord: (id: string) => void;
  onImportRecords: (records: RegistrationRecord[]) => void;
}

export default function HistoryList({
  records,
  onSelectRecord,
  onCloneRecord,
  onDeleteRecord,
  onImportRecords
}: HistoryListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecords = records.filter((rec) => {
    const term = searchTerm.toLowerCase();
    return (
      rec.cardInfo.cardholderName.toLowerCase().includes(term) ||
      rec.cardInfo.email.toLowerCase().includes(term) ||
      rec.cardInfo.country.toLowerCase().includes(term) ||
      rec.cardInfo.cardNumber.includes(term)
    );
  });

  const handleExportAllJSON = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `lighten-registrations-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportRecords(parsed);
            alert(`成功匯入 ${parsed.length} 筆報名紀錄！`);
          } else {
            alert('檔案格式不正確，應為報名紀錄的 JSON 陣列。');
          }
        } catch (error) {
          alert('讀取檔案失敗，請檢查 JSON 格式。');
        }
      };
    }
  };

  const formatDonationSummary = (rec: RegistrationRecord) => {
    const curr = rec.method.currency;
    if (rec.method.isInstallment) {
      const per = rec.method.installmentPeriods;
      const mAmount = Number(rec.method.installmentMonthlyAmount || 0).toLocaleString();
      return `${curr} $${mAmount} / 月 (共 ${per} 期)`;
    } else {
      const amount = Number(rec.method.amount || 0).toLocaleString();
      return `${curr} $${amount} (一次付清)`;
    }
  };

  return (
    <div className="space-y-4 font-sans" id="history-list-section">
      {/* Top Action Bar */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜尋持卡人姓名、Email 或國家..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800 text-sm"
            id="search-history-input"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {filteredRecords.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportRecordsListToWord(filteredRecords)}
                className="flex-1 sm:flex-none text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                title="下載所有符合搜尋紀錄的 Word 名冊總表"
                id="btn-export-word-all"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>Word 總表</span>
              </button>

              
            </>
          )}

          {records.length > 0 && (
            <button
              type="button"
              onClick={handleExportAllJSON}
              className="flex-1 sm:flex-none text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
              id="btn-export-backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON 備份</span>
            </button>
          )}

          <label className="flex-1 sm:flex-none text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>匯入備份</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
              id="input-import-backup"
            />
          </label>
        </div>
      </div>

      {/* List content */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700">沒有找到報名授權書紀錄</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {searchTerm ? '調整搜尋條件再試一次，或' : '目前尚無儲存的紀錄。'} 點擊上方「填寫新表單」開始建立第一筆！
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow transition-shadow overflow-hidden flex flex-col justify-between"
              id={`history-card-${rec.id}`}
            >
              {/* Card Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-800 text-sm">{rec.cardInfo.cardholderName || '未命名持卡人'}</span>
                    <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                      {rec.cardInfo.country}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 block font-mono">{rec.cardInfo.email}</span>
                </div>

                <span className="text-[10px] font-semibold flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                  <span>已完成</span>
                </span>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3 flex-1 text-xs">
                <div className="flex justify-between border-b border-dashed border-slate-100 pb-2">
                  <span className="text-slate-500">贊助項目：</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[180px]">
                    {rec.purpose.type === 'general' && '隨喜贊助'}
                    {rec.purpose.type === 'scheme_1' && '2026功德主(方案1)'}
                    {rec.purpose.type === 'scheme_2' && '2026功德主(方案2)'}
                    {rec.purpose.type === 'scheme_3' && '2026功德主(方案3)'}
                    {rec.purpose.type === 'sutra' && '助印經書'}
                    {rec.purpose.type === 'other' && `其他: ${rec.purpose.otherDetail}`}
                  </span>
                </div>

                <div className="flex justify-between border-b border-dashed border-slate-100 pb-2">
                  <span className="text-slate-500">金額與方式：</span>
                  <span className="font-semibold text-amber-700">{formatDonationSummary(rec)}</span>
                </div>

                <div className="flex justify-between border-b border-dashed border-slate-100 pb-2">
                  <span className="text-slate-500">迴向名單數：</span>
                  <span className="font-semibold text-slate-800 font-mono">
                    {rec.dedications.length} 位
                  </span>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 font-mono pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>儲存於：{new Date(rec.updatedAt).toLocaleString('zh-TW')}</span>
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex justify-between gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => onDeleteRecord(rec.id)}
                  className="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors"
                  title="刪除紀錄"
                  id={`btn-del-${rec.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => exportRecordToWord(rec)}
                    className="text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    title="下載此筆資料 Word 表格檔"
                    id={`btn-word-${rec.id}`}
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Word</span>
                  </button>

                  

                  <button
                    type="button"
                    onClick={() => onCloneRecord(rec)}
                    className="text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    title="複製此聯絡人資料建立新表單"
                    id={`btn-clone-${rec.id}`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>複製</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectRecord(rec)}
                    className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    id={`btn-edit-${rec.id}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>查看 / 列印</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
