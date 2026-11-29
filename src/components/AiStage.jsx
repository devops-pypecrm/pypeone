import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

/**
 * Pinned intro of the home "Pype AI" section.
 * 1. Headline + CTAs, with the top of a gradient card and the robot's helmet peeking in below.
 * 2. On scroll the headline lifts away, the card grows and the robot (no eyes) rises into it.
 * 3. The glowing eyes then fade in over the faceplate (a second, pixel-aligned layer) and mono labels scramble in.
 *
 * Performance: scroll writes transforms / opacity straight to the DOM inside one rAF (no React state per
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

/** Robot cut-outs from /robot.png: the plain version, plus the eyes version masked to the faceplate (same framing).
 *  Eye rings sit at 43.1% / 58.3% across and 29.8% down the image. */
function Robot({ eyesRef }) {
  return (
    <div className="ais-robot">
      <img className="ais-robot-base" src="/ai/robot-base.webp" alt="A Pype AI robot in a shirt and tie" width="1870" height="1640" decoding="async" />
      <div ref={eyesRef} className="ais-robot-eyes">
        <img src="/ai/robot-eyes.webp" alt="" width="1870" height="1640" decoding="async" />
        <i style={{ left: '43.1%' }} /><i style={{ left: '58.3%' }} />
      </div>
    </div>
  );
}

const EYES_ON = 0.6, CTA_ON = 0.74;

const LABELS = [
  { t: 'WORKS 24/7', x: '19%', y: '20%', at: 0.7, line: 'r' },
  { t: 'ONE BRAIN', x: '63%', y: '16%', at: 0.72, big: true },
  { t: 'YOU APPROVE EVERY ACTION', x: '13%', y: '50%', at: 0.76, big: true, wrap: true },
  { t: 'CITES EVERY SOURCE', x: '68%', y: '58%', at: 0.74, line: 'l' },
  { t: 'CRM · ERM · CAMPUS', x: '60%', y: '3%', at: 0.78, small: true },
];

export default function AiStage() {
  const stage = useRef(null), sticky = useRef(null), intro = useRef(null), card = useRef(null), bg = useRef(null), fig = useRef(null), eyes = useRef(null);
  const [p, setP] = useState(0);      // coarse progress, only updated when a threshold is crossed

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, geo = { h: 0, top: 0 }, lastStep = -1;
    const steps = [EYES_ON, CTA_ON, ...LABELS.map((l) => l.at)].sort();

    const measure = () => {
      const S = sticky.current;
      if (S) geo = { h: S.clientHeight, top: parseFloat(getComputedStyle(S).top) || 0 };
    };

    const apply = (pr) => {
      const out = range(pr, 0, 0.2), cardIn = range(pr, 0, 0.36), rise = range(pr, 0, 0.5), lit = range(pr, 0.54, 0.68);
      intro.current.style.transform = `translate3d(0, ${(-out * 140).toFixed(1)}px, 0)`;
      intro.current.style.opacity = (1 - out * 1.4).toFixed(3);
      // glow rises from below and fades in; no hard edge, it melts into the white above
      bg.current.style.transform = `translate3d(0, ${((1 - cardIn) * 35).toFixed(2)}%, 0)`;
      bg.current.style.opacity = (0.35 + cardIn * 0.65).toFixed(3);
      fig.current.style.transform = `translate3d(0, ${((1 - rise) * geo.h * 0.42).toFixed(1)}px, 0)`;
      eyes.current.style.opacity = lit.toFixed(3);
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
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
  }, []);

  const cta = p > CTA_ON;
  return (
    <div ref={stage} className="ais-stage">
      <div ref={sticky} className={`ais-sticky ${p > EYES_ON ? 'awake' : ''}`}>
        <div ref={intro} className="ais-intro">
          <span className="ais-soon"><Sparkles size={14} /> Pype AI · Coming soon</span>
          <h2 id="ais-h">A new era of work,<br />with <span>Pype AI</span></h2>
          <div className="ais-ctas">
            <Link to="/ai#waitlist" className="ais-btn dark">Join the waitlist</Link>
            <Link to="/ai" className="ais-btn light">Learn more</Link>
          </div>
        </div>

        <div ref={card} className="ais-card">
          <div ref={bg} className="ais-card-bg" />
          {LABELS.filter((l) => l.big).map((l) => (
            <span key={l.t} className={`ais-label big ${l.wrap ? 'wrap' : ''} ${p > l.at ? 'on' : ''}`} style={{ left: l.x, top: l.y }}><Scramble text={l.t} on={p > l.at} /></span>
          ))}
          <div ref={fig} className="ais-fig"><Robot eyesRef={eyes} /></div>
          {LABELS.filter((l) => !l.big).map((l) => (
            <span key={l.t} className={`ais-label ${l.small ? 'small' : ''} ${l.line ? 'line-' + l.line : ''} ${p > l.at ? 'on' : ''}`} style={{ left: l.x, top: l.y }}><Scramble text={l.t} on={p > l.at} /></span>
          ))}
          <Link to="/ai#waitlist" className={`ais-btn dark ais-card-cta ${cta ? 'on' : ''}`} tabIndex={cta ? 0 : -1}>Join the Pype AI waitlist</Link>
        </div>
      </div>
    </div>
  );
}
