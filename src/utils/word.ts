import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, AlignmentType, WidthType, BorderStyle, HeadingLevel, ImageRun, TableLayoutType } from 'docx';
import { saveAs } from 'file-saver';
import { RegistrationRecord } from '../types';

export const getPurposeText = (purpose: RegistrationRecord['purpose']): string => {
  switch (purpose.type) {
    case 'general':
      return '隨喜贊助';
    case 'scheme_1':
      return '2026 年功德主方案 1 (吉星高照功德主)';
    case 'scheme_2':
      return '2026 年功德主方案 2 (福慧圓滿功德主)';
    case 'scheme_3':
      return '2026 年功德主方案 3 (華光自在總功德主)';
    case 'sutra':
      return '助印經書';
    case 'other':
      return `其他：${purpose.otherDetail || ''}`;
    default:
      return '2026 年功德主方案 1 (吉星高照功德主)';
  }
};

const detectCardType = (cardNumber: string, existingType?: string): string => {
  const clean = (cardNumber || '').replace(/\D/g, '');
  if (clean.startsWith('4')) return 'Visa';
  if (clean.startsWith('5')) return 'MasterCard';
  if (clean.startsWith('35')) return 'JCB';
  if (clean.startsWith('34') || clean.startsWith('37')) return 'AMEX';
  return existingType || 'Visa';
};

const base64ToUint8Array = (base64String: string): Uint8Array | null => {
  try {
    const base64Data = base64String.replace(/^data:image\/(png|jpg|jpeg);base64,/, '');
    const binaryString = atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  } catch (e) {
    console.error('Failed to convert base64 to Uint8Array', e);
    return null;
  }
};

/**
 * 匯出單筆報名資料為 Word 表格檔 (.docx)
 * 規格：A4 紙張、直向、上下邊界 2CM、左右邊界 2CM
 * 授權書表格：第一欄 4CM (2268 DXA)，第二欄 14CM (7938 DXA)
 * 迴向報名表：4 個欄位平均欄寬 3.59CM (2036 DXA)
 */
export const exportRecordToWord = async (record: RegistrationRecord) => {
  const tableBorder = {
    top: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
    left: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
    right: { style: BorderStyle.SINGLE, size: 6, color: '0F172A' },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
    insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
  };

  // 內部邊距 Padding
  const cellMargins = {
    top: 100,    // ~5pt
    bottom: 100, // ~5pt
    left: 150,   // ~7.5pt
    right: 150,  // ~7.5pt
  };

  // 標籤欄 (4 CM = 2268 DXA，固定不縮窄)
  const createLabelCell = (text: string) => {
    return new TableCell({
      width: { size: 2268, type: WidthType.DXA },
      shading: { fill: 'F8FAFC' },
      children: [
        new Paragraph({
          spacing: { before: 40, after: 40, line: 280 },
          children: [new TextRun({ text, bold: true, color: '0F172A', size: 20 })],
          alignment: AlignmentType.LEFT,
        }),
      ],
    });
  };

  // 內容欄 (14 CM = 7938 DXA，固定不縮窄)
  const createContentCell = (children: (TextRun | Paragraph)[]) => {
    return new TableCell({
      width: { size: 7938, type: WidthType.DXA },
      children: children.map((item) =>
        item instanceof Paragraph
          ? item
          : new Paragraph({
              spacing: { before: 40, after: 40, line: 280 },
              children: [item],
            })
      ),
    });
  };

  const cardInfo = record.cardInfo;
  const expMonth = cardInfo.expirationMonth || (cardInfo as any).cardExpMonth || 'MM';
  const expYear = cardInfo.expirationYear || (cardInfo as any).cardExpYear || 'YY';
  const cvc = cardInfo.cvv || (cardInfo as any).cardCvc || '***';
  const cardType = detectCardType(cardInfo.cardNumber, (cardInfo as any).cardType);

  // 1. 主要授權表單行
  const authRows = [
    // Row 1: 授權卡號
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('授權卡號：'),
        createContentCell([
          new Paragraph({
            spacing: { before: 40, after: 40, line: 280 },
            children: [
              new TextRun({ text: cardInfo.cardNumber || '未填寫卡號', bold: true, size: 20 }),
              new TextRun({ text: `    [ ${cardType} ]`, bold: true, color: '1E3A8A', size: 20 }),
            ],
          }),
        ]),
      ],
    }),

    // Row 2: 有效期限 / 末三碼
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('有效期限 / 末三碼：'),
        createContentCell([
          new TextRun({ text: `有效期限：${expMonth} / ${expYear} 年    |    背面末三碼：${cvc}`, size: 20, bold: true }),
        ]),
      ],
    }),

    // Row 3: 持卡人姓名
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('持卡人姓名：'),
        createContentCell([
          new Paragraph({
            spacing: { before: 40, after: 40, line: 280 },
            children: [
              new TextRun({ text: cardInfo.cardholderName || '未填寫', bold: true, size: 21 }),
              new TextRun({ text: `    (國家：${cardInfo.country || '台灣'})`, size: 20, color: '475569' }),
            ],
          }),
        ]),
      ],
    }),

    // Row 4: 聯絡電話 / Email
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('聯絡電話 / Email：'),
        createContentCell([
          new TextRun({ text: `電話：${cardInfo.phone || '未填寫'}    |    E-mail：${cardInfo.email || '未填寫'}`, size: 20 }),
        ]),
      ],
    }),

    // Row 5: 通訊地址
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('通訊地址：'),
        createContentCell([new TextRun({ text: cardInfo.address || '未填寫', size: 20 })]),
      ],
    }),

    // Row 6: 捐款用途
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('捐款用途：'),
        createContentCell([
          new TextRun({ text: getPurposeText(record.purpose), bold: true, color: '7C2D12', size: 20 }),
        ]),
      ],
    }),

    // Row 7: 扣款方式與金額
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('扣款方式與金額：'),
        createContentCell([
          !record.method.isInstallment
            ? new TextRun({
                text: `[✓] 一次扣款： ${record.method.currency} $${Number(record.method.amount || 0).toLocaleString()} 元整`,
                bold: true,
                size: 20,
              })
            : new TextRun({
                text: `[✓] 分期扣款（共 ${record.method.installmentPeriods} 期）：每個月扣款 ${record.method.currency} $${Number(record.method.installmentMonthlyAmount || 0).toLocaleString()} 元整 (自 西元 ${record.method.installmentStartYear} 年 ${record.method.installmentStartMonth} 月起扣款)`,
                bold: true,
                size: 20,
              }),
        ]),
      ],
    }),

    // Row 8: 簽名日期
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('簽名日期：'),
        createContentCell([
          new TextRun({
            text: `西元 ${record.signatureDate.year} 年 ${record.signatureDate.month} 月 ${record.signatureDate.day} 日`,
            bold: true,
            size: 20,
          }),
        ]),
      ],
    }),

    // Row 9: 持卡人簽名
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('持卡人簽名：'),
        createContentCell(
          record.signature && base64ToUint8Array(record.signature)
            ? [
                new Paragraph({
                  spacing: { before: 40, after: 40 },
                  children: [
                    new ImageRun({
                      data: base64ToUint8Array(record.signature)!,
                      transformation: { width: 160, height: 48 },
                      type: 'png',
                    }),
                  ],
                }),
              ]
            : [new TextRun({ text: ' [已簽署] ', italics: true, size: 20 })]
        ),
      ],
    }),

    // Row 10: 收件人資料
    new TableRow({
      cantSplit: true,
      children: [
        createLabelCell('收件人資料：'),
        createContentCell([
          record.recipient.needed
            ? new TextRun({
                text: `[✓] 需要寄雜誌，收件人：${record.recipient.name}  |  手機號碼：${record.recipient.phone}  |  地址：${record.recipient.address}`,
                bold: true,
                size: 20,
              })
            : new TextRun({ text: '[✓] 不需要寄雜誌', bold: true, size: 20 }),
        ]),
      ],
    }),
  ];

  // 2. 迴向名冊表格
  // 第一欄 3.6CM = 2041 DXA，第二欄 3.0CM = 1701 DXA
  // 第三欄 7.0CM = 3969 DXA，第四欄 4.4CM = 2495 DXA
  // 合計 18CM = 10206 DXA (與授權書表格同寬)
  const dedicationHeaderRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: 2041, type: WidthType.DXA },
        shading: { fill: 'F1F5F9' },
        children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: '姓名', bold: true, size: 20 })], alignment: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: 1701, type: WidthType.DXA },
        shading: { fill: 'F1F5F9' },
        children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: '年齡', bold: true, size: 20 })], alignment: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: 3969, type: WidthType.DXA },
        shading: { fill: 'F1F5F9' },
        children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: '地址', bold: true, size: 20 })], alignment: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: 2495, type: WidthType.DXA },
        shading: { fill: 'F1F5F9' },
        children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: '祈願迴向', bold: true, size: 20 })], alignment: AlignmentType.CENTER })],
      }),
    ],
  });

  const displayDedications = record.dedications.length > 0
    ? record.dedications
    : Array.from({ length: 3 }, (_, i) => ({ id: String(i), name: '', age: '', address: '', wish: '' }));

  const dedicationRows = displayDedications.map((d) =>
    new TableRow({
      cantSplit: true,
      children: [
        new TableCell({ width: { size: 2041, type: WidthType.DXA }, children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: d.name || '', bold: true, size: 20 })], alignment: AlignmentType.CENTER })] }),
        new TableCell({ width: { size: 1701, type: WidthType.DXA }, children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: d.age || '', size: 20 })], alignment: AlignmentType.CENTER })] }),
        new TableCell({ width: { size: 3969, type: WidthType.DXA }, children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: d.address || '', size: 20 })] })] }),
        new TableCell({ width: { size: 2495, type: WidthType.DXA }, children: [new Paragraph({ spacing: { before: 40, after: 40, line: 260 }, children: [new TextRun({ text: d.wish || '', size: 20 })] })] }),
      ],
    })
  );

  // 3. 組合全文文件 (A4 直向，上下左右 2.0 cm 頁邊距 = 1134 DXA)
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1134,    // 2.0 cm 頁邊距
              bottom: 1134, // 2.0 cm 頁邊距
              left: 1134,   // 2.0 cm 頁邊距
              right: 1134,  // 2.0 cm 頁邊距
            },
          },
        },
        children: [
          // 標題區
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 40, line: 280 },
            children: [new TextRun({ text: '燃燈雜誌社 2026 年（丙午年）', color: 'C2410C', size: 20, bold: true })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 120, line: 320 },
            children: [new TextRun({ text: '功德主報名與信用卡贊助授權書', color: '0F172A', size: 28, bold: true })],
          }),

          // 授權主表格 (第一欄 4CM = 2268 DXA，第二欄 14CM = 7938 DXA，總寬 10206 DXA)
          // layout FIXED 確保欄寬固定，不因內容被壓縮
          new Table({
            width: { size: 10206, type: WidthType.DXA },
            columnWidths: [2268, 7938],
            layout: TableLayoutType.FIXED,
            borders: tableBorder,
            margins: cellMargins,
            rows: authRows,
          }),

          // 間距
          new Paragraph({ spacing: { before: 120, after: 60 } }),

          // 迴向名冊標題
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 80, line: 280 },
            children: [new TextRun({ text: '2026 年功德主迴向報名表', color: '0F172A', size: 22, bold: true })],
          }),

          // 迴向名冊表格 (第一欄 3.6CM / 第二欄 3CM / 第三欄 7CM / 第四欄 4.4CM，總寬 18CM)
          // layout FIXED 確保欄寬固定，不因內容被壓縮
          new Table({
            width: { size: 10206, type: WidthType.DXA },
            columnWidths: [2041, 1701, 3969, 2495],
            layout: TableLayoutType.FIXED,
            borders: tableBorder,
            margins: cellMargins,
            rows: [dedicationHeaderRow, ...dedicationRows],
          }),

          // 頁尾聲明
          new Paragraph({
            spacing: { before: 120, after: 80, line: 260 },
            children: [
              new TextRun({
                text: '●上列善信，一心頂禮，虔具供養，南摩華光自在佛蓮生聖尊諸佛菩薩，冀以佛光加持，延仗真佛密法，祈願迴向皆吉祥圓滿。',
                size: 15,
                color: '334155',
                italics: true,
              }),
            ],
          }),

          // 雜誌社頁尾資訊
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 20, line: 240 },
            children: [new TextRun({ text: '燃燈雜誌社', bold: true, size: 16, color: '0F172A' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 20, after: 20, line: 240 },
            children: [new TextRun({ text: 'P.O.BOX 69 Jhongsing, Nantou, 54099, Taiwan R.O.C.', size: 15, color: '64748B' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 20, after: 40, line: 240 },
            children: [
              new TextRun({ text: '傳真至：886-49-2350140 | 網址：http://www.lighten.org.tw/light | E-mail：tbs.lighten@gmail.com', size: 15, color: 'C2410C' }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `燃燈雜誌社_2026功德主報名與信用卡授權書_${record.cardInfo.cardholderName || '未命名'}_${record.id}.docx`;
  saveAs(blob, fileName);
};

/**
 * 匯出多筆報名資料名冊總表為 Word (.docx) 檔案
 * 規格：A4 直向，上下左右邊界 2CM，表格總寬度 9638 DXA 貼齊邊界
 */
export const exportRecordsListToWord = async (records: RegistrationRecord[]) => {
  const tableBorder = {
    top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
    left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
    right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
    insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
  };

  const cellMargins = {
    top: 100,
    bottom: 100,
    left: 100,
    right: 100,
  };

  // 10 欄位配比加總 = 9638 DXA (A4 直向 2CM 邊界間的可列印寬度)
  const columns = [
    { title: '序號', width: 600, align: AlignmentType.CENTER },
    { title: '報名編號', width: 900, align: AlignmentType.CENTER },
    { title: '填報日期', width: 950, align: AlignmentType.CENTER },
    { title: '持卡人姓名', width: 1000, align: AlignmentType.LEFT },
    { title: '授權卡號', width: 1400, align: AlignmentType.LEFT },
    { title: '電話', width: 950, align: AlignmentType.LEFT },
    { title: '捐款用途 / 方案', width: 1438, align: AlignmentType.LEFT },
    { title: '付款金額', width: 1000, align: AlignmentType.RIGHT },
    { title: '迴向人數', width: 700, align: AlignmentType.CENTER },
    { title: '寄送雜誌', width: 700, align: AlignmentType.CENTER },
  ];

  const columnWidths = columns.map(c => c.width);

  const summaryHeaderRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: columns.map((col) => new TableCell({
      width: { size: col.width, type: WidthType.DXA },
      shading: { fill: '1E293B' },
      children: [new Paragraph({
        spacing: { before: 40, after: 40, line: 260 },
        children: [new TextRun({ text: col.title, bold: true, color: 'FFFFFF', size: 17 })],
        alignment: col.align
      })],
    }))
  });

  const summaryRows = records.map((r, idx) => {
    const amountText = r.method.isInstallment
      ? `${r.method.currency} $${Number(r.method.installmentPeriods || 0) * Number(r.method.installmentMonthlyAmount || 0)} (分期)`
      : `${r.method.currency} $${r.method.amount}`;
    const cardType = detectCardType(r.cardInfo.cardNumber, (r.cardInfo as any).cardType);

    const rowValues = [
      { text: String(idx + 1), bold: false, align: AlignmentType.CENTER },
      { text: r.id, bold: false, align: AlignmentType.CENTER },
      { text: new Date(r.createdAt).toLocaleDateString('zh-TW'), bold: false, align: AlignmentType.CENTER },
      { text: r.cardInfo.cardholderName || '未命名', bold: true, align: AlignmentType.LEFT },
      { text: `${r.cardInfo.cardNumber || '—'} (${cardType})`, bold: false, align: AlignmentType.LEFT },
      { text: r.cardInfo.phone || '—', bold: false, align: AlignmentType.LEFT },
      { text: getPurposeText(r.purpose), bold: false, align: AlignmentType.LEFT },
      { text: amountText, bold: false, align: AlignmentType.RIGHT },
      { text: `${r.dedications.length} 位`, bold: false, align: AlignmentType.CENTER },
      { text: r.recipient.needed ? '需要' : '不需要', bold: false, align: AlignmentType.CENTER },
    ];

    return new TableRow({
      cantSplit: true,
      children: rowValues.map((val, colIdx) => new TableCell({
        width: { size: columns[colIdx].width, type: WidthType.DXA },
        children: [new Paragraph({
          spacing: { before: 40, after: 40, line: 260 },
          children: [new TextRun({ text: val.text, bold: val.bold, size: 17 })],
          alignment: val.align
        })]
      }))
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1134,    // 2.0 cm 頁邊距
              bottom: 1134, // 2.0 cm 頁邊距
              left: 1134,   // 2.0 cm 頁邊距
              right: 1134,  // 2.0 cm 頁邊距
            },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 60, line: 280 },
            children: [new TextRun({ text: '燃燈雜誌社 2026 年（丙午年）', color: 'C2410C', size: 22, bold: true })],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 150, line: 320 },
            children: [new TextRun({ text: '功德主報名與贊助名冊總表', color: '0F172A', size: 30, bold: true })],
          }),

          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 150, after: 80, line: 280 },
            children: [new TextRun({ text: `一、 報名總表 (共 ${records.length} 筆紀錄)`, color: '1E293B', size: 22, bold: true })],
          }),

          new Table({
            width: { size: 9638, type: WidthType.DXA },
            columnWidths: columnWidths,
            borders: tableBorder,
            margins: cellMargins,
            rows: [summaryHeaderRow, ...summaryRows],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `燃燈雜誌社_2026功德主報名名冊總表_${new Date().toISOString().slice(0, 10)}.docx`;
  saveAs(blob, fileName);
};


