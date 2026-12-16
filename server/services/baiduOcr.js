let cachedToken = null;
let tokenExpiresAt = 0;

async function getBaiduAccessToken() {
  const apiKey = process.env.BAIDU_OCR_API_KEY;
  const secretKey = process.env.BAIDU_OCR_SECRET_KEY;
  if (!apiKey || !secretKey) {
    return null;
  }

  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const url =
    `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials` +
    `&client_id=${encodeURIComponent(apiKey)}&client_secret=${encodeURIComponent(secretKey)}`;

  const resp = await fetch(url, { method: 'POST' });
  if (!resp.ok) {
    throw new Error(`Baidu OAuth failed (${resp.status})`);
  }
  const data = await resp.json();
  if (!data.access_token) {
    throw new Error(data.error_description || 'Baidu OAuth did not return an access token.');
  }

  cachedToken = data.access_token;
  // Refresh 1 day before expiry (Baidu tokens last ~30 days)
  tokenExpiresAt = Date.now() + Math.max((data.expires_in || 2592000) - 86400, 3600) * 1000;
  return cachedToken;
}

export async function runBaiduOcr(buffer, { isPdf = false } = {}) {
  if (process.env.OCR_PROVIDER === 'paddle') {
    const paddleUrl = process.env.PADDLE_OCR_URL || 'http://localhost:8001/ocr';
    const form = new FormData();
    form.append('file', new Blob([buffer]), isPdf ? 'scan.pdf' : 'scan.png');
    const resp = await fetch(paddleUrl, { method: 'POST', body: form });
    if (!resp.ok) {
      throw new Error(`PaddleOCR sidecar error (${resp.status})`);
    }
    const data = await resp.json();
    const lines = Array.isArray(data?.lines) ? data.lines.map((l) => l.text) : [];
    return lines.join('\n').trim();
  }

  const token = await getBaiduAccessToken();
  if (!token) {
    throw new Error(
      'Image/scanned-PDF OCR requires BAIDU_OCR_API_KEY & BAIDU_OCR_SECRET_KEY in .env.local (or OCR_PROVIDER=paddle). Digital PDF and DOCX files work without OCR keys.'
    );
  }

  const base64 = buffer.toString('base64');
  const paramName = isPdf ? 'pdf_file' : 'image';
  const body = `${paramName}=${encodeURIComponent(base64)}&language_type=auto_detect`;

  const resp = await fetch(
    `https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${encodeURIComponent(token)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    }
  );

  if (!resp.ok) {
    throw new Error(`Baidu OCR request failed (${resp.status})`);
  }

  const data = await resp.json();
  if (data.error_code) {
    throw new Error(`Baidu OCR error ${data.error_code}: ${data.error_msg}`);
  }

  const words = Array.isArray(data.words_result) ? data.words_result.map((w) => w.words) : [];
  return words.join('\n').trim();
}
