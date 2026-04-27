import { useState, useEffect, useCallback, useRef } from "react";

/*
 ╔══════════════════════════════════════════════════════════════╗
 ║  ContentOS v2 — AI Content Strategy Engine                  ║
 ║  4-Pass Pipeline: Research → Pillars → Calendar → Stories   ║
 ╚══════════════════════════════════════════════════════════════╝
*/

// ─── CONSTANTS ───────────────────────────────────────────────
const ONBOARD_STEPS = [
  { id: "business", label: "Business", num: "01" },
  { id: "context", label: "Context", num: "02" },
  { id: "brand", label: "Brand", num: "03" },
  { id: "production", label: "Production", num: "04" },
  { id: "references", label: "References", num: "05" },
  { id: "output", label: "Output", num: "06" },
];

const VIBES = ["Luxury","Bold","Minimal","Fun","Calm","Edgy","Warm","Party","Elegant","Raw","Nostalgic","Futuristic"];
const TONES = ["Educational","Entertaining","Aspirational","Storytelling","Behind-the-scenes","Provocative","Cinematic","Conversational"];
const GOALS = ["Awareness","Engagement","Conversions","Community"];
const PRICING_OPTS = ["Budget","Mid-range","Premium","Luxury"];
const PROD_LEVELS = [
  { id: "solo-phone", label: "Solo + iPhone", desc: "Just you and your phone" },
  { id: "solo-gear", label: "Solo + Gear", desc: "You with a camera, mic, lights" },
  { id: "small-team", label: "Small Team", desc: "2-3 people, some equipment" },
  { id: "full-prod", label: "Full Production", desc: "Videographer, editor, pro gear" },
];

const EMPTY_FORM = {
  businessName: "", industry: "", location: "", instagramHandle: "", websiteUrl: "",
  description: "", products: "", pricing: "Mid-range", usp: "",
  targetAudience: "", brandVibes: [], emotionalOutcome: "", contentTones: [],
  productionLevel: "solo-phone", currentContent: "", whatWorked: "", whatDidnt: "",
  competitors: "", inspirationAccounts: "", exampleLinks: "",
  postsPerMonth: 20, reelsPerMonth: 12, carouselsPerMonth: 4, staticPerMonth: 4,
  storiesPerWeek: 14, contentGoals: ["Awareness", "Engagement"],
};

const DASH_TABS = [
  { id: "pillars", icon: "◈", label: "Pillars" },
  { id: "calendar", icon: "▦", label: "Calendar" },
  { id: "posts", icon: "◧", label: "All Posts" },
  { id: "stories", icon: "◫", label: "Stories" },
  { id: "hooks", icon: "⚡", label: "Hook Bank" },
  { id: "visual", icon: "◑", label: "Visual Brief" },
  { id: "competitors", icon: "◉", label: "Intel" },
  { id: "export", icon: "↗", label: "Export" },
];

// ─── STYLES ──────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist+Mono:wght@400;500&display=swap');
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap');

:root {
  --bg: #111110; --bg2: #1a1a18; --bg3: #222220;
  --border: #2a2a28; --border2: #383835;
  --t1: #f5f2ed; --t2: #c8c4bc; --t3: #8a8680; --t4: #5c5955;
  --accent: #e8734a; --accent2: #f59e78; --accent-bg: rgba(232,115,74,0.1);
  --green: #5cb87a; --green-bg: rgba(92,184,122,0.08);
  --blue: #5b9fd4; --blue-bg: rgba(91,159,212,0.08);
  --yellow: #d4a84b; --yellow-bg: rgba(212,168,75,0.08);
  --red: #d45b5b; --red-bg: rgba(212,91,91,0.08);
  --ff-d: 'Instrument Serif', Georgia, serif;
  --ff-b: 'DM Sans', system-ui, sans-serif;
  --ff-m: 'Geist Mono', monospace;
  --r: 8px; --r2: 12px;
  --ease: cubic-bezier(0.4, 0, 0.2, 1);
}

* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: var(--ff-b); background: var(--bg); color: var(--t1); -webkit-font-smoothing: antialiased; }
::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }

.app { min-height: 100vh; display: flex; flex-direction: column; }

/* ═══ HEADER ═══ */
.hdr { display: flex; align-items: center; justify-content: space-between; padding: 14px 28px; border-bottom: 1px solid var(--border); background: rgba(17,17,16,0.9); backdrop-filter: blur(16px); position: sticky; top: 0; z-index: 100; }
.logo { display: flex; align-items: center; gap: 10px; }
.logo-icon { width: 30px; height: 30px; background: var(--accent); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; color: var(--bg); }
.logo-text { font-family: var(--ff-d); font-size: 20px; font-weight: 400; letter-spacing: -0.3px; }
.logo-v { font-family: var(--ff-m); font-size: 10px; color: var(--t4); margin-left: 4px; }
.hdr-actions { display: flex; gap: 8px; }

/* ═══ BUTTONS ═══ */
.btn { font-family: var(--ff-b); font-size: 12.5px; font-weight: 500; padding: 8px 16px; border-radius: var(--r); border: 1px solid var(--border); background: var(--bg2); color: var(--t2); cursor: pointer; transition: all 0.2s var(--ease); display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.btn:hover { border-color: var(--border2); background: var(--bg3); color: var(--t1); }
.btn-p { background: var(--t1); color: var(--bg); border-color: var(--t1); }
.btn-p:hover { background: var(--t2); }
.btn-a { background: var(--accent); color: white; border-color: var(--accent); }
.btn-a:hover { background: #d4663f; }
.btn-g { border: none; background: none; }
.btn-g:hover { background: var(--bg3); }
.btn-sm { padding: 5px 10px; font-size: 11px; }
.btn:disabled { opacity: 0.3; cursor: not-allowed; }

/* ═══ LANDING ═══ */
.land { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: calc(100vh - 56px); padding: 60px 24px; text-align: center; position: relative; overflow: hidden; }
.land::before { content: ''; position: absolute; top: -200px; left: 50%; transform: translateX(-50%); width: 600px; height: 600px; background: radial-gradient(circle, rgba(232,115,74,0.08) 0%, transparent 70%); pointer-events: none; }
.land-tag { font-family: var(--ff-m); font-size: 10.5px; text-transform: uppercase; letter-spacing: 2.5px; color: var(--accent); margin-bottom: 28px; opacity: 0; animation: fu 0.6s 0.1s var(--ease) forwards; }
.land h1 { font-family: var(--ff-d); font-size: clamp(38px,7vw,72px); font-weight: 400; line-height: 1.05; max-width: 680px; margin-bottom: 20px; letter-spacing: -1px; opacity: 0; animation: fu 0.6s 0.2s var(--ease) forwards; }
.land h1 em { font-style: italic; color: var(--accent); }
.land>p { font-size: 16px; color: var(--t3); max-width: 480px; line-height: 1.65; margin-bottom: 40px; opacity: 0; animation: fu 0.6s 0.3s var(--ease) forwards; }
.land-cta { opacity: 0; animation: fu 0.6s 0.4s var(--ease) forwards; }
.land-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: var(--r2); overflow: hidden; max-width: 800px; width: 100%; margin-top: 56px; opacity: 0; animation: fu 0.6s 0.5s var(--ease) forwards; }
.land-g-item { background: var(--bg); padding: 24px 20px; }
.land-g-item h4 { font-family: var(--ff-d); font-size: 15px; font-weight: 400; margin-bottom: 6px; }
.land-g-item p { font-size: 11.5px; color: var(--t4); line-height: 1.5; }

@keyframes fu { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }

/* ═══ ONBOARDING ═══ */
.onb { display: flex; min-height: calc(100vh - 56px); }
.onb-side { width: 240px; padding: 28px 20px; border-right: 1px solid var(--border); flex-shrink: 0; }
.onb-side h3 { font-family: var(--ff-m); font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: var(--t4); margin-bottom: 20px; }
.onb-steps { list-style: none; display: flex; flex-direction: column; gap: 2px; }
.onb-step { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: var(--r); font-size: 13px; color: var(--t4); cursor: pointer; transition: all 0.2s; }
.onb-step:hover { background: var(--bg2); color: var(--t3); }
.onb-step.act { background: var(--bg3); color: var(--t1); }
.onb-step.done { color: var(--green); }
.onb-step-num { font-family: var(--ff-m); font-size: 10px; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; border-radius: 6px; background: var(--bg3); flex-shrink: 0; }
.onb-step.act .onb-step-num { background: var(--accent-bg); color: var(--accent); }
.onb-step.done .onb-step-num { background: var(--green-bg); color: var(--green); }

.onb-main { flex: 1; padding: 36px 44px; max-width: 680px; overflow-y: auto; }
.onb-main h2 { font-family: var(--ff-d); font-size: 28px; font-weight: 400; margin-bottom: 6px; }
.onb-sub { font-size: 13.5px; color: var(--t4); margin-bottom: 28px; line-height: 1.5; }

.fg { margin-bottom: 20px; }
.fl { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: var(--t3); margin-bottom: 6px; }
.fi, .ft, .fs { width: 100%; padding: 9px 13px; border: 1px solid var(--border); border-radius: var(--r); font-family: var(--ff-b); font-size: 13.5px; background: var(--bg2); color: var(--t1); transition: border-color 0.2s; }
.fi:focus, .ft:focus, .fs:focus { outline: none; border-color: var(--accent); }
.ft { resize: vertical; min-height: 80px; line-height: 1.55; }
.fh { font-size: 11px; color: var(--t4); margin-top: 3px; }
.fr { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { padding: 6px 13px; border-radius: 20px; border: 1px solid var(--border); font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; user-select: none; color: var(--t3); }
.chip:hover { border-color: var(--border2); color: var(--t2); }
.chip.sel { background: var(--accent); color: white; border-color: var(--accent); }

.prod-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.prod-card { padding: 14px; border: 1px solid var(--border); border-radius: var(--r); cursor: pointer; transition: all 0.2s; }
.prod-card:hover { border-color: var(--border2); }
.prod-card.sel { border-color: var(--accent); background: var(--accent-bg); }
.prod-card h4 { font-size: 13px; font-weight: 600; margin-bottom: 3px; }
.prod-card p { font-size: 11px; color: var(--t4); }

.slider-row { display: flex; align-items: center; gap: 14px; }
.slider-val { font-family: var(--ff-m); font-size: 13px; min-width: 28px; text-align: center; color: var(--accent); }
input[type="range"] { flex: 1; height: 3px; -webkit-appearance: none; background: var(--border); border-radius: 2px; outline: none; }
input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--accent); cursor: pointer; border: 2px solid var(--bg); }

.onb-foot { display: flex; justify-content: space-between; margin-top: 36px; padding-top: 20px; border-top: 1px solid var(--border); }

/* ═══ GENERATING ═══ */
.gen { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: calc(100vh - 56px); text-align: center; padding: 40px; }
.gen-spin { width: 44px; height: 44px; border: 2px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.7s linear infinite; margin-bottom: 24px; }
@keyframes spin { to { transform: rotate(360deg); } }
.gen h2 { font-family: var(--ff-d); font-size: 24px; font-weight: 400; margin-bottom: 4px; }
.gen-stage { font-family: var(--ff-m); font-size: 11.5px; color: var(--t4); margin-top: 8px; }
.gen-bar { width: 280px; height: 2px; background: var(--border); border-radius: 1px; margin-top: 18px; overflow: hidden; }
.gen-bar-fill { height: 100%; background: var(--accent); border-radius: 1px; transition: width 0.6s var(--ease); }
.gen-passes { display: flex; gap: 24px; margin-top: 32px; }
.gen-pass { font-size: 11px; color: var(--t4); display: flex; align-items: center; gap: 6px; }
.gen-pass.active { color: var(--accent); }
.gen-pass.done { color: var(--green); }
.gen-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--border); }
.gen-pass.active .gen-dot { background: var(--accent); box-shadow: 0 0 8px var(--accent); }
.gen-pass.done .gen-dot { background: var(--green); }

/* ═══ DASHBOARD ═══ */
.dash { display: flex; min-height: calc(100vh - 56px); }
.dash-side { width: 200px; padding: 16px 12px; border-right: 1px solid var(--border); flex-shrink: 0; display: flex; flex-direction: column; gap: 2px; }
.dash-biz { font-family: var(--ff-d); font-size: 14px; padding: 8px 12px; margin-bottom: 8px; color: var(--t2); border-bottom: 1px solid var(--border); padding-bottom: 12px; }
.dn { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: var(--r); font-size: 12.5px; color: var(--t4); cursor: pointer; transition: all 0.15s; border: none; background: none; width: 100%; text-align: left; font-family: var(--ff-b); }
.dn:hover { background: var(--bg2); color: var(--t3); }
.dn.act { background: var(--bg3); color: var(--t1); }
.dn-icon { font-size: 11px; width: 20px; text-align: center; }

.dash-main { flex: 1; padding: 28px 36px; overflow-y: auto; }
.dh { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
.dh h1 { font-family: var(--ff-d); font-size: 26px; font-weight: 400; }
.dh p { font-size: 12.5px; color: var(--t4); margin-top: 3px; }

/* ═══ CARDS ═══ */
.card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); overflow: hidden; }
.card:hover { border-color: var(--border2); }
.card-h { padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
.card-h h3 { font-family: var(--ff-d); font-size: 15px; font-weight: 400; }
.card-b { padding: 18px; }
.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px,1fr)); gap: 12px; }

/* ═══ PILLAR CARDS ═══ */
.pillar { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 22px; position: relative; overflow: hidden; }
.pillar::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; }
.pillar:nth-child(1)::before { background: var(--accent); }
.pillar:nth-child(2)::before { background: var(--blue); }
.pillar:nth-child(3)::before { background: var(--green); }
.pillar:nth-child(4)::before { background: var(--yellow); }
.pillar:nth-child(5)::before { background: var(--red); }
.pillar:nth-child(6)::before { background: var(--t3); }
.pillar-num { font-family: var(--ff-m); font-size: 10px; color: var(--t4); margin-bottom: 8px; }
.pillar h3 { font-family: var(--ff-d); font-size: 18px; font-weight: 400; margin-bottom: 8px; }
.pillar p { font-size: 12.5px; color: var(--t3); line-height: 1.6; margin-bottom: 12px; }
.pillar-meta { display: flex; gap: 8px; flex-wrap: wrap; }
.pillar-tag { font-size: 10px; padding: 3px 8px; border-radius: 4px; background: var(--bg3); color: var(--t3); font-weight: 500; }

/* ═══ CALENDAR ═══ */
.cal-grid { display: grid; grid-template-columns: repeat(7,1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: var(--r2); overflow: hidden; }
.cal-hd { background: var(--bg3); padding: 8px; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; text-align: center; color: var(--t4); }
.cal-d { background: var(--bg); padding: 8px; min-height: 90px; cursor: pointer; transition: background 0.15s; position: relative; }
.cal-d:hover { background: var(--bg2); }
.cal-d-n { font-family: var(--ff-m); font-size: 10px; color: var(--t4); margin-bottom: 5px; }
.cal-d-empty { background: var(--bg); opacity: 0.3; }
.tag { font-size: 9px; font-weight: 600; padding: 2px 6px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.3px; display: inline-block; }
.tag-reel { background: var(--red-bg); color: var(--red); }
.tag-carousel { background: var(--blue-bg); color: var(--blue); }
.tag-static { background: var(--green-bg); color: var(--green); }
.tag-story { background: var(--yellow-bg); color: var(--yellow); }
.tag-rest { background: var(--bg3); color: var(--t4); }
.cal-title { font-size: 10.5px; color: var(--t2); line-height: 1.3; margin-top: 3px; }
.cal-week-label { grid-column: 1 / -1; padding: 10px 14px; background: var(--bg2); font-family: var(--ff-m); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: var(--accent); }

/* ═══ POST DETAIL MODAL ═══ */
.modal-ov { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: flex-start; justify-content: center; z-index: 200; backdrop-filter: blur(6px); padding-top: 5vh; overflow-y: auto; }
.modal { background: var(--bg); border: 1px solid var(--border); border-radius: 16px; width: 92%; max-width: 680px; margin-bottom: 5vh; }
.modal-hdr { padding: 18px 22px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
.modal-hdr h2 { font-family: var(--ff-d); font-size: 20px; font-weight: 400; }
.modal-x { width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg2); cursor: pointer; font-size: 13px; display: flex; align-items: center; justify-content: center; color: var(--t3); transition: all 0.15s; }
.modal-x:hover { background: var(--bg3); color: var(--t1); }
.modal-body { padding: 22px; }

.ps { margin-bottom: 22px; }
.ps-label { font-family: var(--ff-m); font-size: 9.5px; font-weight: 500; text-transform: uppercase; letter-spacing: 1.2px; color: var(--accent); margin-bottom: 6px; }
.ps-content { font-size: 13.5px; line-height: 1.7; color: var(--t2); white-space: pre-wrap; }
.ps-caption { font-size: 13px; line-height: 1.7; color: var(--t2); white-space: pre-wrap; background: var(--bg2); padding: 16px; border-radius: var(--r); border-left: 3px solid var(--accent); }
.hashtags { display: flex; flex-wrap: wrap; gap: 5px; }
.ht { font-family: var(--ff-m); font-size: 11px; background: var(--bg3); padding: 3px 8px; border-radius: 4px; color: var(--blue); }
.post-meta { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }

/* ═══ HOOK BANK ═══ */
.hook-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r); padding: 16px; }
.hook-card:hover { border-color: var(--border2); }
.hook-text { font-family: var(--ff-d); font-size: 16px; font-weight: 400; line-height: 1.4; margin-bottom: 10px; font-style: italic; }
.hook-meta { font-size: 10.5px; color: var(--t4); display: flex; gap: 12px; }

/* ═══ VISUAL BRIEF ═══ */
.vb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.vb-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; }
.vb-card h4 { font-family: var(--ff-d); font-size: 15px; font-weight: 400; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }
.vb-list { list-style: none; display: flex; flex-direction: column; gap: 6px; }
.vb-list li { font-size: 12.5px; color: var(--t3); line-height: 1.5; padding-left: 16px; position: relative; }
.vb-list li::before { content: '→'; position: absolute; left: 0; color: var(--accent); font-size: 11px; }

/* ═══ COMPETITOR ═══ */
.comp-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; }
.comp-card h4 { font-family: var(--ff-d); font-size: 16px; font-weight: 400; margin-bottom: 3px; }
.comp-followers { font-family: var(--ff-m); font-size: 11px; color: var(--t4); margin-bottom: 12px; }
.comp-row { margin-bottom: 10px; }
.comp-row-label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 3px; }
.comp-row-label.str { color: var(--green); }
.comp-row-label.weak { color: var(--accent); }
.comp-row-label.viral { color: var(--blue); }
.comp-row p { font-size: 12.5px; color: var(--t3); line-height: 1.5; }

/* ═══ EXPORT ═══ */
.export-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; max-width: 500px; }
.export-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 24px; cursor: pointer; transition: all 0.2s; text-align: center; }
.export-card:hover { border-color: var(--accent); background: var(--accent-bg); }
.export-card h3 { font-family: var(--ff-d); font-size: 18px; font-weight: 400; margin-bottom: 6px; }
.export-card p { font-size: 11.5px; color: var(--t4); }

/* ═══ TABS ═══ */
.tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
.tab { padding: 8px 18px; font-size: 12px; font-weight: 500; color: var(--t4); border: none; background: none; cursor: pointer; border-bottom: 2px solid transparent; font-family: var(--ff-b); transition: all 0.15s; }
.tab:hover { color: var(--t2); }
.tab.act { color: var(--t1); border-bottom-color: var(--accent); }

/* ═══ REGEN BUTTON ═══ */
.regen { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--accent); cursor: pointer; border: none; background: none; font-family: var(--ff-b); padding: 4px 8px; border-radius: 4px; transition: background 0.15s; }
.regen:hover { background: var(--accent-bg); }

/* ═══ RESPONSIVE ═══ */
@media (max-width: 768px) {
  .onb-side, .dash-side { display: none; }
  .onb-main { padding: 20px 16px; }
  .dash-main { padding: 16px 14px; }
  .fr, .prod-cards, .vb-grid, .export-opts { grid-template-columns: 1fr; }
  .land-grid { grid-template-columns: 1fr 1fr; }
  .cal-d { min-height: 60px; padding: 5px; }
  .gen-passes { flex-wrap: wrap; justify-content: center; }
}
`;

// ─── BUSINESS CONTEXT BLOCK ─────────────────────────────────
function bCtx(f) {
  return `BUSINESS: ${f.businessName}
INDUSTRY: ${f.industry}
LOCATION: ${f.location}
INSTAGRAM: @${f.instagramHandle}
WEBSITE: ${f.websiteUrl || 'N/A'}
DESCRIPTION: ${f.description}
PRODUCTS/SERVICES: ${f.products}
PRICING: ${f.pricing}
USP: ${f.usp}
TARGET AUDIENCE: ${f.targetAudience}
BRAND VIBES: ${f.brandVibes.join(", ")}
EMOTIONAL OUTCOME: ${f.emotionalOutcome}
CONTENT TONES: ${f.contentTones.join(", ")}
PRODUCTION LEVEL: ${f.productionLevel}
CURRENT CONTENT TRIED: ${f.currentContent || 'Starting fresh'}
WHAT WORKED: ${f.whatWorked || 'Unknown'}
WHAT DIDNT WORK: ${f.whatDidnt || 'Unknown'}
COMPETITORS: ${f.competitors || 'None specified'}
INSPIRATION: ${f.inspirationAccounts || 'None specified'}
GOALS: ${f.contentGoals.join(", ")}
POSTS/MONTH: ${f.postsPerMonth} (${f.reelsPerMonth} Reels, ${f.carouselsPerMonth} Carousels, ${f.staticPerMonth} Static)
STORIES/WEEK: ${f.storiesPerWeek}`;
}

// ─── PASS 1: COMPETITOR RESEARCH (uses web search) ──────────
function buildPass1(f) {
  return `You are an elite Instagram growth strategist. Research and analyze competitors in this niche.

${bCtx(f)}

Using your knowledge of the Instagram landscape, identify the TOP 5 accounts in the "${f.industry}" niche in the United States (prioritize ${f.location} area if relevant). For each, analyze their strategy.

RESPOND ONLY WITH VALID JSON. No markdown, no code fences, no extra text:

{"competitors":[{"handle":"@realhandle","estimatedFollowers":"150K","engagementRate":"3.2%","strength":"what they do exceptionally well","weakness":"gap or opportunity they miss","topViralFormat":"their most repeated viral format","bestHook":"example of their strongest hook style","postingFrequency":"how often they post","visualStyle":"description of their visual aesthetic"}],"nicheInsights":{"trendingFormats":["format with description","format with description","format with description","format with description","format with description"],"saturatedFormats":["formats that are overused and to avoid"],"opportunityGaps":["specific gaps no one is filling","specific underserved content angle","specific format nobody in this niche uses"],"peakEngagementTimes":["day and time insights"],"hashtagStrategy":{"primary":["5 high-reach hashtags"],"secondary":["5 medium hashtags"],"niche":["5 small targeted hashtags"]}},"marketPosition":"2-3 sentence analysis of where ${f.businessName} sits in this competitive landscape and the single biggest opportunity"}`;
}

// ─── PASS 2: CONTENT PILLARS ────────────────────────────────
function buildPass2(f, competitorData) {
  return `You are an elite content strategist. Based on this business and competitive research, define the content pillar system.

${bCtx(f)}

COMPETITIVE RESEARCH FINDINGS:
${JSON.stringify(competitorData, null, 0)}

Create 5 content pillars that form the foundation of a month-long strategy. Each pillar must be specific to ${f.businessName} — no generic pillars like "Educational Content". Think like a creative director at a top agency.

RESPOND ONLY WITH VALID JSON. No markdown, no code fences:

{"pillars":[{"name":"Specific Pillar Name","purpose":"what this pillar achieves","percentage":25,"formats":["Reel","Carousel"],"exampleTopics":["topic 1","topic 2","topic 3"],"emotionalTrigger":"emotion this triggers","contentAngle":"unique angle vs competitors"}],"monthlyArc":{"week1":{"theme":"Theme","focus":"focus","pillarMix":["P1","P2"]},"week2":{"theme":"t","focus":"f","pillarMix":["P1","P2"]},"week3":{"theme":"t","focus":"f","pillarMix":["P1","P2"]},"week4":{"theme":"t","focus":"f","pillarMix":["P1","P2"]}},"hookBank":[{"hook":"exact hook text","format":"Reel","category":"curiosity","pillar":"pillar name"}],"visualDirection":{"lighting":["tip1","tip2","tip3"],"cameraWork":["dir1","dir2","dir3"],"angles":["a1","a2","a3"],"colorPalette":["colors matching brand"],"editingStyle":["edit1","edit2","edit3"],"moodReferences":["ref1","ref2"],"thumbnailStrategy":["tip1"]}}

Generate 5 pillars, 4 weekly arcs, 20 hooks in the hookBank array (each with unique hook/format/category/pillar), and complete visualDirection. Make every hook scroll-stopping. Production level is ${f.productionLevel}.`;
}

// ─── PASS 3: CALENDAR (first half, days 1-15) ───────────────
function buildPass3(f, pillars, half) {
  const start = half === 1 ? 1 : 16;
  const end = half === 1 ? 15 : 30;
  const weekStart = half === 1 ? 1 : 3;

  return `You are an elite Instagram content strategist. Generate the content calendar for days ${start}-${end}.

${bCtx(f)}

CONTENT PILLARS:
${JSON.stringify(pillars.pillars, null, 0)}

MONTHLY ARC: ${half === 1 ? 'Week 1 = ' + pillars.monthlyArc.week1.theme + ' (focus: ' + pillars.monthlyArc.week1.focus + '), Week 2 = ' + pillars.monthlyArc.week2.theme + ' (focus: ' + pillars.monthlyArc.week2.focus + ')' : 'Week 3 = ' + pillars.monthlyArc.week3.theme + ' (focus: ' + pillars.monthlyArc.week3.focus + '), Week 4 = ' + pillars.monthlyArc.week4.theme + ' (focus: ' + pillars.monthlyArc.week4.focus + ')'}

RESPOND ONLY WITH A VALID JSON ARRAY. No markdown, no code fences:

Each element:
{"day":${start},"type":"Reel","pillar":"Pillar Name","theme":"short theme","goal":"Awareness","post":{"hook":"scroll-stopping hook under 15 words","altHooks":["alternative hook 1","alternative hook 2"],"concept":"what happens in the content in 2-3 sentences","shotList":["Shot 1: WIDE — 2 sec — Establishing shot of X with natural light from window","Shot 2: CLOSE-UP — 3 sec — Hands doing X, camera slowly pulls back","Shot 3: MEDIUM — 2 sec — Face reaction, direct eye contact with camera","Shot 4: B-ROLL — 2 sec — Detail shot of product/result","Shot 5: CLOSE-UP — 3 sec — Final reveal or transformation"],"caption":"Hook line that stops the scroll\\n\\nBody paragraph 1 with value or story (2-3 sentences)\\n\\nBody paragraph 2 with insight or emotion\\n\\n👉 Clear CTA here\\n\\n.\\n.\\n.","cta":"specific call to action","hashtags":["tag1","tag2","tag3","tag4","tag5","tag6","tag7","tag8"],"audio":"trending sound name OR voiceover direction OR text overlay","textOverlays":["text that appears on screen at key moments"],"thumbnailConcept":"what the thumbnail/cover should show","editingNotes":"cuts, transitions, speed, text timing"}}

Rules:
- Days ${start} to ${end} only.
- Use approximately ${Math.round(f.reelsPerMonth / 2)} Reels, ${Math.round(f.carouselsPerMonth / 2)} Carousels, ${Math.round(f.staticPerMonth / 2)} Static for this half.
- Rest days: {"day":N,"type":"Rest","pillar":"—","theme":"Rest day","goal":"—"}
- Every caption MUST use the format: Hook line + blank line + body + blank line + CTA + dots + hashtags. Use \\n for line breaks.
- Shot lists must have 4-6 specific shots with ANGLE, DURATION, and DESCRIPTION.
- Alt hooks must be meaningfully different approaches (curiosity vs controversy vs POV).
- Production level: ${f.productionLevel}. Tailor all filming directions to this.
- Make EVERY post hyper-specific to ${f.businessName}. Zero generic content.`;
}

// ─── PASS 4: STORIES ────────────────────────────────────────
function buildPass4(f, pillars) {
  return `You are an Instagram Stories strategist. Create the story strategy for this brand.

${bCtx(f)}

PILLARS: ${pillars.pillars.map(p => p.name).join(", ")}

RESPOND ONLY WITH VALID JSON. No markdown:

{"weeklyStoryArcs":[{"week":1,"theme":"Week Theme","dailyStories":{"Monday":{"type":"Poll/Quiz/BTS/Product/Testimonial/Tutorial","concept":"specific idea","engagementTactic":"tactic","stickers":["poll","question"]},"Tuesday":{"type":"t","concept":"c","engagementTactic":"e","stickers":["s"]},"Wednesday":{"type":"t","concept":"c","engagementTactic":"e","stickers":["s"]},"Thursday":{"type":"t","concept":"c","engagementTactic":"e","stickers":["s"]},"Friday":{"type":"t","concept":"c","engagementTactic":"e","stickers":["s"]},"Saturday":{"type":"t","concept":"c","engagementTactic":"e","stickers":["s"]},"Sunday":{"type":"t","concept":"c","engagementTactic":"e","stickers":["s"]}}}],"highlightCovers":[{"name":"Name","description":"what goes here","iconEmoji":"emoji"}],"storyFormulas":["reusable format 1","format 2","format 3"]}

Generate 4 weekly arcs (week 1-4) with all 7 days each, 5 highlight covers, 5 story formulas. Every story must be hyper-specific to ${f.businessName}.`;
}

// ─── REGEN SINGLE POST ──────────────────────────────────────
function buildRegenPrompt(f, post, instruction) {
  return `You are an elite Instagram content strategist. Regenerate this single post with the following instruction: "${instruction}"

BUSINESS CONTEXT:
${bCtx(f)}

CURRENT POST (Day ${post.day}, ${post.type}):
${JSON.stringify(post, null, 0)}

Generate an improved version. RESPOND ONLY WITH VALID JSON matching the exact same schema as the input post object. Include the day, type, pillar, theme, goal, and full post object with hook, altHooks, concept, shotList, caption (formatted with \\n line breaks), cta, hashtags, audio, textOverlays, thumbnailConcept, editingNotes.

Make it more viral, more specific, more scroll-stopping. Production level: ${f.productionLevel}.`;
}

// ─── JSON REPAIR ────────────────────────────────────────────
function fixJSON(str) {
  let s = str.replace(/```json|```/g, "").trim();
  try { return JSON.parse(s); } catch {}
  let ob = 0, oq = 0, ins = false, esc = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (esc) { esc = false; continue; }
    if (c === "\\") { esc = true; continue; }
    if (c === '"') { ins = !ins; continue; }
    if (ins) continue;
    if (c === "{") ob++; if (c === "}") ob--;
    if (c === "[") oq++; if (c === "]") oq--;
  }
  if (ins) s += '"';
  s = s.replace(/,\s*"[^"]*"?\s*:?\s*"?[^"]*$/, "");
  s = s.replace(/,\s*\{[^}]*$/, "");
  s = s.replace(/,\s*$/, "");
  ob = 0; oq = 0; ins = false; esc = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (esc) { esc = false; continue; }
    if (c === "\\") { esc = true; continue; }
    if (c === '"') { ins = !ins; continue; }
    if (ins) continue;
    if (c === "{") ob++; if (c === "}") ob--;
    if (c === "[") oq++; if (c === "]") oq--;
  }
  for (let i = 0; i < oq; i++) s += "]";
  for (let i = 0; i < ob; i++) s += "}";
  try { return JSON.parse(s); } catch (e) { throw new Error("Failed to parse AI response. Please try again."); }
}

// ─── DELAY HELPER ───────────────────────────────────────────
const wait = (ms) => new Promise(r => setTimeout(r, ms));

// ─── API CALL WITH RETRIES ──────────────────────────────────
async function callAI(prompt, apiKey, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[ContentOS] Retry attempt ${attempt}...`);
        await wait(2000 * attempt); // 2s, 4s backoff
      }
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 12000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error(`[ContentOS] API ${res.status}:`, errText.slice(0, 200));
        if (res.status >= 500 && attempt < retries) continue; // retry on 5xx
        throw new Error(`API error ${res.status}. ${res.status >= 500 ? "Server is busy — please wait a moment and try again." : errText.slice(0, 150)}`);
      }
      const data = await res.json();
      console.log("[ContentOS] API OK, stop_reason:", data.stop_reason, "blocks:", data.content?.length);
      const text = (data.content || [])
        .filter(b => b.type === "text" && b.text)
        .map(b => b.text)
        .join("\n");
      if (!text.trim()) {
        if (attempt < retries) continue;
        throw new Error("AI returned empty response.");
      }
      return text;
    } catch (e) {
      if (attempt === retries) throw e;
      if (e.message?.includes("fetch")) {
        console.log("[ContentOS] Network error, retrying...");
        continue;
      }
      throw e;
    }
  }
}

// ─── EXTRACT JSON from text that may have preamble/postamble ─
function extractJSON(raw) {
  console.log("[ContentOS] Raw response length:", raw.length, "preview:", raw.slice(0, 120));
  let s = raw.replace(/```json|```/g, "").trim();

  // 1. Try parsing as-is
  try { return JSON.parse(s); } catch {}

  // 2. Find first { or [ and last } or ]
  const firstBrace = s.indexOf("{");
  const firstBracket = s.indexOf("[");
  let start = -1;
  if (firstBrace === -1 && firstBracket === -1) {
    console.error("[ContentOS] No JSON delimiters found in response:", s.slice(0, 500));
    throw new Error("No JSON found in AI response. Please try again.");
  }
  if (firstBrace === -1) start = firstBracket;
  else if (firstBracket === -1) start = firstBrace;
  else start = Math.min(firstBrace, firstBracket);

  // Determine if we're looking for an object or array
  const isArray = s[start] === "[";
  const closeChar = isArray ? "]" : "}";
  const lastClose = s.lastIndexOf(closeChar);

  if (lastClose > start) {
    const candidate = s.slice(start, lastClose + 1);
    try { return JSON.parse(candidate); } catch {}
  }

  // 3. Fall through to repair
  const jsonPart = s.slice(start);
  return fixJSON(jsonPart);
}

// ─── 4-PASS GENERATION ─────────────────────────────────────
async function generate4Pass(form, apiKey, onStage, onPass) {
  // Pass 1: Competitor Research
  onPass(1); onStage("Researching competitors in " + form.industry + "...");
  const p1Text = await callAI(buildPass1(form), apiKey);
  const competitors = extractJSON(p1Text);
  console.log("[ContentOS] Pass 1 done, competitors:", competitors?.competitors?.length);

  await wait(1500); // breathing room between passes

  // Pass 2: Content Pillars + Hook Bank + Visual Direction
  onPass(2); onStage("Building content pillars & hook bank...");
  const p2Text = await callAI(buildPass2(form, competitors), apiKey);
  const pillars = extractJSON(p2Text);
  console.log("[ContentOS] Pass 2 done, pillars:", pillars?.pillars?.length, "hooks:", pillars?.hookBank?.length);

  await wait(1500);

  // Pass 3a: Calendar Days 1-15
  onPass(3); onStage("Generating calendar (days 1–15)...");
  const p3aText = await callAI(buildPass3(form, pillars, 1), apiKey);
  const cal1 = extractJSON(p3aText);
  console.log("[ContentOS] Pass 3a done, days:", (Array.isArray(cal1) ? cal1 : cal1?.calendar || []).length);

  await wait(1500);

  // Pass 3b: Calendar Days 16-30
  onStage("Generating calendar (days 16–30)...");
  const p3bText = await callAI(buildPass3(form, pillars, 2), apiKey);
  const cal2 = extractJSON(p3bText);
  console.log("[ContentOS] Pass 3b done, days:", (Array.isArray(cal2) ? cal2 : cal2?.calendar || []).length);

  await wait(1500);

  // Pass 4: Story Strategy
  onPass(4); onStage("Crafting story strategy...");
  const p4Text = await callAI(buildPass4(form, pillars), apiKey);
  const stories = extractJSON(p4Text);

  // Assemble
  onStage("Assembling final strategy...");
  const calA = Array.isArray(cal1) ? cal1 : (cal1.calendar || []);
  const calB = Array.isArray(cal2) ? cal2 : (cal2.calendar || []);
  let calendar = [...calA, ...calB];
  const existing = new Set(calendar.map(d => d.day));
  for (let d = 1; d <= 30; d++) {
    if (!existing.has(d)) calendar.push({ day: d, type: "Rest", pillar: "—", theme: "Rest day", goal: "—" });
  }
  calendar.sort((a, b) => a.day - b.day);

  return {
    competitors,
    pillars: pillars.pillars || [],
    monthlyArc: pillars.monthlyArc || {},
    hookBank: pillars.hookBank || [],
    visualDirection: pillars.visualDirection || {},
    calendar,
    stories,
    marketPosition: competitors.marketPosition || "",
    nicheInsights: competitors.nicheInsights || {},
  };
}

// ─── EXPORT HELPERS ─────────────────────────────────────────
function exportCSV(strategy, form) {
  const rows = [["Day","Type","Pillar","Theme","Goal","Hook","Caption","CTA","Hashtags","Filming Notes","Audio"]];
  (strategy.calendar || []).forEach(d => {
    if (d.type === "Rest") { rows.push([d.day,"Rest","—","Rest","—","","","","","",""]); return; }
    const p = d.post || {};
    rows.push([
      d.day, d.type, d.pillar || "", d.theme, d.goal,
      (p.hook || "").replace(/"/g, '""'),
      (p.caption || "").replace(/"/g, '""').replace(/\n/g, " | "),
      (p.cta || "").replace(/"/g, '""'),
      (p.hashtags || []).map(h => "#" + h).join(" "),
      (p.shotList || []).join(" → "),
      p.audio || "",
    ]);
  });
  const csv = rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${form.businessName.replace(/\s+/g, "_")}_ContentOS.csv`; a.click();
  URL.revokeObjectURL(url);
}

function exportText(strategy, form) {
  let txt = `═══════════════════════════════════════\n`;
  txt += `CONTENTOS STRATEGY — ${form.businessName.toUpperCase()}\n`;
  txt += `@${form.instagramHandle} | ${form.industry} | ${form.location}\n`;
  txt += `═══════════════════════════════════════\n\n`;
  txt += `MARKET POSITION\n${strategy.marketPosition}\n\n`;
  txt += `CONTENT PILLARS\n${"─".repeat(40)}\n`;
  (strategy.pillars || []).forEach((p, i) => {
    txt += `\n${i + 1}. ${p.name}\n   Purpose: ${p.purpose}\n   Angle: ${p.contentAngle}\n   Formats: ${(p.formats || []).join(", ")}\n`;
  });
  txt += `\n\nMONTHLY CONTENT CALENDAR\n${"─".repeat(40)}\n`;
  (strategy.calendar || []).forEach(d => {
    if (d.type === "Rest") { txt += `\nDAY ${d.day} — REST\n`; return; }
    const p = d.post || {};
    txt += `\n${"═".repeat(40)}\nDAY ${d.day} — ${d.type.toUpperCase()} — ${d.theme}\nPillar: ${d.pillar} | Goal: ${d.goal}\n${"─".repeat(40)}\n`;
    txt += `\nHOOK: ${p.hook}\n`;
    if (p.altHooks?.length) txt += `ALT HOOKS:\n${p.altHooks.map((h, i) => `  ${i + 1}. ${h}`).join("\n")}\n`;
    txt += `\nCONCEPT: ${p.concept}\n`;
    if (p.shotList?.length) txt += `\nSHOT LIST:\n${p.shotList.map((s, i) => `  ${i + 1}. ${s}`).join("\n")}\n`;
    txt += `\nCAPTION:\n${p.caption}\n`;
    txt += `\nCTA: ${p.cta}\n`;
    txt += `AUDIO: ${p.audio || "N/A"}\n`;
    if (p.hashtags?.length) txt += `HASHTAGS: ${p.hashtags.map(h => "#" + h).join(" ")}\n`;
    if (p.thumbnailConcept) txt += `THUMBNAIL: ${p.thumbnailConcept}\n`;
    if (p.editingNotes) txt += `EDITING: ${p.editingNotes}\n`;
  });
  const blob = new Blob([txt], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${form.businessName.replace(/\s+/g, "_")}_ContentOS.txt`; a.click();
  URL.revokeObjectURL(url);
}

// ─── COMPONENTS ─────────────────────────────────────────────

function Header({ view, onNew, onBack }) {
  return (
    <header className="hdr">
      <div className="logo">
        <div className="logo-icon">C</div>
        <span className="logo-text">ContentOS</span>
        <span className="logo-v">v2</span>
      </div>
      <div className="hdr-actions">
        {view === "dashboard" && <button className="btn btn-p" onClick={onNew}>+ New Strategy</button>}
        {(view === "onboarding" || view === "detail") && <button className="btn btn-g" onClick={onBack}>← Back</button>}
      </div>
    </header>
  );
}

function Landing({ onStart }) {
  return (
    <div className="land">
      <div className="land-tag">4-Pass AI Engine · Competitor Intel · Production Briefs</div>
      <h1>Content strategy,<br /><em>engineered.</em></h1>
      <p>ContentOS researches your competitors, builds content pillars, generates production-ready briefs with shot lists, and exports everything — in one pipeline.</p>
      <div className="land-cta"><button className="btn btn-a" style={{ padding: "12px 32px", fontSize: 14 }} onClick={onStart}>Build My Strategy →</button></div>
      <div className="land-grid">
        {[
          { h: "Competitor Intel", p: "Real niche research, not guesses" },
          { h: "Content Pillars", p: "Strategic framework before calendar" },
          { h: "Production Briefs", p: "Shot lists, audio, thumbnails per post" },
          { h: "Hook Bank", p: "20+ scroll-stopping hooks with A/B variants" },
        ].map(f => (
          <div className="land-g-item" key={f.h}><h4>{f.h}</h4><p>{f.p}</p></div>
        ))}
      </div>
    </div>
  );
}

function Onboarding({ form, setForm, onGenerate }) {
  const [step, setStep] = useState(0);
  const u = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const tog = (k, v) => setForm(p => ({ ...p, [k]: p[k].includes(v) ? p[k].filter(x => x !== v) : [...p[k], v] }));

  const ok = () => {
    if (step === 0) return form.businessName && form.industry && form.instagramHandle;
    if (step === 1) return form.description;
    if (step === 2) return form.brandVibes.length > 0;
    return true;
  };

  const steps = [
    // 0: Business
    <>
      <h2>Business Details</h2>
      <p className="onb-sub">The foundation. Tell us exactly what your business is.</p>
      <div className="fg"><label className="fl">Business Name *</label><input className="fi" value={form.businessName} onChange={e => u("businessName", e.target.value)} placeholder="e.g., La Pura Vida" /></div>
      <div className="fr">
        <div className="fg"><label className="fl">Industry / Niche *</label><input className="fi" value={form.industry} onChange={e => u("industry", e.target.value)} placeholder="e.g., Latin cocktail bar, premium cleaning" /></div>
        <div className="fg"><label className="fl">Location</label><input className="fi" value={form.location} onChange={e => u("location", e.target.value)} placeholder="e.g., Atlanta, GA" /></div>
      </div>
      <div className="fr">
        <div className="fg"><label className="fl">Instagram Handle *</label><input className="fi" value={form.instagramHandle} onChange={e => u("instagramHandle", e.target.value.replace("@", ""))} placeholder="yourhandle" /></div>
        <div className="fg"><label className="fl">Website URL</label><input className="fi" value={form.websiteUrl} onChange={e => u("websiteUrl", e.target.value)} placeholder="https://..." /></div>
      </div>
    </>,
    // 1: Context
    <>
      <h2>Business Context</h2>
      <p className="onb-sub">The more detail you give, the more specific every post will be.</p>
      <div className="fg"><label className="fl">What does your business do? *</label><textarea className="ft" value={form.description} onChange={e => u("description", e.target.value)} placeholder="Describe everything — what you do, who you serve, what makes people choose you..." rows={4} /></div>
      <div className="fg"><label className="fl">Products / Services</label><textarea className="ft" value={form.products} onChange={e => u("products", e.target.value)} placeholder="List your main offerings with details" rows={3} /></div>
      <div className="fr">
        <div className="fg"><label className="fl">Pricing Position</label><select className="fs" value={form.pricing} onChange={e => u("pricing", e.target.value)}>{PRICING_OPTS.map(p => <option key={p}>{p}</option>)}</select></div>
        <div className="fg"><label className="fl">USP</label><input className="fi" value={form.usp} onChange={e => u("usp", e.target.value)} placeholder="What makes you the obvious choice?" /></div>
      </div>
    </>,
    // 2: Brand
    <>
      <h2>Brand Identity</h2>
      <p className="onb-sub">Define the personality that shows up in every piece of content.</p>
      <div className="fg"><label className="fl">Target Audience</label><textarea className="ft" value={form.targetAudience} onChange={e => u("targetAudience", e.target.value)} placeholder="Age, lifestyle, income, interests, what they care about..." rows={3} /></div>
      <div className="fg"><label className="fl">Brand Vibe *</label><div className="chips">{VIBES.map(v => <span key={v} className={`chip ${form.brandVibes.includes(v) ? "sel" : ""}`} onClick={() => tog("brandVibes", v)}>{v}</span>)}</div></div>
      <div className="fg"><label className="fl">Emotional Outcome</label><input className="fi" value={form.emotionalOutcome} onChange={e => u("emotionalOutcome", e.target.value)} placeholder="What should people FEEL when they see your content?" /></div>
      <div className="fg"><label className="fl">Content Tone</label><div className="chips">{TONES.map(t => <span key={t} className={`chip ${form.contentTones.includes(t) ? "sel" : ""}`} onClick={() => tog("contentTones", t)}>{t}</span>)}</div></div>
    </>,
    // 3: Production
    <>
      <h2>Production Capacity</h2>
      <p className="onb-sub">This shapes every filming instruction and shot list we generate.</p>
      <div className="fg">
        <label className="fl">Your Setup</label>
        <div className="prod-cards">
          {PROD_LEVELS.map(pl => (
            <div key={pl.id} className={`prod-card ${form.productionLevel === pl.id ? "sel" : ""}`} onClick={() => u("productionLevel", pl.id)}>
              <h4>{pl.label}</h4><p>{pl.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="fg"><label className="fl">What content have you tried so far?</label><textarea className="ft" value={form.currentContent} onChange={e => u("currentContent", e.target.value)} placeholder="Reels? Carousels? Photos? What formats? What topics?" rows={3} /></div>
      <div className="fr">
        <div className="fg"><label className="fl">What worked?</label><textarea className="ft" value={form.whatWorked} onChange={e => u("whatWorked", e.target.value)} placeholder="Any posts that got good engagement? What were they about?" rows={2} /></div>
        <div className="fg"><label className="fl">What didn't work?</label><textarea className="ft" value={form.whatDidnt} onChange={e => u("whatDidnt", e.target.value)} placeholder="Anything that flopped? What felt off?" rows={2} /></div>
      </div>
    </>,
    // 4: References
    <>
      <h2>References & Competition</h2>
      <p className="onb-sub">We'll research your niche regardless — but naming specific accounts helps us calibrate.</p>
      <div className="fg"><label className="fl">Competitor Accounts</label><textarea className="ft" value={form.competitors} onChange={e => u("competitors", e.target.value)} placeholder="@competitor1&#10;@competitor2&#10;@competitor3" rows={3} /><div className="fh">We'll find more in your niche automatically via research.</div></div>
      <div className="fg"><label className="fl">Inspiration Accounts (any niche)</label><textarea className="ft" value={form.inspirationAccounts} onChange={e => u("inspirationAccounts", e.target.value)} placeholder="Accounts whose style or energy you love" rows={3} /></div>
      <div className="fg"><label className="fl">Example Links</label><textarea className="ft" value={form.exampleLinks} onChange={e => u("exampleLinks", e.target.value)} placeholder="Links to posts/reels you love" rows={2} /></div>
    </>,
    // 5: Output
    <>
      <h2>Content Output</h2>
      <p className="onb-sub">Configure your content volume. We'll optimize distribution across the month.</p>
      <div className="fg"><label className="fl">Posts per Month — {form.postsPerMonth}</label><div className="slider-row"><span className="slider-val">8</span><input type="range" min={8} max={30} value={form.postsPerMonth} onChange={e => u("postsPerMonth", +e.target.value)} /><span className="slider-val">30</span></div></div>
      <div className="fr">
        <div className="fg"><label className="fl">Reels — {form.reelsPerMonth}</label><div className="slider-row"><span className="slider-val">0</span><input type="range" min={0} max={20} value={form.reelsPerMonth} onChange={e => u("reelsPerMonth", +e.target.value)} /><span className="slider-val">20</span></div></div>
        <div className="fg"><label className="fl">Carousels — {form.carouselsPerMonth}</label><div className="slider-row"><span className="slider-val">0</span><input type="range" min={0} max={12} value={form.carouselsPerMonth} onChange={e => u("carouselsPerMonth", +e.target.value)} /><span className="slider-val">12</span></div></div>
      </div>
      <div className="fr">
        <div className="fg"><label className="fl">Static — {form.staticPerMonth}</label><div className="slider-row"><span className="slider-val">0</span><input type="range" min={0} max={12} value={form.staticPerMonth} onChange={e => u("staticPerMonth", +e.target.value)} /><span className="slider-val">12</span></div></div>
        <div className="fg"><label className="fl">Stories/Week — {form.storiesPerWeek}</label><div className="slider-row"><span className="slider-val">0</span><input type="range" min={0} max={21} value={form.storiesPerWeek} onChange={e => u("storiesPerWeek", +e.target.value)} /><span className="slider-val">21</span></div></div>
      </div>
      <div className="fg"><label className="fl">Content Goals</label><div className="chips">{GOALS.map(g => <span key={g} className={`chip ${form.contentGoals.includes(g) ? "sel" : ""}`} onClick={() => tog("contentGoals", g)}>{g}</span>)}</div></div>
    </>,
  ];

  return (
    <div className="onb">
      <aside className="onb-side">
        <h3>Setup</h3>
        <ul className="onb-steps">
          {ONBOARD_STEPS.map((s, i) => (
            <li key={s.id} className={`onb-step ${i === step ? "act" : ""} ${i < step ? "done" : ""}`} onClick={() => i <= step && setStep(i)}>
              <span className="onb-step-num">{i < step ? "✓" : s.num}</span>{s.label}
            </li>
          ))}
        </ul>
      </aside>
      <main className="onb-main">
        <div key={step} style={{ animation: "fu 0.4s var(--ease) forwards" }}>{steps[step]}</div>
        <div className="onb-foot">
          <button className="btn" onClick={() => setStep(s => s - 1)} disabled={step === 0}>← Back</button>
          {step < ONBOARD_STEPS.length - 1
            ? <button className="btn btn-p" onClick={() => setStep(s => s + 1)} disabled={!ok()}>Continue →</button>
            : <button className="btn btn-a" style={{ padding: "10px 28px" }} onClick={onGenerate} disabled={!ok()}>◈ Generate Strategy</button>
          }
        </div>
      </main>
    </div>
  );
}

function GeneratingScreen({ stage, progress, currentPass }) {
  const passes = [
    { n: 1, label: "Research" },
    { n: 2, label: "Pillars" },
    { n: 3, label: "Calendar" },
    { n: 4, label: "Stories" },
  ];
  return (
    <div className="gen">
      <div className="gen-spin" />
      <h2>Building Your Strategy</h2>
      <div className="gen-stage">{stage}</div>
      <div className="gen-bar"><div className="gen-bar-fill" style={{ width: `${progress}%` }} /></div>
      <div className="gen-passes">
        {passes.map(p => (
          <div key={p.n} className={`gen-pass ${currentPass === p.n ? "active" : ""} ${currentPass > p.n ? "done" : ""}`}>
            <span className="gen-dot" />{p.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function PostModal({ post, onClose, onRegen, isRegening }) {
  const [regenNote, setRegenNote] = useState("");
  const [showRegen, setShowRegen] = useState(false);
  if (!post) return null;
  const p = post.post || {};
  const tagCls = t => { const l = t?.toLowerCase(); return l === "reel" ? "tag-reel" : l === "carousel" ? "tag-carousel" : l === "static" ? "tag-static" : "tag-rest"; };

  return (
    <div className="modal-ov" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-hdr">
          <h2>Day {post.day} — {post.theme}</h2>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="post-meta">
            <span className={`tag ${tagCls(post.type)}`}>{post.type}</span>
            {post.pillar && post.pillar !== "—" && <span className="tag" style={{ background: "var(--bg3)", color: "var(--t3)" }}>{post.pillar}</span>}
            <span className="tag" style={{ background: "var(--bg3)", color: "var(--t3)" }}>{post.goal}</span>
          </div>

          {p.hook && <div className="ps"><div className="ps-label">Hook</div><div className="ps-content" style={{ fontFamily: "var(--ff-d)", fontSize: 18, fontWeight: 400, fontStyle: "italic" }}>{p.hook}</div></div>}

          {p.altHooks?.length > 0 && (
            <div className="ps"><div className="ps-label">Alternative Hooks</div>
              {p.altHooks.map((h, i) => <div key={i} style={{ fontSize: 13, color: "var(--t3)", marginBottom: 4, paddingLeft: 16, position: "relative" }}><span style={{ position: "absolute", left: 0, color: "var(--accent)", fontSize: 11 }}>→</span>{h}</div>)}
            </div>
          )}

          {p.concept && <div className="ps"><div className="ps-label">Concept</div><div className="ps-content">{p.concept}</div></div>}

          {p.shotList?.length > 0 && (
            <div className="ps"><div className="ps-label">Shot List</div>
              {p.shotList.map((s, i) => <div key={i} style={{ fontSize: 12.5, color: "var(--t2)", marginBottom: 6, paddingLeft: 20, position: "relative", lineHeight: 1.5 }}><span style={{ position: "absolute", left: 0, fontFamily: "var(--ff-m)", fontSize: 10, color: "var(--t4)" }}>{i + 1}.</span>{s}</div>)}
            </div>
          )}

          {p.caption && <div className="ps"><div className="ps-label">Caption</div><div className="ps-caption">{p.caption}</div></div>}

          {p.cta && <div className="ps"><div className="ps-label">Call to Action</div><div className="ps-content">{p.cta}</div></div>}
          {p.audio && <div className="ps"><div className="ps-label">Audio / Sound</div><div className="ps-content">{p.audio}</div></div>}

          {p.textOverlays?.length > 0 && (
            <div className="ps"><div className="ps-label">Text Overlays</div>
              {p.textOverlays.map((t, i) => <div key={i} style={{ fontSize: 12.5, color: "var(--t3)", marginBottom: 3 }}>"{t}"</div>)}
            </div>
          )}

          {p.thumbnailConcept && <div className="ps"><div className="ps-label">Thumbnail Concept</div><div className="ps-content">{p.thumbnailConcept}</div></div>}
          {p.editingNotes && <div className="ps"><div className="ps-label">Editing Notes</div><div className="ps-content">{p.editingNotes}</div></div>}

          {p.hashtags?.length > 0 && <div className="ps"><div className="ps-label">Hashtags</div><div className="hashtags">{p.hashtags.map(h => <span className="ht" key={h}>#{h}</span>)}</div></div>}

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginTop: 8 }}>
            {!showRegen ? (
              <button className="regen" onClick={() => setShowRegen(true)}>⟳ Regenerate this post</button>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <input className="fi" style={{ flex: 1 }} value={regenNote} onChange={e => setRegenNote(e.target.value)} placeholder="e.g., make hook more controversial, change to carousel..." />
                <button className="btn btn-a btn-sm" disabled={isRegening} onClick={() => onRegen(post, regenNote || "Make it more viral and scroll-stopping")}>
                  {isRegening ? "..." : "⟳ Go"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ──────────────────────────────────────────────
function Dashboard({ strategy, form, onNew, onUpdatePost }) {
  const [tab, setTab] = useState("pillars");
  const [selPost, setSelPost] = useState(null);
  const [isRegening, setIsRegening] = useState(false);
  const [storyWeek, setStoryWeek] = useState(0);

  const cal = strategy.calendar || [];
  const posts = cal.filter(d => d.type !== "Rest" && d.post);
  const tagCls = t => { const l = t?.toLowerCase(); return l === "reel" ? "tag-reel" : l === "carousel" ? "tag-carousel" : l === "static" ? "tag-static" : "tag-rest"; };
  const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

  const handleRegen = async (post, instruction) => {
    setIsRegening(true);
    try {
      const text = await callAI(buildRegenPrompt(form, post, instruction));
      const newPost = extractJSON(text);
      onUpdatePost(newPost);
      setSelPost(newPost);
    } catch (e) { console.error(e); }
    setIsRegening(false);
  };

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="dash-biz">{form.businessName}</div>
        {DASH_TABS.map(t => (
          <button key={t.id} className={`dn ${tab === t.id ? "act" : ""}`} onClick={() => setTab(t.id)}>
            <span className="dn-icon">{t.icon}</span>{t.label}
          </button>
        ))}
      </aside>
      <main className="dash-main">

        {/* ═══ PILLARS ═══ */}
        {tab === "pillars" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>Content Pillars</h1><p>The strategic foundation — approve these before diving into the calendar</p></div></div>
            {strategy.marketPosition && (
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-b" style={{ display: "flex", gap: 14 }}>
                  <span style={{ color: "var(--accent)", fontSize: 18 }}>◈</span>
                  <div><div style={{ fontFamily: "var(--ff-d)", fontSize: 14, marginBottom: 4 }}>Market Position</div><div style={{ fontSize: 13, color: "var(--t3)", lineHeight: 1.6 }}>{strategy.marketPosition}</div></div>
                </div>
              </div>
            )}
            <div className="card-grid">
              {(strategy.pillars || []).map((p, i) => (
                <div className="pillar" key={i}>
                  <div className="pillar-num">PILLAR {i + 1} · {p.percentage || 20}%</div>
                  <h3>{p.name}</h3>
                  <p>{p.purpose}</p>
                  <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 10, lineHeight: 1.5 }}><strong style={{ color: "var(--accent)" }}>Angle:</strong> {p.contentAngle}</div>
                  <div className="pillar-meta">
                    {(p.formats || []).map(f => <span className="pillar-tag" key={f}>{f}</span>)}
                    <span className="pillar-tag" style={{ background: "var(--accent-bg)", color: "var(--accent)" }}>{p.emotionalTrigger}</span>
                  </div>
                </div>
              ))}
            </div>
            {strategy.monthlyArc && (
              <div style={{ marginTop: 24 }}>
                <h3 style={{ fontFamily: "var(--ff-d)", fontSize: 18, fontWeight: 400, marginBottom: 14 }}>Monthly Story Arc</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                  {Object.entries(strategy.monthlyArc).map(([wk, data]) => (
                    <div key={wk} className="card"><div className="card-b">
                      <div style={{ fontFamily: "var(--ff-m)", fontSize: 10, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6 }}>{wk.replace("week", "Week ")}</div>
                      <div style={{ fontFamily: "var(--ff-d)", fontSize: 14, marginBottom: 4 }}>{data.theme}</div>
                      <div style={{ fontSize: 11.5, color: "var(--t4)", lineHeight: 1.5 }}>{data.focus}</div>
                    </div></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══ CALENDAR ═══ */}
        {tab === "calendar" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh">
              <div><h1>Content Calendar</h1><p>@{form.instagramHandle} · {posts.length} posts · Click any day for full brief</p></div>
              <button className="btn" onClick={onNew}>+ New</button>
            </div>
            <div className="cal-grid">
              {DAYS.map(d => <div className="cal-hd" key={d}>{d}</div>)}
              {cal.map((d, i) => (
                <div className="cal-d" key={i} onClick={() => d.post && setSelPost(d)}>
                  <div className="cal-d-n">{d.day}</div>
                  {d.type !== "Rest" ? (
                    <><span className={`tag ${tagCls(d.type)}`}>{d.type}</span><div className="cal-title">{d.theme}</div></>
                  ) : <span className="tag tag-rest">Rest</span>}
                </div>
              ))}
            </div>
            {selPost && <PostModal post={selPost} onClose={() => setSelPost(null)} onRegen={handleRegen} isRegening={isRegening} />}
          </div>
        )}

        {/* ═══ ALL POSTS ═══ */}
        {tab === "posts" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>All Posts</h1><p>{posts.length} production briefs</p></div></div>
            <div className="card-grid">
              {posts.map(d => (
                <div className="card" key={d.day} style={{ cursor: "pointer" }} onClick={() => setSelPost(d)}>
                  <div className="card-h"><h3>Day {d.day}</h3><span className={`tag ${tagCls(d.type)}`}>{d.type}</span></div>
                  <div className="card-b">
                    {d.pillar && d.pillar !== "—" && <div style={{ fontSize: 10, color: "var(--t4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>{d.pillar}</div>}
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{d.theme}</div>
                    {d.post?.hook && <div style={{ fontFamily: "var(--ff-d)", fontSize: 14, fontStyle: "italic", color: "var(--t2)", lineHeight: 1.4, marginBottom: 8 }}>"{d.post.hook}"</div>}
                    <div style={{ fontSize: 10.5, color: "var(--t4)" }}>{d.goal} · {d.post?.shotList?.length || 0} shots · Click for full brief</div>
                  </div>
                </div>
              ))}
            </div>
            {selPost && <PostModal post={selPost} onClose={() => setSelPost(null)} onRegen={handleRegen} isRegening={isRegening} />}
          </div>
        )}

        {/* ═══ STORIES ═══ */}
        {tab === "stories" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>Story Strategy</h1><p>4-week story system with daily engagement tactics</p></div></div>
            {strategy.stories?.weeklyStoryArcs && (
              <>
                <div className="tabs">
                  {strategy.stories.weeklyStoryArcs.map((w, i) => (
                    <button key={i} className={`tab ${storyWeek === i ? "act" : ""}`} onClick={() => setStoryWeek(i)}>Week {w.week}</button>
                  ))}
                </div>
                {strategy.stories.weeklyStoryArcs[storyWeek] && (
                  <div>
                    <div style={{ fontFamily: "var(--ff-d)", fontSize: 18, marginBottom: 16 }}>{strategy.stories.weeklyStoryArcs[storyWeek].theme}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
                      {Object.entries(strategy.stories.weeklyStoryArcs[storyWeek].dailyStories || {}).map(([day, s]) => (
                        <div className="card" key={day}><div className="card-b">
                          <div style={{ fontFamily: "var(--ff-m)", fontSize: 10, color: "var(--accent)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>{day}</div>
                          <div className="tag tag-story" style={{ marginBottom: 6 }}>{s.type}</div>
                          <div style={{ fontSize: 12.5, color: "var(--t2)", lineHeight: 1.5, marginBottom: 8 }}>{s.concept}</div>
                          <div style={{ fontSize: 11, color: "var(--t4)" }}>{s.engagementTactic}</div>
                          {s.stickers?.length > 0 && <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>{s.stickers.map(st => <span key={st} className="pillar-tag">{st}</span>)}</div>}
                        </div></div>
                      ))}
                    </div>
                  </div>
                )}
                {strategy.stories.highlightCovers?.length > 0 && (
                  <div style={{ marginTop: 24 }}>
                    <h3 style={{ fontFamily: "var(--ff-d)", fontSize: 16, fontWeight: 400, marginBottom: 12 }}>Highlight Covers</h3>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      {strategy.stories.highlightCovers.map((h, i) => (
                        <div key={i} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: 14, minWidth: 140, textAlign: "center" }}>
                          <div style={{ fontSize: 24, marginBottom: 4 }}>{h.iconEmoji}</div>
                          <div style={{ fontSize: 12, fontWeight: 600 }}>{h.name}</div>
                          <div style={{ fontSize: 10.5, color: "var(--t4)", marginTop: 2 }}>{h.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ═══ HOOK BANK ═══ */}
        {tab === "hooks" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>Hook Bank</h1><p>{(strategy.hookBank || []).length} scroll-stopping hooks ready to use</p></div></div>
            <div className="card-grid">
              {(strategy.hookBank || []).map((h, i) => (
                <div className="hook-card" key={i}>
                  <div className="hook-text">"{h.hook}"</div>
                  <div className="hook-meta">
                    <span className={`tag ${tagCls(h.format)}`}>{h.format}</span>
                    <span>{h.category}</span>
                    <span style={{ color: "var(--t4)" }}>{h.pillar}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ VISUAL BRIEF ═══ */}
        {tab === "visual" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>Visual Direction</h1><p>Production guidelines for {form.productionLevel} setup</p></div></div>
            {strategy.visualDirection && (
              <div className="vb-grid">
                {[
                  { icon: "◐", title: "Lighting", items: strategy.visualDirection.lighting },
                  { icon: "◑", title: "Camera Work", items: strategy.visualDirection.cameraWork },
                  { icon: "◒", title: "Angles", items: strategy.visualDirection.angles },
                  { icon: "◓", title: "Color Palette", items: strategy.visualDirection.colorPalette },
                  { icon: "◔", title: "Editing Style", items: strategy.visualDirection.editingStyle },
                  { icon: "◕", title: "Mood References", items: strategy.visualDirection.moodReferences },
                  { icon: "◖", title: "Thumbnail Strategy", items: strategy.visualDirection.thumbnailStrategy },
                ].map(s => (
                  <div className="vb-card" key={s.title}>
                    <h4>{s.icon} {s.title}</h4>
                    <ul className="vb-list">{(s.items || []).map((item, i) => <li key={i}>{item}</li>)}</ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ COMPETITOR INTEL ═══ */}
        {tab === "competitors" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>Competitor Intelligence</h1><p>Niche research and opportunity analysis</p></div></div>
            <div className="card-grid" style={{ marginBottom: 20 }}>
              {(strategy.competitors?.competitors || []).map((c, i) => (
                <div className="comp-card" key={i}>
                  <h4>{c.handle}</h4>
                  <div className="comp-followers">{c.estimatedFollowers} · {c.engagementRate} eng. · Posts {c.postingFrequency}</div>
                  <div className="comp-row"><div className="comp-row-label str">Strength</div><p>{c.strength}</p></div>
                  <div className="comp-row"><div className="comp-row-label weak">Opportunity</div><p>{c.weakness}</p></div>
                  <div className="comp-row"><div className="comp-row-label viral">Viral Format</div><p>{c.topViralFormat}</p></div>
                  {c.bestHook && <div className="comp-row" style={{ marginTop: 8 }}><div style={{ fontFamily: "var(--ff-d)", fontSize: 13, fontStyle: "italic", color: "var(--t3)" }}>"{c.bestHook}"</div></div>}
                </div>
              ))}
            </div>
            {strategy.nicheInsights && (
              <div className="fr">
                <div className="card"><div className="card-h"><h3>Trending Formats</h3></div><div className="card-b">
                  {(strategy.nicheInsights.trendingFormats || []).map((f, i) => <div key={i} style={{ fontSize: 12.5, color: "var(--t3)", marginBottom: 6, paddingLeft: 16, position: "relative", lineHeight: 1.5 }}><span style={{ position: "absolute", left: 0, color: "var(--accent)" }}>→</span>{f}</div>)}
                </div></div>
                <div className="card"><div className="card-h"><h3>Opportunity Gaps</h3></div><div className="card-b">
                  {(strategy.nicheInsights.opportunityGaps || []).map((g, i) => <div key={i} style={{ fontSize: 12.5, color: "var(--t3)", marginBottom: 6, paddingLeft: 16, position: "relative", lineHeight: 1.5 }}><span style={{ position: "absolute", left: 0, color: "var(--green)" }}>◆</span>{g}</div>)}
                </div></div>
              </div>
            )}
            {strategy.nicheInsights?.hashtagStrategy && (
              <div className="card" style={{ marginTop: 14 }}><div className="card-h"><h3>Hashtag Strategy</h3></div><div className="card-b">
                {Object.entries(strategy.nicheInsights.hashtagStrategy).map(([tier, tags]) => (
                  <div key={tier} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--accent)", marginBottom: 4 }}>{tier} reach</div>
                    <div className="hashtags">{(tags || []).map(t => <span className="ht" key={t}>#{t}</span>)}</div>
                  </div>
                ))}
              </div></div>
            )}
          </div>
        )}

        {/* ═══ EXPORT ═══ */}
        {tab === "export" && (
          <div style={{ animation: "fu 0.4s var(--ease) forwards" }}>
            <div className="dh"><div><h1>Export Strategy</h1><p>Download your complete content system</p></div></div>
            <div className="export-opts">
              <div className="export-card" onClick={() => exportCSV(strategy, form)}>
                <h3>CSV</h3>
                <p>Import into Later, Notion, Sheets, or any scheduling tool</p>
              </div>
              <div className="export-card" onClick={() => exportText(strategy, form)}>
                <h3>Full Brief (.txt)</h3>
                <p>Complete strategy doc with every shot list, caption, and hook</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────
export default function ContentOS() {
  const [view, setView] = useState("landing");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [strategy, setStrategy] = useState(null);
  const [genStage, setGenStage] = useState("");
  const [genProgress, setGenProgress] = useState(0);
  const [currentPass, setCurrentPass] = useState(0);
  const [error, setError] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [showKeySetup, setShowKeySetup] = useState(false);
  const [keyInput, setKeyInput] = useState("");

  // Load saved API key and strategy from localStorage
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem("contentos-api-key");
      if (savedKey) setApiKey(savedKey);
      const saved = localStorage.getItem("contentos-v2");
      if (saved) {
        const d = JSON.parse(saved);
        if (d.strategy && d.form) {
          setStrategy(d.strategy); setForm(d.form); setView("dashboard");
        }
      }
    } catch {}
  }, []);

  const saveKey = () => {
    const k = keyInput.trim();
    if (!k.startsWith("sk-ant-")) { setError("Invalid key — should start with sk-ant-"); return; }
    localStorage.setItem("contentos-api-key", k);
    setApiKey(k);
    setShowKeySetup(false);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!apiKey) { setShowKeySetup(true); return; }
    setView("generating"); setGenProgress(2); setError(null); setCurrentPass(0);
    try {
      const result = await generate4Pass(form, apiKey,
        (stage) => { setGenStage(stage); },
        (pass) => {
          setCurrentPass(pass);
          setGenProgress(pass === 1 ? 10 : pass === 2 ? 35 : pass === 3 ? 55 : pass === 4 ? 80 : 95);
        }
      );
      setGenProgress(100);
      setStrategy(result);
      try {
        localStorage.setItem("contentos-v2", JSON.stringify({ strategy: result, form, ts: Date.now() }));
      } catch {}
      setTimeout(() => setView("dashboard"), 300);
    } catch (err) {
      console.error("[ContentOS] Generation error at pass " + currentPass + ":", err);
      if (err.message?.includes("401") || err.message?.includes("authentication")) {
        setError("Invalid API key. Please update your key.");
        setShowKeySetup(true);
      } else {
        setError(`Pass ${currentPass || "?"} failed: ${err.message}`);
      }
      setView("onboarding");
    }
  };

  const handleUpdatePost = (newPost) => {
    if (!strategy) return;
    const updated = { ...strategy };
    updated.calendar = updated.calendar.map(d => d.day === newPost.day ? newPost : d);
    setStrategy(updated);
    try { localStorage.setItem("contentos-v2", JSON.stringify({ strategy: updated, form, ts: Date.now() })); } catch {}
  };

  // Update the regen handler in Dashboard to use apiKey
  const handleRegenPost = async (post, instruction) => {
    if (!apiKey) { setShowKeySetup(true); return; }
    const text = await callAI(buildRegenPrompt(form, post, instruction), apiKey);
    return extractJSON(text);
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <Header view={view} onNew={() => { setForm({ ...EMPTY_FORM }); setStrategy(null); setView("onboarding"); }} onBack={() => setView(strategy ? "dashboard" : "landing")} />

        {/* API Key indicator */}
        <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 150, display: "flex", gap: 8 }}>
          <button className="btn btn-sm" onClick={() => { setKeyInput(apiKey); setShowKeySetup(true); }} style={{ background: apiKey ? "var(--green-bg)" : "var(--red-bg)", color: apiKey ? "var(--green)" : "var(--red)", borderColor: apiKey ? "var(--green)" : "var(--red)" }}>
            {apiKey ? "◉ Key Set" : "○ No API Key"}
          </button>
        </div>

        {/* API Key Setup Modal */}
        {showKeySetup && (
          <div className="modal-ov" onClick={() => setShowKeySetup(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
              <div className="modal-hdr">
                <h2>API Key Setup</h2>
                <button className="modal-x" onClick={() => setShowKeySetup(false)}>✕</button>
              </div>
              <div className="modal-body">
                <p style={{ fontSize: 13, color: "var(--t3)", lineHeight: 1.6, marginBottom: 16 }}>
                  ContentOS needs an Anthropic API key to generate strategies. Your key is stored locally in your browser — never sent anywhere except Anthropic's API.
                </p>
                <p style={{ fontSize: 12, color: "var(--t4)", marginBottom: 20 }}>
                  Get your key at <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener" style={{ color: "var(--accent)" }}>console.anthropic.com/settings/keys</a>
                </p>
                <div className="fg">
                  <label className="fl">API Key</label>
                  <input className="fi" type="password" value={keyInput} onChange={e => setKeyInput(e.target.value)} placeholder="sk-ant-api03-..." onKeyDown={e => e.key === "Enter" && saveKey()} />
                </div>
                <p style={{ fontSize: 11, color: "var(--t4)", marginBottom: 16 }}>
                  Each strategy generation costs ~$0.50–$1.00 in API credits (5 calls to Sonnet 4.6).
                </p>
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  {apiKey && <button className="btn btn-sm" style={{ color: "var(--red)" }} onClick={() => { localStorage.removeItem("contentos-api-key"); setApiKey(""); setKeyInput(""); }}>Remove Key</button>}
                  <button className="btn btn-a" onClick={saveKey}>Save Key</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div style={{ padding: "10px 28px", background: "var(--red-bg)", color: "var(--red)", fontSize: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{error}</span>
            <button className="btn btn-sm" onClick={() => setError(null)}>✕</button>
          </div>
        )}
        {view === "landing" && <Landing onStart={() => { if (!apiKey) { setShowKeySetup(true); } else { setView("onboarding"); } }} />}
        {view === "onboarding" && <Onboarding form={form} setForm={setForm} onGenerate={handleGenerate} />}
        {view === "generating" && <GeneratingScreen stage={genStage} progress={genProgress} currentPass={currentPass} />}
        {view === "dashboard" && strategy && <Dashboard strategy={strategy} form={form} onNew={() => { setForm({ ...EMPTY_FORM }); setStrategy(null); setView("onboarding"); }} onUpdatePost={handleUpdatePost} />}
      </div>
    </>
  );
}
