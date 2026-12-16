import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

function toSafeWinAnsi(str) {
  return String(str ?? '')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '?')
    .trim();
}

export async function buildFilledPdf({ form_title, fields = [], worker_name = 'ASHA Worker' }) {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const crimson = rgb(0.702, 0.071, 0.106); // #B3121B
  const ink = rgb(0.122, 0.102, 0.102); // #1F1A1A
  const muted = rgb(0.36, 0.31, 0.31);
  const line = rgb(0.86, 0.83, 0.81);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();
  const margin = 48;

  // Laal Paar double header bar
  page.drawRectangle({ x: 0, y: height - 10, width, height: 10, color: crimson });
  page.drawRectangle({ x: 0, y: height - 15, width, height: 2, color: crimson });

  let y = height - 52;
  page.drawText(toSafeWinAnsi(form_title || 'ASHA Visit Form'), {
    x: margin,
    y,
    size: 18,
    font: fontBold,
    color: crimson,
  });

  y -= 20;
  const meta = `Worker: ${toSafeWinAnsi(worker_name)}   |   Date: ${new Date().toISOString().slice(0, 10)}`;
  page.drawText(meta, { x: margin, y, size: 10, font: fontRegular, color: muted });

  y -= 14;
  page.drawLine({
    start: { x: margin, y },
    end: { x: width - margin, y },
    thickness: 1,
    color: line,
  });

  y -= 24;

  for (const field of fields) {
    if (y < 72) {
      page = pdfDoc.addPage([595.28, 841.89]);
      page.drawRectangle({ x: 0, y: height - 10, width, height: 10, color: crimson });
      y = height - 48;
    }

    const label = toSafeWinAnsi(field.label || field.id);
    const value = toSafeWinAnsi(field.value || '—');

    page.drawText(`${label}:`, { x: margin, y, size: 11, font: fontBold, color: ink });
    page.drawText(value.slice(0, 95), {
      x: margin + 190,
      y,
      size: 11,
      font: fontRegular,
      color: ink,
    });

    y -= 10;
    page.drawLine({
      start: { x: margin, y },
      end: { x: width - margin, y },
      thickness: 0.5,
      color: line,
    });
    y -= 20;
  }

  return Buffer.from(await pdfDoc.save());
}

export async function buildFilledDocx({ form_title, fields = [], worker_name = 'ASHA Worker' }) {
  const rows = fields.map(
    (f) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: String(f.label || f.id), bold: true, size: 22 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 60, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: String(f.value || '—'), size: 22 })],
              }),
            ],
          }),
        ],
      })
  );

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: String(form_title || 'ASHA Visit Form'),
                bold: true,
                color: 'B3121B',
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: `ASHA Worker: ${worker_name}   |   Date: ${new Date().toISOString().slice(0, 10)}`,
                color: '5C4F4E',
                size: 20,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 6, color: 'B3121B' },
              bottom: { style: BorderStyle.SINGLE, size: 6, color: 'B3121B' },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'DDD3CE' },
              insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'DDD3CE' },
            },
            rows:
              rows.length > 0
                ? rows
                : [
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph('No fields provided')],
                        }),
                      ],
                    }),
                  ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
