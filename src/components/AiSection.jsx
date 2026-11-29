import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Phone, Settings, School, Globe, Sparkles, Loader } from 'lucide-react';
import AiStage from './AiStage';
import { Reveal } from './ui';

/**
 * Home "Pype AI" section.
 * 1. AiStage: pinned intro where a person rises into a gradient card and the Pype AI visor lands on their eyes.
 * 2. A dark panel slides up over the card: brand lockup, headline, platform pills and a glow arc.
 * 3. Two feature grids with looping micro-animations, then an aurora CTA.
 */

function useInView(threshold = 0.3) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on];
}

/** Cycles 0..n-1 every `ms` while visible. */
function useCycle(n, ms, on) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(id);
  }, [n, ms, on]);
  return i;
}

/* ---------- feature card art ---------- */

function ArtWindows({ on }) {
  return (
    <div className={`ais-art ais-windows ${on ? 'on' : ''}`}>
      <span className="ais-chip-orb"><Sparkles size={18} /></span>
      {[0, 1, 2].map((i) => <div key={i} className="ais-win" style={{ '--i': i }}><i /><i /><i /></div>)}
    </div>
  );
}

const SOURCES = [['Pype AI', Sparkles], ['PypeCRM', Phone], ['PypeERM', Settings], ['Pype Campus', School], ['The web', Globe]];
function ArtSources({ on }) {
  const i = useCycle(SOURCES.length - 1, 1400, on) + 1;
  return (
    <div className="ais-art">
      <div className="ais-menu">
        <small>Sources for this answer</small>
        {SOURCES.map(([n, Icon], k) => (
          <div key={n} className={`ais-menu-row ${k === i ? 'sel' : ''}`}><Icon size={15} /> {n} {k === i && <Check size={15} className="ais-tick" />}</div>
        ))}
      </div>
    </div>
  );
}

const PREFS = [['tone', '"warm, short, no jargon"'], ['reports_to', '"Principal, every Monday"'], ['prefers', '"tables over paragraphs"'], ['fee_reminders', '"after 5 days, by WhatsApp"'], ['branches', '"Kochi, Thrissur, Calicut"']];
function ArtPrefs({ on }) {
  return (
    <div className={`ais-art ais-term ${on ? 'on' : ''}`}>
      {PREFS.map(([k, v], i) => <div key={k} style={{ '--i': i }}><b>{k}</b><span>{v}</span></div>)}
    </div>
  );
}

function ArtMemory({ on }) {
  const i = useCycle(2, 2200, on);
  const vals = ['Follow-ups by 11 AM', 'Parents prefer Malayalam'];
  return (
    <div className="ais-art">
      <div className="ais-mem">
        <div className="ais-mem-top">Memory updated <Sparkles size={13} /></div>
        <small>WORK PREFERENCE</small>
        <div key={i} className="ais-mem-val">{vals[i]}</div>
      </div>
    </div>
  );
}

const PRODUCTS = ['PypeCRM', 'PypeERM', 'Pype Campus', 'The web'];
function ArtCarousel({ on }) {
  const i = useCycle(PRODUCTS.length, 1600, on);
  return (
    <div className="ais-art ais-carousel">
      <span className="ais-arrow">▶</span>
      <div className="ais-stack">
        {PRODUCTS.map((n, k) => {
          const d = ((k - i + PRODUCTS.length + 1) % PRODUCTS.length) - 1;
          return <div key={n} className={`ais-pill d${d}`}>{n}</div>;
        })}
      </div>
      <span className="ais-arrow">◀</span>
    </div>
  );
}

const ROLES = [['Counsellor', '#f59e0b'], ['Accountant', '#3b82f6'], ['Class teacher', '#a855f7']];
function ArtTeam({ on }) {
  const i = useCycle(ROLES.length, 1800, on);
  return (
    <div className="ais-art ais-team">
      {ROLES.map(([r, c], k) => (
        <div key={r} className={`ais-role ${k === i ? 'act' : ''}`}><i style={{ background: c }} />{r}{k === i && <span className="ais-dot" />}</div>
      ))}
    </div>
  );
}

function ArtHub({ on }) {
  return (
    <div className={`ais-art ais-hub ${on ? 'on' : ''}`}>
      <svg viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true">
        {[[0, 30], [0, 80], [0, 130], [300, 40], [300, 120]].map(([x, y], k) => (
          <path key={k} d={`M${x} ${y} C ${x ? 220 : 80} ${y}, ${x ? 220 : 80} 80, 150 80`} style={{ '--i': k }} />
        ))}
      </svg>
      {[[Phone, '8%', '14%'], [School, '8%', '72%'], [Settings, '84%', '20%'], [Globe, '84%', '68%']].map(([Icon, x, y], k) => (
        <span key={k} className="ais-node" style={{ left: x, top: y }}><Icon size={16} /></span>
      ))}
      <div className="ais-core"><Sparkles size={30} /></div>
      <span className="ais-online"><i /> SOURCES ONLINE</span>
    </div>
  );
}

const TASKS = ['Remind 12 parents about Term 2 fees', 'Call back 3 warm leads from Monday'];
function ArtAmbient({ on }) {
  const i = useCycle(3, 1500, on);
  return (
    <div className="ais-art ais-amb">
      <div className="ais-gather"><Loader size={15} className="spin" /> Gathering data <Sparkles size={16} /></div>
      {TASKS.map((t, k) => <div key={t} className={`ais-task ${k < i ? 'in' : ''}`} style={{ '--c': k ? '#22c55e' : '#6366f1' }}><i />{t}</div>)}
    </div>
  );
}

function ArtReport({ on }) {
  return (
    <div className={`ais-art ais-report ${on ? 'on' : ''}`}>
      <p className="ais-ghost">Admissions update, week of 24 Nov: enquiries up 12% across branches, document verification is the slowest step…</p>
      <div className="ais-prog">
        <span className="ais-prog-orb"><Sparkles size={20} /></span>
        <div><small>Report in progress…</small><div className="ais-bar"><i /></div></div>
      </div>
      <p className="ais-ghost">Fee collection is on track at 82% of the term target, with two branches below…</p>
    </div>
  );
}

function Feature({ tag, text, Art }) {
  const [ref, on] = useInView(0.35);
  return (
    <div ref={ref} className="ais-cell">
      <h4>{tag}</h4>
      <p>{text}</p>
      <Art on={on} />
    </div>
  );
}

const ROW1 = [
  ['YOUR DATA', 'Pype AI will see your leads, admissions, fees and attendance across PypeOne, so it already knows what is happening without a brief.', ArtWindows],
  ['CITED ANSWERS', 'Every answer will show exactly where it came from: a CRM record, an ERM report, a Campus register or a public web source.', ArtSources],
  ['YOUR WAY OF WORKING', 'It will learn how your team talks and works: your tone, your reporting chain, your branches and your preferences.', ArtPrefs],
];
const ROW2 = [
  ['MEMORY & PREFERENCES', 'Pype AI will remember how each person likes to work and get more useful every time it is used.', ArtMemory],
  ['EVERY PRODUCT, ONE BRAIN', 'PypeCRM, PypeERM and Pype Campus feed one central system instead of separate assistants.', ArtCarousel],
  ['TEAM-WIDE AI', 'Counsellors, accountants and teachers each get help that fits their role and their access.', ArtTeam],
  ['CONNECTED SOURCES', 'It will draw on every PypeOne product and knowledge from across the web, with sources cited.', ArtHub],
  ['AMBIENT SUGGESTIONS', 'Pype AI will surface the follow-ups and reminders that matter before you think to ask.', ArtAmbient],
  ['REPORTS ON REQUEST', 'Ask a complex question in plain language and get a written report back, ready to review.', ArtReport],
];

export default function AiSection() {
  return (
    <section className="ais" aria-labelledby="ais-h">
      <AiStage />

      <div className="ais-dark">
        <div className="ais-head">
          <Reveal><div className="ais-lockup"><span className="ais-lockup-orb"><Sparkles size={26} /></span>Pype AI</div></Reveal>
          <Reveal delay={0.05}><h3>The best AI is <em>your</em> AI</h3></Reveal>
          <Reveal delay={0.1}><p>Built into your CRM, your institution and your team’s daily work.</p></Reveal>
          <Reveal delay={0.15}><div className="ais-plat"><span>PLANNED FOR</span><span>WEB</span><span>ANDROID</span><span>IOS</span></div></Reveal>
          <div className="ais-arc" />
        </div>

        <div className="wrap">
          <div className="ais-grid">{ROW1.map(([t, d, A]) => <Feature key={t} tag={t} text={d} Art={A} />)}</div>

          <Reveal className="ais-sub"><h3>Nothing else works across your whole business</h3><p>Planned capabilities. Pype AI is in development and not yet available.</p></Reveal>

          <div className="ais-grid">{ROW2.map(([t, d, A]) => <Feature key={t} tag={t} text={d} Art={A} />)}</div>
        </div>

        <div className="ais-cta">
          <Reveal><h3>The only AI that already<br />knows your work</h3></Reveal>
          <Reveal delay={0.08} className="ais-cta-btns">
            <Link to="/ai#waitlist" className="ais-btn light">Join the Pype AI waitlist <ArrowRight size={17} /></Link>
            <Link to="/ai" className="ais-link">Learn more</Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
