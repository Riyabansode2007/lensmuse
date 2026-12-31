# LensMuse — AI Photography Assistant

LensMuse is a calm, photo-first web app that helps everyday photographers critique, edit, and polish their images using a vision-capable AI model on a small Node.js backend and fast in-browser HTML5 Canvas editing.

---

## Features Included

- **Studio (`#studio`)**
  - Upload via **drag & drop**, **file picker**, or **mobile camera capture**.
  - **AI Photo Analysis**: 1–10 scores for *Lighting, Composition, Color, Sharpness, and Mood* with one-line reasons.
  - **Actionable Coaching**: Top 3 plain-language improvements explaining **what to fix now by editing** and **what to do differently when reshooting**.
  - **Non-Destructive Canvas Editor**: One-click Auto-Enhance, sliders for *Exposure, Contrast, Warmth, Saturation, and Sharpness*.
  - **Cropping with Composition Guides**: Free, `1:1`, `4:5`, `3:2`, `16:9` aspect ratios with *Rule of Thirds, Golden Ratio, Center Cross,* and *Diagonals*.
  - **Style Presets**: *Original, Clean Minimal, Cinematic, Film Grain, Golden Hour,* and *Moody*.
  - **Before/After Slider**: Mouse, touch, and keyboard accessible.
  - **High-Quality Export**: Full cropped resolution as `JPG` (95%) or lossless `PNG`.
- **Home (`#home`)**: Hero with interactive live Before/After preset demo, toolkit overview, and preset cards.
- **Trends (`#trends`)**: Current photography aesthetics loaded from an editable data file (`src/data/trends.js`) with a visible **Last updated** date.
- **About (`#about`)**: Mission, privacy-by-design explanation, tech overview, and FAQ.
- **Privacy First**: Full-resolution editing runs 100% locally in your browser. When you request an AI critique, a smaller preview copy is sent to the server in memory only and is **never stored**.

---

## Beginner-Friendly Guide: How to Run Locally

### 1. Install Node.js (one-time setup)
Download and install the **LTS** version of Node.js (version 18 or newer) from:
- https://nodejs.org

After installing, open a new terminal (PowerShell or Command Prompt) and confirm it works:
```bash
node -v
npm -v
```

### 2. Install project packages
Open a terminal inside this `lensmuse` folder and run:
```bash
npm install
```

### 3. Add your AI API key (kept secret on the server)
1. Get a Gemini API key from **Google AI Studio**: https://aistudio.google.com/apikey
2. Copy `.env.example` and rename the copy to `.env`:
   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env

   # macOS / Linux
   cp .env.example .env
   ```
3. Open `.env` in a text editor and paste your key:
   ```env
   GEMINI_API_KEY=AIzaSy...your-real-key...
   GEMINI_MODEL=gemini-3.5-flash-lite
   PORT=3001
   ```
> **Never share or commit `.env` to GitHub.** It is already listed in `.gitignore`.

*(Optional)* If you want to test the Studio **before** adding an API key, all editing, presets, cropping, and exporting still work! On the Analyze tab, click **Try Local Preview Critique (No API Key)** for a clearly labeled offline preview critique.

### 4. Start LensMuse
```bash
npm run dev
```
This starts both:
- Frontend (React + Vite): **http://localhost:5173**
- Backend (Node.js + Express): **http://localhost:3001**

Open **http://localhost:5173** in your browser and start editing!

---

## How to Refresh the Trends Page

Open `src/data/trends.js` in any editor:
1. Update `TRENDS_META.lastUpdated` (format: `'YYYY-MM-DD'`).
2. Edit existing aesthetics, color swatches, or editing recipes — or add a new object to `PHOTO_TRENDS`.
3. Put any new trend images inside `public/images/` and reference them like `'/images/my-new-trend.jpg'`.

Save the file and refresh your browser — the Trends page updates automatically.

---

## Beginner-Friendly Guide: How to Deploy Online

Because LensMuse's Express backend both handles `/api/analyze` **and** serves the built React app (`dist/`), you can deploy it as **one single web service** — simple and free to start.

### Option A: Deploy on Render (Recommended for Beginners)
1. Push this `lensmuse` folder to a **GitHub** repository (double-check that `.env` is **not** uploaded).
2. Create a free account at https://render.com.
3. Click **New + → Web Service** and connect your GitHub repository.
4. Use these exact settings:
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. Scroll to **Environment Variables** and add:
   - `GEMINI_API_KEY` → your Gemini API key
   - `GEMINI_MODEL` → `gemini-3.5-flash-lite`
6. Click **Create Web Service**. Render gives you a live HTTPS URL (for example, `https://lensmuse.onrender.com`) in about 2 minutes!

### Option B: Deploy on Railway
1. Push this folder to GitHub.
2. Sign in to https://railway.app → **New Project → Deploy from GitHub repo**.
3. Under **Variables**, add `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.5-flash-lite`.
4. Under **Settings**, set **Build Command** to `npm install && npm run build` and **Start Command** to `npm start`.
5. Click **Generate Domain** to get your live public URL.

### Quick Test Before Deploying
Run the exact production build locally to confirm everything works together:
```bash
npm run build
npm start
```
Then open **http://localhost:3001** in your browser.

---

## Project Structure

```text
lensmuse/
├── server/
│   ├── index.js          # Express API (/api/health, /api/analyze) + static dist hosting
│   └── analyze.js        # Gemini Vision REST integration & strict response validation
├── public/
│   ├── favicon.svg
│   └── images/           # Sample & trend photography assets
├── src/
│   ├── components/       # Navbar, Footer, UploadZone, BeforeAfterSlider, CropWorkspace, AnalysisPanel, EditorControls
│   ├── context/          # Dark/Light theme provider
│   ├── data/             # presets.js, trends.js (editable!), samples.js
│   ├── pages/            # StudioPage, HomePage, TrendsPage, AboutPage
│   ├── utils/            # imageEditor.js (Canvas engine) & api.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── package.json
└── vite.config.js
```
