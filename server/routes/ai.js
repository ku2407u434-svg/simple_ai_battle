import express from 'express';
import multer from 'multer';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();
const aiRateLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 30 });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || file.mimetype.startsWith('audio/') || file.mimetype === 'application/octet-stream') {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are accepted for transcription.'));
    }
  },
});

const ALLOWED_VISIT_TYPES = [
  'ANC (Pregnancy)',
  'PNC (Postnatal)',
  'Immunization',
  'Child Nutrition',
  'General Checkup',
];

const VALID_LANGS = new Set(['en', 'hi', 'gu']);

function normalizeStructuredRecord(raw) {
  const visitType = ALLOWED_VISIT_TYPES.includes(raw?.visitType)
    ? raw.visitType
    : 'General Checkup';

  const followUpDate =
    typeof raw?.followUpDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.followUpDate)
      ? raw.followUpDate
      : null;

  return {
    patient: String(raw?.patient || '').trim().slice(0, 120) || 'Unknown Patient',
    visitType,
    summary: String(raw?.summary || '').trim().slice(0, 2000),
    followUpDate,
    urgent: Boolean(raw?.urgent),
  };
}

export async function structureNoteWithGroq(note, language = 'en') {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured on the server.');
  }

  const today = new Date().toISOString().slice(0, 10);
  const systemPrompt = [
    'You extract structured ASHA community health visit records from field notes in English, Hindi, or Gujarati.',
    `Today's date is ${today}.`,
    'Return ONLY a JSON object with these exact keys:',
    '- "patient": string (patient name, max 120 chars; "Unknown Patient" if omitted)',
    `- "visitType": one of ${JSON.stringify(ALLOWED_VISIT_TYPES)}`,
    '- "summary": concise clinical summary (in clear English or matching note details, max 2000 chars)',
    '- "followUpDate": "YYYY-MM-DD" if a follow-up date or relative day (like next Thursday / 7 days) is mentioned, otherwise null',
    '- "urgent": boolean (true if red flags like high BP, bleeding, high fever, severe weakness, dizziness, breathing difficulty, or missed critical care are present)',
    `Input note language hint: ${VALID_LANGS.has(language) ? language : 'en'}.`,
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
        { role: 'user', content: note },
      ],
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Groq structuring error (${resp.status}): ${errText}`);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content || '{}';
  return normalizeStructuredRecord(JSON.parse(content));
}

export async function transcribeAudioWithGroq(buffer, mimeType, originalName, language = 'gu') {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured on the server.');
  }

  const form = new FormData();
  const safeName = originalName || 'recording.webm';
  const blob = new Blob([buffer], { type: mimeType || 'audio/webm' });
  form.append('file', blob, safeName);
  form.append('model', 'whisper-large-v3');
  if (VALID_LANGS.has(language)) {
    form.append('language', language);
  }
  form.append('response_format', 'json');

  const resp = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: form,
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Groq Whisper error (${resp.status}): ${errText}`);
  }

  const data = await resp.json();
  return {
    text: (data?.text || '').trim(),
    model: 'whisper-large-v3',
  };
}

router.post('/structure', verifyFirebaseToken, aiRateLimit, async (req, res) => {
  const note = String(req.body?.note || '').trim();
  const language = String(req.body?.language || 'en');

  if (!note) {
    return res.status(400).json({ error: 'Please provide a visit note to structure.' });
  }
  if (note.length > 4000) {
    return res.status(400).json({ error: 'Note is too long (max 4000 characters).' });
  }

  try {
    const record = await structureNoteWithGroq(note, language);
    return res.json({ record });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'AI structuring failed.' });
  }
});

router.post('/transcribe', verifyFirebaseToken, aiRateLimit, upload.single('audio'), async (req, res) => {
  if (!req.file?.buffer?.length) {
    return res.status(400).json({ error: 'No audio recording received.' });
  }

  const language = String(req.body?.language || 'gu');
  try {
    const result = await transcribeAudioWithGroq(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname,
      language
    );
    return res.json(result);
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Audio transcription failed.' });
  }
});

export default router;
