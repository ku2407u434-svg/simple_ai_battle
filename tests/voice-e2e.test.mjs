import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

import { structureNoteWithGroq, transcribeAudioWithGroq } from '../server/routes/ai.js';
import { mapTranscriptToFormFields, parseUploadedForm } from '../server/services/documentParser.js';
import { buildFilledDocx, buildFilledPdf } from '../server/services/exportDoc.js';
import { createRateLimiter } from '../server/middleware/rateLimit.js';
import { createApp } from '../server/index.js';

function synthesizeWav(spokenText, filename) {
  const wavPath = path.join(os.tmpdir(), filename);
  const psScript = `
    Add-Type -AssemblyName System.Speech
    $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $s.SetOutputToWaveFile('${wavPath.replace(/'/g, "''")}')
    $s.Speak('${spokenText.replace(/'/g, "''")}')
    $s.Dispose()
  `;
  execFileSync('powershell.exe', ['-NoProfile', '-Command', psScript], { stdio: 'ignore' });
  const buf = fs.readFileSync(wavPath);
  fs.unlinkSync(wavPath);
  return buf;
}

test('Voice E2E 1: Spoken WAV -> Groq Whisper -> Groq LLM structures urgent ANC visit', async () => {
  const wav = synthesizeWav(
    'Patient Rekhaben Patel, seventh month pregnancy, blood pressure high 150 over 95 with headache, urgent follow up in three days.',
    `asha_e2e_visit_${Date.now()}.wav`
  );
  const stt = await transcribeAudioWithGroq(wav, 'audio/wav', 'visit.wav', 'en');
  assert.equal(stt.model, 'whisper-large-v3');
  assert.ok(stt.text.length > 15, `Expected non-empty Whisper transcript, got: ${stt.text}`);

  const structured = await structureNoteWithGroq(stt.text, 'en');
  assert.match(structured.patient.toLowerCase(), /rekha/);
  assert.equal(structured.visitType, 'ANC (Pregnancy)');
  assert.equal(structured.urgent, true);
  assert.ok(structured.followUpDate, 'Expected a computed YYYY-MM-DD followUpDate');
});

test('Voice E2E 2: Sample PDF OCR -> Spoken WAV -> Whisper -> Field Mapping -> PDF & DOCX Export', async () => {
  const pdfBuf = fs.readFileSync(path.resolve(process.cwd(), 'public/samples/sample-anc-form.pdf'));
  const parsed = await parseUploadedForm({
    buffer: pdfBuf,
    mimetype: 'application/pdf',
    originalname: 'sample-anc-form.pdf',
  });
  assert.ok(parsed.fields.length >= 6, 'Expected at least 6 detected form blanks');

  const wav = synthesizeWav(
    'Patient name Meena Vasava, age twenty six years, village Anand, pregnancy month seven, blood pressure one forty over ninety, hemoglobin nine point eight, iron tablets yes, danger signs dizziness, follow up in four days.',
    `asha_e2e_form_${Date.now()}.wav`
  );
  const stt = await transcribeAudioWithGroq(wav, 'audio/wav', 'form.wav', 'en');
  assert.ok(stt.text.length > 20, 'Expected full form Whisper transcript');

  const mapped = await mapTranscriptToFormFields(stt.text, parsed.fields, 'en');
  const filledCount = Object.keys(mapped).length;
  assert.ok(filledCount >= 4, `Expected >=4 mapped blanks from voice, got ${filledCount}: ${JSON.stringify(mapped)}`);

  const filledFields = parsed.fields.map((f) => ({ ...f, value: mapped[f.id] || f.value || '' }));
  const outPdf = await buildFilledPdf({
    form_title: parsed.form_title,
    fields: filledFields,
    worker_name: 'Test ASHA Worker',
  });
  assert.equal(outPdf.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.ok(outPdf.length > 800);

  const outDocx = await buildFilledDocx({
    form_title: parsed.form_title,
    fields: filledFields,
    worker_name: 'Test ASHA Worker',
  });
  assert.equal(outDocx.subarray(0, 2).toString('utf8'), 'PK');
  assert.ok(outDocx.length > 2000);
});

test('Voice E2E 3: Hindi and Gujarati notes structure and map to form blanks accurately', async () => {
  const hiStructured = await structureNoteWithGroq(
    'सीताबेन, प्रसव के बाद तीसरा दिन, तेज बुखार और कमजोरी है, तुरंत डॉक्टर को दिखाना है।',
    'hi'
  );
  assert.equal(hiStructured.urgent, true);
  assert.equal(hiStructured.visitType, 'PNC (Postnatal)');

  const guStructured = await structureNoteWithGroq(
    'મીનાબેન, ૮મો મહિનો ગર્ભાવસ્થા, હિમોગ્લોબિન ૯ છે, આયર્ન ગોળીઓ આપી અને ૫ દિવસ પછી ફોલો-અપ.',
    'gu'
  );
  assert.equal(guStructured.visitType, 'ANC (Pregnancy)');
  assert.ok(guStructured.followUpDate);
});

test('Security & Asset Serving: Rate limiter blocks >max and static media/fonts serve 200', async () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
  const makeRes = () => {
    const headers = {};
    return {
      statusCode: 200,
      body: null,
      setHeader(k, v) { headers[k] = v; },
      status(c) { this.statusCode = c; return this; },
      json(b) { this.body = b; return this; },
      headers,
    };
  };
  let nextCount = 0;
  limiter({ user: { uid: 'u1' } }, makeRes(), () => { nextCount += 1; });
  limiter({ user: { uid: 'u1' } }, makeRes(), () => { nextCount += 1; });
  const r3 = makeRes();
  limiter({ user: { uid: 'u1' } }, r3, () => { nextCount += 1; });
  assert.equal(nextCount, 2);
  assert.equal(r3.statusCode, 429);

  const app = createApp();
  const srv = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  try {
    const port = srv.address().port;
    const assets = [
      '/fonts/AlloVariable-latin.woff2',
      '/images/asha-worker-hero.webp',
      '/images/warli-heritage.webp',
      '/media/asha-kolam-flow.mp4',
      '/samples/sample-anc-form.pdf',
      '/samples/sample-anc-form.docx',
      '/samples/sample-anc-form.png',
    ];
    for (const asset of assets) {
      const resp = await fetch(`http://127.0.0.1:${port}${asset}`);
      assert.equal(resp.status, 200, `Expected 200 for ${asset}`);
    }
  } finally {
    await new Promise((resolve) => srv.close(resolve));
  }
});
