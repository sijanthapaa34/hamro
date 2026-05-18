import { useNavigate } from "react-router-dom";

/* ─── tiny inline SVG icons (replaces lucide-react) ─────────────────────── */
const IconWrench = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);
const IconArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);
const IconGauge = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 12 8 8"/><path d="M20 2 12 12"/>
  </svg>
);
const IconShieldCheck = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
  </svg>
);
const IconBell = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconFuel = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M3 22h12"/><path d="M15 6h1a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L19 6"/>
  </svg>
);
const IconSparkles = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
  </svg>
);

/* ─── CSS injected once ──────────────────────────────────────────────────── */
const LANDING_CSS = `
  .lp-root {
    --lp-bg: oklch(0.985 0.003 240);
    --lp-fg: oklch(0.32 0.03 250);
    --lp-muted: oklch(0.55 0.02 250);
    --lp-border: oklch(0.9 0.005 240);
    --lp-secondary: oklch(0.96 0.005 240);
    --lp-primary: oklch(0.58 0.22 268);
    --lp-primary-fg: oklch(0.99 0.003 240);
    --lp-shadow-sheet: 0 30px 80px -30px oklch(0.5 0.1 260 / 0.18), 0 8px 24px -8px oklch(0.5 0.1 260 / 0.08);
    --lp-shadow-cobalt: 0 20px 50px -20px oklch(0.58 0.22 268 / 0.5);
    --lp-shadow-stage: 0 60px 120px -40px oklch(0.4 0.15 260 / 0.25);
    min-height: 100vh;
    background: var(--lp-bg);
    color: var(--lp-fg);
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    letter-spacing: -0.01em;
  }
  .lp-root *, .lp-root *::before, .lp-root *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .lp-root a { text-decoration: none; color: inherit; }
  .lp-root button { font-family: inherit; cursor: pointer; border: none; background: none; }

  /* Nav */
  .lp-nav-wrap { position: fixed; left: 50%; top: 20px; z-index: 50; width: min(1180px, calc(100% - 2rem)); transform: translateX(-50%); }
  .lp-nav {
    display: flex; align-items: center; justify-content: space-between;
    border-radius: 9999px; padding: 10px 12px 10px 24px;
    background: linear-gradient(180deg, oklch(1 0 0 / 0.7), oklch(1 0 0 / 0.45));
    backdrop-filter: blur(24px) saturate(160%);
    border: 0.5px solid oklch(0.85 0.005 240 / 0.8);
    box-shadow: 0 8px 32px -12px oklch(0.5 0.1 260 / 0.18);
  }
  .lp-nav-brand { display: flex; align-items: center; gap: 10px; }
  .lp-nav-logo { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: var(--lp-fg); color: var(--lp-bg); }
  .lp-nav-name { font-size: 15px; font-weight: 600; letter-spacing: -0.02em; }
  .lp-nav-links { display: flex; align-items: center; gap: 36px; font-size: 13.5px; font-weight: 500; color: var(--lp-muted); }
  .lp-nav-links a:hover { color: var(--lp-fg); }
  .lp-nav-actions { display: flex; align-items: center; gap: 8px; }
  .lp-root .lp-btn-ghost { border-radius: 9999px; padding: 8px 16px; font-size: 13.5px; font-weight: 500; color: var(--lp-fg) !important; background: transparent !important; border: none; transition: background .15s; }
  .lp-root .lp-btn-ghost:hover { background: var(--lp-secondary) !important; }
  .lp-root .lp-btn-primary { border-radius: 9999px; padding: 8px 16px; font-size: 13.5px; font-weight: 600; background: #2563eb !important; color: #fff !important; border: none; box-shadow: 0 4px 16px rgba(37,99,235,0.35); transition: filter .15s; }
  .lp-root .lp-btn-primary:hover { filter: brightness(1.1); }

  /* Hero */
  .lp-hero { position: relative; overflow: hidden; padding: 192px 24px 128px; text-align: center; }
  .lp-hero-ambient { pointer-events: none; position: absolute; inset: 0; top: 0; height: 700px; z-index: 0; background: radial-gradient(60% 50% at 50% 30%, oklch(0.92 0.06 268 / 0.5), transparent 70%); }
  .lp-hero-grid { pointer-events: none; position: absolute; inset: 0; z-index: 0; opacity: 0.4; background-image: linear-gradient(oklch(0.85 0.005 240 / 0.4) 1px, transparent 1px), linear-gradient(90deg, oklch(0.85 0.005 240 / 0.4) 1px, transparent 1px); background-size: 64px 64px; mask-image: radial-gradient(ellipse at center, black 30%, transparent 75%); -webkit-mask-image: radial-gradient(ellipse at center, black 30%, transparent 75%); }
  .lp-hero-inner { position: relative; z-index: 1; max-width: 900px; margin: 0 auto; animation: lp-fade-up 0.9s cubic-bezier(0.22,1,0.36,1) both; }
  .lp-badge { display: inline-flex; align-items: center; gap: 8px; border-radius: 9999px; border: 1px solid oklch(0.9 0.005 240 / 0.8); background: oklch(0.985 0.003 240 / 0.6); padding: 6px 14px; font-size: 12px; font-weight: 500; color: var(--lp-muted); backdrop-filter: blur(8px); }
  .lp-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--lp-primary); }
  .lp-hero h1 { margin-top: 28px; font-size: clamp(2.75rem, 7vw, 5.75rem); font-weight: 600; line-height: 0.98; letter-spacing: -0.035em; }
  .lp-hero h1 em { font-style: italic; font-weight: 300; color: oklch(0.55 0.02 250); }
  .lp-hero-sub { margin: 28px auto 0; max-width: 480px; font-size: 17px; line-height: 1.65; color: var(--lp-muted); }
  .lp-hero-ctas { margin-top: 36px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; }
  .lp-root .lp-btn-cta { display: inline-flex; align-items: center; gap: 8px; border-radius: 9999px; background: #2563eb !important; padding: 14px 24px; font-size: 14.5px; font-weight: 500; color: #fff !important; border: none; box-shadow: 0 20px 50px -20px rgba(37,99,235,0.5); transition: filter .15s; }
  .lp-root .lp-btn-cta:hover { filter: brightness(1.1); }
  .lp-btn-outline { border-radius: 9999px; border: 1px solid var(--lp-border); background: oklch(0.985 0.003 240 / 0.7); padding: 14px 24px; font-size: 14.5px; font-weight: 500; color: var(--lp-fg); backdrop-filter: blur(8px); transition: background .15s; }
  .lp-btn-outline:hover { background: var(--lp-secondary); }

  /* Stage */
  .lp-stage-wrap { position: relative; max-width: 900px; margin: 80px auto 0; }
  .lp-stage {
    position: relative; aspect-ratio: 16/10; border-radius: 48px; padding: 48px;
    background: radial-gradient(ellipse at center, oklch(1 0 0 / 0.95), oklch(0.96 0.01 250 / 0.6));
    backdrop-filter: blur(40px);
    border: 0.5px solid oklch(0.88 0.005 240);
    box-shadow: var(--lp-shadow-stage);
  }
  .lp-stage-label-tl { position: absolute; left: 24px; top: 24px; display: flex; flex-direction: column; gap: 4px; text-align: left; }
  .lp-stage-label-tl span:first-child { font-size: 10.5px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.18em; color: var(--lp-muted); }
  .lp-stage-label-tl span:last-child { font-size: 12px; color: oklch(0.55 0.02 250); }
  .lp-stage-label-tr { position: absolute; right: 24px; top: 24px; display: flex; align-items: center; gap: 6px; }
  .lp-stage-pulse { width: 6px; height: 6px; border-radius: 50%; background: var(--lp-primary); animation: lp-pulse 2s ease-in-out infinite; }
  .lp-stage-label-tr span { font-size: 12px; font-weight: 500; color: oklch(0.55 0.02 250); }
  .lp-stage-shadow { position: absolute; left: 50%; top: 68%; width: 55%; height: 48px; transform: translateX(-50%); border-radius: 50%; filter: blur(32px); background: oklch(0.4 0.05 260 / 0.35); }
  .lp-stage img { position: relative; display: block; margin: 0 auto; height: 100%; width: auto; object-fit: contain; animation: lp-float 6s ease-in-out infinite; filter: drop-shadow(0 30px 40px oklch(0.4 0.05 260 / 0.25)); }
  .lp-chip {
    position: absolute; display: flex; align-items: center; gap: 12px; border-radius: 16px; padding: 10px 14px;
    background: linear-gradient(180deg, oklch(1 0 0 / 0.7), oklch(1 0 0 / 0.45));
    backdrop-filter: blur(24px) saturate(160%);
    border: 0.5px solid oklch(0.85 0.005 240 / 0.8);
  }
  .lp-chip-bl { bottom: 24px; left: 24px; }
  .lp-chip-br { bottom: 24px; right: 24px; }
  .lp-chip-icon { color: var(--lp-primary); }
  .lp-chip-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--lp-muted); }
  .lp-chip-value { font-size: 13px; font-weight: 600; color: var(--lp-fg); }
  .lp-trust { margin-top: 40px; text-align: center; font-size: 12px; text-transform: uppercase; letter-spacing: 0.22em; color: var(--lp-muted); }

  /* Features */
  .lp-features { padding: 128px 24px; }
  .lp-features-inner { max-width: 1100px; margin: 0 auto; }
  .lp-features-head { display: grid; gap: 32px; align-items: end; }
  @media(min-width:768px){ .lp-features-head { grid-template-columns: 1.2fr 1fr; } }
  .lp-features-head h2 { font-size: clamp(2rem, 4.5vw, 3.5rem); font-weight: 600; line-height: 1.05; letter-spacing: -0.035em; }
  .lp-features-head p { font-size: 16px; line-height: 1.65; color: var(--lp-muted); }
  .lp-features-grid { margin-top: 64px; display: grid; gap: 20px; grid-template-columns: 1fr 1fr; }
  @media(min-width:1024px){ .lp-features-grid { grid-template-columns: repeat(4,1fr); } }
  .lp-feature-card { position: relative; overflow: hidden; border-radius: 24px; border: 1px solid oklch(0.9 0.005 240 / 0.8); background: oklch(0.985 0.003 240 / 0.6); padding: 28px; backdrop-filter: blur(8px); transition: transform .2s, box-shadow .2s; }
  .lp-feature-card:hover { transform: translateY(-4px); box-shadow: var(--lp-shadow-sheet); }
  .lp-feature-icon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; border: 1px solid var(--lp-border); background: var(--lp-secondary); color: var(--lp-primary); margin-bottom: 40px; }
  .lp-feature-card h3 { font-size: 17px; font-weight: 600; letter-spacing: -0.02em; color: var(--lp-fg); }
  .lp-feature-card p { margin-top: 8px; font-size: 14px; line-height: 1.65; color: var(--lp-muted); }
  .lp-feature-line { position: absolute; inset-x: 24px; bottom: -1px; height: 1px; opacity: 0; transition: opacity .2s; background: linear-gradient(90deg, transparent, oklch(0.58 0.22 268), transparent); }
  .lp-feature-card:hover .lp-feature-line { opacity: 1; }

  /* Garage */
  .lp-garage { padding: 0 24px 128px; }
  .lp-garage-inner { max-width: 1100px; margin: 0 auto; display: grid; gap: 64px; align-items: center; }
  @media(min-width:1024px){ .lp-garage-inner { grid-template-columns: 1fr 1.1fr; } }
  .lp-garage-copy { order: 2; }
  @media(min-width:1024px){ .lp-garage-copy { order: 1; } }
  .lp-garage-eyebrow { font-size: 11.5px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.22em; color: var(--lp-primary); }
  .lp-garage-copy h2 { margin-top: 16px; font-size: clamp(2rem, 4vw, 3.25rem); font-weight: 600; line-height: 1.05; letter-spacing: -0.035em; }
  .lp-garage-copy p { margin-top: 24px; max-width: 400px; font-size: 16px; line-height: 1.65; color: var(--lp-muted); }
  .lp-garage-stats { margin-top: 36px; display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; max-width: 320px; }
  .lp-stat { border-radius: 16px; border: 1px solid var(--lp-border); background: oklch(0.985 0.003 240 / 0.6); padding: 16px; }
  .lp-stat-n { font-size: 24px; font-weight: 600; letter-spacing: -0.03em; color: var(--lp-fg); }
  .lp-stat-l { margin-top: 4px; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--lp-muted); }
  .lp-garage-visual { position: relative; order: 1; }
  @media(min-width:1024px){ .lp-garage-visual { order: 2; } }
  .lp-gallery-card { position: relative; overflow: hidden; border-radius: 40px; border: 1px solid oklch(0.9 0.005 240 / 0.8); background: var(--lp-bg); padding: 12px; box-shadow: var(--lp-shadow-sheet), inset 0 1px 0 oklch(1 0 0 / 0.9), inset 0 0 60px oklch(0.92 0.04 268 / 0.3); }
  .lp-gallery-card img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 32px; display: block; }
  .lp-gallery-meta { display: flex; align-items: center; justify-content: space-between; padding: 16px 16px 8px; }
  .lp-gallery-meta-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--lp-muted); }
  .lp-gallery-meta-title { margin-top: 4px; font-size: 15px; font-weight: 600; letter-spacing: -0.02em; color: var(--lp-fg); }
  .lp-gallery-badge { border-radius: 9999px; background: var(--lp-secondary); padding: 4px 10px; font-size: 11px; font-weight: 500; color: var(--lp-fg); }
  .lp-notif {
    position: absolute; bottom: -24px; left: -16px; width: 260px; border-radius: 16px; padding: 16px;
    background: linear-gradient(180deg, oklch(1 0 0 / 0.7), oklch(1 0 0 / 0.45));
    backdrop-filter: blur(24px) saturate(160%);
    border: 0.5px solid oklch(0.85 0.005 240 / 0.8);
    box-shadow: var(--lp-shadow-sheet);
    display: none;
  }
  @media(min-width:768px){ .lp-notif { display: flex; gap: 12px; align-items: flex-start; } }
  .lp-notif-icon { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: oklch(0.58 0.22 268 / 0.1); color: var(--lp-primary); flex-shrink: 0; margin-top: 2px; }
  .lp-notif-title { font-size: 13px; font-weight: 600; color: var(--lp-fg); }
  .lp-notif-body { margin-top: 2px; font-size: 12px; color: var(--lp-muted); line-height: 1.5; }
  .lp-odo {
    position: absolute; right: -12px; top: 24px; border-radius: 16px; padding: 10px 14px;
    background: linear-gradient(180deg, oklch(1 0 0 / 0.7), oklch(1 0 0 / 0.45));
    backdrop-filter: blur(24px) saturate(160%);
    border: 0.5px solid oklch(0.85 0.005 240 / 0.8);
    display: none;
  }
  @media(min-width:768px){ .lp-odo { display: block; } }
  .lp-odo-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--lp-muted); }
  .lp-odo-value { font-size: 15px; font-weight: 600; letter-spacing: -0.02em; color: var(--lp-fg); }

  /* CTA */
  .lp-cta { padding: 0 24px 128px; }
  .lp-cta-box { position: relative; max-width: 900px; margin: 0 auto; overflow: hidden; border-radius: 40px; border: 1px solid oklch(0.9 0.005 240 / 0.8); background: var(--lp-fg); padding: 80px; color: var(--lp-bg); }
  @media(min-width:768px){ .lp-cta-box { padding: 80px; } }
  .lp-cta-glow { position: absolute; inset: 0; opacity: 0.8; background: radial-gradient(60% 80% at 80% 20%, oklch(0.5 0.24 270 / 0.55), transparent 60%), radial-gradient(50% 60% at 10% 90%, oklch(0.45 0.2 280 / 0.4), transparent 60%); pointer-events: none; }
  .lp-cta-inner { position: relative; max-width: 560px; }
  .lp-cta-inner h2 { font-size: clamp(2rem, 4.5vw, 3.5rem); font-weight: 600; line-height: 1.05; letter-spacing: -0.035em; }
  .lp-cta-inner p { margin-top: 20px; max-width: 400px; font-size: 16px; line-height: 1.65; color: oklch(0.985 0.003 240 / 0.7); }
  .lp-cta-btns { margin-top: 36px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  .lp-btn-cta-inv { display: inline-flex; align-items: center; gap: 8px; border-radius: 9999px; background: var(--lp-bg); padding: 14px 24px; font-size: 14.5px; font-weight: 500; color: var(--lp-fg); transition: background .15s; }
  .lp-btn-cta-inv:hover { background: oklch(0.985 0.003 240 / 0.9); }
  .lp-btn-cta-ghost { border-radius: 9999px; border: 1px solid oklch(0.985 0.003 240 / 0.2); padding: 14px 24px; font-size: 14.5px; font-weight: 500; color: oklch(0.985 0.003 240 / 0.9); transition: background .15s; }
  .lp-btn-cta-ghost:hover { background: oklch(0.985 0.003 240 / 0.1); }

  /* Footer */
  .lp-footer { border-top: 1px solid var(--lp-border); padding: 40px 24px; }
  .lp-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; font-size: 12.5px; color: var(--lp-muted); }
  .lp-footer-brand { display: flex; align-items: center; gap: 8px; }
  .lp-footer-logo { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 6px; background: var(--lp-fg); color: var(--lp-bg); }
  .lp-footer-name { font-weight: 500; color: var(--lp-fg); }
  .lp-footer-links { display: flex; align-items: center; gap: 24px; }
  .lp-footer-links a:hover { color: var(--lp-fg); }

  /* Animations */
  @keyframes lp-float { 0%,100%{transform:translateY(0) rotate(-8deg) rotateX(8deg)} 50%{transform:translateY(-14px) rotate(-8deg) rotateX(8deg)} }
  @keyframes lp-fade-up { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes lp-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
`;

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function Landing() {
  const navigate = useNavigate();

  return (
    <>
      <style>{LANDING_CSS}</style>
      <div className="lp-root">
        <LpNav onLogin={() => navigate("/login")} onRegister={() => navigate("/register")} />
        <LpHero onOpen={() => navigate("/register")} />
        <LpFeatures />
        <LpGarage />
        <LpCTA onOpen={() => navigate("/register")} />
        <LpFooter />
      </div>
    </>
  );
}

/* ─── Nav ────────────────────────────────────────────────────────────────── */
function LpNav({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  return (
    <header className="lp-nav-wrap">
      <nav className="lp-nav">
        <div className="lp-nav-brand">
          <div className="lp-nav-logo"><IconWrench /></div>
          <span className="lp-nav-name">Sangrila Garage</span>
        </div>
        <div className="lp-nav-links">
          <a href="#features">Features</a>
          <a href="#garage">Garage</a>
          <a href="#pricing">Pricing</a>
        </div>
        <div className="lp-nav-actions">
          <button className="lp-btn-ghost" onClick={onLogin}>Sign in</button>
          <button className="lp-btn-primary" onClick={onRegister}>Sign up</button>
        </div>
      </nav>
    </header>
  );
}

/* ─── Hero ───────────────────────────────────────────────────────────────── */
function LpHero({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="lp-hero">
      <div className="lp-hero-ambient" />
      <div className="lp-hero-grid" />
      <div className="lp-hero-inner">
        <div className="lp-badge">
          <span className="lp-badge-dot" />
          New - Predictive service intervals with on-device ML
        </div>
        <h1>
          The garage,<br />
          <em>precisely</em> engineered.
        </h1>
        <p className="lp-hero-sub">
          Sangrila gives your fleet a memory. Service histories, mileage, parts and reminders
          orchestrated in one calm, beautiful workspace.
        </p>
        <div className="lp-hero-ctas">
          <button className="lp-btn-cta" onClick={onOpen}>
            Open the garage <IconArrowRight />
          </button>
          <button className="lp-btn-outline">Watch the 90-sec demo</button>
        </div>
      </div>

      {/* Stage */}
      <div className="lp-stage-wrap">
        <div className="lp-stage">
          <div className="lp-stage-label-tl">
            <span>Stage 01</span>
            <span>Maintenance - live</span>
          </div>
          <div className="lp-stage-label-tr">
            <span className="lp-stage-pulse" />
            <span>All systems nominal</span>
          </div>
          <div className="lp-stage-shadow" />
          <img src="/hero-wrench.png" alt="Chrome wrench" />
          <div className="lp-chip lp-chip-bl">
            <span className="lp-chip-icon"><IconGauge /></span>
            <div>
              <div className="lp-chip-label">Next service</div>
              <div className="lp-chip-value">in 1,240 mi</div>
            </div>
          </div>
          <div className="lp-chip lp-chip-br">
            <span className="lp-chip-icon"><IconShieldCheck /></span>
            <div>
              <div className="lp-chip-label">Warranty</div>
              <div className="lp-chip-value">Active - 2027</div>
            </div>
          </div>
        </div>
        <p className="lp-trust">Trusted by independent shops &amp; private collections in 38 countries</p>
      </div>
    </section>
  );
}

/* ─── Features ───────────────────────────────────────────────────────────── */
const FEATURES = [
  { Icon: IconCalendar, title: "Predictive scheduling", body: "Axle reads mileage, time and driving patterns to suggest service before issues surface." },
  { Icon: IconBell,     title: "Quiet reminders",       body: "One thoughtful nudge per task. No noisy notifications, no missed intervals." },
  { Icon: IconFuel,     title: "Cost intelligence",     body: "Track fuel, parts and labor against real depreciation. Decide upgrades with data." },
  { Icon: IconSparkles, title: "Concours-grade history", body: "Every receipt, every photo, every certificate - assembled into a beautiful record." },
];

function LpFeatures() {
  return (
    <section id="features" className="lp-features">
      <div className="lp-features-inner">
        <div className="lp-features-head">
          <h2>A workspace as considered as the cars inside it.</h2>
          <p>Four primitives, composed with restraint. Each tool earns its place by removing a decision rather than adding one.</p>
        </div>
        <div className="lp-features-grid">
          {FEATURES.map(({ Icon, title, body }) => (
            <div key={title} className="lp-feature-card">
              <div className="lp-feature-icon"><Icon /></div>
              <h3>{title}</h3>
              <p>{body}</p>
              <div className="lp-feature-line" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Garage ─────────────────────────────────────────────────────────────── */
function LpGarage() {
  return (
    <section id="garage" className="lp-garage">
      <div className="lp-garage-inner">
        <div className="lp-garage-copy">
          <span className="lp-garage-eyebrow">The Resilient Gallery</span>
          <h2>Every vehicle, framed<br />with intention.</h2>
          <p>Drop a photo, plate or VIN - Sangrila assembles a living dossier. Service intervals, ownership timeline, even paint codes, ready before you ask.</p>
          <div className="lp-garage-stats">
            {[["38k","miles tracked"],["12","services logged"],["A+","condition"]].map(([n,l]) => (
              <div key={l} className="lp-stat">
                <div className="lp-stat-n">{n}</div>
                <div className="lp-stat-l">{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lp-garage-visual">
          <div className="lp-gallery-card">
            <img src="/white-sedan.jpg" alt="White sedan tracked in Sangrila" loading="lazy" />
            <div className="lp-gallery-meta">
              <div>
                <div className="lp-gallery-meta-label">Garage - Bay 03</div>
                <div className="lp-gallery-meta-title">2023 Sedan - Alabaster White</div>
              </div>
              <span className="lp-gallery-badge">Owned - 18mo</span>
            </div>
          </div>
          <div className="lp-notif">
            <div className="lp-notif-icon"><IconBell /></div>
            <div>
              <div className="lp-notif-title">Oil service due</div>
              <div className="lp-notif-body">Scheduled for next Tuesday, 9:30 AM at Holden's Auto.</div>
            </div>
          </div>
          <div className="lp-odo">
            <div className="lp-odo-label">Odometer</div>
            <div className="lp-odo-value">38,420 mi</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── CTA ────────────────────────────────────────────────────────────────── */
function LpCTA({ onOpen }: { onOpen: () => void }) {
  return (
    <section id="pricing" className="lp-cta">
      <div className="lp-cta-box">
        <div className="lp-cta-glow" />
        <div className="lp-cta-inner">
          <h2>Bring your garage into focus.</h2>
          <p>Free for up to three vehicles. No card, no setup - start in under a minute.</p>
          <div className="lp-cta-btns">
            <button className="lp-btn-cta-inv" onClick={onOpen}>
              Create your garage <IconArrowRight />
            </button>
            <button className="lp-btn-cta-ghost">Talk to the team</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ─────────────────────────────────────────────────────────────── */
function LpFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-footer-inner">
        <div className="lp-footer-brand">
          <div className="lp-footer-logo"><IconWrench /></div>
          <span className="lp-footer-name">Sangrila Garage</span>
          <span style={{ marginLeft: 8 }}>&copy; 2026 - Built in Kathmandu.</span>
        </div>
        <div className="lp-footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Status</a>
        </div>
      </div>
    </footer>
  );
}
