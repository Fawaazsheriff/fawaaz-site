import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The miniature world for the homepage story, drawn the way the FT draws its isometric scenes:
 * three-tone flat shading (white roofs, light left walls, darker right walls), fine ink outlines
 * on every edge including window grids, soft cast shadows, a world that fills the frame edge to edge,
 * and a single accent colour (the site's blue) only on what the caption is about.
 */

export const BLUE = 0x3847ff;

type Palette = { top: THREE.Color; left: THREE.Color; right: THREE.Color; back: THREE.Color };
const pal = (top: number, left: number, right: number, back = left): Palette => ({
  top: new THREE.Color(top),
  left: new THREE.Color(left),
  right: new THREE.Color(right),
  back: new THREE.Color(back),
});

const P = {
  white: pal(0xffffff, 0xeceef1, 0xd1d5db, 0xe3e6ea),
  light: pal(0xf4f5f7, 0xe2e5e9, 0xc8cdd4, 0xd9dce1),
  mid: pal(0xe3e6ea, 0xd3d7dd, 0xb9bfc8, 0xc9ced5),
  dark: pal(0xb8bec7, 0xa4abb5, 0x8d95a1, 0x9aa1ab),
  glass: pal(0xeef1f6, 0xd8dee7, 0xbfc7d3, 0xcfd6e0),
  concrete: pal(0xf0f1f3, 0xe0e3e7, 0xcdd1d7),
  tree: pal(0xdde2e2, 0xcbd2d2, 0xb3bbbc),
  solar: pal(0x9aa2ae, 0xb7bdc6, 0x8a929f),
  blue: pal(0x5865ff, 0x3847ff, 0x2a37d9),
  field1: pal(0xeef0f0, 0xeef0f0, 0xeef0f0),
  field2: pal(0xe8ebeb, 0xe8ebeb, 0xe8ebeb),
  road: pal(0xe7eaee, 0xe7eaee, 0xe7eaee),
};

const v3 = new THREE.Vector3();
const tmpC = new THREE.Color();

/** Colour each vertex by which way it faces: FT-style flat three-tone shading. */
function tone(geo: THREE.BufferGeometry, p: Palette) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const n = g.getAttribute("normal");
  const cols = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    v3.fromBufferAttribute(n, i);
    const wTop = Math.max(0, v3.y);
    const wLeft = Math.max(0, v3.z);
    const wRight = Math.max(0, v3.x);
    const wBack = Math.max(0, -v3.x) + Math.max(0, -v3.z) + Math.max(0, -v3.y);
    const sum = wTop + wLeft + wRight + wBack || 1;
    const k = [wTop / sum, wLeft / sum, wRight / sum, wBack / sum];
    const cs = [p.top, p.left, p.right, p.back];
    tmpC.setRGB(0, 0, 0);
    for (let j = 0; j < 4; j++) {
      tmpC.r += cs[j].r * k[j];
      tmpC.g += cs[j].g * k[j];
      tmpC.b += cs[j].b * k[j];
    }
    cols[i * 3] = tmpC.r;
    cols[i * 3 + 1] = tmpC.g;
    cols[i * 3 + 2] = tmpC.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  g.deleteAttribute("uv");
  return g;
}

const fillMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const inkMat = new THREE.LineBasicMaterial({ color: 0x3a3e46, transparent: true, opacity: 0.72 });
const inkSoft = new THREE.LineBasicMaterial({ color: 0x3a3e46, transparent: true, opacity: 0.3 });

export type Mats = { fill: THREE.MeshBasicMaterial; ink: THREE.LineBasicMaterial; soft: THREE.LineBasicMaterial };

/** Collects geometry and ink, then merges it into a couple of draw calls. */
class Builder {
  fills: THREE.BufferGeometry[] = [];
  ink: number[] = [];
  soft: number[] = [];
  /** Whether the merged fill casts shadows (off for small movers and flat ground pieces). */
  cast = true;
  mats: Mats;
  constructor(public target: THREE.Object3D, mats?: Mats) {
    this.mats = mats ?? { fill: fillMat, ink: inkMat, soft: inkSoft };
  }

  add(geo: THREE.BufferGeometry, p: Palette, m: THREE.Matrix4, edges = true, threshold = 15) {
    geo.applyMatrix4(m);
    this.fills.push(tone(geo, p));
    if (edges) {
      const e = new THREE.EdgesGeometry(geo, threshold).getAttribute("position").array as Float32Array;
      for (let i = 0; i < e.length; i++) this.ink.push(e[i]);
    }
  }
  box(w: number, h: number, d: number, x: number, y: number, z: number, p: Palette = P.white, rotY = 0) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY), new THREE.Vector3(1, 1, 1));
    this.add(new THREE.BoxGeometry(w, h, d), p, m);
  }
  cyl(r1: number, r2: number, h: number, x: number, y: number, z: number, p: Palette = P.white, seg = 18, rot?: THREE.Euler) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion().setFromEuler(rot ?? new THREE.Euler()), new THREE.Vector3(1, 1, 1));
    this.add(new THREE.CylinderGeometry(r1, r2, h, seg), p, m, true, 35);
  }
  line(a: [number, number, number], b: [number, number, number], soft = false) {
    (soft ? this.soft : this.ink).push(...a, ...b);
  }
  /** Window grid on the two faces the camera sees. */
  windows(w: number, h: number, d: number, x: number, z: number, y0 = 0, floor = 0.42, col = 0.38) {
    for (let y = y0 + 0.32; y < y0 + h - 0.15; y += floor) {
      this.line([x + w / 2 + 0.01, y, z - d / 2 + 0.12], [x + w / 2 + 0.01, y, z + d / 2 - 0.12], true);
      this.line([x - w / 2 + 0.12, y, z + d / 2 + 0.01], [x + w / 2 - 0.12, y, z + d / 2 + 0.01], true);
    }
    for (let u = -d / 2 + col; u < d / 2 - 0.1; u += col) this.line([x + w / 2 + 0.01, y0 + 0.22, z + u], [x + w / 2 + 0.01, y0 + h - 0.15, z + u], true);
    for (let u = -w / 2 + col; u < w / 2 - 0.1; u += col) this.line([x + u, y0 + 0.22, z + d / 2 + 0.01], [x + u, y0 + h - 0.15, z + d / 2 + 0.01], true);
  }
  finish() {
    if (this.fills.length) {
      const merged = mergeGeometries(this.fills, false);
      const mesh = new THREE.Mesh(merged, this.mats.fill);
      mesh.castShadow = this.cast;
      this.target.add(mesh);
    }
    if (this.ink.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(this.ink, 3));
      this.target.add(new THREE.LineSegments(g, this.mats.ink));
    }
    if (this.soft.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(this.soft, 3));
      this.target.add(new THREE.LineSegments(g, this.mats.soft));
    }
  }
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/* ───────── reusable pieces ───────── */

function house(b: Builder, x: number, z: number, s = 1, rot = 0) {
  b.box(1.15 * s, 0.8 * s, 1.5 * s, x, 0, z, P.white, rot);
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, 0.8 * s + 0.28 * s, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, rot, 0, "YXZ")),
    new THREE.Vector3(1, 1, 1)
  );
  b.add(new THREE.CylinderGeometry(0.72 * s, 0.72 * s, 1.55 * s, 3, 1).rotateY(Math.PI / 2), P.light, m, true, 30);
  b.box(0.16 * s, 0.35 * s, 0.16 * s, x + 0.3 * s, 0.95 * s, z - 0.4 * s, P.mid, rot);
}

function tree(b: Builder, x: number, z: number, s = 1) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0.55 * s + 0.25, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 1.15, s));
  b.add(new THREE.IcosahedronGeometry(0.5, 1), P.tree, m, true, 40);
  b.box(0.08, 0.3, 0.08, x, 0, z, P.mid);
}

function block(b: Builder, x: number, z: number, w: number, d: number, h: number, r: () => number, p: Palette = P.white) {
  b.box(w, h, d, x, 0, z, p);
  b.box(w, 0.08, d, x, h, z, P.light);
  b.windows(w, h, d, x, z);
  const units = 1 + Math.floor(r() * 3);
  for (let i = 0; i < units; i++) b.box(0.35 + r() * 0.3, 0.22, 0.35 + r() * 0.2, x + (r() - 0.5) * (w - 0.7), h + 0.08, z + (r() - 0.5) * (d - 0.7), P.mid);
}

function pylon(b: Builder, x: number, z: number, h = 4.2) {
  const legs: [number, number][] = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]];
  for (const [dx, dz] of legs) b.line([x + dx, 0, z + dz], [x + dx * 0.25, h, z + dz * 0.25]);
  for (let y = 0.6; y < h; y += 0.7) {
    const k = 1 - (y / h) * 0.75;
    const sq = legs.map(([dx, dz]) => [x + dx * k, y, z + dz * k] as [number, number, number]);
    for (let i = 0; i < 4; i++) b.line(sq[i], sq[(i + 1) % 4]);
  }
  b.line([x - 1, h * 0.85, z], [x + 1, h * 0.85, z]);
}

function solarRows(b: Builder, x: number, z: number, rows: number, len: number) {
  for (let i = 0; i < rows; i++) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0.35, z + i * 0.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0)), new THREE.Vector3(1, 1, 1));
    b.add(new THREE.BoxGeometry(len, 0.04, 0.6), P.solar, m, true, 15);
  }
}

/** A small aircraft, nose pointing +x. */
function aircraft(target: THREE.Object3D, mats?: Mats, s = 1) {
  const plane = new THREE.Group();
  const pb = new Builder(plane, mats);
  pb.cyl(0.5 * s, 0.5 * s, 5.6 * s, 0, -2.8 * s, 0, P.white, 22, new THREE.Euler(0, 0, Math.PI / 2));
  const nm = new THREE.Matrix4().compose(new THREE.Vector3(2.8 * s, 0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), new THREE.Vector3(1, 1, 1));
  pb.add(new THREE.SphereGeometry(0.5 * s, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), P.white, nm, true, 40);
  pb.box(1.5 * s, 0.08 * s, 6.4 * s, 0.2 * s, -0.2 * s, 0, P.white);
  pb.box(0.7 * s, 0.06 * s, 2.4 * s, -2.5 * s, 0.05 * s, 0, P.white);
  pb.box(0.9 * s, 1.2 * s, 0.07 * s, -2.55 * s, 0.1 * s, 0, P.white);
  for (const zz of [-1.6, 1.6]) pb.cyl(0.26 * s, 0.26 * s, 0.9 * s, 0.25 * s, -0.5 * s, zz * s, P.light, 16, new THREE.Euler(0, 0, Math.PI / 2));
  pb.finish();
  target.add(plane);
  return plane;
}

/** A pool of soft smoke puffs (white with a faint outline, like the FT's clouds). */
function puffPool(g: THREE.Object3D, n: number, r = 0.8) {
  const puffs: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; edge: THREE.LineBasicMaterial }[] = [];
  const geo = new THREE.IcosahedronGeometry(r, 1);
  const eg = new THREE.EdgesGeometry(geo, 30);
  for (let i = 0; i < n; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    const edge = new THREE.LineBasicMaterial({ color: 0x3a3e46, transparent: true, opacity: 0 });
    mesh.add(new THREE.LineSegments(eg, edge));
    g.add(mesh);
    puffs.push({ mesh, mat, edge });
  }
  const set = (i: number, x: number, y: number, z: number, scale: number, o: number) => {
    const p = puffs[i];
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(scale);
    p.mat.opacity = o;
    p.edge.opacity = o * 0.35;
    p.mesh.visible = o > 0.01;
  };
  return { n, set };
}

/* ───────── sites ───────── */

export type Site = {
  key: string;
  label: string;
  company: string;
  group: THREE.Group;
  anchor: THREE.Vector3;
  side: "l" | "r";
  tall?: boolean;
  appearAt: number;
  accents: THREE.MeshBasicMaterial[];
  half: [number, number];
  update?: (t: number, lit: number) => void;
  /** World-space bounds of the sector's buildings, used to keep labels off them. */
  box?: THREE.Box3;
};
type SiteDef = Omit<Site, "group" | "anchor"> & { g: THREE.Group; local: [number, number, number] };

const accentMat = () => new THREE.MeshBasicMaterial({ color: 0xc9ced6, transparent: true, opacity: 1 });
const glowMat = (o = 0) => new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: o, depthWrite: false });

function launchPad(m: Mats): SiteDef {
  const g = new THREE.Group();
  const b = new Builder(g, m);
  const band = accentMat();
  b.box(8, 0.4, 8, 0, 0, 0, P.concrete);
  b.box(3.4, 0.25, 3.4, 0, 0.4, 0, P.light);
  b.box(1.4, 0.42, 4.2, 0, 0.0, 2.8, P.dark);
  const tx = -2.5, tz = -0.3;
  b.box(1.3, 0.3, 1.3, tx, 0.4, tz, P.mid);
  for (const [dx, dz] of [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]]) b.box(0.12, 9, 0.12, tx + dx, 0.7, tz + dz, P.light);
  for (let y = 1.2; y < 9.5; y += 0.8) {
    b.line([tx - 0.55, y, tz + 0.55], [tx + 0.55, y + 0.8, tz + 0.55], true);
    b.line([tx + 0.55, y, tz - 0.55], [tx + 0.55, y + 0.8, tz + 0.55], true);
    b.box(1.22, 0.06, 0.06, tx, y, tz + 0.55, P.light);
    b.box(0.06, 0.06, 1.22, tx + 0.55, y, tz, P.light);
  }
  b.box(1.5, 0.16, 0.36, tx + 1.3, 7.2, tz, P.mid);
  b.box(1.5, 0.16, 0.36, tx + 1.3, 4.8, tz, P.mid);
  b.cyl(0.55, 0.55, 1.3, 2.8, 0.4, -2.6, P.white, 20, new THREE.Euler(0, 0, Math.PI / 2));
  b.cyl(0.55, 0.55, 1.3, 2.8, 0.4, -1.3, P.white, 20, new THREE.Euler(0, 0, Math.PI / 2));
  b.finish();

  const rocket = new THREE.Group();
  const rb = new Builder(rocket, m);
  rb.cyl(0.55, 0.55, 6, 0, 0, 0, P.white, 28);
  rb.cyl(0.57, 0.57, 0.1, 0, 2.1, 0, P.mid, 28);
  rb.cyl(0.57, 0.57, 0.1, 0, 4.2, 0, P.mid, 28);
  rb.add(new THREE.ConeGeometry(0.55, 1.5, 28), P.white, new THREE.Matrix4().makeTranslation(0, 6.75, 0), true, 35);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fm = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * 0.66, 0.55, Math.sin(a) * 0.66), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a), new THREE.Vector3(1, 1, 1));
    rb.add(new THREE.BoxGeometry(0.05, 1.1, 0.6), P.light, fm);
  }
  rb.finish();
  const bandMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.565, 0.565, 0.6, 28), band);
  bandMesh.position.y = 5;
  rocket.add(bandMesh);
  const flameMat = glowMat();
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.2, 20, 1, true), flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = -1.5;
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.6, 14, 1, true), coreMat);
  core.rotation.x = Math.PI;
  core.position.y = -0.7;
  rocket.add(flame, core);
  rocket.position.set(0, 0.65, 0);
  g.add(rocket);

  const ground = puffPool(g, 16, 0.85);
  const trail = puffPool(g, 18, 0.7);

  return {
    key: "space",
    label: "Space",
    company: "Launch vehicles that put satellites in orbit",
    g,
    local: [3.6, 6.5, -2.6],
    side: "r",
    appearAt: 1.45,
    accents: [band],
    half: [4.3, 4.3],
    update: (t, lit) => {
      const c = lit > 0.5 ? ((t + 2) % 9) / 9 : 0;
      const burn = c > 0.14 && c < 0.85 ? 1 : 0;
      const climb = Math.max(0, c - 0.22);
      const y = 0.65 + Math.pow(climb * 4, 2.3) * 7;
      rocket.position.y = y;
      rocket.visible = y < 90;
      flameMat.opacity = burn * (0.85 + 0.15 * Math.sin(t * 40));
      coreMat.opacity = burn * 0.95;
      flame.scale.set(1, 1 + 0.18 * Math.sin(t * 31) + climb * 1.5, 1);
      // venting before ignition, then the ground cloud
      for (let i = 0; i < ground.n; i++) {
        const a = (i / ground.n) * Math.PI * 2;
        if (c < 0.14) {
          const v = ((t * 0.7 + i * 0.13) % 1);
          ground.set(i, 2.8 + (i % 2) * 0.3, 1.1 + v * 2.2, -2 + (i % 3) * 0.4, 0.35 + v * 0.5, lit * (i < 6 ? (1 - v) * 0.8 : 0));
          continue;
        }
        const local = ((c - 0.14) * 2.4 - i * 0.02) % 1;
        const on = c < 0.97 && local > 0;
        const r = 1 + local * 4;
        ground.set(i, Math.cos(a) * r, 0.9 + local * 1.3, Math.sin(a) * r + 1.4, 0.55 + local * 1.4, on ? (1 - local) * 0.95 : 0);
      }
      // the smoke trail behind the climbing rocket
      for (let i = 0; i < trail.n; i++) {
        const ty = y - 1.4 - i * 1.5;
        const on = climb > 0 && ty > 0.9;
        trail.set(i, Math.sin(i * 1.7) * 0.15 * i * 0.1, ty, Math.cos(i * 1.3) * 0.15 * i * 0.1, 0.6 + i * 0.07, on ? Math.max(0, 0.9 - i * 0.045) : 0);
      }
    },
  };
}

function dataCentre(m: Mats): SiteDef {
  const g = new THREE.Group();
  const b = new Builder(g, m);
  const strip = accentMat();
  b.box(11, 0.12, 8.6, 0, 0, 0, P.concrete);
  b.box(8, 2.2, 4, -1.2, 0.12, -1.8, P.white);
  b.box(8, 0.1, 4, -1.2, 2.32, -1.8, P.light);
  const fans: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const cx = -4.4 + i * 2.1;
    b.box(1.3, 0.45, 1.3, cx, 2.42, -1.8, P.light);
    b.cyl(0.44, 0.44, 0.05, cx, 2.87, -1.8, P.mid, 16);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.12), new THREE.MeshBasicMaterial({ color: 0x5b6472 }));
    f.position.set(cx, 2.95, -1.8);
    g.add(f);
    fans.push(f);
  }
  for (let i = 0; i < 3; i++) {
    b.box(0.8, 0.9, 0.8, -4.6 + i * 1.3, 0.12, 2.6, P.mid);
    b.box(0.45, 0.3, 0.45, -4.6 + i * 1.3, 1.02, 2.6, P.light);
  }
  for (let u = -5.3; u <= -1.8; u += 0.3) b.line([u, 0.12, 3.5], [u, 0.65, 3.5], true);
  block(b, 3.6, 2.4, 2.4, 2.4, 4.4, rng(3), P.glass);
  block(b, 0.9, 2.9, 1.9, 1.7, 2.4, rng(5), P.white);
  b.finish();
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 3.6), strip);
  s1.position.set(2.83, 2.05, -1.8);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 0.03), strip);
  s2.position.set(-1.2, 2.05, 0.21);
  g.add(s1, s2);

  // server lights blinking on the hall walls
  const cells: THREE.Vector3[] = [];
  const faces: number[] = [];
  for (let x = -4.85; x < 2.6; x += 0.34) for (let y = 0.45; y < 1.85; y += 0.28) { cells.push(new THREE.Vector3(x, y, 0.215)); faces.push(0); }
  for (let z = -3.55; z < -0.05; z += 0.34) for (let y = 0.45; y < 1.85; y += 0.28) { cells.push(new THREE.Vector3(2.815, y, z)); faces.push(1); }
  const led = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff }), cells.length);
  const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const mm = new THREE.Matrix4();
  cells.forEach((p, i) => { mm.compose(p, faces[i] ? qx : new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); led.setMatrixAt(i, mm); led.setColorAt(i, new THREE.Color(0xd5d9e0)); });
  g.add(led);
  const seeds = cells.map((_, i) => ((i * 7919) % 101) / 101);
  const ledVal = new Float32Array(cells.length);

  // data flowing in along fibre lines
  const paths: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(-5.4, 0.16, 1.1), new THREE.Vector3(5.4, 0.16, 1.1)],
    [new THREE.Vector3(5.2, 0.16, -4.2), new THREE.Vector3(5.2, 0.16, 4.2)],
    [new THREE.Vector3(-5.4, 0.16, -0.5), new THREE.Vector3(-5.4, 0.16, -4.2)],
  ];
  const ib = new Builder(g, m);
  paths.forEach(([a, c]) => ib.line([a.x, a.y, a.z], [c.x, c.y, c.z]));
  ib.finish();
  const pulseMat = glowMat(1);
  const pulses: { mesh: THREE.Mesh; path: number; off: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.5), pulseMat);
    g.add(mesh);
    pulses.push({ mesh, path: i % 3, off: i / 12 });
  }
  const blue = new THREE.Color(BLUE);
  const off = new THREE.Color(0xd5d9e0);
  const tmp = new THREE.Color();
  return {
    key: "ai",
    label: "Artificial intelligence",
    company: "AI data centres and agents that do the work",
    g,
    local: [-5.2, 4.6, -4.2],
    side: "l",
    appearAt: 1.5,
    accents: [strip],
    half: [5.5, 4.3],
    update: (t, lit) => {
      fans.forEach((f, i) => (f.rotation.y = t * (4 + i * 0.5)));
      let dirty = false;
      cells.forEach((_, i) => {
        const on = Math.sin(t * (2 + seeds[i] * 5) + seeds[i] * 40) > 0.2 ? 1 : 0;
        const val = on * lit;
        if (val === ledVal[i]) return;
        ledVal[i] = val;
        led.setColorAt(i, tmp.copy(off).lerp(blue, val));
        dirty = true;
      });
      if (dirty && led.instanceColor) led.instanceColor.needsUpdate = true;
      pulseMat.opacity = lit;
      pulses.forEach((p) => {
        const [a, c] = paths[p.path];
        const k = (t * 0.32 + p.off) % 1;
        p.mesh.position.copy(a).lerp(c, k);
      });
    },
  };
}

function chipLab(m: Mats): SiteDef {
  const g = new THREE.Group();
  const b = new Builder(g, m);
  const trace = accentMat();
  b.box(10, 0.12, 8, 0, 0, 0, P.concrete);
  b.box(6, 1.6, 3.6, -1.6, 0.12, -1.9, P.white);
  b.windows(6, 1.6, 3.6, -1.6, -1.9, 0.12, 0.55, 0.55);
  for (let i = 0; i < 4; i++) {
    const mt = new THREE.Matrix4().compose(new THREE.Vector3(-3.9 + i * 1.5, 2.0, -1.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, Math.PI / 2, 0, "YXZ")), new THREE.Vector3(1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.0, 0.72, 3.5, 3, 1).rotateY(Math.PI / 6), P.light, mt, true, 30);
  }
  b.cyl(0.22, 0.22, 2.4, 2.2, 0.12, -3.2, P.light, 14);
  b.cyl(0.22, 0.22, 2.4, 2.9, 0.12, -3.2, P.light, 14);
  // the chip, large, on the plaza
  const cx = 2.2, cz = 1.9;
  b.box(4, 0.32, 4, cx, 0.12, cz, P.dark);
  b.box(2.3, 0.18, 2.3, cx, 0.44, cz, P.mid);
  for (let i = 0; i < 10; i++) {
    const o = -1.8 + i * 0.4;
    b.box(0.12, 0.06, 0.5, cx + o, 0.12, cz + 2.25, P.light);
    b.box(0.5, 0.06, 0.12, cx + 2.25, 0.12, cz + o, P.light);
  }
  // wafer showcase
  b.box(0.3, 1.0, 0.3, -2.8, 0.12, 2.3, P.mid);
  b.finish();
  const traces: THREE.Vector3[][] = [];
  for (let i = 0; i < 8; i++) {
    const o = -1.4 + i * 0.4;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.85), trace);
    a.position.set(cx + o, 0.45, cz + 1.6);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 0.06), trace);
    c.position.set(cx + 1.6, 0.45, cz + o);
    g.add(a, c);
    traces.push([new THREE.Vector3(cx + o, 0.48, cz + 2.05), new THREE.Vector3(cx + o, 0.48, cz + 1.15)]);
    traces.push([new THREE.Vector3(cx + 2.05, 0.48, cz + o), new THREE.Vector3(cx + 1.15, 0.48, cz + o)]);
  }
  const dieMat = glowMat(0);
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 1.3), dieMat);
  die.position.set(cx, 0.65, cz);
  g.add(die);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  const sparks = traces.map((_, i) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.12), sparkMat);
    g.add(s);
    return { s, off: ((i * 37) % 16) / 16 };
  });
  // a wafer of dies, slowly turning
  const tex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    x.fillStyle = "#e9ecf1";
    x.beginPath();
    x.arc(128, 128, 126, 0, Math.PI * 2);
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        x.fillStyle = (i * 7 + j * 3) % 5 === 0 ? "#3847ff" : "#b9c0ff";
        x.fillRect(i * 16 + 1.5, j * 16 + 1.5, 13, 13);
      }
    x.restore();
    x.strokeStyle = "#3a3e46";
    x.lineWidth = 2;
    x.beginPath();
    x.arc(128, 128, 125, 0, Math.PI * 2);
    x.stroke();
    return new THREE.CanvasTexture(c);
  })();
  tex.colorSpace = THREE.SRGBColorSpace;
  const waferMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  const wafer = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), waferMat);
  const tilt = new THREE.Group();
  tilt.position.set(-2.8, 2.45, 2.3);
  tilt.rotation.set(-0.55, 0.78, 0);
  tilt.add(wafer);
  g.add(tilt);
  return {
    key: "chips",
    label: "Semiconductors",
    company: "Chips designed for AI compute",
    g,
    local: [-4.8, 3.8, -1.0],
    side: "l",
    appearAt: 1.55,
    accents: [trace],
    half: [5, 4],
    update: (t, lit) => {
      wafer.rotation.z = t * 0.5;
      waferMat.opacity = 0.35 + 0.65 * lit;
      dieMat.opacity = lit * (0.55 + 0.45 * Math.sin(t * 3));
      sparkMat.opacity = lit;
      sparks.forEach(({ s, off }, i) => {
        const [a, c] = traces[i];
        s.position.copy(a).lerp(c, (t * 0.9 + off) % 1);
      });
    },
  };
}

function droneBase(m: Mats): SiteDef {
  const g = new THREE.Group();
  const b = new Builder(g, m);
  const light = accentMat();
  b.box(10, 0.12, 8, 0, 0, 0, P.concrete);
  const hm = new THREE.Matrix4().compose(new THREE.Vector3(-2.2, 0.12, -1.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, Math.PI / 2, "YXZ")), new THREE.Vector3(1, 1, 1));
  b.add(new THREE.CylinderGeometry(2.1, 2.1, 5, 28, 1, false, 0, Math.PI), P.white, hm, true, 25);
  for (let u = -2.3; u < 2.6; u += 0.55) b.line([-2.2, 0.12, -1.6 + u], [-2.2, 2.2, -1.6 + u], true);
  b.cyl(1.7, 1.7, 0.08, 2.2, 0.12, 1.9, P.mid, 40);
  b.box(0.3, 2.2, 0.3, 3.6, 0.12, -2.6, P.light);
  b.finish();
  // radar dish turning on its mast
  const radar = new THREE.Group();
  radar.position.set(3.6, 2.5, -2.6);
  const rdb = new Builder(radar, m);
  const dm = new THREE.Matrix4().compose(new THREE.Vector3(0, 0.5, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2.6)), new THREE.Vector3(1, 1, 1));
  rdb.add(new THREE.SphereGeometry(1.1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 3.2), P.white, dm, true, 30);
  rdb.box(0.16, 0.5, 0.16, 0, 0, 0, P.mid);
  rdb.finish();
  g.add(radar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 6, 48), light);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(2.2, 0.24, 1.9);
  g.add(ring);
  const scanMat = glowMat(0);
  const scan = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 64), scanMat);
  scan.rotation.x = -Math.PI / 2;
  scan.position.set(2.2, 0.2, 1.9);
  g.add(scan);
  const drones: { d: THREE.Group; rotors: THREE.Mesh[] }[] = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Group();
    const db = new Builder(d, m);
    db.box(1.0, 0.3, 1.0, 0, 0, 0, P.white);
    const rotors: THREE.Mesh[] = [];
    for (const [ax, az] of [[0.85, 0.85], [-0.85, 0.85], [0.85, -0.85], [-0.85, -0.85]]) {
      db.line([0, 0.18, 0], [ax, 0.22, az]);
      db.cyl(0.08, 0.08, 0.16, ax, 0.1, az, P.mid, 8);
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 0.08), new THREE.MeshBasicMaterial({ color: 0x5b6472 }));
      r.position.set(ax, 0.28, az);
      d.add(r);
      rotors.push(r);
    }
    db.finish();
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), light);
    l.position.set(0, -0.04, 0.52);
    d.add(l);
    g.add(d);
    drones.push({ d, rotors });
  }
  return {
    key: "defence",
    label: "Defence",
    company: "Autonomous drones for surveillance",
    g,
    local: [-5.3, 5.5, 3],
    side: "l",
    appearAt: 1.6,
    accents: [light],
    half: [5, 4],
    update: (t, lit) => {
      radar.rotation.y = t * 1.2;
      const k = (t * 0.45) % 1;
      scan.scale.setScalar(1 + k * 3.2);
      scanMat.opacity = lit * (1 - k) * 0.8;
      drones.forEach(({ d, rotors }, i) => {
        const a = t * 0.5 + (i * Math.PI * 2) / 3;
        const r = 2.4 + i * 0.6;
        d.position.set(2.2 + Math.cos(a) * r, 0.3 + lit * (2.8 + i * 0.7 + Math.sin(t * 2 + i) * 0.2), 1.9 + Math.sin(a) * r);
        d.rotation.y = -a;
        rotors.forEach((ro, j) => (ro.rotation.y = t * 30 + j));
      });
    },
  };
}

function aerospace(m: Mats): SiteDef {
  const g = new THREE.Group();
  const b = new Builder(g, m);
  const stripe = accentMat();
  b.box(13, 0.1, 9, 0, 0, 0, P.concrete);
  b.box(12.4, 0.04, 2.2, 0, 0.1, 3.0, P.road);
  for (let i = 0; i < 7; i++) b.box(0.9, 0.02, 0.12, -5.4 + i * 1.8, 0.14, 3.0, P.white);
  b.box(6, 1.8, 3.4, -3.3, 0.1, -2.5, P.white);
  b.windows(6, 1.8, 3.4, -3.3, -2.5, 0.1, 0.55, 0.6);
  for (let i = 0; i < 4; i++) b.box(1.3, 0.45, 3.4, -5.6 + i * 1.5, 1.9, -2.5, P.light);
  b.box(4.2, 2.6, 3.4, 3.8, 0.1, -2.5, P.light);
  b.box(3.2, 2.0, 0.05, 3.8, 0.1, -0.78, P.mid);
  // engine on its display stand
  b.box(1.6, 0.5, 1.0, 0.4, 0.1, 0.4, P.mid);
  b.cyl(0.95, 0.85, 2.2, 0.4, 1.55 - 1.1, 0.4, P.white, 32, new THREE.Euler(0, 0, Math.PI / 2));
  b.finish();
  const nacelleBand = new THREE.Mesh(new THREE.CylinderGeometry(0.965, 0.965, 0.3, 32), stripe);
  nacelleBand.rotation.z = Math.PI / 2;
  nacelleBand.position.set(-0.3, 1.55, 0.4);
  g.add(nacelleBand);
  const fan = new THREE.Group();
  fan.position.set(1.52, 1.55, 0.4);
  const bladeMat = new THREE.MeshBasicMaterial({ color: 0x8d95a1 });
  for (let i = 0; i < 12; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.78, 0.16), bladeMat);
    const a = (i / 12) * Math.PI * 2;
    bl.position.set(0, Math.cos(a) * 0.42, Math.sin(a) * 0.42);
    bl.rotation.x = -a;
    bl.rotation.y = 0.5;
    fan.add(bl);
  }
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 16), stripe);
  spinner.rotation.z = -Math.PI / 2;
  spinner.position.x = 0.12;
  fan.add(spinner);
  g.add(fan);
  const plane = aircraft(g, m, 0.7);
  return {
    key: "aero",
    label: "Aerospace",
    company: "Precision parts for aircraft engines",
    g,
    local: [5.4, 3.4, -4.0],
    side: "r",
    appearAt: 1.65,
    accents: [stripe],
    half: [6.5, 4.5],
    update: (t, lit) => {
      fan.rotation.x = t * 9;
      const c = lit > 0.5 ? ((t + 5) % 12) / 12 : 0;
      const px = -5 + c * 32;
      plane.position.set(px, 0.62 + Math.max(0, px - 2.5) * 0.42, 3.0);
      plane.rotation.z = px > 2.5 ? 0.2 : 0;
      plane.visible = c < 0.95;
    },
  };
}

function testStand(m: Mats): SiteDef {
  const g = new THREE.Group();
  const b = new Builder(g, m);
  b.box(9, 0.12, 7.4, 0, 0, 0, P.concrete);
  b.box(3, 2.2, 2.6, -2.7, 0.12, -1.9, P.white);
  b.windows(3, 2.2, 2.6, -2.7, -1.9, 0.12, 0.6, 0.55);
  // test frame holding a satellite
  for (const zz of [-0.9, 2.1]) b.box(0.16, 3.2, 0.16, -0.6, 0.12, zz, P.light);
  b.box(0.16, 0.16, 3.2, -0.6, 3.3, 0.6, P.light);
  b.box(1.5, 1.5, 1.5, 0.3, 1.1, 0.6, P.white);
  b.box(1.52, 0.12, 1.52, 0.3, 2.0, 0.6, P.mid);
  for (const s of [-1, 1]) {
    b.box(0.05, 1.1, 2.4, 0.3, 1.3, 0.6 + s * 2.05, P.solar);
    for (let k = -1; k <= 1; k += 0.5) b.line([0.33, 1.3, 0.6 + s * 2.05 + k * 1.1], [0.33, 2.4, 0.6 + s * 2.05 + k * 1.1], true);
  }
  b.cyl(0.42, 0.18, 0.7, 1.4, 1.85 - 0.35, 0.6, P.mid, 22, new THREE.Euler(0, 0, -Math.PI / 2));
  b.finish();
  // the fire: a blue flame with a white-hot core and pulsing shock rings
  const plumeMat = glowMat(0);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.6, 4.4, 20, 1, true), plumeMat);
  plume.rotation.z = Math.PI / 2;
  plume.position.set(3.95, 1.85, 0.6);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.3, 2.2, 16, 1, true), coreMat);
  core.rotation.z = Math.PI / 2;
  core.position.set(2.85, 1.85, 0.6);
  g.add(plume, core);
  const rings = [0, 1, 2].map((i) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 20), mat);
    r.rotation.y = Math.PI / 2;
    r.position.set(2.4 + i * 0.8, 1.85, 0.6);
    g.add(r);
    return { r, mat };
  });
  const smoke = puffPool(g, 12, 0.6);
  return {
    key: "propulsion",
    label: "Propulsion",
    company: "Thrusters that move satellites in orbit",
    g,
    local: [-4.4, 3.6, -1.2],
    side: "l",
    appearAt: 1.7,
    accents: [],
    half: [4.5, 3.7],
    update: (t, lit) => {
      const f = lit > 0.3 ? 1 : 0;
      plumeMat.opacity = f * lit * (0.7 + 0.25 * Math.sin(t * 27));
      plume.scale.set(1 + 0.12 * Math.sin(t * 23), 0.85 + 0.2 * Math.sin(t * 19), 1 + 0.12 * Math.sin(t * 23));
      coreMat.opacity = f * lit * 0.95;
      rings.forEach(({ r, mat }, i) => {
        mat.opacity = f * lit * (0.5 + 0.5 * Math.sin(t * 14 - i * 1.4));
        r.scale.setScalar(1 + i * 0.35);
      });
      for (let i = 0; i < smoke.n; i++) {
        const k = (t * 0.35 + i / smoke.n) % 1;
        smoke.set(i, 5.6 + k * 4.5, 1.85 + k * 1.6 + Math.sin(i) * 0.3, 0.6 + Math.cos(i * 2.1) * k * 1.2, 0.5 + k * 1.3, f * lit * (1 - k) * 0.85);
      }
    },
  };
}

/* ───────── world ───────── */

export type World = {
  scene: THREE.Scene;
  sites: Site[];
  siteMats: Mats;
  downtown: THREE.Vector3;
  sun: THREE.DirectionalLight;
  tick: (t: number, s: number) => void;
  reveal: (s: number) => number;
  blueprint: (s: number) => number;
  townFade: (s: number) => number;
};

/** Where the six sectors sit: two columns, three rows on screen, all in one frame. */
export const SITE_SCALE = 1.3;
const SCREEN_TALL: Record<string, [number, number]> = {
  ai: [-4.4, -25],
  space: [4.4, -15],
  chips: [-4.4, -5],
  propulsion: [4.4, 5],
  defence: [-4.4, 15],
  aero: [4.4, 25],
};
const SCREEN_GRID: Record<string, [number, number]> = {
  ai: [-9.8, -11.5],
  space: [9.8, -11.5],
  chips: [-9.8, 0],
  propulsion: [9.8, 0],
  defence: [-9.8, 11.5],
  aero: [9.8, 11.5],
};
/** Screen offset (x right, y down) to a ground position, for the camera's 45°/30° view. */
const toGround = (sx: number, sy: number) => {
  const g = sy / 0.5;
  return new THREE.Vector2((sx + g) / Math.SQRT2, (-sx + g) / Math.SQRT2);
};

export function buildWorld(tall = false): World {
  const scene = new THREE.Scene();
  const bgDay = new THREE.Color(0xf5f6f7);
  const bgDusk = new THREE.Color(0xeef0f6);
  scene.background = bgDay.clone();
  scene.fog = new THREE.Fog(bgDay.clone(), 140, 240);

  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.position.set(-26, 52, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera as THREE.OrthographicCamera;
  sc.left = -80;
  sc.right = 80;
  sc.top = 80;
  sc.bottom = -80;
  sc.near = 1;
  sc.far = 240;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun);

  const groundMat = new THREE.MeshBasicMaterial({ color: 0xf3f4f5 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), groundMat);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.ShadowMaterial({ color: 0x5b6472, opacity: 0.16 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.02;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  const r = rng(11);
  const world = new Builder(scene);

  // the six sectors
  const siteMats: Mats = {
    fill: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0 }),
    ink: new THREE.LineBasicMaterial({ color: 0x3a3e46, transparent: true, opacity: 0 }),
    soft: new THREE.LineBasicMaterial({ color: 0x3a3e46, transparent: true, opacity: 0 }),
  };
  const defs = [launchPad(siteMats), dataCentre(siteMats), chipLab(siteMats), droneBase(siteMats), aerospace(siteMats), testStand(siteMats)];
  const sites: Site[] = defs.map((d) => {
    const grid = tall ? SCREEN_TALL : SCREEN_GRID;
    const p = toGround(...grid[d.key]);
    if (tall) d.side = grid[d.key][0] > 0 ? "l" : "r";
    d.g.position.set(p.x, 0, p.y);
    d.g.scale.setScalar(SITE_SCALE);
    d.g.traverse((o) => o.layers.enable(1));
    const { g, local, ...rest } = d;
    const top = ({ space: 10, ai: 4.6, chips: 2.6, defence: 2.6, aero: 2.8, propulsion: 3.4 } as Record<string, number>)[d.key] ?? 3;
    const [hx, hz] = d.half;
    const box = new THREE.Box3(new THREE.Vector3(-hx, 0, -hz), new THREE.Vector3(hx, top, hz));
    box.min.multiplyScalar(SITE_SCALE).add(g.position);
    box.max.multiplyScalar(SITE_SCALE).add(g.position);
    return { ...rest, tall, box, group: g, anchor: new THREE.Vector3(...local).multiplyScalar(SITE_SCALE).add(g.position) };
  });
  const occupied = sites.map((s) => {
    const p = s.group.position;
    const [hx, hz] = s.half.map((v) => v * SITE_SCALE + 0.15);
    return [p.x - hx, p.x + hx, p.z - hz, p.z + hz];
  });
  const free = (x: number, z: number, pad = 0.8) => !occupied.some(([x0, x1, z0, z1]) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad);

  // downtown, where the story opens
  const downtown = new THREE.Vector3(36, 0, -30);

  const lightCells: { pos: THREE.Vector3; face: "x" | "z"; delay: number }[] = [];
  const addLightCells = (x: number, z: number, w: number, d: number, h: number, chance: number) => {
    for (let y = 0.5; y < h - 0.25; y += 0.42)
      for (let u = -d / 2 + 0.2; u < d / 2 - 0.15; u += 0.38) if (r() < chance) lightCells.push({ pos: new THREE.Vector3(x + w / 2 + 0.02, y, z + u), face: "x", delay: r() });
    for (let y = 0.5; y < h - 0.25; y += 0.42)
      for (let u = -w / 2 + 0.2; u < w / 2 - 0.15; u += 0.38) if (r() < chance) lightCells.push({ pos: new THREE.Vector3(x + u, y, z + d / 2 + 0.02), face: "z", delay: r() });
  };

  const roads = new Builder(scene);
  for (let k = -84; k <= 84; k += 6) {
    roads.add(new THREE.BoxGeometry(180, 0.02, 0.8), P.road, new THREE.Matrix4().makeTranslation(0, 0.01, k + 3), false);
    roads.add(new THREE.BoxGeometry(0.8, 0.02, 180), P.road, new THREE.Matrix4().makeTranslation(k + 3, 0.01, 0), false);
  }
  roads.cast = false; // flat, below the shadow catcher
  roads.finish();

  const lamps: THREE.Vector3[] = [];
  const towers: THREE.Vector3[] = [];
  const cranes: THREE.Vector3[] = [];
  const RAIL_Z = -21;
  for (let bx = -14; bx < 14; bx++) {
    for (let bz = -14; bz < 14; bz++) {
      const cx = bx * 6;
      const cz = bz * 6;
      const dist = Math.hypot(cx, cz);
      if (dist > 84) continue;
      if (!free(cx, cz, 2.35)) continue;
      if (r() < 0.55) lamps.push(new THREE.Vector3(cx + 2.6, 0.9, cz + 2.6));
      const dt = Math.hypot(cx - downtown.x, cz - downtown.z);
      const nearRail = Math.abs(cz - RAIL_Z) < 3 && cx > 4;
      if (dt < 17 && cranes.length < 2 && dt > 6 && dt < 12 && !nearRail && r() < 0.5) {
        cranes.push(new THREE.Vector3(cx, 0, cz));
        continue;
      }
      if (dt < 17) {
        // downtown: towers of every height, a little park
        if (dt > 4 && dt < 7 && r() < 0.35) {
          world.add(new THREE.BoxGeometry(4.6, 0.03, 4.6), P.field1, new THREE.Matrix4().makeTranslation(cx, 0.03, cz), false);
          for (let i = 0; i < 6; i++) tree(world, cx + (r() - 0.5) * 4, cz + (r() - 0.5) * 4, 0.7 + r() * 0.5);
          continue;
        }
        const n = nearRail ? 1 : 2;
        for (let i = 0; i < n; i++) {
          const w = 2 + r() * 1.2;
          const d = nearRail ? 1.6 : 2 + r() * 1.2;
          const h = 3 + (1 - dt / 17) * (4 + r() * 9);
          const x = cx + (n > 1 ? (i - 0.5) * 2.7 : 0);
          const z = cz + (nearRail ? (cz < RAIL_Z ? -1.2 : 1.2) : (r() - 0.5) * 1.2);
          block(world, x, z, w, d, h, r, r() > 0.6 ? P.glass : r() > 0.5 ? P.light : P.white);
          addLightCells(x, z, w, d, h, 0.32);
          towers.push(new THREE.Vector3(x, h + 0.3, z));
        }
        continue;
      }
      const district = dist < 46 || (dist > 30 && Math.sin(Math.atan2(cz, cx) * 3 + 1.3) > 0.15);
      if (district && r() < 0.84) {
        const n = 1 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) {
          const w = 1.8 + r() * 1.4;
          const d = 1.8 + r() * 1.4;
          const h = 1.6 + r() * (r() > 0.85 ? 6 : 3.2);
          const x = cx + (n > 1 ? (i - (n - 1) / 2) * 2.6 : (r() - 0.5) * 1.2);
          const z = cz + (r() - 0.5) * 1.4;
          block(world, x, z, w, d, h, r, r() > 0.75 ? P.light : P.white);
          addLightCells(x, z, w, d, h, 0.4);
        }
        if (r() < 0.4) tree(world, cx - 2.1, cz + 2.1, 0.9);
      } else if (dist > 34 && r() < 0.18) {
        solarRows(world, cx, cz - 1.8, 5, 4.6);
      } else if (r() < 0.3) {
        world.add(new THREE.BoxGeometry(4.6, 0.03, 4.6), r() > 0.5 ? P.field1 : P.field2, new THREE.Matrix4().makeTranslation(cx, 0.03, cz), false);
        for (let i = 0; i < 4; i++) tree(world, cx + (r() - 0.5) * 4, cz + (r() - 0.5) * 4, 0.7 + r() * 0.5);
      } else {
        const s = 0.85 + r() * 0.2;
        house(world, cx - 1.2, cz - 1.0, s);
        house(world, cx + 1.2, cz - 1.0, s);
        if (r() < 0.7) house(world, cx - 1.2, cz + 1.3, s);
        if (r() < 0.6) house(world, cx + 1.2, cz + 1.3, s);
        tree(world, cx + (r() - 0.5) * 3, cz + 2.2, 0.75);
        addLightCells(cx - 1.2, cz - 1.0, 1.15 * s, 1.5 * s, 0.8 * s, 0.35);
      }
    }
  }
  // elevated metro line running through downtown
  const RAIL_X0 = 14;
  world.box(100, 0.3, 1.3, RAIL_X0 + 50, 1.7, RAIL_Z, P.light);
  for (let x = RAIL_X0 + 1; x < RAIL_X0 + 100; x += 4) world.box(0.35, 1.7, 0.35, x, 0, RAIL_Z, P.mid);
  world.box(4.2, 2.6, 2.6, RAIL_X0, 0, RAIL_Z, P.white); // station
  world.box(4.6, 0.2, 3.0, RAIL_X0, 2.6, RAIL_Z, P.light);
  // pylons
  for (let i = 0; i < 6; i++) pylon(world, -40 - i * 6, 14 + i * 1.2, 4.6);
  world.finish();

  sites.forEach((s) => scene.add(s.group));

  // lit windows as one instanced mesh
  const cellGeo = new THREE.PlaneGeometry(0.24, 0.17);
  const cellMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const cells = new THREE.InstancedMesh(cellGeo, cellMat, lightCells.length);
  const m4 = new THREE.Matrix4();
  const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const qz = new THREE.Quaternion();
  const cellVal = new Float32Array(lightCells.length);
  const winOn = new THREE.Color(0x7d88ff);
  const winOff = new THREE.Color(0xdde1e7);
  const groundDay = new THREE.Color(0xf3f4f5);
  const groundDusk = new THREE.Color(0xecEEf4);
  lightCells.forEach((c, i) => {
    m4.compose(c.pos, c.face === "x" ? qx : qz, new THREE.Vector3(1, 1, 1));
    cells.setMatrixAt(i, m4);
    cells.setColorAt(i, new THREE.Color(0xdde1e7));
  });
  scene.add(cells);

  const haloTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(150,160,255,0.75)");
    gr.addColorStop(1, "rgba(56,71,255,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const lampMat = new THREE.PointsMaterial({ map: haloTex, size: 1.6, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true, color: 0xffffff });
  scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(lamps), lampMat));

  // traffic
  const cars: THREE.Group[] = [];
  for (let i = 0; i < 46; i++) {
    const cg = new THREE.Group();
    const cb = new Builder(cg);
    cb.cast = false;
    cb.box(0.85, 0.32, 0.42, 0, 0, 0, i % 5 === 0 ? P.dark : P.white);
    cb.box(0.45, 0.2, 0.38, -0.05, 0.32, 0, P.light);
    cb.finish();
    // half the cars drive the downtown streets
    const dtLane = i < 22;
    const lane = dtLane ? Math.round((i % 2 ? downtown.z : downtown.x) / 6) + Math.floor(r() * 5) - 2 : Math.floor(r() * 24) - 12;
    cg.userData = { lane, along: dtLane ? i % 2 === 1 : r() > 0.5, speed: 1.2 + r() * 1.4, off: r() * 160, dir: r() > 0.5 ? 1 : -1 };
    scene.add(cg);
    cars.push(cg);
  }

  // the metro train
  const train = new THREE.Group();
  const tb = new Builder(train);
  tb.cast = false;
  for (let i = 0; i < 4; i++) tb.box(2.5, 0.75, 0.9, i * 2.65, 0, 0, P.white);
  tb.finish();
  const trainBand = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 0.92), new THREE.MeshBasicMaterial({ color: BLUE }));
  trainBand.position.set(3.97, 0.42, 0);
  train.add(trainBand);
  train.position.set(RAIL_X0 + 10, 1.85, RAIL_Z);
  scene.add(train);

  // clouds drifting over, casting soft shadows
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const cg = new THREE.Group();
    const cb = new Builder(cg);
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const s = 1.1 + r() * 1.3;
      cb.add(new THREE.IcosahedronGeometry(1, 1), P.white, new THREE.Matrix4().compose(new THREE.Vector3(k * 1.5 - n * 0.7, r() * 0.6, (r() - 0.5) * 1.6), new THREE.Quaternion(), new THREE.Vector3(s * 1.2, s * 0.8, s)), true, 40);
    }
    cb.finish();
    cg.userData = { z: (i < 4 ? -14 - i * 9 : -60 + i * 18) + r() * 4, off: i * 52 + r() * 20, y: 13 + r() * 3, speed: 1.4 + r() * 0.6 };
    scene.add(cg);
    clouds.push(cg);
  }
  // the city of tomorrow being built: towers rising under cranes
  const rising = cranes.map((c, i) => {
    const grp = new THREE.Group();
    grp.position.copy(c);
    const gb = new Builder(grp);
    const h = 9 + i * 3;
    block(gb, 0, 0, 2.8, 2.8, h, rng(40 + i), P.glass);
    gb.finish();
    // scaffold at the top edge
    const scaf = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.0, 0.9, 3.0)), new THREE.LineBasicMaterial({ color: 0x9aa1ab }));
    scene.add(grp, scaf);
    const crane = new THREE.Group();
    crane.position.set(c.x + 2.4, 0, c.z - 2.2);
    const cb = new Builder(crane);
    const mh = h + 3;
    for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]]) cb.line([dx, 0, dz], [dx, mh, dz]);
    for (let y = 0.5; y < mh; y += 0.6) cb.line([-0.25, y, 0.25], [0.25, y + 0.6, 0.25], true);
    cb.finish();
    const jib = new THREE.Group();
    jib.position.y = mh;
    const jb = new Builder(jib);
    jb.box(7.5, 0.22, 0.3, 2.4, 0, 0, P.light);
    jb.box(1.2, 0.6, 0.9, -1.8, -0.1, 0, P.mid);
    jb.line([5.6, 0, 0], [5.6, -3.5, 0]);
    jb.finish();
    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.5), new THREE.MeshBasicMaterial({ color: 0x8d95a1 }));
    hook.position.set(5.6, -3.8, 0);
    jib.add(hook);
    crane.add(jib);
    scene.add(crane);
    return { grp, scaf, jib, h, c };
  });

  // data arcs between the towers, with light travelling along them
  const tallest = [...towers].sort((a, b) => b.y - a.y).slice(0, 14);
  const arcMat = new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.55 });
  const arcs: { curve: THREE.QuadraticBezierCurve3; sprites: THREE.Sprite[]; speed: number }[] = [];
  const spriteMat = new THREE.SpriteMaterial({ map: haloTex, color: 0xffffff, transparent: true, depthWrite: false });
  for (let i = 0; i < Math.min(0, tallest.length - 1); i++) {
    const a = tallest[i];
    const b = tallest[(i * 5 + 3) % tallest.length];
    if (a === b) continue;
    const mid = a.clone().lerp(b, 0.5);
    mid.y = Math.max(a.y, b.y) + 3 + a.distanceTo(b) * 0.35;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), arcMat));
    const sprites = [0, 1].map(() => {
      const sp = new THREE.Sprite(spriteMat);
      sp.scale.setScalar(1.6);
      scene.add(sp);
      return sp;
    });
    arcs.push({ curve, sprites, speed: 0.18 + r() * 0.2 });
  }

  // delivery drones over downtown
  const flyers = Array.from({ length: 0 }, (_, i) => {
    const d = new THREE.Group();
    const db = new Builder(d);
    db.cast = false;
    db.box(0.7, 0.2, 0.7, 0, 0, 0, P.white);
    for (const [ax, az] of [[0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) db.cyl(0.28, 0.28, 0.02, ax, 0.15, az, P.light, 14);
    db.finish();
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.36), new THREE.MeshBasicMaterial({ color: BLUE }));
    l.position.y = -0.14;
    d.add(l);
    scene.add(d);
    return { d, r: 6 + i * 2.2, y: 12 + (i % 3) * 2.2, sp: 0.18 + (i % 4) * 0.05, ph: i * 1.7 };
  });

  // an airliner crossing high above
  const jet = aircraft(scene, undefined, 1.25);

  const grey = new THREE.Color(0xc9ced6);
  const blue = new THREE.Color(BLUE);
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
  const reveal = (s: number) => smooth((s - 1.25) / 0.35);
  const blueprint = (s: number) => smooth((s - 0.5) / 0.4);
  const inkGrey = new THREE.Color(0x3a3e46);
  // solid odds and ends on the sites (fans, rotors, lights) fade with the reveal
  const solids: THREE.MeshBasicMaterial[] = [];
  sites.forEach((st) =>
    st.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (m && m instanceof THREE.MeshBasicMaterial && !m.transparent && !m.vertexColors && !solids.includes(m)) {
        m.transparent = true;
        solids.push(m);
      }
    })
  );
  const townFade = (s: number) => (s <= 1 ? 0.82 * smooth(s / 0.85) : 0.82 - 0.38 * smooth((s - 1.15) / 0.6));

  let lastDusk = -1;
  const tick = (t: number, s: number) => {
    cars.forEach((c) => {
      const u = c.userData as { lane: number; along: boolean; speed: number; off: number; dir: number };
      const p = ((((t * u.speed * u.dir + u.off) % 160) + 160) % 160) - 80;
      const lane = u.lane * 6 + 3 + 0.2;
      if (u.along) {
        c.position.set(p, 0.04, lane);
        c.rotation.y = 0;
      } else {
        c.position.set(lane, 0.04, p);
        c.rotation.y = Math.PI / 2;
      }
    });
    const tr = (t * 5) % 72;
    train.position.x = RAIL_X0 + 70 - tr;
    train.visible = train.position.x > RAIL_X0 + 1;
    clouds.forEach((c) => {
      const u = c.userData as { z: number; off: number; y: number; speed: number };
      c.position.set(((t * u.speed + u.off) % 200) - 100, u.y, u.z);
    });
    rising.forEach(({ grp, scaf, jib, h }, i) => {
      const k = 0.35 + 0.65 * Math.min(1, ((t + i * 5) % 26) / 18);
      grp.scale.y = k;
      scaf.position.set(grp.position.x, h * k + 0.2, grp.position.z);
      jib.rotation.y = Math.sin(t * 0.35 + i * 2) * 1.1;
    });
    arcs.forEach(({ curve, sprites, speed }, i) =>
      sprites.forEach((sp, j) => {
        curve.getPoint((t * speed + j * 0.5 + i * 0.13) % 1, sp.position);
      })
    );
    flyers.forEach(({ d, r: rr, y, sp, ph }) => {
      const a = t * sp + ph;
      d.position.set(downtown.x + Math.cos(a) * rr, y + Math.sin(t * 1.3 + ph) * 0.3, downtown.z + Math.sin(a) * rr * 0.8);
    });
    const jk = ((t + 6) / 22) % 1;
    const ja = (jk - 0.5) * 120;
    jet.position.set(downtown.x - 14 + ja, 20, downtown.z + 22 - ja);
    jet.rotation.y = Math.PI / 4;

    const rv = reveal(s);
    const bp = blueprint(s) * (1 - rv);
    siteMats.fill.opacity = rv;
    siteMats.ink.opacity = Math.max(0.72 * rv, 0.9 * bp * (0.8 + 0.2 * Math.sin(t * 3)));
    siteMats.soft.opacity = Math.max(0.3 * rv, 0.55 * bp);
    siteMats.ink.color.copy(inkGrey).lerp(blue, 1 - rv);
    siteMats.soft.color.copy(inkGrey).lerp(blue, 1 - rv);
    solids.forEach((m) => (m.opacity = rv));
    sites.forEach((site) => {
      site.group.visible = rv > 0.002 || bp > 0.002;
      const lit = clamp((s - site.appearAt) / 0.25);
      site.accents.forEach((m) => {
        m.color.copy(grey).lerp(blue, lit);
        m.opacity = rv;
      });
      if (site.group.visible) site.update?.(t, lit);
    });

    const dusk = smooth((s - 1.3) / 0.6) * 0.5;
    (scene.background as THREE.Color).copy(bgDay).lerp(bgDusk, dusk);
    (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
    groundMat.color.copy(groundDay).lerp(groundDusk, dusk);
    // a few windows always lit downtown, the rest come on at dusk
    const glow = Math.max(0.12, dusk);
    cellMat.opacity = 0.95;
    if (Math.abs(glow - lastDusk) > 0.004) {
      lastDusk = glow;
      let dirty = false;
      lightCells.forEach((c, i) => {
        const k = clamp((glow - c.delay * 0.7) / 0.3);
        if (k === cellVal[i]) return;
        cellVal[i] = k;
        cells.setColorAt(i, tmpC.copy(winOff).lerp(winOn, k));
        dirty = true;
      });
      if (dirty && cells.instanceColor) cells.instanceColor.needsUpdate = true;
    }
    lampMat.opacity = clamp((dusk - 0.3) / 0.5);
  };

  return { scene, sun, sites, siteMats, downtown, tick, reveal, blueprint, townFade };
}
