import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function MotionLayer() {
  const cursor = useRef(null);
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('motion-paused', paused);
    document.documentElement.classList.toggle('home-route', pathname === '/');
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting) { e.target.classList.add('revealed'); observer.unobserve(e.target); } }), { threshold: .08 });
    document.querySelectorAll('.section-heading,.timeline-row,.project-card,.event-card,.skill-group,.about-bento article').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
    let frame, x = 0, y = 0, tx = 0, ty = 0, visible = false;
    const move = e => {
      if(e.pointerType === 'touch' || media.matches || paused) return;
      tx = Math.min(e.clientX + 20, innerWidth - 190); ty = Math.min(e.clientY + 24, innerHeight - 45);
      if(!visible) { x = tx; y = ty; visible = true; }
      cursor.current.style.opacity = '1';
      cursor.current.textContent = e.target.closest('.event-card') ? 'Explore the memories ↗' : e.target.closest('.project-card') ? 'Take a closer look ↗' : 'Hey, this is me ✌';
      document.documentElement.style.setProperty('--pointer-x', `${(e.clientX / innerWidth - .5) * 14}px`);
    };
    const leave = () => { visible = false; if(cursor.current) cursor.current.style.opacity = '0'; };
    const tick = () => { x += (tx-x)*.15; y += (ty-y)*.15; if(cursor.current) cursor.current.style.transform = `translate3d(${x}px,${y}px,0)`; frame = requestAnimationFrame(tick); };
    if(!paused && !media.matches && matchMedia('(pointer: fine)').matches) frame = requestAnimationFrame(tick);
    else leave();
    window.addEventListener('pointermove', move); document.addEventListener('pointerleave', leave); window.addEventListener('blur', leave);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('pointermove',move); document.removeEventListener('pointerleave',leave); window.removeEventListener('blur',leave); };
  }, [pathname, paused]);
  return <><div className="cosmic-dust" aria-hidden="true" /><div ref={cursor} className="live-cursor" aria-hidden="true" /><button className="motion-control" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? '▶ Motion' : 'Ⅱ Motion'}</button></>;
}

// Coarse geographic silhouettes create a dotted land mask without a texture request.
const continents = [[[-168,70],[-130,72],[-105,55],[-60,48],[-82,24],[-100,17],[-125,48]], [[-80,12],[-48,0],[-35,-10],[-53,-36],[-70,-55],[-78,-15]], [[-18,35],[10,38],[35,30],[50,10],[32,-30],[18,-35],[-3,-5]], [[-10,36],[-12,60],[40,72],[100,75],[170,60],[140,35],[105,0],[75,8],[45,35]], [[112,-12],[138,-10],[155,-25],[145,-40],[115,-35]], [[-52,60],[-20,80],[-55,83]], [[45,-13],[50,-25],[45,-25]]];
function inside(x,y,poly) { let yes=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))yes=!yes;} return yes; }
export function RotatingGlobe() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas=ref.current, ctx=canvas.getContext('2d'); if(!ctx)return;
    const dpr=Math.min(devicePixelRatio,2); canvas.width=540*dpr; canvas.height=490*dpr; ctx.scale(dpr,dpr);
    const points=[]; for(let lat=-80;lat<=80;lat+=5)for(let lon=-180;lon<180;lon+=5)points.push({lat:lat*Math.PI/180,lon:lon*Math.PI/180,land:continents.some(p=>inside(lon,lat,p))});
    const media=matchMedia('(prefers-reduced-motion: reduce)'); let frame, angle=-1.1,last=0,visible=true;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;}); observer.observe(canvas);
    const draw=time=>{
      const delta=last?Math.min(time-last,50):0;last=time;
      if(visible){
        if(!media.matches&&!document.documentElement.classList.contains('motion-paused'))angle+=delta*.000075;
        ctx.clearRect(0,0,540,490);
        const project=(lat,lon)=>{const l=lon+angle;return {x:270+185*Math.cos(lat)*Math.sin(l),y:245-185*Math.sin(lat),z:Math.cos(lat)*Math.cos(l)};};
        points.forEach(p=>{const v=project(p.lat,p.lon);if(v.z<0)return;ctx.beginPath();ctx.arc(v.x,v.y,p.land?1.65: .7,0,Math.PI*2);ctx.fillStyle=p.land?`rgba(195,199,203,${.25+v.z*.65})`:`rgba(90,100,110,${.12+v.z*.2})`;ctx.fill();});
        const kol=project(22.57*Math.PI/180,88.36*Math.PI/180);if(kol.z>0){ctx.fillStyle='#ff663e';ctx.beginPath();ctx.arc(kol.x,kol.y,4,0,Math.PI*2);ctx.fill();ctx.font='11px monospace';ctx.fillText('KOLKATA',kol.x+12,kol.y-10);}
      }
      frame=requestAnimationFrame(draw);
    }; frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);observer.disconnect();};
  },[]);
  return <div className="globe-wrap" role="img" aria-label="Rotating dotted Earth with a marker at Kolkata, West Bengal"><svg className="orbital-dial" viewBox="0 0 540 490" aria-hidden="true"><defs><path id="degree-ring" d="M270,20a225,225 0 1,1 -1,0" /></defs><g className="dial-spin"><circle cx="270" cy="245" r="225" fill="none" stroke="#636368" strokeDasharray="1 10"/><text fill="#999" fontSize="11" letterSpacing="10"><textPath href="#degree-ring">000 · 030 · 060 · 090 · 120 · 150 · 180 · 210 · 240 · 270 · 300 · 330 ·</textPath></text></g><g className="ring-spin"><ellipse cx="270" cy="245" rx="260" ry="95" fill="none" stroke="#585052"/><circle cx="530" cy="245" r="4" fill="#ff663e"/></g><circle cx="270" cy="245" r="205" fill="none" stroke="#29292f"/></svg><canvas ref={ref} className="earth-canvas" /></div>;
}
