import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/index.js';
import { classifyVisitAlerts } from '../src/utils/alerts.js';
import { buildVisitsCsv } from '../src/utils/csv.js';
import { TRANSLATIONS } from '../src/i18n.js';
import { mapTranscriptToFormFields, parseUploadedForm } from '../server/services/documentParser.js';
import { buildFilledDocx, buildFilledPdf } from '../server/services/exportDoc.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns ok and security headers', async () => {
  const resp = await fetch(`${baseUrl}/api/health`);
  assert.equal(resp.status, 200);
  assert.equal(resp.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(resp.headers.get('x-frame-options'), 'DENY');
  assert.equal(resp.headers.get('x-powered-by'), null);

  const body = await resp.json();
  assert.equal(body.ok, true);
  assert.equal(body.service, 'asha-voice-server');
});

test('Protected AI routes reject missing or invalid Firebase ID tokens', async () => {
  const r1 = await fetch(`${baseUrl}/api/structure`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note: 'test' }),
  });
  assert.equal(r1.status, 401);

  const r2 = await fetch(`${baseUrl}/api/structure`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer invalid.jwt.token',
    },
    body: JSON.stringify({ note: 'test' }),
  });
  assert.equal(r2.status, 401);

  const r3 = await fetch(`${baseUrl}/api/transcribe`, {
    method: 'POST',
  });
  assert.equal(r3.status, 401);
});

test('Unknown /api route returns 404 JSON', async () => {
  const resp = await fetch(`${baseUrl}/api/nonexistent`);
  assert.equal(resp.status, 404);
  const body = await resp.json();
  assert.ok(body.error);
});

test('All SPA frontend routes return 200 HTML from dist/', async () => {
  const routes = ['/', '/about', '/login', '/signup', '/new-visit', '/review/123', '/dashboard', '/contact'];
  for (const route of routes) {
    const resp = await fetch(`${baseUrl}${route}`);
    assert.equal(resp.status, 200, `Expected 200 for ${route}`);
    const html = await resp.text();
    assert.match(html, /<div id="root"><\/div>/, `Missing root mount on ${route}`);
  }
});

test('Warning & notification classifier handles urgent, overdue, dueSoon, and resolved visits', () => {
  const today = '2026-12-16';
  const visits = [
    { id: '1', urgent: true, followUpDate: '2026-12-14', followUpDone: false }, // urgent + overdue
    { id: '2', urgent: false, followUpDate: '2026-12-17', followUpDone: false }, // dueSoon
    { id: '3', urgent: false, followUpDate: '2026-12-25', followUpDone: false }, // later
    { id: '4', urgent: true, followUpDate: '2026-12-10', followUpDone: true }, // resolved
  ];

  const result = classifyVisitAlerts(visits, today);
  assert.equal(result.urgent.length, 1);
  assert.equal(result.overdue.length, 1);
  assert.equal(result.dueSoon.length, 1);
  assert.equal(result.totalAlerts, 2); // id '1' deduplicated + id '2'
});

test('Multi-language i18n satisfies EN, HI, GU parity', () => {
  for (const lang of ['en', 'hi', 'gu']) {
    assert.ok(TRANSLATIONS[lang], `Missing ${lang} translations`);
    for (const section of Object.keys(TRANSLATIONS.en)) {
      assert.ok(TRANSLATIONS[lang][section], `Missing ${lang}.${section}`);
    }
  }
});

test('Static asset caching headers optimize low-bandwidth repeat loads', async () => {
  const homeResp = await fetch(`${baseUrl}/`);
  assert.equal(homeResp.headers.get('cache-control'), 'no-cache');

  const swResp = await fetch(`${baseUrl}/sw.js`);
  assert.equal(swResp.status, 200);
  assert.equal(swResp.headers.get('cache-control'), 'no-cache');

  const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');
  const firstJs = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));
  assert.ok(firstJs, 'Expected built JS asset in dist/assets');

  const assetResp = await fetch(`${baseUrl}/assets/${firstJs}`);
  assert.equal(assetResp.status, 200);
  assert.match(assetResp.headers.get('cache-control') || '', /immutable/);
});

test('CSV export escapes quotes and commas cleanly', () => {
  const csv = buildVisitsCsv([
    {
      patient: 'Meena, Patel',
      visitType: 'ANC (Pregnancy)',
      urgent: true,
      followUpDate: '2026-12-20',
      followUpDone: false,
      workerName: 'Asha "1"',
      summary: 'High BP, advised rest',
    },
  ]);
  assert.match(csv, /"Meena, Patel"/);
  assert.match(csv, /"Asha ""1"""/);
});

test('OCR and document export routes require Firebase authentication', async () => {
  for (const route of [
    '/api/ocr/parse-form',
    '/api/ocr/fill-form-from-voice',
    '/api/ocr/export/pdf',
    '/api/ocr/export/docx',
  ]) {
    const resp = await fetch(`${baseUrl}${route}`, { method: 'POST' });
    assert.equal(resp.status, 401, `Expected 401 for unauthenticated ${route}`);
  }
});

test('Sample PDF & DOCX forms parse into fields and export as valid PDF & DOCX', async () => {
  const pdfBuf = fs.readFileSync(path.resolve(process.cwd(), 'public/samples/sample-anc-form.pdf'));
  const parsedPdf = await parseUploadedForm({
    buffer: pdfBuf,
    mimetype: 'application/pdf',
    originalname: 'sample-anc-form.pdf',
  });
  assert.equal(parsedPdf.source_file_type, 'pdf');
  assert.ok(parsedPdf.fields.length >= 4, 'Expected detected fields from sample PDF');

  const docxBuf = fs.readFileSync(path.resolve(process.cwd(), 'public/samples/sample-anc-form.docx'));
  const parsedDocx = await parseUploadedForm({
    buffer: docxBuf,
    mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    originalname: 'sample-anc-form.docx',
  });
  assert.equal(parsedDocx.source_file_type, 'docx');
  assert.ok(parsedDocx.fields.length >= 4, 'Expected detected fields from sample DOCX');

  const sampleFields = [
    { id: 'patient_name', label: 'Patient Name', value: 'Rekhaben Patel' },
    { id: 'age', label: 'Age (Years)', value: '26' },
  ];
  const outPdf = await buildFilledPdf({
    form_title: parsedPdf.form_title,
    fields: sampleFields,
    worker_name: 'Meena Patel',
  });
  assert.equal(outPdf.subarray(0, 5).toString('utf8'), '%PDF-');

  const outDocx = await buildFilledDocx({
    form_title: parsedDocx.form_title,
    fields: sampleFields,
    worker_name: 'Meena Patel',
  });
  assert.equal(outDocx.subarray(0, 2).toString('utf8'), 'PK');

  const mapped = await mapTranscriptToFormFields(
    'દર્દીનું નામ રેખાબેન પટેલ, ઉંમર ૨૬ વર્ષ, બીપી ૧૫૦/૯૫, ૩ દિવસ પછી ફોલો-અપ.',
    parsedPdf.fields,
    'gu'
  );
  assert.ok(Object.keys(mapped).length >= 2, 'Expected voice transcript to fill at least 2 OCR fields');
});

test('Firestore security rules enforce required AI-Battle invariants', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rules = fs.readFileSync(rulesPath, 'utf8');
  assert.match(rules, /request\.resource\.data\.role == 'worker'/);
  assert.match(rules, /areImmutableFieldsUnchanged\(\['role', 'createdAt'\]\)/);
  assert.match(rules, /resource\.data\.workerId == request\.auth\.uid/);
  assert.match(rules, /isSupervisor\(\)/);
  assert.match(rules, /followUpDone/);
});
