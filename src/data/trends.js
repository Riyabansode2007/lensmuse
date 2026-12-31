/**
 * EDITABLE PHOTOGRAPHY TRENDS DATA
 * -------------------------------------------------------------------------
 * Update `LAST_UPDATED` and any item below to refresh the Trends page.
 * No database or backend changes required — edit this file and redeploy!
 * Each `presetId` links directly to a matching preset in `src/data/presets.js`.
 */

export const TRENDS_META = {
  lastUpdated: '2026-12-15',
  edition: 'Winter 2026 Edit',
  curatorNote:
    'Current visual culture is leaning away from hyper-processed perfection toward tactile warmth, honest grain, and unhurried natural light.',
};

export const TREND_CATEGORIES = ['All', 'Color', 'Light', 'Texture', 'Mood'];

export const PHOTO_TRENDS = [
  {
    id: 'quiet-editorial',
    title: 'Quiet Editorial Minimalism',
    category: 'Light',
    presetId: 'clean-minimal',
    image: '/images/trend-minimal.jpg',
    imageAlt: 'Sunlit minimalist travertine interior with ceramic vessel and soft botanical shadow',
    summary:
      'Calm negative space, crisp soft shadows, and muted stone palettes that let a single subject breathe.',
    whyNow:
      'After years of busy, saturated feeds, viewers pause longer on uncluttered frames that feel serene and intentional.',
    palette: ['#EAE6DE', '#C9C0B1', '#8A8377', '#3B3935'],
    recipe: ['Expose slightly bright (+6 to +12)', 'Lower saturation by 10–18%', 'Keep verticals straight with the thirds grid'],
    reshootTip:
      'Step back, remove clutter from the edges, and wait for directional side light from a window or doorway.',
  },
  {
    id: 'soft-analog-35mm',
    title: '35mm Warm Analog Nostalgia',
    category: 'Texture',
    presetId: 'film-grain',
    image: '/images/trend-film.jpg',
    imageAlt: 'Narrow alley at twilight with glowing cafe window and vintage bicycle on 35mm film look',
    summary:
      'Organic luminance grain, gently lifted blacks, and creamy amber highlights reminiscent of classic color negative stock.',
    whyNow:
      'Smartphone sharpening can feel clinical. Subtle film texture adds memory, softness, and human imperfection.',
    palette: ['#2B241E', '#7E644C', '#C4A076', '#EBD6B8'],
    recipe: ['Keep sharpness gentle', 'Add subtle warmth (+8 to +14)', 'Let shadows lift softly instead of crushing black'],
    reshootTip:
      'Embrace slight imperfection — candid mid-movement framing and warm practical lights like café lamps make it authentic.',
  },
  {
    id: 'blue-hour-cinema',
    title: 'Blue Hour Neo-Cinematic',
    category: 'Color',
    presetId: 'cinematic',
    image: '/images/trend-cinematic.jpg',
    imageAlt: 'Rain-slicked city crosswalk at blue hour with warm amber reflections',
    summary:
      'Deep slate-blue ambient shadows paired against glowing tungsten streetlights and rain-washed reflections.',
    whyNow:
      'Everyday night walks transform into movie stills with nothing more than wet pavement and balanced contrast.',
    palette: ['#0F1F29', '#254A5E', '#A86E3C', '#F2C17A'],
    recipe: ['Boost contrast (+16 to +24)', 'Cool the overall balance slightly', 'Crop to 16:9 for a widescreen frame'],
    reshootTip:
      'Shoot 15–30 minutes after sunset while the sky still holds rich blue color so shadows never turn muddy black.',
  },
  {
    id: 'honeyed-golden-hour',
    title: 'Unfiltered Golden Hour',
    category: 'Light',
    presetId: 'golden-hour',
    image: '/images/hero-cafe.jpg',
    imageAlt: 'Sunlit European outdoor cafe terrace with espresso and warm dappled shadows',
    summary:
      'Rich late-afternoon warmth that wraps skin, stone, and foliage in soft amber light without looking artificial.',
    whyNow:
      'Modern photographers are dialing back orange neon filters in favor of believable golden contrast and crisp texture.',
    palette: ['#4A321F', '#9E6838', '#DDA05B', '#F7D9A6'],
    recipe: ['Warmth +18 to +26', 'Add gentle contrast so sunlit edges pop', 'Avoid over-saturating yellows'],
    reshootTip:
      'Angle the camera 45–90 degrees across the low sun so shadows stretch across the scene instead of flattening it.',
  },
  {
    id: 'hushed-atmospheric',
    title: 'Hushed Atmospheric Mood',
    category: 'Mood',
    presetId: 'moody',
    image: '/images/sample-coast.jpg',
    imageAlt: 'Misty coastal cliffs overlooking calm ocean waves under soft twilight clouds',
    summary:
      'Restrained blues, rich midtone contrast, and quiet fog or overcast light that favors emotion over brightness.',
    whyNow:
      'Overcast days are no longer skipped — they produce soft, painterly tones ideal for landscapes and contemplative portraits.',
    palette: ['#181F26', '#3A4652', '#6F7D89', '#B9C3CA'],
    recipe: ['Lower exposure (-8 to -16)', 'Desaturate slightly (-12 to -20)', 'Sharpen natural textures like rock and water'],
    reshootTip:
      'Expose for the bright clouds or highlights to preserve atmospheric depth and keep the sky from blowing out.',
  },
];
