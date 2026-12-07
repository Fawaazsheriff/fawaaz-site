"use client";

import { useEffect, useRef, useState } from "react";

/**
 * FT-style scroll story at the top of the homepage: one isometric miniature world,
 * pinned while three short captions scroll past. Each step pulls the camera back
 * and switches more of the world on in the site's blue.
 */

const AGENT_TASKS = [
  "Reading 4,200 support tickets",
  "Replying in Hindi, Tamil and Bengali",
  "Updating 38 customer projects",
  "Shipping release 2.4 to production",
];

// Camera framing for each step: frame height in world units and where it looks (screen offsets from the sector grid).
const HERO = { size: 30 };
const MID = { size: 56 };
const SECTORS = { size: 50 };

const STATS = [
  { k: "5×", v: "India's space economy, to $44bn by 2033" },
  { k: "~3×", v: "India's chip market, to about $110bn by 2030" },
  { k: "~2×", v: "India's defence production, to ₹3 lakh crore by 2029" },
];

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function StoryHero() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const agentRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [task, setTask] = useState(0);
  const [ready, setReady] = useState(false);

  // Cycle the agent's task list.
  useEffect(() => {
    const id = window.setInterval(() => setTask((t) => (t + 1) % AGENT_TASKS.length), 2200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    // Start fetching three.js straight away, but only build the world once the hero text has painted.
    const mods = Promise.all([import("three"), import("./buildWorld")]);
    const afterPaint = () =>
      new Promise<void>((res) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
            if (ric) ric(() => res(), { timeout: 150 });
            else window.setTimeout(res, 50);
          })
        )
      );

    (async () => {
      await afterPaint();
      if (disposed || !canvas.current || !wrap.current) return;
      const cv = canvas.current;

      // No WebGL: leave the plain light stage behind the hero text, quietly.
      const gl = cv.getContext("webgl2", { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: "high-performance" });
      if (!gl) return;

      let THREE: typeof import("three");
      let buildWorld: typeof import("./buildWorld").buildWorld;
      try {
        const [three, bw] = await mods;
        THREE = three;
        buildWorld = bw.buildWorld;
      } catch {
        return;
      }
      if (disposed || !wrap.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, antialias: true, powerPreference: "high-performance" });
      } catch {
        return;
      }
      let w = cv.clientWidth;
      let h = cv.clientHeight;
      const tallLayout = w < 700;

      // Pixel ratio: capped per device class, then lowered (and cautiously raised) from measured frame time.
      const maxDpr = Math.min(window.devicePixelRatio || 1, tallLayout ? 1.5 : 2);
      const minDpr = Math.min(1, maxDpr);
      let dpr = maxDpr;
      let dprCeil = maxDpr;
      renderer.setPixelRatio(dpr);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      renderer.autoClear = false;
      renderer.shadowMap.autoUpdate = false;
      const world = buildWorld(tallLayout);
      const sun = world.sun;
      const SHADOW = tallLayout ? 1024 : 2048;
      sun.shadow.mapSize.set(SHADOW, SHADOW);
      // the shadow camera is fitted to the ground in view; its orientation never changes
      const sc = sun.shadow.camera as InstanceType<typeof THREE.OrthographicCamera>;
      sc.position.copy(sun.position);
      sc.lookAt(sun.target.position);
      sc.updateMatrixWorld();
      const lightView = sc.matrixWorldInverse.clone();
      const fadeScene = new THREE.Scene();
      const fadeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const fadeMat = new THREE.MeshBasicMaterial({ color: 0xf5f6f7, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
      fadeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fadeMat));
      const agentOffset = new THREE.Vector3(-7.6, 0, 3.2);
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
      const dir = new THREE.Vector3(1, 0.82, 1).normalize();
      const look = new THREE.Vector3();
      let size = HERO.size;

      // Labels for each site (FT-style small annotations).
      const labelEls = world.sites.map((s) => {
        const el = document.createElement("div");
        el.className = `story-label story-label-${s.side}`;
        el.innerHTML = `<span class="story-label-k">${s.label}</span><span class="story-label-c">${s.company}</span>`;
        labelsRef.current?.appendChild(el);
        return el;
      });
      const aiSite = world.sites.find((s) => s.key === "ai")!;

      // Element widths are cached and refreshed only when an element resizes (text or breakpoint change).
      const widths = new Map<Element, number>();
      const heights = new Map<Element, number>();
      const sizeRo = new ResizeObserver((entries) =>
        entries.forEach((e) => {
          widths.set(e.target, e.borderBoxSize?.[0]?.inlineSize ?? (e.target as HTMLElement).offsetWidth);
          heights.set(e.target, e.borderBoxSize?.[0]?.blockSize ?? (e.target as HTMLElement).offsetHeight);
        })
      );
      const sized = [...labelEls, ...(agentRef.current ? [agentRef.current] : [])];
      sized.forEach((el) => {
        widths.set(el, el.offsetWidth);
        heights.set(el, el.offsetHeight);
        sizeRo.observe(el);
      });
      // Desktop label layout: each label goes beside its sector, never over a building, another label or a card.
      type R = { x: number; y: number; w: number; h: number };
      const overlap = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const corner3 = new THREE.Vector3();
      const screenBox = (b: InstanceType<typeof THREE.Box3>): R => {
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < 8; i++) {
          corner3.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(camera);
          const sx = ((corner3.x + 1) / 2) * w;
          const sy = ((1 - corner3.y) / 2) * h;
          x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
        }
        // the isometric footprint is a diamond: shrink its box so empty corners stay usable
        const sx = (x1 - x0) * 0.1, sy = (y1 - y0) * 0.08;
        return { x: x0 + sx, y: y0 + sy, w: x1 - x0 - 2 * sx, h: y1 - y0 - 2 * sy };
      };
      const choice = new Map<number, number>();
      const layoutLabels = (minX: number) => {
        const boxes = world.sites.map((s) => (s.box ? screenBox(s.box) : { x: 0, y: 0, w: 0, h: 0 }));
        const blocked: R[] = [];
        if (agentRef.current) blocked.push({ x: 40, y: Math.round(h * 0.06), w: widths.get(agentRef.current) || 250, h: heights.get(agentRef.current) || 150 });
        if (statsRef.current) {
          const r = statsRef.current.getBoundingClientRect();
          const c = cv.getBoundingClientRect();
          blocked.push({ x: r.left - c.left - 8, y: r.top - c.top - 8, w: r.width + 16, h: r.height + 16 });
        }
        const placed: R[] = [];
        return world.sites.map((s, n) => {
          const el = labelEls[n];
          const lw = widths.get(el) || 220;
          const lh = heights.get(el) || 60;
          const b = boxes[n];
          const cy = b.y + b.h * 0.35 - lh / 2;
          const gap = 12;
          const cands: R[] = [
            { x: b.x - gap - lw, y: cy, w: lw, h: lh },
            { x: b.x + b.w + gap, y: cy, w: lw, h: lh },
            { x: b.x + b.w / 2 - lw / 2, y: b.y - gap - lh, w: lw, h: lh },
            { x: b.x - gap - lw, y: b.y, w: lw, h: lh },
            { x: b.x + b.w + gap, y: b.y, w: lw, h: lh },
            { x: b.x - gap - lw, y: b.y + b.h - lh, w: lw, h: lh },
            { x: b.x + b.w + gap, y: b.y + b.h - lh, w: lw, h: lh },
            { x: b.x + b.w / 2 - lw / 2, y: b.y + b.h + gap, w: lw, h: lh },
          ];
          if (s.side === "r") [cands[0], cands[1]] = [cands[1], cands[0]];
          const score = (r: R) => {
            let v = 0;
            if (r.x < minX) v += (minX - r.x) * lh * 40;
            if (r.x + r.w > w - 6) v += (r.x + r.w - w + 6) * lh * 40;
            if (r.y < 6) v += (6 - r.y) * lw * 4;
            if (r.y + r.h > h - 6) v += (r.y + r.h - h + 6) * lw * 4;
            boxes.forEach((o) => (v += overlap(r, o) * 2));
            blocked.forEach((o) => (v += overlap(r, o) * 6));
            placed.forEach((o) => (v += overlap(r, o) * 6));
            return v;
          };
          const prev = choice.get(n);
          let best = prev !== undefined ? prev : 0;
          let bestV = score(cands[best]) - 1; // small preference for the current spot, so labels don't jump
          cands.forEach((c, i) => {
            const sc = score(c);
            if (sc < bestV) { bestV = sc; best = i; }
          });
          choice.set(n, best);
          const r = cands[best];
          placed.push(r);
          return r;
        });
      };
      // Style writes only when the value changes.
      const last = new Map<HTMLElement, { t: string; o: string }>();
      const put = (el: HTMLElement, t: string | null, o: string) => {
        let c = last.get(el);
        if (!c) last.set(el, (c = { t: "", o: "" }));
        if (t !== null && c.t !== t) el.style.transform = c.t = t;
        if (c.o !== o) el.style.opacity = c.o = o;
      };

      // Pause when off screen, when the tab is hidden, and once the section has scrolled past
      // (only the bottom of the stage, under the opaque fade, is left in view).
      let inView = true;
      let running = false;
      let raf = 0;
      let io: IntersectionObserver | null = null;
      let ioH = -1;
      const observe = () => {
        if (ioH === window.innerHeight || !wrap.current) return;
        ioH = window.innerHeight;
        io?.disconnect();
        const stageTop = 72;
        const inset = Math.round(stageTop + (ioH - stageTop) * 0.25);
        io = new IntersectionObserver(
          ([e]) => {
            inView = e.isIntersecting;
            sync();
          },
          { rootMargin: `-${inset}px 0px 0px 0px` }
        );
        io.observe(wrap.current);
      };

      const resize = () => {
        w = cv.clientWidth;
        h = cv.clientHeight;
        renderer.setSize(w, h, false);
        observe();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(cv);

      let sNow = 0;
      // phones: extra pan that keeps the last sectors above the closing numbers card
      let phoneLift = 0;
      const clock = new THREE.Clock();
      const v = new THREE.Vector3();
      const corner = new THREE.Vector3();
      const fwd = dir.clone().negate();
      let frameNo = 0;
      const SHADOW_EVERY = tallLayout ? 3 : 2;
      let shadowKey = "";

      // Fit the shadow camera to the patch of ground the view can see (only the ground receives shadows).
      const fitShadow = () => {
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < 4; i++) {
          corner.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, -1).unproject(camera);
          corner.addScaledVector(fwd, (corner.y - 0.02) / dir.y);
          corner.applyMatrix4(lightView);
          x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x);
          y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
        }
        // square, stepped extent and a texel-snapped centre keep the soft edges from shimmering
        const ext = Math.min(84, Math.max(12, Math.ceil((Math.max(x1 - x0, y1 - y0) / 2 + 3) / 4) * 4));
        const texel = (2 * ext) / SHADOW;
        const cx = Math.round((x0 + x1) / 2 / texel) * texel;
        const cy = Math.round((y0 + y1) / 2 / texel) * texel;
        const key = `${ext}|${cx}|${cy}`;
        if (key === shadowKey) return;
        shadowKey = key;
        sc.left = cx - ext;
        sc.right = cx + ext;
        sc.bottom = cy - ext;
        sc.top = cy + ext;
        sc.updateProjectionMatrix();
      };

      // adaptive pixel ratio with hysteresis: drop after ~1s above 24ms/frame, raise after ~4s under 18ms
      let ema = 0;
      let lastNow = 0;
      let slow = 0;
      let fast = 0;
      let raisedAt = -1e9;
      const adapt = (now: number) => {
        const ms = now - lastNow;
        lastNow = now;
        if (ms <= 0 || ms > 250) return;
        ema = ema ? ema * 0.9 + ms * 0.1 : ms;
        if (ema > 24) { slow++; fast = 0; }
        else if (ema < 18) { fast++; slow = 0; }
        else { slow = 0; fast = 0; }
        if (slow > 45 && dpr > minDpr) {
          if (now - raisedAt < 3000) dprCeil = Math.max(minDpr, dpr - 0.25);
          dpr = Math.max(minDpr, dpr - 0.25);
        } else if (fast > 240 && dpr < dprCeil) {
          dpr = Math.min(dprCeil, dpr + 0.25);
          raisedAt = now;
        } else return;
        slow = fast = 0;
        ema = 0;
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
      };

      const frame = (now: number) => {
        if (!running) return;
        raf = requestAnimationFrame(frame);
        if (!wrap.current) return;
        adapt(now);
        const rect = wrap.current.getBoundingClientRect();
        const travel = Math.max(1, rect.height - window.innerHeight);
        const p = Math.min(1, Math.max(0, -rect.top / travel));
        const sGoal = tallLayout ? Math.min(2.6, p * 2.75) : Math.min(2, p * 2.2);
        if (fadeRef.current) put(fadeRef.current, null, String(Math.min(1, Math.max(0, (p - 0.93) / 0.07))));
        const dts = Math.min(0.1, clock.getDelta());
        sNow += (sGoal - sNow) * (reduced ? 1 : 1 - Math.exp(-dts * 5.5));

        const t = reduced ? 4 : clock.elapsedTime;
        const aspect = w / Math.max(1, h);
        const mobile = w < 700;

        // three framings: downtown (with a slow drift), the faded city, then all six sectors
        const drift = reduced ? 0 : Math.sin(t * 0.12) * 1.2;
        const f0 = { size: HERO.size * (mobile ? 1.6 : 1), x: 40 + drift, z: -23 - drift };
        const f1 = tallLayout ? { size: MID.size * 1.25, x: 0, z: 0 } : { size: MID.size, x: 14, z: -12 };
        // shorter laptop screens zoom out a touch so the bottom labels stay on screen
        const secSize = tallLayout ? 28.5 / aspect : SECTORS.size * (1 + Math.min(0.08, Math.max(0, (880 - h) / 1000)));
        // look a little above the grid centre so the rocket fits; on phones leave the top for the agent card
        const up = tallLayout ? secSize * 0.08 : 4.2;
        const pan = Math.min(1, Math.max(0, (sNow - 2) / 0.6));
        const sy = tallLayout ? -3 + 18 * ease(pan) + phoneLift : -up;
        const f2 = { size: secSize, x: Math.SQRT2 * sy, z: Math.SQRT2 * sy };
        const fr = [f0, f1, f2];
        const i = Math.min(1, Math.floor(sNow));
        const k = ease(Math.min(1, sNow - i));
        const A = fr[i];
        const B = fr[i + 1];
        size = A.size + (B.size - A.size) * k;
        look.set(A.x + (B.x - A.x) * k, 0, A.z + (B.z - A.z) * k);
        // final frame: centre the sectors in the space right of the left-hand cards
        const endShift = Math.min(0.16, Math.max(0.08, (360 + w) / 2 / w - 0.5));
        const shift = mobile ? 0 : size * aspect * (sNow < 1 ? 0.12 : 0.12 + (endShift - 0.12) * k);
        camera.left = (-size * aspect) / 2 - shift;
        camera.right = (size * aspect) / 2 - shift;
        camera.top = size / 2;
        camera.bottom = -size / 2;
        camera.position.copy(look).addScaledVector(dir, 140);
        camera.lookAt(look);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();

        world.tick(t, sNow);
        const fade = world.townFade(sNow);
        const rv = Math.max(world.reveal(sNow), world.blueprint(sNow));
        fadeMat.opacity = fade;
        fadeMat.color.copy(world.scene.background as InstanceType<typeof THREE.Color>);

        // shadows only move slowly (clouds, cranes, the jet), so the map is refreshed every 2nd or 3rd frame
        if (frameNo++ % SHADOW_EVERY === 0) {
          fitShadow();
          renderer.shadowMap.needsUpdate = true;
        }

        // pass 1: the whole world, then a haze over it; pass 2: the six sectors drawn crisp on top
        renderer.clear();
        camera.layers.set(0);
        renderer.render(world.scene, camera);
        if (fade > 0.002) renderer.render(fadeScene, fadeCam);
        if (rv > 0.002) {
          renderer.clearDepth();
          camera.layers.set(1);
          const bg = world.scene.background;
          world.scene.background = null;
          renderer.render(world.scene, camera);
          world.scene.background = bg;
          camera.layers.set(0);
        }

        // labels and the agent card
        const laid = !tallLayout && sNow > 1.3 ? layoutLabels(mobile ? 6 : 360) : null;
        world.sites.forEach((s, n) => {
          const lit = Math.min(1, Math.max(0, (sNow - s.appearAt - 0.05) / 0.25));
          const el = labelEls[n];
          const lw = widths.get(el) || 200;
          let px: number;
          if (s.tall) {
            // phones: the label sits beside its sector, on the open side
            v.copy(s.group.position).project(camera);
            const off = (7.6 / (size * aspect)) * w;
            const cx = ((v.x + 1) / 2) * w;
            px = s.side === "l" ? cx - off - lw : cx + off;
            v.y += 0.04;
          } else if (laid) {
            put(el, `translate(${laid[n].x.toFixed(1)}px, ${laid[n].y.toFixed(1)}px)`, lit.toFixed(3));
            return;
          } else {
            v.copy(s.anchor).project(camera);
            px = ((v.x + 1) / 2) * w - (s.side === "l" ? lw : 0);
          }
          px = Math.max(mobile ? 6 : 360, Math.min(px, w - lw - 6));
          put(el, `translate(${px.toFixed(1)}px, ${(((1 - v.y) / 2) * h).toFixed(1)}px) translate(0, -50%)`, lit.toFixed(3));
        });
        // phones: as the numbers card slides up, push the sectors up with it so nothing sits underneath
        if (tallLayout && statsRef.current && sNow > 2) {
          const r = statsRef.current.getBoundingClientRect();
          const c = cv.getBoundingClientRect();
          const top = r.top - c.top - 18;
          let bottom = -Infinity;
          world.sites.forEach((s, n) => {
            if (s.box) {
              const b = screenBox(s.box);
              if (b.y < h) bottom = Math.max(bottom, b.y + b.h);
            }
            const el = labelEls[n];
            const lr = el.getBoundingClientRect();
            if (lr.height && lr.top - c.top < h) bottom = Math.max(bottom, lr.bottom - c.top);
          });
          const need = bottom === -Infinity ? -1 : ((bottom - top) * size) / Math.max(1, h);
          phoneLift = Math.min(30, Math.max(0, phoneLift + need * Math.min(0.5, dts * 8)));
        } else if (tallLayout) phoneLift = Math.max(0, phoneLift * 0.9);
        if (agentRef.current) {
          const on = tallLayout ? 0 : Math.min(1, Math.max(0, (sNow - 1.6) / 0.25));
          {
            v.copy(aiSite.group.position).add(agentOffset).project(camera);
            const ax = ((v.x + 1) / 2) * w;
            const ay = ((1 - v.y) / 2) * h;
            const cw = widths.get(agentRef.current) || 240;
            put(
              agentRef.current,
              mobile ? `translate(${w / 2}px, 12px) translate(-50%, 0)` : `translate(40px, ${Math.round(h * 0.06)}px)`,
              on.toFixed(3)
            );
          }
        }
      };

      function sync() {
        const want = inView && !document.hidden;
        if (want && !running) {
          running = true;
          lastNow = 0;
          ema = 0;
          slow = fast = 0;
          raf = requestAnimationFrame(frame);
        } else if (!want && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      }
      document.addEventListener("visibilitychange", sync);

      running = true;
      frame(performance.now());
      setReady(true);

      cleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", sync);
        ro.disconnect();
        sizeRo.disconnect();
        io?.disconnect();
        labelEls.forEach((el) => el.remove());
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const card = "pointer-events-auto w-full max-w-[420px] rounded-[2px] bg-white/[0.94] px-6 py-5 text-[16px] leading-[1.6] text-[#1C1D20] shadow-[0_2px_10px_rgba(0,0,0,0.08)] md:text-[17px]";

  return (
    <section ref={wrap} aria-label="The world is being rebuilt" className="relative h-[380svh] w-full md:h-[320svh]">
      <div className="sticky top-[72px] h-[calc(100svh-72px)] w-full overflow-hidden bg-[#f5f6f7]">
        {/* A still of the opening frame shows instantly; the live 3D city fades in over it once loaded */}
        <picture aria-hidden="true">
          <source media="(max-width: 699px)" srcSet="/story-hero-m.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/story-hero-d.webp" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_50%] md:object-[62%_50%]" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />
        <div ref={labelsRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-white/70 to-transparent" />
        <div ref={fadeRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-b from-transparent to-[#f4f6f8] opacity-0" />

        {/* The AI agent at work, floating over the data centre */}
        <div ref={agentRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 w-[230px] opacity-0 md:w-[250px]">
          <div className="rounded-[6px] border border-[#dfe3e7] bg-white/97 p-3 shadow-[0_10px_30px_-12px_rgba(13,18,32,0.35)]">
            <div className="flex items-center gap-2 text-[11px] text-[#5a5d63]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3847FF] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3847FF]" />
              </span>
              AI agent · working
            </div>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-[1.35] text-[#1C1D20]">
              {AGENT_TASKS.map((tk, n) => (
                <li key={tk} className={`flex items-center gap-2 transition-opacity duration-500 ${n <= task ? "opacity-100" : "opacity-30"}`}>
                  <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[9px] ${n < task ? "bg-[#3847FF] text-white" : "border border-[#3847FF] text-[#3847FF]"}`}>{n < task ? "✓" : ""}</span>
                  <span className={n === task ? "story-type" : ""}>{tk}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-[#eceef1]">
              <div className="h-full bg-[#3847FF] transition-[width] duration-[2000ms] ease-linear" style={{ width: `${((task + 1) / AGENT_TASKS.length) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* The three steps scroll over the pinned world */}
      <div className="pointer-events-none absolute inset-0">
        {/* Step 1: the cover, words unchanged */}
        <div className="relative flex h-[100svh] items-start px-6 pt-[calc(72px+8vh)] md:px-12 md:pt-[calc(72px+12vh)] lg:px-10">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r from-white/95 via-white/75 to-transparent md:block" />
          <div className="pointer-events-auto relative max-w-[560px] rounded-[2px] bg-white/90 p-6 backdrop-blur-[2px] md:bg-transparent md:p-0 md:backdrop-blur-0">
            <p className="hero-rise mb-5 flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-[#3847FF]">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3847FF] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3847FF]" />
              </span>
              The next decade is being built now
            </p>
            <h1 className="hero-rise text-[34px] font-normal leading-[1.04] tracking-[-0.02em] text-[#1C1D20] sm:text-[44px] md:text-[54px] lg:text-[60px]">
              Investing in the businesses and industries defining the next decade.
            </h1>
            <p className="hero-rise mt-5 max-w-[440px] text-[16px] leading-[1.6] text-[#33363c] md:text-[18px]" style={{ animationDelay: "0.1s" }}>
              Deep dives into the companies of the future, focusing on what matters most.
            </p>
            <a
              href="#insights"
              className="hero-rise group mt-7 inline-flex items-center gap-10 border-b border-[#1C1D20]/40 pb-2 text-[14px] text-[#1C1D20] transition-colors hover:border-[#3847FF] hover:text-[#3847FF]"
              style={{ animationDelay: "0.25s" }}
            >
              Read the latest insights
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true" className="transition-transform group-hover:-translate-x-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <path d="M1 10L10 1M10 1H3M10 1V8" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </a>
            <p className="hero-rise mt-10 hidden items-center gap-2 text-[12px] text-[#5a5d63] md:flex" style={{ animationDelay: "0.4s" }}>
              <span aria-hidden="true" className="story-scroll-cue inline-block h-5 w-[1px] bg-[#1C1D20]/40" />
              Scroll to see how the world is being rebuilt
            </p>
          </div>
        </div>

        {/* Step 2: the transition, the city fades and the future appears as blueprints */}
        <div className="flex h-[100svh] items-center justify-center px-6 md:px-12">
          <div className="pointer-events-auto w-full max-w-[600px] rounded-[2px] bg-white/[0.96] px-7 py-7 text-center shadow-[0_2px_14px_rgba(0,0,0,0.08)]">
            <p className="text-[12px] uppercase tracking-[0.16em] text-[#3847FF]">2026 → 2036</p>
            <p className="mt-3 text-[22px] leading-[1.4] tracking-[-0.01em] text-[#1C1D20] md:text-[27px]">
              For a century, progress arrived one breakthrough at a time. <span className="text-[#3847FF]">This decade, six are arriving at once.</span>
            </p>
          </div>
        </div>

        {/* on phones the sectors pan past first, then the closing line arrives */}
        <div aria-hidden="true" className="h-[80svh] md:hidden" />

        {/* Step 3: all six sectors at once, and what the decade holds */}
        <div className="flex h-[100svh] items-end px-4 pb-[4vh] md:px-12 md:pb-[2.5vh] lg:px-10">
          <div ref={statsRef} className="pointer-events-auto w-full max-w-[400px] rounded-[2px] bg-white/[0.96] px-6 py-5 text-[#1C1D20] shadow-[0_2px_14px_rgba(0,0,0,0.1)] md:max-w-[300px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#3847FF]">The next decade, in numbers</p>
            <ul className="mt-3 space-y-3">
              {STATS.map((st) => (
                <li key={st.k} className="flex items-baseline gap-3">
                  <span className="w-[58px] shrink-0 text-[30px] font-medium leading-none tracking-[-0.02em] text-[#3847FF] md:text-[32px]">{st.k}</span>
                  <span className="text-[14px] leading-[1.35]">{st.v}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[10.5px] leading-[1.4] text-[#767676]">Projections and targets. Sources: IN-SPACe, IESA and Counterpoint, Ministry of Defence.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
