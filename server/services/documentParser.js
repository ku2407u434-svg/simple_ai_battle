import mammoth from 'mammoth';
import { PDFDocument } from 'pdf-lib';
import { PDFParse } from 'pdf-parse';
import { runBaiduOcr } from './baiduOcr.js';

function fallbackDetectFields(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const formTitle = lines[0]?.slice(0, 120) || 'ASHA Visit Form';
  const fields = [];
  const seen = new Set();

  for (const line of lines) {
    if (!/[:_?\[\]]/.test(line) || line.length > 100) continue;
    const cleaned = line
      .replace(/^[0-9]+[.)]\s*/, '')
      .replace(/[_[\]]+/g, ' ')
      .split(':')[0]
      .trim();
    if (!cleaned || cleaned.length < 2) continue;

    const id = cleaned
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 40) || `field_${fields.length + 1}`;

    if (seen.has(id)) continue;
    seen.add(id);

    const lower = cleaned.toLowerCase();
    const type = lower.includes('date')
      ? 'date'
      : lower.includes('age') || lower.includes('month')
        ? 'number'
        : lower.includes('symptom') || lower.includes('note')
          ? 'textarea'
          : 'text';

    fields.push({ id, label: cleaned, type, value: '', required: false });
  }

  return { form_title: formTitle, fields };
}

async function detectBlanksWithGroq(rawText) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return fallbackDetectFields(rawText);
  }

  const systemPrompt = [
    'You inspect extracted text from an Indian community health (ASHA) form.',
    'Identify the form title and every blank field that expects user input (lines with underscores, colons, checkboxes, or table blanks).',
    'Return ONLY a JSON object with:',
    '- "form_title": string',
    '- "fields": array of { "id": snake_case_string, "label": string, "type": "text"|"number"|"date"|"select"|"textarea", "options": optional string[] for select, "value": "", "required": boolean }',
    'Keep between 1 and 20 fields.',
  ].join('\n');

  try {
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.GROQ_LLM_MODEL || 'openai/gpt-oss-20b',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: rawText.slice(0, 6000) },
        ],
      }),
    });

    if (!resp.ok) return fallbackDetectFields(rawText);
    const data = await resp.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
    if (!Array.isArray(parsed.fields) || parsed.fields.length === 0) {
      return fallbackDetectFields(rawText);
    }

    return {
      form_title: String(parsed.form_title || 'ASHA Visit Form').slice(0, 120),
      fields: parsed.fields.slice(0, 20).map((f, idx) => ({
        id: String(f.id || `field_${idx + 1}`).slice(0, 50),
        label: String(f.label || `Field ${idx + 1}`).slice(0, 100),
        type: ['text', 'number', 'date', 'select', 'textarea'].includes(f.type) ? f.type : 'text',
        options: Array.isArray(f.options) ? f.options.map(String) : undefined,
        value: '',
        required: Boolean(f.required),
      })),
    };
  } catch {
    return fallbackDetectFields(rawText);
  }
}

export async function parseUploadedForm(file) {
  const mime = file.mimetype || '';
  const name = (file.originalname || '').toLowerCase();

  // 1. DOCX
  if (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.endsWith('.docx')
  ) {
    const [{ value: rawText }, { value: previewHtml }] = await Promise.all([
      mammoth.extractRawText({ buffer: file.buffer }),
      mammoth.convertToHtml({ buffer: file.buffer }),
    ]);
    const detected = await detectBlanksWithGroq(rawText);
    return {
      source_file_type: 'docx',
      raw_text: rawText.trim(),
      preview_html: previewHtml,
      ...detected,
    };
  }

  // 2. PDF (AcroForm -> digital text -> Baidu OCR fallback)
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    try {
      const pdfDoc = await PDFDocument.load(file.buffer, { ignoreEncryption: true });
      const acroFields = pdfDoc.getForm().getFields();
      if (acroFields.length > 0) {
        const fields = acroFields.slice(0, 25).map((f, idx) => ({
          id: f.getName() || `field_${idx + 1}`,
          label: f.getName().replace(/[_-]+/g, ' '),
          type: 'text',
          value: '',
          required: false,
        }));
        return {
          source_file_type: 'pdf',
          form_title: file.originalname.replace(/\.pdf$/i, '') || 'Fillable PDF Form',
          fields,
          raw_text: fields.map((f) => `${f.label}: ________`).join('\n'),
          has_acroform: true,
        };
      }
    } catch {
      // continue to pdf-parse
    }

    let digitalText = '';
    try {
      const parser = new PDFParse({ data: file.buffer });
      const parsed = await parser.getText();
      await parser.destroy();
      digitalText = (parsed?.text || '').trim();
    } catch {
      digitalText = '';
    }

    const rawText =
      digitalText.length > 40 ? digitalText : await runBaiduOcr(file.buffer, { isPdf: true });
    const detected = await detectBlanksWithGroq(rawText);
    return {
      source_file_type: 'pdf',
      raw_text: rawText,
      ...detected,
    };
  }

  // 3. Images (JPG / PNG / WEBP) -> Baidu OCR
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(name)) {
    const rawText = await runBaiduOcr(file.buffer, { isPdf: false });
    const detected = await detectBlanksWithGroq(rawText);
    return {
      source_file_type: 'image',
      raw_text: rawText,
      ...detected,
    };
  }

  throw new Error('Unsupported file type. Upload a JPG, PNG, PDF, or DOCX file.');
}

export async function mapTranscriptToFormFields(transcript, fields = [], language = 'gu') {
  const cleanText = String(transcript || '').trim();
  if (!cleanText || !Array.isArray(fields) || fields.length === 0) {
    return {};
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return {};
  }

  const todayIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const schemaSummary = fields.map((f) => ({
    id: f.id,
    label: f.label,
    type: f.type,
    options: f.options,
  }));

  const systemPrompt = [
    'You fill medical form blanks for an Indian ASHA health worker from her spoken note.',
    `Today's date in India (IST) is ${todayIst}.`,
    `Spoken language hint: ${language}.`,
    `Target form fields: ${JSON.stringify(schemaSummary)}`,
    'Return ONLY a JSON object: { "values": { "<field_id>": "<string value or null>" } }.',
    'Rules:',
    '- Map spoken facts ONLY to the provided field IDs.',
    '- Convert relative dates (e.g. "3 days later", "3 divas pachhi", "next Thursday") to YYYY-MM-DD for type="date" fields.',
    '- For type="number", return digits only (e.g. "26").',
    '- For type="select", pick the exact matching option if provided.',
    '- For unmentioned fields, omit the key or set null. Never invent facts.',
  ].join('\n');

  const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.GROQ_LLM_MODEL || 'openai/gpt-oss-20b',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: cleanText.slice(0, 4000) },
      ],
    }),
  });

  if (!resp.ok) {
    throw new Error(`Form field mapping failed (${resp.status})`);
  }

  const data = await resp.json();
  const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
  const rawValues = parsed?.values && typeof parsed.values === 'object' ? parsed.values : {};

  const allowedIds = new Set(fields.map((f) => f.id));
  const cleanValues = {};
  for (const [k, v] of Object.entries(rawValues)) {
    if (allowedIds.has(k) && v !== null && v !== undefined && String(v).trim() !== '') {
      cleanValues[k] = String(v).trim().slice(0, 1500);
    }
  }
  return cleanValues;
}
