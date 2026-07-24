/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Trash2, Heart, UserPlus, Info } from 'lucide-react';
import { DedicationRow } from '../types';

interface DedicationTableProps {
  rows: DedicationRow[];
  onChange: (rows: DedicationRow[]) => void;
  defaultAddress?: string; // Optional helper to auto-fill rows
}

const WISH_PRESETS = [
  '吉祥圓滿、合家平安',
  '身體健康、延壽加持',
  '業障消除、福慧增長',
  '事業順利、財源廣進',
  '學業進步、智慧開顯',
  '祖先超薦、蓮位高升',
  '冤親債主超拔、解冤釋結'
];

export default function DedicationTable({ rows, onChange, defaultAddress = '' }: DedicationTableProps) {
  const addRow = () => {
    const newRow: DedicationRow = {
      id: Math.random().toString(36).substring(2, 9),
      name: '',
      age: '',
      address: defaultAddress, // Auto-fill with credit card address or main address if available
      wish: '吉祥圓滿、合家平安'
    };
    onChange([...rows, newRow]);
  };

  const updateRowField = (id: string, field: keyof DedicationRow, value: string) => {
    onChange(
      rows.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeRow = (id: string) => {
    onChange(rows.filter((row) => row.id !== id));
  };

  const applyPresetWish = (id: string, wish: string) => {
    updateRowField(id, 'wish', wish);
  };

  const autoFillAddresses = () => {
    if (!defaultAddress) return;
    onChange(
      rows.map((row) => ({ ...row, address: row.address || defaultAddress }))
    );
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 bg-amber-50 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-amber-900 flex items-center gap-1.5 font-sans">
            <Heart className="w-5 h-5 text-amber-600 fill-amber-500" />
            <span>2026 年功德主迴向報名表 (Dedication Table)</span>
          </h3>
          <p className="text-xs text-amber-700 mt-1">
            填寫需要迴向加持的名單。上列善信，一心頂禮，虔具供養，祈願迴向皆吉祥圓滿。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {defaultAddress && rows.some(r => !r.address) && (
            <button
              type="button"
              onClick={autoFillAddresses}
              className="text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              title="將持卡人地址帶入所有空白欄位"
              id="btn-autofill-address"
            >
              <span>帶入持卡人地址</span>
            </button>
          )}
          <button
            type="button"
            onClick={addRow}
            className="text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
            id="btn-add-dedication-row"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>增加名單</span>
          </button>
        </div>
      </div>

      {/* Mobile Card View (< 640px) */}
      <div className="block sm:hidden p-3 space-y-3 bg-slate-50/50" id="dedication-mobile-cards">
        {rows.length === 0 ? (
          <div className="p-6 text-center text-slate-400 bg-white border border-dashed border-slate-200 rounded-xl">
            <div className="flex flex-col items-center justify-center gap-2">
              <Info className="w-8 h-8 text-slate-300" />
              <span className="font-medium text-slate-600 text-sm">尚無迴向名單</span>
              <span className="text-xs">請點擊上方「增加名單」填寫名單。</span>
              <button
                type="button"
                onClick={addRow}
                className="mt-2 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
                id="btn-empty-add-mobile"
              >
                立即新增第一筆
              </button>
            </div>
          </div>
        ) : (
          rows.map((row, index) => (
            <div key={row.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-sm relative">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-mono font-bold text-xs flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="font-bold text-slate-800 text-xs">功德主迴向名單 #{index + 1}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 transition-colors flex items-center gap-1 text-xs"
                  id={`btn-mobile-delete-${row.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>刪除</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    姓名 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={row.name}
                    onChange={(e) => updateRowField(row.id, 'name', e.target.value)}
                    placeholder="例：王小明"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                    id={`mobile-dedication-name-${row.id}`}
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">年齡</label>
                  <input
                    type="text"
                    value={row.age}
                    onChange={(e) => updateRowField(row.id, 'age', e.target.value)}
                    placeholder="35"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                    id={`mobile-dedication-age-${row.id}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">地址</label>
                <input
                  type="text"
                  value={row.address}
                  onChange={(e) => updateRowField(row.id, 'address', e.target.value)}
                  placeholder="請輸入地址"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                  id={`mobile-dedication-address-${row.id}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">祈願迴向事項</label>
                <input
                  type="text"
                  value={row.wish}
                  onChange={(e) => updateRowField(row.id, 'wish', e.target.value)}
                  placeholder="請輸入祈願事項"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                  id={`mobile-dedication-wish-${row.id}`}
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {WISH_PRESETS.slice(0, 3).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => applyPresetWish(row.id, preset)}
                      className={`text-[10px] px-1.5 py-0.5 rounded border ${
                        row.wish === preset
                          ? 'bg-amber-100 text-amber-800 border-amber-300 font-semibold'
                          : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}
                    >
                      {preset.split('、')[0]}
                    </button>
                  ))}
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        applyPresetWish(row.id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="text-[10px] bg-slate-50 text-slate-500 border border-slate-200 px-1 py-0.5 rounded"
                  >
                    <option value="">更多...</option>
                    {WISH_PRESETS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (>= 640px) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse" id="dedication-table-el">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-medium">
              <th className="p-3 w-12 text-center">#</th>
              <th className="p-3 w-40">姓名 (Name) <span className="text-rose-500">*</span></th>
              <th className="p-3 w-20">年齡 (Age)</th>
              <th className="p-3">地址 (Address)</th>
              <th className="p-3 w-72">祈願迴向 (Blessing Wish)</th>
              <th className="p-3 w-16 text-center">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 bg-slate-50/50">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                    <Info className="w-8 h-8 text-slate-300" />
                    <span className="font-medium text-slate-600">尚無迴向名單</span>
                    <span className="text-xs">請點擊上方「增加名單」按鈕填寫，功德功德主名單將共同列印於迴向表。</span>
                    <button
                      type="button"
                      onClick={addRow}
                      className="mt-3 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
                      id="btn-empty-add"
                    >
                      立即新增第一筆
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 text-center font-mono text-xs text-slate-400">
                    {index + 1}
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      required
                      value={row.name}
                      onChange={(e) => updateRowField(row.id, 'name', e.target.value)}
                      placeholder="例：王小明"
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-800"
                      id={`dedication-name-${row.id}`}
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      value={row.age}
                      onChange={(e) => updateRowField(row.id, 'age', e.target.value)}
                      placeholder="例：35"
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-800"
                      id={`dedication-age-${row.id}`}
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      value={row.address}
                      onChange={(e) => updateRowField(row.id, 'address', e.target.value)}
                      placeholder="例：台北市大安區..."
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-800"
                      id={`dedication-address-${row.id}`}
                    />
                  </td>
                  <td className="p-3">
                    <div className="space-y-1">
                      <input
                        type="text"
                        value={row.wish}
                        onChange={(e) => updateRowField(row.id, 'wish', e.target.value)}
                        placeholder="請輸入祈願迴向事項"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-800 text-xs font-medium"
                        id={`dedication-wish-${row.id}`}
                      />
                      <div className="flex flex-wrap gap-1 mt-1">
                        {WISH_PRESETS.slice(0, 4).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => applyPresetWish(row.id, preset)}
                            className={`text-[10px] px-1.5 py-0.5 rounded border transition-all ${
                              row.wish === preset
                                ? 'bg-amber-100 text-amber-800 border-amber-300 font-medium'
                                : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border-slate-200'
                            }`}
                            id={`btn-preset-${row.id}-${preset.slice(0,2)}`}
                          >
                            {preset.split('、')[0]}
                          </button>
                        ))}
                        {/* Preset menu for other items */}
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              applyPresetWish(row.id, e.target.value);
                              e.target.value = '';
                            }
                          }}
                          className="text-[10px] bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200 px-1 py-0.5 rounded cursor-pointer max-w-[80px]"
                          id={`select-presets-${row.id}`}
                        >
                          <option value="">更多...</option>
                          {WISH_PRESETS.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-md hover:bg-rose-50 transition-colors"
                      title="刪除此列"
                      id={`btn-delete-row-${row.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
