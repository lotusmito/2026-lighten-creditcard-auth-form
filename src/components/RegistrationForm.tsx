/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CreditCard, User, Mail, Phone, MapPin, Gift, Calendar, Sparkles, CheckCircle2 } from 'lucide-react';
import { RegistrationRecord, DonationPurposeType } from '../types';
import SignaturePad from './SignaturePad';

interface RegistrationFormProps {
  initialData: RegistrationRecord;
  onChange: (data: RegistrationRecord) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSaving: boolean;
}

// Typical currencies
const CURRENCY_OPTIONS = [
  { value: 'TWD', label: '新台幣 (TWD NT$)' },
  { value: 'USD', label: '美金 (USD $)' },
  { value: 'HKD', label: '港幣 (HKD HK$)' },
  { value: 'CNY', label: '人民幣 (CNY ¥)' },
  { value: 'SGD', label: '新加坡幣 (SGD S$)' },
  { value: 'MYR', label: '馬來西亞林吉特 (MYR RM)' }
];

// 2026 Benefactor Schemes (presets for convenience)
const SCHEME_PRESETS: Record<string, { currency: string; amount: string; description: string }> = {
  'scheme_1': { currency: 'TWD', amount: '16800', description: '2026 功德主方案 1 (推薦：吉星高照功德主)' },
  'scheme_2': { currency: 'TWD', amount: '12800', description: '2026 功德主方案 2 (推薦：福慧圓滿功德主)' },
  'scheme_3': { currency: 'TWD', amount: '8800', description: '2026 功德主方案 3 (推薦：華光自在總功德主)' }
};

export default function RegistrationForm({ initialData, onChange, onSubmit, isSaving }: RegistrationFormProps) {
  const [activeTab, setActiveTab] = useState<'card' | 'donation' | 'recipient'>('card');
  const [useCardholderInfoForRecipient, setUseCardholderInfoForRecipient] = useState(false);
  const [formErrorMsg, setFormErrorMsg] = useState<string>('');
  const [errorFields, setErrorFields] = useState<Record<string, boolean>>({});

  // Validation functions for each step
  const validateCardTab = (): boolean => {
    const info = initialData.cardInfo;
    const expMonth = info.expirationMonth || (info as any).cardExpMonth;
    const expYear = info.expirationYear || (info as any).cardExpYear;
    const expDay = info.expirationDay || (info as any).cardExpDay;
    const cvc = info.cvv || (info as any).cardCvc;

    const errs: Record<string, boolean> = {};

    // Validate Dedication list from step 1
    const hasValidDedication = initialData.dedications && initialData.dedications.length > 0 && initialData.dedications.some(d => d.name && d.name.trim().length > 0);
    if (!hasValidDedication) {
      setFormErrorMsg('請於第一步設定至少一位功德主迴向「姓名」(* 必填，不可空白)');
      return false;
    }

    if (!info.country || !info.country.trim()) errs.country = true;
    if (!info.cardholderName || !info.cardholderName.trim()) errs.cardholderName = true;
    if (!info.email || !info.email.trim()) errs.email = true;
    if (!info.phone || !info.phone.trim()) errs.phone = true;
    if (!info.address || !info.address.trim()) errs.address = true;
    if (!info.cardNumber || !info.cardNumber.trim() || info.cardNumber.replace(/\D/g, '').length < 13) errs.cardNumber = true;
    if (!cvc || !cvc.trim() || cvc.trim().length < 3) errs.cvv = true;
    if (!expYear || !expMonth || !expDay) errs.expDate = true;

    setErrorFields(errs);

    if (errs.country) { setFormErrorMsg('請填寫「國家/地區」(* 必填，不可空白)'); return false; }
    if (errs.cardholderName) { setFormErrorMsg('請填寫「持卡人姓名」(* 必填，不可空白)'); return false; }
    if (errs.email) { setFormErrorMsg('請填寫「電子信箱 (E-mail)」(* 必填，不可空白)'); return false; }
    if (errs.phone) { setFormErrorMsg('請填寫「聯絡電話」(* 必填，不可空白)'); return false; }
    if (errs.address) { setFormErrorMsg('請填寫「通訊地址」(* 必填，不可空白)'); return false; }
    if (errs.cardNumber) { setFormErrorMsg('請填寫正確且完整的「信用卡卡號」(* 必填)'); return false; }
    if (errs.cvv) { setFormErrorMsg('請填寫「卡片背面末三碼 (CVV)」(* 必填)'); return false; }
    if (errs.expDate) { setFormErrorMsg('請完整選擇「信用卡有效期限 (年、月、日)」(* 必填)'); return false; }

    setFormErrorMsg('');
    return true;
  };

  const validateDonationTab = (): boolean => {
    if (!validateCardTab()) {
      setActiveTab('card');
      return false;
    }

    const method = initialData.method;
    const errs: Record<string, boolean> = {};

    if (method.isInstallment) {
      if (!method.installmentMonthlyAmount || Number(method.installmentMonthlyAmount) <= 0) errs.installmentMonthlyAmount = true;
    } else {
      if (!method.amount || Number(method.amount) <= 0) errs.amount = true;
    }

    setErrorFields(errs);

    if (errs.installmentMonthlyAmount) { setFormErrorMsg('請填寫分期「每月扣款金額」(* 必填)'); return false; }
    if (errs.amount) { setFormErrorMsg('請填寫「扣款金額」(* 必填)'); return false; }

    setFormErrorMsg('');
    return true;
  };

  const validateRecipientTab = (): boolean => {
    if (!validateDonationTab()) return false;

    const errs: Record<string, boolean> = {};

    if (initialData.recipient.needed) {
      if (!initialData.recipient.name || !initialData.recipient.name.trim()) errs.recipientName = true;
      if (!initialData.recipient.phone || !initialData.recipient.phone.trim()) errs.recipientPhone = true;
      if (!initialData.recipient.address || !initialData.recipient.address.trim()) errs.recipientAddress = true;
    }

    if (!initialData.signature || !initialData.signature.trim()) {
      errs.signature = true;
    }

    setErrorFields(errs);

    if (errs.recipientName) { setFormErrorMsg('請填寫「雜誌收件人姓名」(* 必填，不可空白)'); return false; }
    if (errs.recipientPhone) { setFormErrorMsg('請填寫「收件人手機號碼」(* 必填，不可空白)'); return false; }
    if (errs.recipientAddress) { setFormErrorMsg('請填寫「雜誌寄送地址」(* 必填，不可空白)'); return false; }
    if (errs.signature) { setFormErrorMsg('請於右側簽名板完成「持卡人電子簽章」(* 必填，不可空白)'); return false; }

    setFormErrorMsg('');
    return true;
  };

  const handleTabClick = (targetTab: 'card' | 'donation' | 'recipient') => {
    if (targetTab === 'card') {
      setActiveTab('card');
      return;
    }
    if (targetTab === 'donation') {
      if (validateCardTab()) {
        setActiveTab('donation');
      } else {
        setActiveTab('card');
      }
      return;
    }
    if (targetTab === 'recipient') {
      if (!validateCardTab()) {
        setActiveTab('card');
        return;
      }
      if (validateDonationTab()) {
        setActiveTab('recipient');
      } else {
        setActiveTab('donation');
      }
      return;
    }
  };

  const detectCardType = (cardNumber: string): string => {
    const clean = (cardNumber || '').replace(/\D/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (clean.startsWith('5')) return 'MasterCard';
    if (clean.startsWith('35')) return 'JCB';
    if (clean.startsWith('34') || clean.startsWith('37')) return 'AMEX';
    return 'Visa';
  };

  // Format Credit Card Number with spaces and auto-detect MasterCard / VISA / JCB / AMEX
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) {
      value = value.substring(0, 16);
    }
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    const autoCardType = detectCardType(value);

    onChange({
      ...initialData,
      cardInfo: {
        ...initialData.cardInfo,
        cardNumber: formatted,
        cardType: autoCardType
      }
    });
  };

  // Safe field update helpers
  const updateCardField = (key: string, value: any) => {
    onChange({
      ...initialData,
      cardInfo: {
        ...initialData.cardInfo,
        [key]: value
      }
    });
  };

  const updatePurposeField = (key: string, value: any) => {
    const updatedPurpose = {
      ...initialData.purpose,
      [key]: value
    };

    // Auto-fill values if scheme is selected (installment) or clear if non-scheme
    let updatedMethod = { ...initialData.method };
    if (key === 'type') {
      if (value === 'scheme_1') {
        updatedMethod.currency = 'TWD';
        updatedMethod.isInstallment = true;
        updatedMethod.installmentPeriods = '10';
        updatedMethod.installmentMonthlyAmount = '1680';
        updatedMethod.amount = '16800';
      } else if (value === 'scheme_2') {
        updatedMethod.currency = 'TWD';
        updatedMethod.isInstallment = true;
        updatedMethod.installmentPeriods = '10';
        updatedMethod.installmentMonthlyAmount = '1280';
        updatedMethod.amount = '12800';
      } else if (value === 'scheme_3') {
        updatedMethod.currency = 'TWD';
        updatedMethod.isInstallment = true;
        updatedMethod.installmentPeriods = '10';
        updatedMethod.installmentMonthlyAmount = '880';
        updatedMethod.amount = '8800';
      } else {
        // general / sutra / other — clear installment settings and amount
        updatedMethod.isInstallment = false;
        updatedMethod.installmentPeriods = '';
        updatedMethod.installmentMonthlyAmount = '';
        updatedMethod.amount = '';
      }
    }

    onChange({
      ...initialData,
      purpose: updatedPurpose,
      method: updatedMethod
    });
  };

  const updateMethodField = (key: string, value: any) => {
    let updatedMethod = {
      ...initialData.method,
      [key]: value
    };

    if (key === 'isInstallment') {
      const currentType = initialData.purpose.type;
      if (value === true) {
        // 切換至分期付款
        if (currentType === 'scheme_1') {
          updatedMethod.installmentPeriods = '10';
          updatedMethod.installmentMonthlyAmount = '1680';
          updatedMethod.amount = '16800';
        } else if (currentType === 'scheme_2') {
          updatedMethod.installmentPeriods = '10';
          updatedMethod.installmentMonthlyAmount = '1280';
          updatedMethod.amount = '12800';
        } else if (currentType === 'scheme_3') {
          updatedMethod.installmentPeriods = '10';
          updatedMethod.installmentMonthlyAmount = '880';
          updatedMethod.amount = '8800';
        } else {
          // 隨喜贊助、助印經書、其他
          if (!updatedMethod.installmentPeriods) {
            updatedMethod.installmentPeriods = '10';
          }
          if (updatedMethod.amount && Number(updatedMethod.amount) > 0 && Number(updatedMethod.installmentPeriods) > 0) {
            const calculated = Math.round(Number(updatedMethod.amount) / Number(updatedMethod.installmentPeriods));
            updatedMethod.installmentMonthlyAmount = String(calculated);
          }
        }
      } else {
        // 切換至單筆不分期
        if (currentType === 'scheme_1') {
          updatedMethod.amount = '16800';
        } else if (currentType === 'scheme_2') {
          updatedMethod.amount = '12800';
        } else if (currentType === 'scheme_3') {
          updatedMethod.amount = '8800';
        } else {
          if (updatedMethod.installmentPeriods && updatedMethod.installmentMonthlyAmount) {
            const calculatedTotal = Number(updatedMethod.installmentPeriods) * Number(updatedMethod.installmentMonthlyAmount);
            if (calculatedTotal > 0) {
              updatedMethod.amount = String(calculatedTotal);
            }
          }
        }
      }
    }

    if (key === 'installmentPeriods') {
      const currentType = initialData.purpose.type;
      if (currentType === 'scheme_1') {
        if (Number(value) > 0) {
          updatedMethod.installmentMonthlyAmount = String(Math.round(16800 / Number(value)));
        }
      } else if (currentType === 'scheme_2') {
        if (Number(value) > 0) {
          updatedMethod.installmentMonthlyAmount = String(Math.round(12800 / Number(value)));
        }
      } else if (currentType === 'scheme_3') {
        if (Number(value) > 0) {
          updatedMethod.installmentMonthlyAmount = String(Math.round(8800 / Number(value)));
        }
      } else if (updatedMethod.amount && Number(updatedMethod.amount) > 0 && Number(value) > 0) {
        updatedMethod.installmentMonthlyAmount = String(Math.round(Number(updatedMethod.amount) / Number(value)));
      }
    }

    onChange({
      ...initialData,
      method: updatedMethod
    });
  };

  const updateRecipientField = (key: string, value: any) => {
    onChange({
      ...initialData,
      recipient: {
        ...initialData.recipient,
        [key]: value
      }
    });
  };

  // Sync cardholder info to recipient if checkbox is checked
  useEffect(() => {
    if (useCardholderInfoForRecipient) {
      onChange({
        ...initialData,
        recipient: {
          ...initialData.recipient,
          name: initialData.cardInfo.cardholderName,
          phone: initialData.cardInfo.phone,
          address: initialData.cardInfo.address
        }
      });
    }
  }, [useCardholderInfoForRecipient, initialData.cardInfo.cardholderName, initialData.cardInfo.phone, initialData.cardInfo.address]);

  // Expiration month & year options
  const monthOptions = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 15 }, (_, i) => String(currentYear + i));

  return (
    <form onSubmit={(e) => {
        e.preventDefault();
        if (validateRecipientTab()) {
          onSubmit(e);
        }
      }} className="space-y-6" id="donation-reg-form">
      {/* Validation Error Banner */}
      {formErrorMsg && (
        <div className="bg-rose-50 border-2 border-rose-400 p-4 rounded-xl text-rose-700 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm animate-bounce" id="form-error-banner">
          <span className="text-base">⚠️</span>
          <span>{formErrorMsg}</span>
        </div>
      )}
      {/* Form Navigation Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => handleTabClick('card')}
          className={`flex-1 py-3 px-2 sm:px-4 text-center font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'card'
              ? 'border-amber-500 text-amber-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
          id="tab-btn-card"
        >
          <CreditCard className="w-4 h-4 flex-shrink-0" />
          <span className="sm:hidden">1. 信用卡與持卡人</span>
          <span className="hidden sm:inline">1. 信用卡與持卡人 (Credit Card & Holder)</span>
        </button>
        <button
          type="button"
          onClick={() => handleTabClick('donation')}
          className={`flex-1 py-3 px-2 sm:px-4 text-center font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'donation'
              ? 'border-amber-500 text-amber-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
          id="tab-btn-donation"
        >
          <Gift className="w-4 h-4 flex-shrink-0" />
          <span className="sm:hidden">2. 贊助用途與方式</span>
          <span className="hidden sm:inline">2. 贊助用途與方式 (Donation Details)</span>
        </button>
        <button
          type="button"
          onClick={() => handleTabClick('recipient')}
          className={`flex-1 py-3 px-2 sm:px-4 text-center font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'recipient'
              ? 'border-amber-500 text-amber-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
          id="tab-btn-recipient"
        >
          <Mail className="w-4 h-4 flex-shrink-0" />
          <span className="sm:hidden">3. 雜誌收件與簽章</span>
          <span className="hidden sm:inline">3. 雜誌收件與簽章 (Recipient & Signature)</span>
        </button>
      </div>

      {/* Tab 1: Credit Card Details */}
      {activeTab === 'card' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-white p-6 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
              <User className="w-5 h-5 text-amber-600" />
              <span>持卡人與聯絡人資訊 (Basic Contact & Holder)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>國家 / 地區 (Country)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={initialData.cardInfo.country}
                  onChange={(e) => updateCardField('country', e.target.value)}
                  placeholder="例如：Taiwan 台灣"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                  id="input-card-country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>電子信箱 (E-mail)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={initialData.cardInfo.email}
                    onChange={(e) => updateCardField('email', e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full pl-9 pr-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                    id="input-card-email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>聯絡電話 (Phone)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    required
                    value={initialData.cardInfo.phone}
                    onChange={(e) => updateCardField('phone', e.target.value)}
                    placeholder="請輸入電話號碼"
                    className="w-full pl-9 pr-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                    id="input-card-phone"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>持卡人姓名 (Cardholder Name)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={initialData.cardInfo.cardholderName}
                  onChange={(e) => updateCardField('cardholderName', e.target.value)}
                  placeholder="請輸入持卡人中文或英文姓名"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                  id="input-cardholder-name"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>持卡人地址 (Cardholder Address)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={initialData.cardInfo.address}
                    onChange={(e) => updateCardField('address', e.target.value)}
                    placeholder="請輸入詳細對帳 / 信用卡通訊地址"
                    className="w-full pl-9 pr-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                    id="input-cardholder-address"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 border border-slate-200 rounded-xl space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-slate-100 px-3 py-1 text-[10px] text-slate-500 font-mono rounded-bl-lg">
              🔒 256-Bit SSL Secured
            </div>

            <h3 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-600" />
              <span>信用卡安全授權資料 (Card Authorization Details)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>信用卡卡號 (Card Number)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{4} [0-9]{4} [0-9]{4} [0-9]{4}"
                  value={initialData.cardInfo.cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="0000 0000 0000 0000"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800 font-mono tracking-wider"
                  id="input-card-number-val"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>卡片背面末三碼 (CVV)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  maxLength={3}
                  pattern="\d{3}"
                  value={initialData.cardInfo.cvv}
                  onChange={(e) => updateCardField('cvv', e.target.value.replace(/\D/g, ''))}
                  placeholder="123"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800 font-mono text-center tracking-widest"
                  id="input-card-cvv"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-600 mb-2 flex items-center gap-1">
                  <span>信用卡有效期限 (Expiration Date)</span>
                  <span className="text-rose-500">*</span>
                  <span className="text-xs text-slate-400 font-normal">(Y/M/D 依序填寫西元年月日)</span>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <select
                      required
                      value={initialData.cardInfo.expirationYear}
                      onChange={(e) => updateCardField('expirationYear', e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                      id="select-exp-year"
                    >
                      <option value="">年 (Year)</option>
                      {yearOptions.map((y) => (
                        <option key={y} value={y}>{y} 年</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      required
                      value={initialData.cardInfo.expirationMonth}
                      onChange={(e) => updateCardField('expirationMonth', e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                      id="select-exp-month"
                    >
                      <option value="">月 (Month)</option>
                      {monthOptions.map((m) => (
                        <option key={m} value={m}>{m} 月</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      required
                      value={initialData.cardInfo.expirationDay}
                      onChange={(e) => updateCardField('expirationDay', e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                      id="select-exp-day"
                    >
                      <option value="">日 (Day)</option>
                      {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map((d) => (
                        <option key={d} value={d}>{d} 日</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleTabClick('donation')}
              className="text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 px-5 py-2.5 rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
              id="btn-next-step-1"
            >
              <span>下一步：填寫贊助項目</span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Donation Info */}
      {activeTab === 'donation' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-white p-6 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Gift className="w-5 h-5 text-amber-600" />
              <span>贊助用途選擇 (Donation Purpose)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Option A: General Donation */}
              <label
                className={`p-4 border rounded-xl cursor-pointer flex flex-col justify-between transition-all ${
                  initialData.purpose.type === 'general'
                    ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
                id="label-purpose-general"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="purposeType"
                    checked={initialData.purpose.type === 'general'}
                    onChange={() => updatePurposeField('type', 'general')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-semibold text-slate-800 text-sm block">隨喜贊助</span>
                    <span className="text-xs text-slate-500 mt-1 block">隨心、自由金額贊助燃燈雜誌社推廣。</span>
                  </div>
                </div>
              </label>

              {/* Option B: Scheme 1 */}
              <label
                className={`p-4 border rounded-xl cursor-pointer flex flex-col justify-between transition-all ${
                  initialData.purpose.type === 'scheme_1'
                    ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
                id="label-purpose-scheme-1"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="purposeType"
                    checked={initialData.purpose.type === 'scheme_1'}
                    onChange={() => updatePurposeField('type', 'scheme_1')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-semibold text-slate-800 text-sm block flex items-center gap-1">
                      <span>2026 年功德主方案 1</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    </span>
                    <span className="text-xs text-slate-500 mt-1 block">推薦：吉星高照功德主 (預設新台幣 16,800 元)</span>
                  </div>
                </div>
              </label>

              {/* Option C: Scheme 2 */}
              <label
                className={`p-4 border rounded-xl cursor-pointer flex flex-col justify-between transition-all ${
                  initialData.purpose.type === 'scheme_2'
                    ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
                id="label-purpose-scheme-2"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="purposeType"
                    checked={initialData.purpose.type === 'scheme_2'}
                    onChange={() => updatePurposeField('type', 'scheme_2')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-semibold text-slate-800 text-sm block flex items-center gap-1">
                      <span>2026 年功德主方案 2</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    </span>
                    <span className="text-xs text-slate-500 mt-1 block">推薦：福慧圓滿功德主 (預設新台幣 12,800 元)</span>
                  </div>
                </div>
              </label>

              {/* Option D: Scheme 3 */}
              <label
                className={`p-4 border rounded-xl cursor-pointer flex flex-col justify-between transition-all ${
                  initialData.purpose.type === 'scheme_3'
                    ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
                id="label-purpose-scheme-3"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="purposeType"
                    checked={initialData.purpose.type === 'scheme_3'}
                    onChange={() => updatePurposeField('type', 'scheme_3')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-semibold text-slate-800 text-sm block flex items-center gap-1">
                      <span>2026 年功德主方案 3</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    </span>
                    <span className="text-xs text-slate-500 mt-1 block">推薦：華光自在總功德主 (預設新台幣 8,800 元)</span>
                  </div>
                </div>
              </label>

              {/* Option E: Sutra Printing */}
              <label
                className={`p-4 border rounded-xl cursor-pointer flex flex-col justify-between transition-all ${
                  initialData.purpose.type === 'sutra'
                    ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
                id="label-purpose-sutra"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="purposeType"
                    checked={initialData.purpose.type === 'sutra'}
                    onChange={() => updatePurposeField('type', 'sutra')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-semibold text-slate-800 text-sm block">助印經書</span>
                    <span className="text-xs text-slate-500 mt-1 block">支持經典、經書之印刷出版與贈送。</span>
                  </div>
                </div>
              </label>

              {/* Option F: Other */}
              <label
                className={`p-4 border rounded-xl cursor-pointer flex flex-col justify-between transition-all ${
                  initialData.purpose.type === 'other'
                    ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-500'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
                id="label-purpose-other"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="purposeType"
                    checked={initialData.purpose.type === 'other'}
                    onChange={() => updatePurposeField('type', 'other')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div className="flex-1">
                    <span className="font-semibold text-slate-800 text-sm block">其他</span>
                    <span className="text-xs text-slate-500 mt-1 block">請於下方輸入特定指定用途。</span>
                  </div>
                </div>
              </label>
            </div>

            {initialData.purpose.type === 'other' && (
              <div className="mt-3">
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  請註明用途 (Specify Purpose):
                </label>
                <input
                  type="text"
                  required
                  value={initialData.purpose.otherDetail}
                  onChange={(e) => updatePurposeField('otherDetail', e.target.value)}
                  placeholder="請在此說明捐款用途，例如：建寺、特定法會隨喜..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                  id="input-other-purpose-detail"
                />
              </div>
            )}
          </div>

          <div className="bg-white p-6 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              <span>贊助金額與方式 (Donation Amount & Schedule)</span>
            </h3>

            {/* Checkbox for Single vs Installments */}
            <div className="flex gap-4 p-3 bg-slate-50 border border-slate-100 rounded-lg mb-4">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700 text-sm font-medium">
                <input
                  type="radio"
                  name="installmentChoice"
                  checked={!initialData.method.isInstallment}
                  onChange={() => updateMethodField('isInstallment', false)}
                  className="text-amber-600 focus:ring-amber-500"
                />
                <span>不分期 (Single Payment)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-700 text-sm font-medium">
                <input
                  type="radio"
                  name="installmentChoice"
                  checked={initialData.method.isInstallment}
                  onChange={() => updateMethodField('isInstallment', true)}
                  className="text-amber-600 focus:ring-amber-500"
                />
                <span>分期 (Installment Payments)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <span>贊助幣別 (Currency)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={initialData.method.currency}
                  onChange={(e) => updateMethodField('currency', e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                  id="select-donation-currency"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {!initialData.method.isInstallment ? (
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <span>贊助金額 (Amount)</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500 font-medium font-mono text-xs">
                      {initialData.method.currency}
                    </span>
                    <input
                      type="number"
                      required
                      min={10}
                      value={initialData.method.amount}
                      onChange={(e) => updateMethodField('amount', e.target.value)}
                      placeholder="請輸入捐贈總額"
                      className="w-full pl-16 pr-12 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800 font-semibold text-lg"
                      id="input-single-amount"
                    />
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 text-xs">
                      元整
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:col-span-1">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                      <span>分期期數 (Periods)</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min={2}
                        max={60}
                        value={initialData.method.installmentPeriods}
                        onChange={(e) => updateMethodField('installmentPeriods', e.target.value)}
                        placeholder="例：12"
                        className="w-full pr-10 py-2 px-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                        id="input-installment-periods"
                      />
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 text-xs">
                        期
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1 flex items-center gap-1">
                      <span>每期金額 (Monthly Amount)</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min={1}
                        value={initialData.method.installmentMonthlyAmount}
                        onChange={(e) => updateMethodField('installmentMonthlyAmount', e.target.value)}
                        placeholder="每月扣款額"
                        className="w-full pr-10 py-2 px-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                        id="input-installment-monthly"
                      />
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 text-xs">
                        元整
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Installment Starting Date */}
              {initialData.method.isInstallment && (
                <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4 bg-amber-50/30 p-4 border border-amber-100 rounded-xl">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      分期扣款啟始年 (Start Year)
                    </label>
                    <select
                      value={initialData.method.installmentStartYear}
                      onChange={(e) => updateMethodField('installmentStartYear', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                      id="select-installment-year"
                    >
                      {Array.from({ length: 5 }, (_, i) => String(currentYear + i)).map((y) => (
                        <option key={y} value={y}>{y} 年</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      分期扣款啟始月 (Start Month)
                    </label>
                    <select
                      value={initialData.method.installmentStartMonth}
                      onChange={(e) => updateMethodField('installmentStartMonth', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                      id="select-installment-month"
                    >
                      {monthOptions.map((m) => (
                        <option key={m} value={m}>{m} 月</option>
                      ))}
                    </select>
                  </div>
                  <p className="col-span-2 text-[11px] text-amber-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    <span>
                      分期總額預估：{initialData.method.currency} $
                      {(Number(initialData.method.installmentPeriods || 0) * Number(initialData.method.installmentMonthlyAmount || 0)).toLocaleString()} 元整。
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('card')}
              className="text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-5 py-2.5 rounded-lg transition-colors"
              id="btn-back-step-2"
            >
              ← 返回前一步
            </button>
            <button
              type="button"
              onClick={() => handleTabClick('recipient')}
              className="text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 px-5 py-2.5 rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
              id="btn-next-step-2"
            >
              <span>下一步：收件人與簽章</span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Recipient & Signature */}
      {activeTab === 'recipient' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Recipient Preference */}
          <div className="bg-white p-6 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Mail className="w-5 h-5 text-amber-600" />
              <span>雜誌寄送需求 (Magazine Subscription Preference)</span>
            </h3>

            <div className="flex flex-col gap-3">
              <label className="flex items-start gap-2 cursor-pointer p-3.5 border rounded-lg hover:bg-slate-50 transition-colors">
                <input
                  type="radio"
                  name="magazineSubscription"
                  checked={initialData.recipient.needed}
                  onChange={() => updateRecipientField('needed', true)}
                  className="mt-1 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-800 block">◎ 需要寄送燃燈雜誌 (Wants Magazine)</span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    請提供收件人、手機號碼與通訊地址，燃燈雜誌社將按期為您寄送雜誌。
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2 cursor-pointer p-3.5 border rounded-lg hover:bg-slate-50 transition-colors">
                <input
                  type="radio"
                  name="magazineSubscription"
                  checked={!initialData.recipient.needed}
                  onChange={() => updateRecipientField('needed', false)}
                  className="mt-1 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-800 block">◎ 不需要寄送雜誌 (No Magazine Needed)</span>
                  <span className="text-xs text-slate-500 block mt-0.5">感謝您的慷慨贊助！您不需要寄送實體雜誌。</span>
                </div>
              </label>
            </div>

            {initialData.recipient.needed && (
              <div className="space-y-4 p-4 bg-slate-50 border border-slate-200 rounded-xl mt-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">收件人地址與資訊 (Shipping Address)</span>
                  <label className="flex items-center gap-1.5 text-xs text-amber-700 hover:text-amber-800 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={useCardholderInfoForRecipient}
                      onChange={(e) => setUseCardholderInfoForRecipient(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500 w-3.5 h-3.5"
                    />
                    <span>與持卡持有人資訊相同 (Same as Cardholder)</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      收件人姓名 (Recipient Name) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required={initialData.recipient.needed}
                      disabled={useCardholderInfoForRecipient}
                      value={initialData.recipient.name}
                      onChange={(e) => updateRecipientField('name', e.target.value)}
                      placeholder="例：王小明"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-500 text-slate-800 text-sm"
                      id="input-recipient-name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      手機號碼 (Mobile Phone) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required={initialData.recipient.needed}
                      disabled={useCardholderInfoForRecipient}
                      value={initialData.recipient.phone}
                      onChange={(e) => updateRecipientField('phone', e.target.value)}
                      placeholder="例：0912-345-678"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-500 text-slate-800 text-sm"
                      id="input-recipient-phone"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      寄送地址 (Shipping Address) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required={initialData.recipient.needed}
                      disabled={useCardholderInfoForRecipient}
                      value={initialData.recipient.address}
                      onChange={(e) => updateRecipientField('address', e.target.value)}
                      placeholder="請輸入雜誌投遞的詳細地址"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-500 text-slate-800 text-sm"
                      id="input-recipient-address"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Signature Canvas */}
          <div className="bg-white p-6 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              <span>授權書簽章與簽名日期 (Signature & Date)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Date selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  簽名日期 (Signature Date) <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">西元年 (Year)</label>
                    <input
                      type="number"
                      required
                      value={initialData.signatureDate.year}
                      onChange={(e) => onChange({
                        ...initialData,
                        signatureDate: { ...initialData.signatureDate, year: e.target.value }
                      })}
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-lg text-slate-800 text-center text-sm"
                      id="input-sig-year"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">月份 (Month)</label>
                    <select
                      value={initialData.signatureDate.month}
                      onChange={(e) => onChange({
                        ...initialData,
                        signatureDate: { ...initialData.signatureDate, month: e.target.value }
                      })}
                      className="w-full px-2 py-2 border border-slate-300 rounded-lg text-slate-800 text-center text-sm"
                      id="select-sig-month"
                    >
                      {monthOptions.map((m) => (
                        <option key={m} value={m}>{m} 月</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">日期 (Day)</label>
                    <select
                      value={initialData.signatureDate.day}
                      onChange={(e) => onChange({
                        ...initialData,
                        signatureDate: { ...initialData.signatureDate, day: e.target.value }
                      })}
                      className="w-full px-2 py-2 border border-slate-300 rounded-lg text-slate-800 text-center text-sm"
                      id="select-sig-day"
                    >
                      {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map((d) => (
                        <option key={d} value={d}>{d} 日</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Signature Canvas */}
              <div>
                <SignaturePad
                  value={initialData.signature}
                  onChange={(sig) => onChange({ ...initialData, signature: sig })}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('donation')}
              className="text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-5 py-2.5 rounded-lg transition-colors"
              id="btn-back-step-3"
            >
              ← 返回前一步
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                if (validateRecipientTab()) {
                  onSubmit(e);
                }
              }}
              disabled={isSaving}
              className="text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-7 py-2.5 rounded-lg transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              id="btn-submit-registration"
            >
              <span>{isSaving ? '正在儲存...' : '確認資料：前往預覽與下載 Word 檔 📄'}</span>
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
