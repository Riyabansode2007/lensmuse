import { getPresetById } from '../data/presets.js';

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/**
 * Loads an image URL (data URL, blob URL, or same-origin path) into an HTMLImageElement.
 */
export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load that image. Please try a different file.'));
    img.src = src;
  });
}

/**
 * Downscales an image into a compact JPEG data URL for fast, low-bandwidth AI analysis.
 * Original full-resolution pixels stay in the browser for Canvas editing & export.
 */
export function createAnalysisPreview(img, maxDim = 1024, quality = 0.84) {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Fast 3x3 unsharp-mask convolution kernel applied directly to RGBA Uint8ClampedArray.
 */
function applySharpen(data, width, height, amount) {
  if (amount <= 0 || width < 3 || height < 3) return;
  const src = new Uint8ClampedArray(data);
  const k = amount;
  for (let y = 1; y < height - 1; y++) {
    const rowOffset = y * width * 4;
    for (let x = 1; x < width - 1; x++) {
      const i = rowOffset + x * 4;
      const up = i - width * 4;
      const down = i + width * 4;
      const left = i - 4;
      const right = i + 4;
      for (let c = 0; c < 3; c++) {
        const blurred =
          (src[up + c] + src[down + c] + src[left + c] + src[right + c] + src[i + c] * 4) * 0.125;
        const sharpened = src[i + c] + (src[i + c] - blurred) * k;
        data[i + c] = clampByte(sharpened);
      }
    }
  }
}

/**
 * Deterministic lightweight pseudo-random noise for natural film grain.
 */
function hashNoise(idx) {
  let n = (idx * 374761393 + 668265263) | 0;
  n = ((n ^ (n >> 13)) * 1274126177) | 0;
  return (((n ^ (n >> 16)) >>> 0) / 4294967295) - 0.5;
}

/**
 * Renders the source image cropped by `crop` ({x, y, width, height} normalized 0..1)
 * with adjustments and preset finishing effects onto `targetCanvas`.
 */
export function renderEditedCanvas(targetCanvas, img, options = {}) {
  const {
    adjustments = { exposure: 0, contrast: 0, warmth: 0, saturation: 0, sharpness: 0 },
    presetId = 'none',
    crop = { x: 0, y: 0, width: 1, height: 1 },
    maxDimension = 1280,
  } = options;

  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;

  const sx = Math.max(0, Math.round(crop.x * natW));
  const sy = Math.max(0, Math.round(crop.y * natH));
  const sw = Math.max(1, Math.min(natW - sx, Math.round(crop.width * natW)));
  const sh = Math.max(1, Math.min(natH - sy, Math.round(crop.height * natH)));

  const scale = maxDimension ? Math.min(1, maxDimension / Math.max(sw, sh)) : 1;
  const dw = Math.max(1, Math.round(sw * scale));
  const dh = Math.max(1, Math.round(sh * scale));

  if (targetCanvas.width !== dw) targetCanvas.width = dw;
  if (targetCanvas.height !== dh) targetCanvas.height = dh;

  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

  const preset = getPresetById(presetId);
  const finish = preset.finish || { fade: 0, grain: 0, vignette: 0, splitTone: null };

  const exposureMul = Math.pow(2, (adjustments.exposure || 0) / 36);
  const contrastNorm = (adjustments.contrast || 0) / 50; // -1..1
  const contrastFactor = Math.pow(1 + contrastNorm * 0.52, 1.35);
  const warmthShift = (adjustments.warmth || 0) * 0.62;
  const satFactor = 1 + (adjustments.saturation || 0) / 55;
  const sharpAmount = ((adjustments.sharpness || 0) / 50) * 1.45;
  const fadeLift = (finish.fade || 0) * 28;
  const grainStrength = (finish.grain || 0) * 38;
  const split = finish.splitTone;

  const isNeutral =
    adjustments.exposure === 0 &&
    adjustments.contrast === 0 &&
    adjustments.warmth === 0 &&
    adjustments.saturation === 0 &&
    adjustments.sharpness === 0 &&
    fadeLift === 0 &&
    grainStrength === 0 &&
    !split &&
    !finish.vignette;

  if (isNeutral) return { width: dw, height: dh };

  const imageData = ctx.getImageData(0, 0, dw, dh);
  const d = imageData.data;
  const totalPixels = dw * dh;

  for (let p = 0; p < totalPixels; p++) {
    const i = p * 4;
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    // 1. Exposure (photographic multiplier with gentle highlight roll-off)
    if (exposureMul !== 1) {
      r *= exposureMul;
      g *= exposureMul;
      b *= exposureMul;
    }

    // 2. Warmth (red/blue opponent shift with minor green balance)
    if (warmthShift !== 0) {
      r += warmthShift;
      g += warmthShift * 0.14;
      b -= warmthShift;
    }

    // 3. Contrast around midpoint 128
    if (contrastFactor !== 1) {
      r = (r - 128) * contrastFactor + 128;
      g = (g - 128) * contrastFactor + 128;
      b = (b - 128) * contrastFactor + 128;
    }

    // 4. Luminance-preserving saturation (Rec. 709)
    if (satFactor !== 1) {
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = lum + (r - lum) * satFactor;
      g = lum + (g - lum) * satFactor;
      b = lum + (b - lum) * satFactor;
    }

    // 5. Preset split toning (shadows vs highlights)
    if (split && split.strength > 0) {
      const lumNorm = clampByte(0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const sW = Math.pow(1 - lumNorm, 1.5) * split.strength;
      const hW = Math.pow(lumNorm, 1.5) * split.strength;
      r = r * (1 - sW - hW) + split.shadow[0] * sW + split.highlight[0] * hW;
      g = g * (1 - sW - hW) + split.shadow[1] * sW + split.highlight[1] * hW;
      b = b * (1 - sW - hW) + split.shadow[2] * sW + split.highlight[2] * hW;
    }

    // 6. Film fade (gently lift deep blacks)
    if (fadeLift > 0) {
      const liftRatio = 1 - fadeLift / 255;
      r = r * liftRatio + fadeLift;
      g = g * liftRatio + fadeLift;
      b = b * liftRatio + fadeLift;
    }

    // 7. Organic luminance grain
    if (grainStrength > 0) {
      const n = hashNoise(p) * grainStrength;
      r += n;
      g += n;
      b += n;
    }

    d[i] = clampByte(r);
    d[i + 1] = clampByte(g);
    d[i + 2] = clampByte(b);
  }

  if (sharpAmount > 0.01) {
    applySharpen(d, dw, dh, sharpAmount);
  }

  ctx.putImageData(imageData, 0, 0);

  // 8. Soft radial vignette (drawn natively for smooth gradients)
  if (finish.vignette > 0) {
    const cx = dw / 2;
    const cy = dh / 2;
    const outerR = Math.hypot(cx, cy);
    const grad = ctx.createRadialGradient(cx, cy, outerR * 0.38, cx, cy, outerR);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.65, finish.vignette)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, dw, dh);
  }

  return { width: dw, height: dh };
}

/**
 * Exports the full-resolution edited photo to a Blob and triggers a browser download.
 */
export async function exportHighQualityImage(img, options, filename = 'lensmuse-edit') {
  const { format = 'image/jpeg', quality = 0.95 } = options;
  const offscreen = document.createElement('canvas');
  const dims = renderEditedCanvas(offscreen, img, {
    ...options,
    maxDimension: null, // Full original cropped resolution
  });

  const blob = await new Promise((resolve) => offscreen.toBlob(resolve, format, quality));
  if (!blob) throw new Error('Could not generate the edited image file.');

  const ext = format === 'image/png' ? 'png' : 'jpg';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  return { width: dims.width, height: dims.height, sizeBytes: blob.size };
}

/**
 * Analyzes image luminance, dynamic range, color balance, saturation, and edge energy.
 */
function inspectImageStats(img) {
  const maxDim = 256;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const lums = new Uint8Array(w * h);
  let sumR = 0, sumG = 0, sumB = 0, sumSat = 0;

  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    sumR += r;
    sumG += g;
    sumB += b;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lums[p] = clampByte(lum);
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    sumSat += maxC > 0 ? (maxC - minC) / maxC : 0;
  }

  const n = w * h;
  const meanR = sumR / n;
  const meanG = sumG / n;
  const meanB = sumB / n;
  const meanLum = 0.2126 * meanR + 0.7152 * meanG + 0.0722 * meanB;
  const meanSat = sumSat / n;

  const sorted = Array.from(lums).sort((a, b) => a - b);
  const p05 = sorted[Math.floor(n * 0.05)] || 0;
  const p50 = sorted[Math.floor(n * 0.5)] || 128;
  const p95 = sorted[Math.floor(n * 0.95)] || 255;
  const dynamicRange = p95 - p05;

  // Approximate sharpness using mean horizontal + vertical gradient magnitude
  let edgeSum = 0;
  let edgeCount = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx = Math.abs(lums[idx + 1] - lums[idx - 1]);
      const gy = Math.abs(lums[idx + w] - lums[idx - w]);
      edgeSum += gx + gy;
      edgeCount++;
    }
  }
  const edgeEnergy = edgeCount > 0 ? edgeSum / edgeCount : 0;

  return { meanR, meanG, meanB, meanLum, meanSat, p05, p50, p95, dynamicRange, edgeEnergy };
}

/**
 * Smart one-click Auto-Enhance calculator using real image histogram stats.
 */
export function computeAutoEnhance(img) {
  const s = inspectImageStats(img);
  const targetMid = 126;
  const exposure = Math.round(Math.max(-22, Math.min(24, (targetMid - s.p50) * 0.32)));
  const contrast = Math.round(Math.max(0, Math.min(24, (205 - s.dynamicRange) * 0.2)));
  const rbDiff = s.meanR - s.meanB;
  const warmth = Math.round(Math.max(-14, Math.min(16, -rbDiff * 0.14 + 3)));
  const saturation = Math.round(Math.max(-8, Math.min(16, (0.38 - s.meanSat) * 42)));
  const sharpness = s.edgeEnergy < 16 ? 18 : s.edgeEnergy < 24 ? 12 : 8;

  return { exposure, contrast, warmth, saturation, sharpness };
}

/**
 * Transparent offline preview critique using real Canvas statistics.
 * Clearly tagged `mode: 'preview'` so users always know when Gemini AI isn't connected.
 */
export function computeHeuristicCritique(img) {
  const s = inspectImageStats(img);
  const auto = computeAutoEnhance(img);
  const clampScore = (v) => Math.round(Math.max(4, Math.min(9.2, v)) * 10) / 10;

  const lightScore = clampScore(8.4 - Math.abs(s.p50 - 122) / 28 - (s.dynamicRange < 120 ? 1.1 : 0));
  const compScore = clampScore(7.2 + (s.dynamicRange > 150 ? 0.6 : 0));
  const colorScore = clampScore(8.0 - Math.abs(s.meanSat - 0.34) * 5 - Math.abs(s.meanR - s.meanB) / 70);
  const sharpScore = clampScore(5.8 + Math.min(3.0, s.edgeEnergy / 10));
  const moodScore = clampScore((lightScore + colorScore) / 2 + 0.3);
  const overallScore = Math.round(((lightScore + compScore + colorScore + sharpScore + moodScore) / 5) * 10) / 10;

  const suggestedPreset =
    s.meanLum < 95 ? 'moody' : s.meanR - s.meanB > 18 ? 'golden-hour' : s.dynamicRange < 145 ? 'cinematic' : 'clean-minimal';

  return {
    overallScore,
    summary:
      'Generated locally from luminance, contrast, color balance, and edge detail. Connect a Gemini API key on the server for full semantic vision coaching.',
    scores: {
      lighting: {
        score: lightScore,
        reason:
          s.p50 < 98
            ? 'Overall exposure sits on the darker side; lifting brightness will open up shadows.'
            : s.p50 > 158
            ? 'Highlights lean bright; pulling exposure down gently will recover texture.'
            : 'Midtone brightness lands in a comfortable, well-balanced range.',
      },
      composition: {
        score: compScore,
        reason: 'Use the Rule of Thirds or Golden Ratio crop guides to verify subject placement.',
      },
      color: {
        score: colorScore,
        reason:
          s.meanSat < 0.22
            ? 'Colors read softly muted; a light saturation or warmth nudge adds vibrancy.'
            : s.meanSat > 0.52
            ? 'Colors are quite vivid; softening saturation slightly creates a calmer editorial tone.'
            : 'Color balance feels natural with gentle room to shape the mood.',
      },
      sharpness: {
        score: sharpScore,
        reason:
          s.edgeEnergy < 16
            ? 'Fine edge detail appears soft; light sharpening will restore crispness.'
            : 'Edge micro-contrast reads clean and well defined across the frame.',
      },
      mood: {
        score: moodScore,
        reason:
          s.dynamicRange < 145
            ? 'A flatter contrast curve mutes emotional depth — try deepening shadows slightly.'
            : 'Strong tonal separation already establishes a clear visual atmosphere.',
      },
    },
    improvements: [
      {
        title: s.p50 < 105 ? 'Lift the midtone exposure' : s.p50 > 155 ? 'Soften bright highlights' : 'Shape the tonal contrast',
        editNow: `Set Exposure to ${auto.exposure >= 0 ? '+' : ''}${auto.exposure} and Contrast to +${auto.contrast} to create cleaner depth.`,
        reshootTip: 'Tap your main subject to lock exposure before snapping, and slide brightness slightly down in strong sunlight.',
      },
      {
        title: 'Refine color temperature & richness',
        editNow: `Adjust Warmth to ${auto.warmth >= 0 ? '+' : ''}${auto.warmth} and Saturation to ${auto.saturation >= 0 ? '+' : ''}${auto.saturation} for a natural finish.`,
        reshootTip: 'Look for soft open shade or late-afternoon side light to avoid mixed harsh color casts.',
      },
      {
        title: 'Tighten framing with composition guides',
        editNow: 'Open the Crop tab, switch on Rule of Thirds, and place your key subject on an intersection point.',
        reshootTip: 'Take two steps closer or slightly lower so distracting edge elements stay out of frame.',
      },
    ],
    suggestedEdits: auto,
    suggestedPreset,
    mode: 'preview',
    model: 'Local Histogram Preview',
    analyzedAt: new Date().toISOString(),
  };
}
