/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DedicationRow {
  id: string;
  name: string;
  age: string;
  address: string;
  wish: string; // 祈願迴向
}

export type DonationPurposeType = 'general' | 'scheme_1' | 'scheme_2' | 'scheme_3' | 'sutra' | 'other';

export interface DonationPurpose {
  type: DonationPurposeType;
  otherDetail: string;
}

export interface DonationMethod {
  isInstallment: boolean;
  currency: string;
  amount: string; // 不分期金額
  installmentPeriods: string; // 分期期數
  installmentMonthlyAmount: string; // 每月分期金額
  installmentStartYear: string;
  installmentStartMonth: string;
}

export interface RecipientInfo {
  needed: boolean;
  name: string;
  phone: string;
  address: string;
}

export interface CreditCardInfo {
  country: string;
  email: string;
  phone: string;
  cardNumber: string;
  expirationYear: string;
  expirationMonth: string;
  expirationDay: string; // Y/M/D as requested by the form
  cvv: string;
  cardholderName: string;
  address: string;
  cardType?: string;
}

export interface RegistrationRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'completed';
  cardInfo: CreditCardInfo;
  purpose: DonationPurpose;
  method: DonationMethod;
  signatureDate: {
    year: string;
    month: string;
    day: string;
  };
  signature: string; // Base64 data URL
  recipient: RecipientInfo;
  dedications: DedicationRow[];
}
