/**
 * EmailJS 設定檔
 *
 * 請至 https://www.emailjs.com/ 申請免費帳號，依下列步驟取得憑證：
 *
 * 1. 登入後 → Email Services → Add New Service → 選 Gmail
 *    → 連結您的 Gmail 帳號 → 取得 SERVICE_ID（格式類似 service_xxxxxxx）
 *
 * 2. Email Templates → Create New Template
 *    → 設定 To Email: tbs.lighten@gmail.com
 *    → 設計信件內容（可使用變數 {{from_name}}、{{message}} 等）
 *    → 儲存後取得 TEMPLATE_ID（格式類似 template_xxxxxxx）
 *
 * 3. Account → General → Public Key（格式類似 xxxxxxxxxxxxxxxxxxxx）
 *
 * 將以上三個值填入下方，然後執行 npm run build:main 重新建置。
 */

export const EMAILJS_CONFIG = {
  SERVICE_ID:  'YOUR_SERVICE_ID',   // ← 貼上 Service ID
  TEMPLATE_ID: 'YOUR_TEMPLATE_ID', // ← 貼上 Template ID
  PUBLIC_KEY:  'YOUR_PUBLIC_KEY',   // ← 貼上 Public Key
  TO_EMAIL:    'tbs.lighten@gmail.com',
};
