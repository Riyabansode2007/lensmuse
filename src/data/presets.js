export const DEFAULT_ADJUSTMENTS = {
  exposure: 0,
  contrast: 0,
  warmth: 0,
  saturation: 0,
  sharpness: 0,
};

/**
 * Curated style presets for LensMuse.
 * Each preset sets starting slider values plus subtle Canvas finishing effects
 * (fade, splitTone, grain, vignette) that stay non-destructive.
 */
export const STYLE_PRESETS = [
  {
    id: 'none',
    name: 'Original',
    tagline: 'Pure, unedited baseline',
    adjustments: { exposure: 0, contrast: 0, warmth: 0, saturation: 0, sharpness: 0 },
    finish: { fade: 0, grain: 0, vignette: 0, splitTone: null },
    swatch: 'linear-gradient(135deg, #3b3b42 0%, #6b6b76 100%)',
  },
  {
    id: 'clean-minimal',
    name: 'Clean Minimal',
    tagline: 'Airy whites, calm neutral tones',
    adjustments: { exposure: 8, contrast: 10, warmth: -4, saturation: -14, sharpness: 14 },
    finish: {
      fade: 0.04,
      grain: 0,
      vignette: 0.05,
      splitTone: { shadow: [232, 236, 240], highlight: [255, 253, 248], strength: 0.06 },
    },
    swatch: 'linear-gradient(135deg, #dcdad4 0%, #f5f4f0 60%, #a9afb5 100%)',
  },
  {
    id: 'cinematic',
    name: 'Cinematic',
    tagline: 'Cool teal shadows, warm highlights',
    adjustments: { exposure: -4, contrast: 20, warmth: -2, saturation: -6, sharpness: 12 },
    finish: {
      fade: 0.07,
      grain: 0.04,
      vignette: 0.28,
      splitTone: { shadow: [24, 68, 86], highlight: [245, 198, 134], strength: 0.2 },
    },
    swatch: 'linear-gradient(135deg, #1b4353 0%, #2c5b6e 50%, #e09f57 100%)',
  },
  {
    id: 'film-grain',
    name: 'Film Grain',
    tagline: 'Organic 35mm texture & soft fade',
    adjustments: { exposure: 2, contrast: 8, warmth: 10, saturation: -10, sharpness: 4 },
    finish: {
      fade: 0.13,
      grain: 0.14,
      vignette: 0.16,
      splitTone: { shadow: [42, 46, 40], highlight: [248, 232, 200], strength: 0.14 },
    },
    swatch: 'linear-gradient(135deg, #4b4238 0%, #8c7a62 55%, #d6c3a5 100%)',
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    tagline: 'Sun-drenched warmth & gentle glow',
    adjustments: { exposure: 6, contrast: 12, warmth: 24, saturation: 12, sharpness: 10 },
    finish: {
      fade: 0.05,
      grain: 0.02,
      vignette: 0.14,
      splitTone: { shadow: [84, 54, 34], highlight: [255, 208, 130], strength: 0.18 },
    },
    swatch: 'linear-gradient(135deg, #7c4a1d 0%, #d4893b 55%, #f6cf8a 100%)',
  },
  {
    id: 'moody',
    name: 'Moody',
    tagline: 'Deep shadows, hushed rich color',
    adjustments: { exposure: -12, contrast: 24, warmth: -8, saturation: -18, sharpness: 16 },
    finish: {
      fade: 0.08,
      grain: 0.06,
      vignette: 0.36,
      splitTone: { shadow: [22, 28, 36], highlight: [195, 198, 206], strength: 0.16 },
    },
    swatch: 'linear-gradient(135deg, #13161c 0%, #2d343e 55%, #6a727e 100%)',
  },
];

export function getPresetById(id) {
  return STYLE_PRESETS.find((p) => p.id === id) || STYLE_PRESETS[0];
}
