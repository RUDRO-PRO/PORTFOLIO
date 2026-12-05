import React, { useEffect, useRef } from 'react';
import {
  BufferGeometry,
  Clock,
  Float32BufferAttribute,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const VERTEX_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uStep;
  uniform float uViewportScale;
  uniform float uCamZ;
  uniform vec2 uPortraitSize;
  uniform vec2 uPortraitOffset;

  attribute vec2 aPortraitUV;
  attribute vec3 aColor;
  attribute float aAlpha;
  attribute float aLuminance;
  attribute vec3 aRandom;
  attribute float aNormY;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vLuminance;
  varying float vNormY;

  // Compact 3D Simplex Noise (Ashima Arts)
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vLuminance = aLuminance;
    vNormY = aNormY;

    vec3 originPos = vec3(
      aPortraitUV.x * uPortraitSize.x + uPortraitOffset.x,
      aPortraitUV.y * uPortraitSize.y + uPortraitOffset.y,
      0.0
    );

    float scatter = pow(clamp(uProgress, 0.0, 1.0), 1.15);

    vec3 pos = originPos;
    if (scatter > 0.0005) {
      vec3 localPos = vec3(aPortraitUV.x * uPortraitSize.x, aPortraitUV.y * uPortraitSize.y, 0.0);
      vec3 pSample = localPos * 0.0085 + vec3(0.0, 0.0, uTime * 0.12);
      float nx = snoise(pSample + vec3(0.0, uProgress * 1.35, aRandom.x * 2.0));
      float ny = snoise(pSample + vec3(5.2, uProgress * 1.35, aRandom.y * 2.0));
      float nz = snoise(pSample + vec3(11.4, uProgress * 1.35, aRandom.z * 2.0));
      vec3 curl = vec3(nx, ny + 0.32, nz);

      vec2 radial2D = normalize(localPos.xy + vec2(0.001, -30.0) + (aRandom.xy - 0.5) * 28.0);
      vec3 radial = vec3(
        radial2D * (70.0 + aRandom.x * 150.0),
        (aRandom.z - 0.32) * 280.0
      );

      pos += (radial * 0.65 + curl * 135.0) * scatter;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float restDiameter = uStep * (1.44 + 0.22 * aLuminance);
    float burstScale = 1.0 + sin(min(uProgress * 3.14159, 3.14159)) * 0.35 * (0.4 + aLuminance);
    float fadeShrink = mix(1.0, 0.42 + 0.45 * aRandom.y, smoothstep(0.35, 1.0, uProgress));
    float perspectiveFactor = uCamZ / max(45.0, -mvPosition.z);

    gl_PointSize = restDiameter * burstScale * fadeShrink * uPixelRatio * uViewportScale * perspectiveFactor;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uAlpha;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vLuminance;
  varying float vNormY;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float softStart = mix(0.36, 0.14, uProgress);
    float circle = 1.0 - smoothstep(softStart, 0.5, dist);

    float highlightLift = 1.0 + 0.08 * smoothstep(0.30, 1.0, vLuminance) * (1.0 - uProgress)
                        + 0.26 * vLuminance * uProgress;
    vec3 color = clamp(vColor * highlightLift, 0.0, 1.0);

    float bottomFade = 1.0 - smoothstep(0.76, 0.96, vNormY);

    float alpha = circle * vAlpha * bottomFade * uAlpha;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(color, alpha);
  }
`;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Mounts ONLY the full-viewport WebGL canvas and pairs with the existing Hero portrait <img>.
 * Leaving the <img> outside this lazy component keeps LCP immediate and untouched on route transitions.
 */
export default function WebGLPortrait({ heroRef, imgRef, wrapRef, src, width = 780, height = 967 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const imgEl = imgRef?.current;
    const wrapEl = wrapRef?.current;
    const heroEl = heroRef?.current;
    if (!canvas || !imgEl || !wrapEl || !heroEl) return;

    imgEl.style.opacity = '1';
    canvas.style.opacity = '0';

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      return;
    }

    let renderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    let cancelled = false;
    let rafId = null;
    let geometry = null;
    let material = null;
    let points = null;
    let gsapCtx = null;
    let removeMobileScroll = null;

    const isMobile = window.innerWidth < 768;
    const SW = isMobile ? 340 : 460;
    const SH = Math.round(SW * (height / width));
    const step = isMobile ? 4 : 2;
    const fov = 45;
    const fovRad = (fov * Math.PI) / 180;
    const titleEl = isMobile ? heroEl.querySelector('.hero-title') : null;
    const starEl = isMobile ? heroEl.querySelector('.title-star') : null;
    const calloutEl = isMobile ? heroEl.querySelector('.hero-callout') : null;
    const toplineEl = isMobile ? heroEl.querySelector('.hero-topline') : null;
    const microEl = isMobile ? heroEl.querySelector('.hero-micro') : null;
    const tagsEl = isMobile ? heroEl.querySelector('.hero-role-tags') : null;

    const scene = new Scene();
    const camera = new PerspectiveCamera(fov, window.innerWidth / window.innerHeight, 1, 3000);

    const uniforms = {
      uProgress: { value: 0.0 },
      uTime: { value: 0.0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uStep: { value: step },
      uViewportScale: { value: 1.0 },
      uCamZ: { value: 800.0 },
      uAlpha: { value: 1.0 },
      uPortraitSize: { value: [SW, SH] },
      uPortraitOffset: { value: [0, 0] },
    };

    const syncLayout = () => {
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(cw, ch, false);
      renderer.setClearColor(0x000000, 0);

      const camZ = (ch * 0.5) / Math.tan(fovRad * 0.5);
      camera.aspect = cw / Math.max(1, ch);
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      uniforms.uPixelRatio.value = dpr;
      uniforms.uCamZ.value = camZ;

      const cRect = canvas.getBoundingClientRect();
      const iRect = imgEl.getBoundingClientRect();
      const iw = iRect.width || SW;
      const ih = iRect.height || SH;

      const offsetX = (iRect.left + iw * 0.5) - (cRect.left + cRect.width * 0.5);
      const offsetY = (cRect.top + cRect.height * 0.5) - (iRect.top + ih * 0.5);

      uniforms.uPortraitSize.value = [iw, ih];
      uniforms.uPortraitOffset.value = [offsetX, offsetY];
      uniforms.uViewportScale.value = ih / SH;
    };

    let visible = true;
    let needsRender = true;
    let ready = false;
    let targetMobileP = 0;
    let currentMobileP = 0;
    const clock = new Clock();

    const easeInOutPower1 = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const applyMobileScrollState = p => {
      const dispInput = Math.min(1, p / 0.85);
      uniforms.uProgress.value = easeInOutPower1(dispInput);
      uniforms.uAlpha.value = 1 - smoothstep(0.64, 0.98, p);
      if (p > 0.001) {
        if (titleEl) {
          titleEl.style.transform = `translate3d(0, ${(p * 46).toFixed(2)}px, 0) scale(${(1 - p * 0.07).toFixed(4)})`;
          titleEl.style.opacity = Math.max(0.35, 1 - p * 0.65).toFixed(3);
        }
        if (starEl) {
          starEl.style.transform = `translate3d(0, ${(-p * 12).toFixed(2)}px, 0) rotate(${(10 + p * 75).toFixed(1)}deg) scale(${(1 + Math.sin(p * Math.PI) * 0.24).toFixed(3)})`;
        }
        if (calloutEl) {
          calloutEl.style.transform = `translate3d(${(p * 10).toFixed(2)}px, ${(-p * 24).toFixed(2)}px, 0) rotate(${(-5 - p * 5).toFixed(2)}deg)`;
        }
        if (toplineEl) {
          toplineEl.style.transform = `translate3d(0, ${(-p * 10).toFixed(2)}px, 0)`;
        }
        if (microEl) {
          microEl.style.transform = `translate3d(0, ${(-p * 10).toFixed(2)}px, 0)`;
        }
        if (tagsEl) {
          tagsEl.style.transform = `translate3d(0, ${(-p * 8).toFixed(2)}px, 0)`;
        }
      } else {
        if (titleEl) {
          titleEl.style.transform = '';
          titleEl.style.opacity = '';
        }
        if (starEl) starEl.style.transform = '';
        if (calloutEl) calloutEl.style.transform = '';
        if (toplineEl) toplineEl.style.transform = '';
        if (microEl) microEl.style.transform = '';
        if (tagsEl) tagsEl.style.transform = '';
      }
    };

    const syncHandoff = () => {
      const progress = uniforms.uProgress.value;
      const alpha = uniforms.uAlpha.value;
      const handoff = smoothstep(0.0, 0.06, progress);
      imgEl.style.opacity = (1 - handoff).toFixed(3);
      canvas.style.opacity = handoff.toFixed(3);
      canvas.style.visibility = handoff > 0.001 && alpha > 0.005 && visible ? 'visible' : 'hidden';
    };

    const renderOnce = () => {
      if (cancelled || !ready) return;
      renderer.render(scene, camera);
    };

    const tick = () => {
      rafId = null;
      if (cancelled || !visible || document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const paused = document.documentElement.classList.contains('motion-paused');

      let mobileSettling = false;
      if (isMobile) {
        if (paused) {
          currentMobileP = 0;
          targetMobileP = 0;
          applyMobileScrollState(0);
        } else if (Math.abs(targetMobileP - currentMobileP) > 0.0008) {
          const blend = 1 - Math.exp(-dt * 14);
          currentMobileP += (targetMobileP - currentMobileP) * blend;
          if (Math.abs(targetMobileP - currentMobileP) < 0.001) currentMobileP = targetMobileP;
          applyMobileScrollState(currentMobileP);
          syncLayout();
          needsRender = true;
          mobileSettling = currentMobileP !== targetMobileP;
        }
      }

      const progress = uniforms.uProgress.value;
      syncHandoff();

      if (!paused && progress > 0.01) {
        uniforms.uTime.value += dt;
        needsRender = true;
      }

      if (needsRender) {
        needsRender = false;
        renderOnce();
      }

      if (!paused && (mobileSettling || (progress > 0.001 && uniforms.uAlpha.value > 0.01))) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wakeRender = () => {
      needsRender = true;
      syncHandoff();
      if (rafId === null && ready && visible && !document.hidden && !cancelled) {
        clock.getDelta();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      syncLayout();
      wakeRender();
    };

    const onWrapTransitionEnd = (e) => {
      if (e.propertyName === 'transform') {
        syncLayout();
        if (ready) renderOnce();
      }
    };
    wrapEl.addEventListener('transitionend', onWrapTransitionEnd);

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;

      const off = document.createElement('canvas');
      off.width = SW;
      off.height = SH;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.drawImage(img, 0, 0, SW, SH);
      const { data } = octx.getImageData(0, 0, SW, SH);

      const uvs = [];
      const positions = [];
      const colors = [];
      const alphas = [];
      const luminances = [];
      const randoms = [];
      const normYs = [];

      for (let y = 0; y < SH; y += step) {
        const ny = y / SH;
        const vUV = 0.5 - ny;
        for (let x = 0; x < SW; x += step) {
          const idx = (y * SW + x) * 4;
          const a = data[idx + 3];
          if (a < 15) continue;

          const r = data[idx] / 255;
          const g = data[idx + 1] / 255;
          const b = data[idx + 2] / 255;
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;

          const uUV = x / SW - 0.5;
          uvs.push(uUV, vUV);
          positions.push(0, 0, 0);
          colors.push(r, g, b);
          alphas.push(a / 255);
          luminances.push(lum);
          normYs.push(ny);

          const h1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const h2 = Math.sin(x * 39.346 + y * 11.135) * 24634.6345;
          const h3 = Math.sin(x * 73.156 + y * 52.235) * 65432.1234;
          randoms.push(
            h1 - Math.floor(h1),
            h2 - Math.floor(h2),
            h3 - Math.floor(h3)
          );
        }
      }

      geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
      geometry.setAttribute('aPortraitUV', new Float32BufferAttribute(uvs, 2));
      geometry.setAttribute('aColor', new Float32BufferAttribute(colors, 3));
      geometry.setAttribute('aAlpha', new Float32BufferAttribute(alphas, 1));
      geometry.setAttribute('aLuminance', new Float32BufferAttribute(luminances, 1));
      geometry.setAttribute('aRandom', new Float32BufferAttribute(randoms, 3));
      geometry.setAttribute('aNormY', new Float32BufferAttribute(normYs, 1));
      geometry.boundingSphere = { center: { x: 0, y: 0, z: 0 }, radius: 5000 };

      material = new ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      });

      points = new Points(geometry, material);
      points.frustumCulled = false;
      scene.add(points);

      ready = true;
      syncLayout();
      renderOnce();
      syncHandoff();

      heroEl.classList.add('gsap-scrub-active');

      if (isMobile) {
        // Mobile (<768px): zero pin:true — native window.scrollY maps uProgress smoothly over 280-360px
        const updateMobileScroll = () => {
          const range = Math.min(360, Math.max(280, Math.round(window.innerHeight * 0.42)));
          targetMobileP = Math.max(0, Math.min(1, window.scrollY / range));
          if (Math.abs(targetMobileP - currentMobileP) > 0.0008 || currentMobileP > 0.001) {
            wakeRender();
          }
        };

        const initialRange = Math.min(360, Math.max(280, Math.round(window.innerHeight * 0.42)));
        targetMobileP = Math.max(0, Math.min(1, window.scrollY / initialRange));
        currentMobileP = targetMobileP;
        applyMobileScrollState(currentMobileP);
        syncLayout();
        syncHandoff();
        if (currentMobileP > 0.001 && uniforms.uAlpha.value > 0.01) wakeRender();

        window.addEventListener('scroll', updateMobileScroll, { passive: true });
        removeMobileScroll = () => window.removeEventListener('scroll', updateMobileScroll);
        return;
      }

      gsapCtx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: '+=110%',
            pin: true,
            scrub: 1.2,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: () => {
              syncLayout();
            },
            onUpdate: () => {
              if (uniforms.uProgress.value < 0.08) syncLayout();
              wakeRender();
            },
          },
        });

        tl.to(
          uniforms.uProgress,
          { value: 1.0, ease: 'power1.inOut', duration: 0.85 },
          0
        );

        tl.to(
          uniforms.uAlpha,
          { value: 0.0, ease: 'power2.in', duration: 0.34 },
          0.64
        );

        tl.to(
          '.hero-title',
          {
            y: 48,
            scale: 0.93,
            opacity: 0.16,
            ease: 'none',
            duration: 1.0,
          },
          0
        );

        tl.to(
          ['.hero-left', '.hero-intro', '.hero-topline', '.hero-bottom'],
          {
            opacity: 0.08,
            y: -14,
            ease: 'power1.in',
            duration: 0.5,
          },
          0.48
        );
        tl.to(
          '.hero-callout',
          {
            opacity: 0.08,
            ease: 'power1.in',
            duration: 0.5,
          },
          0.48
        );
      }, heroEl);

      ScrollTrigger.refresh();
    };
    img.src = src;

    const obs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wakeRender();
        else {
          syncHandoff();
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      },
      { rootMargin: '150px' }
    );
    obs.observe(heroEl);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (visible) {
        wakeRender();
      }
    };

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      obs.disconnect();
      wrapEl.removeEventListener('transitionend', onWrapTransitionEnd);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      removeMobileScroll?.();
      heroEl.classList.remove('gsap-scrub-active');
      if (gsapCtx) gsapCtx.revert();
      if (titleEl) {
        titleEl.style.transform = '';
        titleEl.style.opacity = '';
      }
      if (starEl) starEl.style.transform = '';
      if (calloutEl) calloutEl.style.transform = '';
      if (toplineEl) toplineEl.style.transform = '';
      if (microEl) microEl.style.transform = '';
      if (tagsEl) tagsEl.style.transform = '';
      imgEl.style.opacity = '1';
      if (points) scene.remove(points);
      if (geometry) geometry.dispose();
      if (material) material.dispose();
      renderer.dispose();
    };
  }, [heroRef, imgRef, wrapRef, src, width, height]);

  return <canvas ref={canvasRef} className="webgl-portrait-viewport" aria-hidden="true" />;
}
