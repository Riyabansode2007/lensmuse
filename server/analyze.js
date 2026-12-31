const ALLOWED_PRESETS = [
  'none',
  'clean-minimal',
  'cinematic',
  'film-grain',
  'golden-hour',
  'moody',
];

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['overallScore', 'summary', 'scores', 'improvements', 'suggestedEdits', 'suggestedPreset'],
  properties: {
    overallScore: { type: 'NUMBER' },
    summary: { type: 'STRING' },
    scores: {
      type: 'OBJECT',
      required: ['lighting', 'composition', 'color', 'sharpness', 'mood'],
      properties: {
        lighting: {
          type: 'OBJECT',
          required: ['score', 'reason'],
          properties: { score: { type: 'NUMBER' }, reason: { type: 'STRING' } },
        },
        composition: {
          type: 'OBJECT',
          required: ['score', 'reason'],
          properties: { score: { type: 'NUMBER' }, reason: { type: 'STRING' } },
        },
        color: {
          type: 'OBJECT',
          required: ['score', 'reason'],
          properties: { score: { type: 'NUMBER' }, reason: { type: 'STRING' } },
        },
        sharpness: {
          type: 'OBJECT',
          required: ['score', 'reason'],
          properties: { score: { type: 'NUMBER' }, reason: { type: 'STRING' } },
        },
        mood: {
          type: 'OBJECT',
          required: ['score', 'reason'],
          properties: { score: { type: 'NUMBER' }, reason: { type: 'STRING' } },
        },
      },
    },
    improvements: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['title', 'editNow', 'reshootTip'],
        properties: {
          title: { type: 'STRING' },
          editNow: { type: 'STRING' },
          reshootTip: { type: 'STRING' },
        },
      },
    },
    suggestedEdits: {
      type: 'OBJECT',
      required: ['exposure', 'contrast', 'warmth', 'saturation', 'sharpness'],
      properties: {
        exposure: { type: 'NUMBER' },
        contrast: { type: 'NUMBER' },
        warmth: { type: 'NUMBER' },
        saturation: { type: 'NUMBER' },
        sharpness: { type: 'NUMBER' },
      },
    },
    suggestedPreset: { type: 'STRING' },
  },
};

function clamp(num, min, max, fallback = 0) {
  const n = Number(num);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeScore(raw) {
  return {
    score: Math.round(clamp(raw?.score, 1, 10, 6) * 10) / 10,
    reason: typeof raw?.reason === 'string' && raw.reason.trim()
      ? raw.reason.trim()
      : 'Balanced look with room for gentle refinement.',
  };
}

function normalizeResponse(parsed, model) {
  const scores = {
    lighting: normalizeScore(parsed?.scores?.lighting),
    composition: normalizeScore(parsed?.scores?.composition),
    color: normalizeScore(parsed?.scores?.color),
    sharpness: normalizeScore(parsed?.scores?.sharpness),
    mood: normalizeScore(parsed?.scores?.mood),
  };

  const avg =
    (scores.lighting.score +
      scores.composition.score +
      scores.color.score +
      scores.sharpness.score +
      scores.mood.score) /
    5;

  const improvements = Array.isArray(parsed?.improvements)
    ? parsed.improvements.slice(0, 3).map((item, idx) => ({
        title:
          typeof item?.title === 'string' && item.title.trim()
            ? item.title.trim()
            : `Refinement ${idx + 1}`,
        editNow:
          typeof item?.editNow === 'string' && item.editNow.trim()
            ? item.editNow.trim()
            : 'Make a subtle tonal adjustment in the Edit panel.',
        reshootTip:
          typeof item?.reshootTip === 'string' && item.reshootTip.trim()
            ? item.reshootTip.trim()
            : 'Shift your angle slightly and watch how the light hits your subject.',
      }))
    : [];

  const suggestedPreset = ALLOWED_PRESETS.includes(parsed?.suggestedPreset)
    ? parsed.suggestedPreset
    : 'none';

  return {
    overallScore: Math.round(clamp(parsed?.overallScore, 1, 10, avg) * 10) / 10,
    summary:
      typeof parsed?.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : 'A solid capture with clear potential for gentle tonal polish.',
    scores,
    improvements,
    suggestedEdits: {
      exposure: Math.round(clamp(parsed?.suggestedEdits?.exposure, -50, 50, 0)),
      contrast: Math.round(clamp(parsed?.suggestedEdits?.contrast, -50, 50, 0)),
      warmth: Math.round(clamp(parsed?.suggestedEdits?.warmth, -50, 50, 0)),
      saturation: Math.round(clamp(parsed?.suggestedEdits?.saturation, -50, 50, 0)),
      sharpness: Math.round(clamp(parsed?.suggestedEdits?.sharpness, 0, 50, 0)),
    },
    suggestedPreset,
    mode: 'ai',
    model,
    analyzedAt: new Date().toISOString(),
  };
}

export async function analyzeImageWithAI({ base64Data, mimeType, apiKey, model, userContext }) {
  const prompt = [
    'You are LensMuse, a warm, encouraging, senior editorial photography coach helping everyday photographers improve their photos.',
    'Analyze the attached photograph honestly and specifically based on what you actually see in the frame.',
    userContext ? `The photographer also shared: "${userContext}".` : '',
    'Score each of the 5 criteria from 1 to 10 (realistic, thoughtful — avoid giving everything 9 or 10): lighting, composition, color, sharpness, mood.',
    'Each criterion reason must be ONE crisp, specific sentence referencing real details in the photo.',
    'Provide EXACTLY 3 top improvements in plain, jargon-free language. For each improvement include:',
    '- title: short 3-6 word headline',
    '- editNow: what to adjust right now using LensMuse sliders (exposure, contrast, warmth, saturation, sharpness) or cropping',
    '- reshootTip: one concrete thing to do differently when taking a similar photo again',
    'Provide suggestedEdits using integer values: exposure (-30 to 30), contrast (-25 to 30), warmth (-25 to 25), saturation (-25 to 25), sharpness (0 to 35).',
    `Pick ONE suggestedPreset from: ${ALLOWED_PRESETS.join(', ')}.`,
    'Keep the overall summary to 1-2 encouraging sentences.',
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    let publicMessage = 'The AI vision service returned an error. Please try again.';
    if (response.status === 401 || response.status === 403) {
      publicMessage = 'Your GEMINI_API_KEY was rejected. Double-check it in your .env file.';
    } else if (response.status === 429) {
      publicMessage = 'AI rate limit reached. Wait a few seconds and try analyzing again.';
    } else if (response.status === 404) {
      publicMessage = `Model "${model}" was not found. Try setting GEMINI_MODEL=gemini-3.5-flash-lite in .env.`;
    }
    const err = new Error(`Gemini API ${response.status}: ${errorBody.slice(0, 300)}`);
    err.status = response.status === 429 ? 429 : 502;
    err.code = 'AI_PROVIDER_ERROR';
    err.publicMessage = publicMessage;
    throw err;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    const err = new Error('Empty response from Gemini API');
    err.status = 502;
    err.code = 'EMPTY_AI_RESPONSE';
    err.publicMessage = 'The AI service returned an empty critique. Please try another photo or retry.';
    throw err;
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    parsed = JSON.parse(cleaned);
  }

  return normalizeResponse(parsed, model);
}
