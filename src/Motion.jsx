import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cursorLabels } from './data/portfolioConfig';
import landDots from './data/landDots.json';
import { KOLKATA, spherePoint, rotatePoint, clampTilt } from './globeMath';

// ─── Section → cursor label map ───────────────────────────────────────────────
const SECTION_LABELS = {
  home:        cursorLabels.hero,
  about:       cursorLabels.about,
  experience:  cursorLabels.experience,
  hackathons:  cursorLabels.hackathons,
  skills:      cursorLabels.skills,
  work:        cursorLabels.work,
  contact:     cursorLabels.contact,
};

function getSectionLabel(el) {
  if (el.closest('.event-card'))   return cursorLabels.event;
  if (el.closest('.project-card')) return cursorLabels.project;
  let node = el;
  while (node && node !== document.body) {
    const id = node.id;
    if (id && SECTION_LABELS[id]) return SECTION_LABELS[id];
    node = node.parentElement;
  }
  return null;
}

// ─── Scroll-based active section tracker ─────────────────────────────────────
function useActiveSection() {
  const [active, setActive] = useState('home');
  const {pathname} = useLocation();
  useEffect(() => {
    const ids = ['home', 'about', 'experience', 'hackathons', 'skills', 'work', 'contact'];
    const els = ids.map(id => document.getElementById(id)).filter(Boolean);
    const obs = new IntersectionObserver(
      entries => { entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }); },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [pathname]);
  return active;
}

// ─── Rotating Dot Globe ───────────────────────────────────────────────────────
export function RotatingGlobe() {
  const canvasRef = useRef(null);
  const drag = useRef({active:false,x:0,y:0,dx:0,dy:0,vx:0,vy:0,moved:0,time:0});
  const release = e => {
    const state=drag.current;
    if(!state.active || e.pointerId !== state.pointerId)return;
    state.active=false;
    if(e.type==='pointercancel' || performance.now()-state.time>120){state.vx=0;state.vy=0;}
    if(e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(devicePixelRatio, 2);
    const W = 540, H = 490;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const points = landDots.map(([lat, lon]) => spherePoint(lat, lon));
    const grid = [];
    for (let lat = -75; lat <= 75; lat += 15) {
      grid.push(Array.from({ length: 181 }, (_, i) => spherePoint(lat, i * 2 - 180)));
    }
    for (let lon = -180; lon < 180; lon += 15) {
      grid.push(Array.from({ length: 91 }, (_, i) => spherePoint(i * 2 - 90, lon)));
    }

    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const homeAngle = -KOLKATA.lon * Math.PI / 180;
    const homeTilt = KOLKATA.lat * Math.PI / 180;
    const city = spherePoint(KOLKATA.lat, KOLKATA.lon);
    let frame, angle = homeAngle, tilt = homeTilt, last = 0, visible = true, dirty = true, returning = false;

    const obs = new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; });
    obs.observe(canvas);

    const project = point => {
      const v = rotatePoint(point, angle, tilt);
      return { x: W / 2 + 175 * v.x, y: H / 2 - 175 * v.y, z: v.z };
    };

    let pulse = 0;

    const draw = (time) => {
      const delta = last ? Math.min(time - last, 50) : 0;
      last = time;
      if(!media.matches && !document.documentElement.classList.contains('motion-paused')) pulse = (pulse + delta * 0.003) % (Math.PI * 2);

      if (visible && !document.hidden) {
        const paused = document.documentElement.classList.contains('motion-paused');
        const state=drag.current;
        if (state.home) {
          returning = true;
          state.home = false; state.dx = state.dy = state.vx = state.vy = 0; dirty = true;
        }
        const manual = state.dx !== 0 || state.dy !== 0;
        if (manual || state.active) returning = false;
        if (returning) {
          const distance = Math.atan2(Math.sin(homeAngle - angle), Math.cos(homeAngle - angle));
          const blend = media.matches || paused ? 1 : 1 - Math.exp(-delta / 140);
          angle += distance * blend; tilt += (homeTilt - tilt) * blend;
          dirty = true;
          if (Math.abs(distance) + Math.abs(homeTilt - tilt) < .002 || blend === 1) {
            angle = homeAngle; tilt = homeTilt; returning = false;
          }
        }
        if (!dirty && !manual && (media.matches || paused)) {
          frame = requestAnimationFrame(draw); return;
        }
        dirty = false;
        angle+=state.dx;tilt=clampTilt(tilt+state.dy);state.dx=0;state.dy=0;
        if(!state.active && !returning){
          if(media.matches || paused){state.vx=0;state.vy=0;}
          else {
            const step=delta/16.667;
            angle+=state.vx*step;tilt=clampTilt(tilt+state.vy*step);
            state.vx*=Math.pow(.92,step);state.vy*=Math.pow(.92,step);
            if(Math.abs(state.vx)+Math.abs(state.vy)<.001)angle+=delta*.00007;
          }
        }

        ctx.clearRect(0, 0, W, H);
        const glow = ctx.createRadialGradient(W/2, H/2, 155, W/2, H/2, 208);
        glow.addColorStop(0, '#21416a00'); glow.addColorStop(.48, '#3769b833'); glow.addColorStop(1, '#18335b00');
        ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
        ctx.beginPath(); ctx.arc(W/2, H/2, 175, 0, Math.PI*2);
        ctx.fillStyle = '#080d17'; ctx.fill();
        ctx.strokeStyle = '#7ca6df33'; ctx.lineWidth = .7; ctx.stroke();
        ctx.strokeStyle = '#6b8eb526'; ctx.lineWidth = .5;
        grid.forEach(line => {
          ctx.beginPath(); let started = false;
          line.forEach(point => {
            const v = project(point);
            if (v.z < 0) { started = false; return; }
            if (started) ctx.lineTo(v.x, v.y); else ctx.moveTo(v.x, v.y);
            started = true;
          }); ctx.stroke();
        });
        points.forEach(p => {
          const v = project(p);
          if (v.z < 0) return;
          const alpha = 0.25 + v.z * 0.65;
          const radius = .65 + v.z * .55;
          ctx.beginPath();
          ctx.arc(v.x, v.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(195,217,244,${alpha})`;
          ctx.fill();
        });

        const kol = project(city);
        if (kol.z > 0.05) {
          const pulseFactor = 0.65 + 0.35 * Math.sin(pulse);
          const ringR = 10 + 6 * pulseFactor;
          ctx.beginPath();
          ctx.arc(kol.x, kol.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,87,34,${0.35 * pulseFactor})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(kol.x, kol.y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ff5722';
          ctx.fill();
          ctx.font = '600 13px "DM Sans", sans-serif';
          const labelX = kol.x > W - 125 ? kol.x - 91 : kol.x + 13;
          ctx.fillStyle = '#080d17e8'; ctx.fillRect(labelX - 5, kol.y - 26, 77, 27);
          ctx.fillStyle = '#f8fafc'; ctx.fillText('Kolkata', labelX + 3, kol.y - 8);
        }
      }
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); obs.disconnect(); };
  }, []);

  return (
    <div className="globe-wrap" role="group" aria-label="Interactive globe: Kolkata, West Bengal">
      <svg className="orbital-dial" viewBox="0 0 540 490" aria-hidden="true">
        <defs>
          <path id="degree-ring" d="M270,22a223,223 0 1,1 -1,0" />
        </defs>
        <g className="dial-spin">
          <circle cx="270" cy="245" r="223" fill="none" stroke="#484850" strokeDasharray="1 9" strokeWidth="0.8" />
          <text fill="#666" fontSize="10" letterSpacing="9">
            <textPath href="#degree-ring">000 · 030 · 060 · 090 · 120 · 150 · 180 · 210 · 240 · 270 · 300 · 330 ·</textPath>
          </text>
        </g>
        <g className="ring-spin">
          <ellipse cx="270" cy="245" rx="258" ry="90" fill="none" stroke="#4a3f4f" strokeWidth="0.8" />
          <circle cx="528" cy="245" r="3.5" fill="#ff5722" opacity="0.9" />
        </g>
        <circle cx="270" cy="245" r="204" fill="none" stroke="#252529" strokeWidth="0.7" />
        <line x1="270" y1="41" x2="270" y2="449" stroke="#333" strokeWidth="0.5" strokeDasharray="2 8" />
        <line x1="66" y1="245" x2="474" y2="245" stroke="#333" strokeWidth="0.5" strokeDasharray="2 8" />
      </svg>
      <canvas ref={canvasRef} className="earth-canvas" tabIndex="0" role="img" aria-label="Interactive world globe with Kolkata marked. Drag or use arrow keys to rotate. Press Home to return to Kolkata."
        onPointerDown={e=>{if(e.button!==0 || !e.isPrimary)return;const state=drag.current;Object.assign(state,{active:true,pointerId:e.pointerId,x:e.clientX,y:e.clientY,vx:0,vy:0,moved:0,time:performance.now()});e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus({preventScroll:true});}}
        onPointerMove={e=>{const state=drag.current;if(!state.active || state.pointerId!==e.pointerId)return;const scale=3.5/e.currentTarget.getBoundingClientRect().width,now=performance.now(),dt=Math.max(now-state.time,8),dx=(e.clientX-state.x)*scale,dy=(e.clientY-state.y)*scale;state.dx+=dx;state.dy+=dy;state.vx=dx*16.667/dt;state.vy=dy*16.667/dt;state.moved+=Math.abs(e.clientX-state.x)+Math.abs(e.clientY-state.y);state.x=e.clientX;state.y=e.clientY;state.time=now;}}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={()=>{drag.current.active=false;}}
        onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();const state=drag.current;state.vx=state.vy=0;if(e.key==='Home')state.home=true;if(e.key==='ArrowLeft')state.dx-=.15;if(e.key==='ArrowRight')state.dx+=.15;if(e.key==='ArrowUp')state.dy-=.15;if(e.key==='ArrowDown')state.dy+=.15;}}/>

      <div className="globe-caption">Kolkata · West Bengal, India<small>22.57° N · 88.36° E · Drag or use arrow keys</small><button className="globe-reset" onClick={() => {drag.current.home = true;}}>Locate Kolkata</button></div>
    </div>
  );
}

// Text-only pointer follower. Native system cursor is unchanged.
export function MotionLayer() {
  const pill = useRef(null);
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);
  const activeSection = useActiveSection();
  const active = useRef(activeSection);
  useEffect(() => { active.current = activeSection; if(pill.current) pill.current.textContent = SECTION_LABELS[activeSection] || cursorLabels.default; }, [activeSection]);
  useEffect(() => {
    document.documentElement.classList.add('page-loaded');
    document.documentElement.classList.toggle('home-route', pathname === '/');
    document.documentElement.classList.toggle('motion-paused', paused);
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){ entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    }), {threshold:.07});
    const selector = '.section-heading,.timeline-row,.project-card,.event-card,.skill-group,.about-bento article';
    const seen = new WeakSet();
    const observeNew = () => document.querySelectorAll(selector).forEach(el => {
      if (seen.has(el)) return;
      seen.add(el);
      const siblings = [...el.parentElement.children].filter(node => node.matches(selector));
      el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el) * 55, 165)}ms`);
      el.classList.add('reveal'); observer.observe(el);
    });
    observeNew();
    const changes = new MutationObserver(observeNew);
    changes.observe(document.querySelector('main'), {childList:true, subtree:true});
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const touch = matchMedia('(hover: none), (pointer: coarse)');
    let frame, x=0, y=0, tx=0, ty=0, visible=false;
    const hide = () => {visible=false;cancelAnimationFrame(frame);frame=undefined;if(pill.current)pill.current.style.opacity='0';};
    const allowed = () => !paused && !reduced.matches && !touch.matches;
    const move = e => {
      if(!allowed() || e.pointerType==='touch') return;
      tx=Math.max(8,Math.min(e.clientX+20,innerWidth-(pill.current?.offsetWidth || 220)-12));
      ty=Math.max(8,Math.min(e.clientY+24,innerHeight-50));
      if(!visible){x=tx;y=ty;visible=true;}
      pill.current.style.opacity='1';
      pill.current.textContent=getSectionLabel(e.target) || (pathname==='/about'?cursorLabels.about:pathname==='/work'?cursorLabels.work:SECTION_LABELS[active.current]) || cursorLabels.default;
      if (frame === undefined) frame = requestAnimationFrame(tick);
    };
    let lastTick = 0;
    const tick=time=>{frame=undefined;const dt=lastTick?Math.min(time-lastTick,40):16.67;lastTick=time;const blend=1-Math.exp(-dt/65);x+=(tx-x)*blend;y+=(ty-y)*blend;if(pill.current)pill.current.style.transform=`translate3d(${x}px,${y}px,0)`;if(visible && Math.abs(tx-x)+Math.abs(ty-y)>.1)frame=requestAnimationFrame(tick);};
    const restart=()=>{hide();lastTick=0;};
    restart(); reduced.addEventListener('change',restart);touch.addEventListener('change',restart);
    window.addEventListener('pointermove',move);document.addEventListener('pointerleave',hide);window.addEventListener('blur',hide);
    return()=>{observer.disconnect();changes.disconnect();cancelAnimationFrame(frame);reduced.removeEventListener('change',restart);touch.removeEventListener('change',restart);window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',hide);window.removeEventListener('blur',hide);};
  },[pathname,paused]);
  return <><div className="cosmic-dust" aria-hidden="true"/><div ref={pill} className="live-cursor" aria-hidden="true"/><button className="motion-control" onClick={()=>setPaused(!paused)} aria-pressed={paused} title={paused?'Resume animations':'Pause animations'}>{paused?'▶ Motion':'Ⅱ Motion'}</button></>;
}
