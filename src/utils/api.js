/**
 * Checks whether the backend server is reachable and has a Gemini API key configured.
 */
export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return { ok: false, aiConfigured: false };
    return await res.json();
  } catch {
    return { ok: false, aiConfigured: false };
  }
}

/**
 * Sends a resized base64 preview of the photo to `/api/analyze`.
 * Never stores the image on the server.
 */
export async function requestAIAnalysis(imageDataUrl, context = '') {
  let res;
  try {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageDataUrl, context }),
    });
  } catch {
    const err = new Error(
      'Could not reach the LensMuse backend server. Make sure `npm run dev` or `npm start` is running.'
    );
    err.code = 'SERVER_UNREACHABLE';
    throw err;
  }

  let data;
  try {
    data = await res.json();
  } catch {
    const err = new Error('Received an unexpected response from the server.');
    err.code = 'BAD_RESPONSE';
    throw err;
  }

  if (!res.ok) {
    const err = new Error(data?.error || 'Photo analysis failed. Please try again.');
    err.code = data?.code || 'ANALYSIS_ERROR';
    err.status = res.status;
    throw err;
  }

  return data;
}
