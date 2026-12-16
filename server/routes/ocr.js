import express from 'express';
import multer from 'multer';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { mapTranscriptToFormFields, parseUploadedForm } from '../services/documentParser.js';
import { transcribeAudioWithGroq } from './ai.js';
import { buildFilledDocx, buildFilledPdf } from '../services/exportDoc.js';

const router = express.Router();
const ocrRateLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 30 });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

router.post('/parse-form', verifyFirebaseToken, ocrRateLimit, upload.single('file'), async (req, res) => {
  if (!req.file?.buffer?.length) {
    return res.status(400).json({ error: 'Please select a JPG, PNG, PDF, or DOCX file.' });
  }

  try {
    const result = await parseUploadedForm(req.file);
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not parse form.' });
  }
});

router.post('/fill-form-from-voice', verifyFirebaseToken, ocrRateLimit, upload.single('audio'), async (req, res) => {
  const language = String(req.body?.language || 'gu');
  let fields = [];
  try {
    fields = typeof req.body?.fields === 'string' ? JSON.parse(req.body.fields) : req.body?.fields || [];
  } catch {
    return res.status(400).json({ error: 'Invalid fields JSON payload.' });
  }

  if (!Array.isArray(fields) || fields.length === 0) {
    return res.status(400).json({ error: 'Parsed form fields are required.' });
  }

  try {
    let transcript = String(req.body?.transcript || '').trim();
    if (req.file?.buffer?.length) {
      const stt = await transcribeAudioWithGroq(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname,
        language
      );
      transcript = stt.text;
    }

    if (!transcript) {
      return res.status(400).json({ error: 'Could not hear speech. Please try again or type.' });
    }

    const values = await mapTranscriptToFormFields(transcript, fields, language);
    return res.json({ transcript, values });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Voice-to-form mapping failed.' });
  }
});

router.post('/export/pdf', verifyFirebaseToken, async (req, res) => {
  try {
    const { form_title, fields, worker_name } = req.body || {};
    if (!Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ error: 'Form fields are required to export PDF.' });
    }
    const pdfBuffer = await buildFilledPdf({ form_title, fields, worker_name });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="asha-filled-form.pdf"');
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'PDF export failed.' });
  }
});

router.post('/export/docx', verifyFirebaseToken, async (req, res) => {
  try {
    const { form_title, fields, worker_name } = req.body || {};
    if (!Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ error: 'Form fields are required to export DOCX.' });
    }
    const docxBuffer = await buildFilledDocx({ form_title, fields, worker_name });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="asha-filled-form.docx"');
    return res.send(docxBuffer);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'DOCX export failed.' });
  }
});

export default router;
