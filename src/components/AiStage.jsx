import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { LogoMark } from './ui';

/**
 * Pinned intro of the home "Pype AI" section.
 * 1. Headline + CTAs with a glossy Pype AI visor floating below.
 * 2. On scroll the headline lifts away, a gradient card rises, a person silhouette rises into it and the visor
 *    drops onto their eyes. The silhouette then resolves into the full illustration and mono labels scramble in.
 *
 * Performance: scroll writes transforms / opacity / clip-path straight to the DOM inside one rAF (no React state per
 * frame, no layout properties). React state only changes at the two label thresholds.
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - (1 - t) ** 3;
const range = (p, a, b) => ease(clamp((p - a) / (b - a)));

const GLYPHS = '_/<>{}[]#!?-=+*\\';
const blank = (t) => t.replace(/\S/g, '_');

/** Text that resolves from random glyphs into its final string. Writes textContent directly, never re-renders. */
function Scramble({ text, on }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!on) { el.textContent = blank(text); return undefined; }
    let f = 0, id = 0;
    const step = () => {
      f++;
      el.textContent = text.split('').map((c, i) => (c === ' ' || i < f / 2 ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      if (f / 2 < text.length) id = setTimeout(step, 30);
    };
    step();
    return () => clearTimeout(id);
  }, [on, text]);
  return <span ref={ref}>{blank(text)}</span>;
}

/* Person illustration, viewBox 600 x 1200 (torso runs past the card bottom). Eye centres sit at (255, 300) and (345, 300). */
const SHAPES = {
  torso: 'M0 1200 V650 C25 590 120 565 210 550 Q236 545 246 532 Q300 568 354 532 Q364 545 390 550 C480 565 575 590 600 650 V1200 Z',
  neck: 'M252 400 V505 Q300 528 348 505 V400 Z',
  collar: 'M234 468 Q300 500 366 468 L372 548 Q300 578 228 548 Z',
  head: 'M300 140 C376 140 410 196 410 282 C410 342 399 386 374 419 C351 448 327 461 300 461 C273 461 249 448 226 419 C201 386 190 342 190 282 C190 196 224 140 300 140 Z',
  hair: 'M184 300 C166 232 176 150 228 120 C252 94 300 88 332 98 C376 102 412 128 422 182 C432 224 424 264 414 300 C410 262 404 234 390 212 C378 224 360 226 344 214 C324 228 294 226 274 212 C256 224 234 224 220 214 C208 238 194 264 184 300 Z',
};

function Person({ detailRef, silRef }) {
  return (
    <svg className="ais-person" viewBox="0 0 600 1200" aria-hidden="true">
      <defs>
        <radialGradient id="aisSkin" cx="46%" cy="40%" r="62%"><stop offset="0" stopColor="#e2ad86" /><stop offset=".6" stopColor="#c98c63" /><stop offset="1" stopColor="#a5684a" /></radialGradient>
        <linearGradient id="aisNeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f573b" /><stop offset=".5" stopColor="#b77953" /></linearGradient>
        <linearGradient id="aisKnit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7a26" /><stop offset=".45" stopColor="#f2560f" /><stop offset="1" stopColor="#d9430a" /></linearGradient>
        <radialGradient id="aisKnitHi" cx="50%" cy="0%" r="70%"><stop offset="0" stopColor="#ffb07a" stopOpacity=".55" /><stop offset="1" stopColor="#ff7a26" stopOpacity="0" /></radialGradient>
        <linearGradient id="aisHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2418" /><stop offset="1" stopColor="#1b110b" /></linearGradient>
        <pattern id="aisRib" width="9" height="10" patternUnits="userSpaceOnUse"><rect width="9" height="10" fill="none" /><path d="M4.5 0V10" stroke="#b83a06" strokeOpacity=".28" strokeWidth="2" /></pattern>
      </defs>

      <g ref={detailRef} className="ais-person-detail">
        <path d={SHAPES.torso} fill="url(#aisKnit)" />
        <path d={SHAPES.torso} fill="url(#aisKnitHi)" />
        <path d="M150 640 Q170 760 160 900 M450 640 Q430 760 440 900" stroke="#c03d07" strokeOpacity=".35" strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="300" cy="660" r="7" fill="#d9480c" stroke="#b83a06" strokeWidth="2" />
        <circle cx="300" cy="720" r="7" fill="#d9480c" stroke="#b83a06" strokeWidth="2" />
        <path d={SHAPES.neck} fill="url(#aisNeck)" />
        <path d={SHAPES.collar} fill="url(#aisKnit)" />
        <path d={SHAPES.collar} fill="url(#aisRib)" />
        <path d="M234 470 Q300 502 366 470" stroke="#ff9a5c" strokeOpacity=".6" strokeWidth="3" fill="none" />
        <ellipse cx="192" cy="306" rx="17" ry="33" fill="#b97a54" /><ellipse cx="408" cy="306" rx="17" ry="33" fill="#b97a54" />
        <path d="M196 290 Q186 306 197 324 M404 290 Q414 306 403 324" stroke="#8f573b" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d={SHAPES.head} fill="url(#aisSkin)" />
        {/* cheek / jaw shading */}
        <path d="M200 330 C206 392 240 440 300 452 C250 430 222 392 214 330 Z" fill="#9a5f42" opacity=".28" />
        <path d="M400 330 C394 392 360 440 300 452 C350 430 378 392 386 330 Z" fill="#9a5f42" opacity=".28" />
        {/* brows */}
        <path d="M222 266 Q252 252 282 262" stroke="#2a1a11" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M318 262 Q348 252 378 266" stroke="#2a1a11" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* eyes */}
        {[255, 345].map((x) => (
          <g key={x}>
            <path d={`M${x - 24} 301 Q${x} 285 ${x + 24} 301 Q${x} 314 ${x - 24} 301 Z`} fill="#f7efe6" />
            <circle cx={x} cy="300" r="10" fill="#4a2c1b" /><circle cx={x} cy="300" r="4.5" fill="#120a06" />
            <circle cx={x + 3.5} cy="296.5" r="2.4" fill="#fff" />
            <path d={`M${x - 25} 300 Q${x} 283 ${x + 25} 300`} stroke="#2a1a11" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* nose */}
        <path d="M286 366 Q290 378 300 376 Q310 378 314 366" stroke="#93593d" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M306 330 Q309 348 306 362" stroke="#efc19c" strokeWidth="6" strokeOpacity=".5" fill="none" strokeLinecap="round" />
        {/* mouth */}
        <path d="M272 410 Q287 401 300 405 Q313 401 328 410 Q300 424 272 410 Z" fill="#a2563f" />
        <path d="M274 410 Q300 416 326 410" stroke="#6e3423" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M284 428 Q300 433 316 428" stroke="#efc19c" strokeWidth="4" strokeOpacity=".45" fill="none" strokeLinecap="round" />
        {/* hair */}
        <path d={SHAPES.hair} fill="url(#aisHair)" />
        <path d="M226 150 Q270 118 340 126 M216 184 Q262 150 330 152 Q372 156 398 184 M244 200 Q258 176 290 172 M318 196 Q344 172 380 190 M200 240 Q206 206 230 190" stroke="#6b4630" strokeWidth="4" strokeOpacity=".65" fill="none" strokeLinecap="round" />
        <path d="M250 134 Q300 112 352 124" stroke="#8a5d40" strokeWidth="6" strokeOpacity=".45" fill="none" strokeLinecap="round" />
      </g>

      <g ref={silRef} className="ais-person-sil" fill="#f39a86">
        {Object.values(SHAPES).map((d) => <path key={d} d={d} />)}
        <ellipse cx="192" cy="306" rx="17" ry="33" /><ellipse cx="408" cy="306" rx="17" ry="33" />
      </g>
    </svg>
  );
}

/** Glossy domino visor ("spectacles"), viewBox 300 x 120. Eye holes centred at (105, 56) and (195, 56). */
function Visor() {
  const outer = 'M38 4 H262 Q296 4 296 40 V84 Q296 116 262 116 H198 Q182 116 174 102 Q165 86 150 86 Q135 86 126 102 Q118 116 102 116 H38 Q4 116 4 84 V40 Q4 4 38 4 Z';
  const holes = 'M65 56 A40 25 0 1 0 145 56 A40 25 0 1 0 65 56 Z M155 56 A40 25 0 1 0 235 56 A40 25 0 1 0 155 56 Z';
  return (
    <svg className="ais-visor-svg" viewBox="0 0 300 120" aria-hidden="true">
      <defs>
        <linearGradient id="aisVg" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stopColor="#ff7a1a" /><stop offset=".38" stopColor="#f43f8e" /><stop offset=".68" stopColor="#a855f7" /><stop offset="1" stopColor="#3b82f6" /></linearGradient>
        <linearGradient id="aisVshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".28" stopColor="#fff" stopOpacity="0" /><stop offset=".7" stopColor="#1e1b4b" stopOpacity="0" /><stop offset="1" stopColor="#1e1b4b" stopOpacity=".4" /></linearGradient>
        <linearGradient id="aisVrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b0764" stopOpacity=".55" /><stop offset=".6" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#fff" stopOpacity=".85" /></linearGradient>
        <radialGradient id="aisVspec" cx="30%" cy="18%" r="40%"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={outer + holes} fillRule="evenodd" fill="url(#aisVg)" />
      <path d={outer + holes} fillRule="evenodd" fill="url(#aisVshade)" />
      <path d={outer + holes} fillRule="evenodd" fill="url(#aisVspec)" />
      <path d={holes} fill="none" stroke="url(#aisVrim)" strokeWidth="5" />
      <path d={outer} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" />
    </svg>
  );
}

const LABELS = [
  { t: 'WORKS 24/7', x: '19%', y: '20%', at: 0.6, line: 'r' },
  { t: 'ONE BRAIN', x: '57%', y: '17%', at: 0.62, big: true },
  { t: 'YOU APPROVE EVERY ACTION', x: '22%', y: '54%', at: 0.66, big: true, wrap: true },
  { t: 'CITES EVERY SOURCE', x: '68%', y: '58%', at: 0.64, line: 'l' },
  { t: 'CRM · ERM · CAMPUS', x: '60%', y: '3%', at: 0.68, small: true },
];

export default function AiStage() {
  const stage = useRef(null), sticky = useRef(null), intro = useRef(null), card = useRef(null);
  const fig = useRef(null), detail = useRef(null), sil = useRef(null), visor = useRef(null), visorIn = useRef(null);
  const [p, setP] = useState(0);      // coarse progress, only updated when a label threshold is crossed

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, geo = { dx: 0, dy: 0, s: 1, h: 0, top: 0 }, lastStep = -1;
    const steps = [0.55, ...LABELS.map((l) => l.at)].sort();

    // Visor rests at its landed spot in CSS; the float position is a transform away from it.
    const measure = () => {
      const S = sticky.current, v = visor.current;
      if (!S || !v) return;
      const W = S.clientWidth, H = S.clientHeight, lw = v.offsetWidth;
      const floatW = Math.min(W < 700 ? W * 0.74 : 460, 460);
      geo = { dx: W / 2 - (v.offsetLeft + lw / 2), dy: H * (W < 700 ? 0.58 : 0.62) - (v.offsetTop + v.offsetHeight / 2), s: floatW / lw, h: H, top: parseFloat(getComputedStyle(S).top) || 0 };
    };

    const apply = (pr) => {
      const out = range(pr, 0, 0.2), cardIn = range(pr, 0.03, 0.4), rise = range(pr, 0.12, 0.55), drop = range(pr, 0.05, 0.55), reveal = range(pr, 0.5, 0.64);
      intro.current.style.transform = `translate3d(0, ${(-out * 140).toFixed(1)}px, 0)`;
      intro.current.style.opacity = (1 - out * 1.4).toFixed(3);
      card.current.style.clipPath = `inset(${((1 - cardIn) * 100).toFixed(2)}% 0 0 0 round 28px)`;
      fig.current.style.transform = `translate3d(0, ${((1 - rise) * geo.h * 0.8).toFixed(1)}px, 0)`;
      detail.current.style.opacity = reveal.toFixed(3);
      sil.current.style.opacity = (1 - reveal).toFixed(3);
      const k = 1 - drop;
      visor.current.style.transform = `translate3d(${(geo.dx * k).toFixed(1)}px, ${(geo.dy * k).toFixed(1)}px, 0) scale(${(1 + (geo.s - 1) * k).toFixed(4)})`;
      visorIn.current.style.setProperty('--bob', k.toFixed(3));
      const step = steps.filter((s) => pr > s).length;
      if (step !== lastStep) { lastStep = step; setP(pr); }
    };

    const tick = () => {
      raf = 0;
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect(), span = r.height - sticky.current.clientHeight;
      apply(reduce ? 1 : clamp(span > 0 ? (geo.top - r.top) / span : 1));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onResize = () => { measure(); onScroll(); };

    measure(); tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
  }, []);

  const landed = p > 0.55;
  return (
    <div ref={stage} className="ais-stage">
      <div ref={sticky} className="ais-sticky">
        <div ref={intro} className="ais-intro">
          <span className="ais-soon"><Sparkles size={14} /> Pype AI · Coming soon</span>
          <h2 id="ais-h">A new era of work,<br />with <span>Pype AI</span></h2>
          <div className="ais-ctas">
            <Link to="/ai#waitlist" className="ais-btn dark">Join the waitlist</Link>
            <Link to="/ai" className="ais-btn light">Learn more</Link>
          </div>
        </div>

        <div ref={card} className="ais-card">
          <div className="ais-card-bg" />
          {LABELS.filter((l) => l.big).map((l) => (
            <span key={l.t} className={`ais-label big ${l.wrap ? 'wrap' : ''} ${p > l.at ? 'on' : ''}`} style={{ left: l.x, top: l.y }}><Scramble text={l.t} on={p > l.at} /></span>
          ))}
          <div ref={fig} className="ais-fig"><Person detailRef={detail} silRef={sil} /></div>
          {LABELS.filter((l) => !l.big).map((l) => (
            <span key={l.t} className={`ais-label ${l.small ? 'small' : ''} ${l.line ? 'line-' + l.line : ''} ${p > l.at ? 'on' : ''}`} style={{ left: l.x, top: l.y }}><Scramble text={l.t} on={p > l.at} /></span>
          ))}
          <Link to="/ai#waitlist" className={`ais-btn dark ais-card-cta ${p > 0.62 ? 'on' : ''}`} tabIndex={p > 0.62 ? 0 : -1}>Join the Pype AI waitlist</Link>
        </div>

        <div ref={visor} className={`ais-visor ${landed ? 'landed' : ''}`}>
          <div ref={visorIn} className="ais-visor-in">
            <Visor />
            <span className="ais-visor-mark"><LogoMark light /> Pype AI</span>
          </div>
        </div>
      </div>
    </div>
  );
}
