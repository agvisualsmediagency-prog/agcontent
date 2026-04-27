# ContentOS — AI Content Strategy Engine

## What This Does
ContentOS takes your business info and generates a complete monthly Instagram content strategy using Claude AI — content pillars, 30-day calendar with full production briefs, hook bank, story strategy, competitor intel, and visual direction.

## Cost
Each strategy generation makes 5 API calls to Claude Sonnet 4.6.
Estimated cost: **$0.50–$1.00 per generation**.

---

## Deploy to Vercel (Recommended — 5 minutes)

### Step 1: Get an Anthropic API Key
1. Go to https://console.anthropic.com
2. Sign up or log in
3. Go to Settings → API Keys
4. Create a new key — copy it (starts with `sk-ant-`)
5. Add credit to your account ($5 minimum, enough for ~5-10 generations)

### Step 2: Push to GitHub
1. Create a new repo on GitHub (e.g., `contentos`)
2. Upload all files from this folder to the repo:
   ```
   contentos/
   ├── index.html
   ├── package.json
   ├── vite.config.js
   └── src/
       ├── main.jsx
       └── ContentOS.jsx
   ```

### Step 3: Deploy to Vercel
1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "New Project"
4. Import your `contentos` repo
5. Vercel auto-detects Vite — just click **Deploy**
6. Done. You get a URL like `contentos-abc123.vercel.app`

### Step 4: Use It
1. Open your Vercel URL
2. Click "Build My Strategy"
3. It will ask for your API key (first time only)
4. Paste your `sk-ant-...` key
5. Fill in business details → Generate
6. Use it unlimited times — you only pay per API call

---

## Run Locally (Alternative)

```bash
npm install
npm run dev
```

Opens at http://localhost:3000

---

## Notes
- API key is stored in your browser's localStorage — never sent anywhere except Anthropic
- Generated strategies are also saved in localStorage so they persist between sessions
- Each generation makes 5 sequential API calls with 1.5s delays between them
- Total generation time: ~60-90 seconds
- Works on mobile (responsive design)
