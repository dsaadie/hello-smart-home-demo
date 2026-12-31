// The second storey: Level 1 is the floor the dashboard always had, Level 2 stands on top of it.
//   the model    upstairs.bin, drawn the same way as the ground floor: a picture of the surfaces, and one of the light from
//                the sky and from each lamp, mixed by how far each lamp is really turned up
//   the switch   Level 2 / Level 1, always in view on the home screen
//   the rooms    ordinary rooms of the dashboard: labels, panels, lights, blinds and sensors all work as they do downstairs
// Upstairs is drawn at the height of the ground floor and the ground floor sinks a storey below it, so the camera, the
// labels and tapping on a room need no idea that there are two. Built on the bake add-on: without its model there is one floor.
await customElements.whenDefined("house-3d")
const t = customElements.get("house-3d").prototype
const STOREY = 2.74, OFF = 7 // the camera never looks at drawing layer 7, so a thing put there is neither seen nor tapped
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)
const step = (a, b, v) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u) }
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

export const ROOMS = [
  { id: "up_main", name: "Main bedroom", box: [-271, 266, 64, 643] },
  { id: "up_ensuite", name: "Ensuite", box: [64, 266, 291, 424], floor: "tile" },
  { id: "up_kids", name: "Kids’ room", box: [-271, 643, 64, 1004] },
  { id: "up_landing", name: "Landing and study", box: [64, 424, 291, 1004], at: [150, 820] },
  { id: "up_rumpus", name: "Rumpus room", box: [-271, 1004, 291, 1369] },
  { id: "up_balcony", name: "Balcony", box: [300, 1000, 706, 1371], out: 2 },
]
const isUp = (id) => String(id || "").startsWith("up_")

const GL = `
vec3 tm(vec3 x){float m=min(x.r,min(x.g,x.b));float f=m<.08?m-6.25*m*m:.04;x-=f;float pk=max(x.r,max(x.g,x.b));if(pk<.76)return x;float d=.24;float np=1.-d*d/(pk+d-.76);x*=np/pk;float g=1.-1./(.15*(pk-np)+1.);return mix(x,vec3(np),g);}
vec3 sr(vec3 x){return mix(x*12.92,1.055*pow(max(x,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,x));}
uniform float uF;void fade(){if(uF<.999){vec2 g=floor(gl_FragCoord.xy);if(fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715))))>uF)discard;}}`

const unzip = async (b) => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()

async function build(c, cfg) {
  const T = c.T, bk = c._bk, M = c._M, X = (x) => (x - (M.ext[0] + M.ext[2]) / 2) / 100, Z = (y) => (y - (M.ext[1] + M.ext[3]) / 2) / 100
  const res = await fetch(`${cfg.pack}?v=${cfg.v || 1}`); if (!res.ok) throw new Error("upstairs model: " + res.status)
  const buf = await res.arrayBuffer(); if (new TextDecoder().decode(new Uint8Array(buf, 0, 8)) !== "HSHUP001") throw new Error("not an upstairs model")
  const jl = new DataView(buf).getUint32(8, true), I = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, jl))), base = 12 + jl
  const cut = (r) => buf.slice(base + r[0], base + r[0] + r[1])
  const root = new T.Group(); root.userData.up = 1; root.visible = false; c._sc.add(root)
  const inner = new T.Group(); inner.position.set(X(0), 0, Z(0)); root.add(inner)
  const fade = { value: 1 }, black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true
  const zones = [], bands = [] // a band is the lower or upper part of one wall, with whatever hangs on it
  const picture = async (r) => { const m = await createImageBitmap(new Blob([cut(r)], { type: "image/webp" })), x = new T.Texture(m); x.flipY = false; x.premultiplyAlpha = false; x.colorSpace = T.NoColorSpace; x.minFilter = T.LinearMipmapLinearFilter; x.generateMipmaps = true; x.onUpdate = () => { m.close?.(); x.onUpdate = null }; x.needsUpdate = true; return x }

  for (const z of I.zones) {
    const raw = await unzip(cut(z.geo)), n = z.nv, p = new Uint16Array(raw, 0, 3 * n), u = new Uint16Array(raw, 6 * n, 2 * n), e = new Uint8Array(raw, 10 * n, n), ix = new Uint32Array(raw, (11 * n + 3) & ~3, z.ni)
    const pos = new Float32Array(3 * n), uv = new Uint16Array(2 * n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) pos[3 * i + k] = z.bb[k] + ((z.bb[k + 3] - z.bb[k]) * p[k * n + i]) / 65535; uv[2 * i] = u[i]; uv[2 * i + 1] = u[n + i] }
    const L = z.L || [], un = { uF: fade, uC: { value: new T.Vector3(1, 1, 1) }, uE: { value: Array.from({ length: 8 }, () => new T.Vector3()) } }
    if (z.alb) { un.tA = { value: black }; un.nt = { value: new T.Vector3() }; un.w = { value: L.map(() => new T.Vector3()) }; L.forEach((l, i) => (un["t" + i] = { value: black })) }
    const mat = new T.ShaderMaterial({
      uniforms: un, toneMapped: false,
      vertexShader: z.alb ? "attribute float em;varying vec2 vU;varying float vE;void main(){vU=uv;vE=em;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" : "attribute float em;uniform vec3 uE[8];varying vec3 vE;void main(){vE=uE[int(em+.5)];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: z.alb
        ? `uniform sampler2D tA${L.map((l, i) => ",t" + i).join("")};uniform vec3 w[${L.length}];uniform vec3 uC;uniform vec3 nt;varying vec2 vU;varying float vE;${GL}vec3 d(sampler2D s){return pow(texture2D(s,vU).rgb,vec3(2.2));}void main(){fade();if(vE>50.){gl_FragColor=vec4(sr(tm(uC*.86)),1.);return;}vec3 l=d(t0)*w[0];${L.slice(1).map((l, i) => `l+=w[${i + 1}]*d(t${i + 1});`).join("")}gl_FragColor=vec4(sr(tm(d(tA)*max(l,uC*.15))),1.);}`
        : `uniform vec3 uC;varying vec3 vE;${GL}void main(){fade();gl_FragColor=vec4(sr(tm(vec3(.9,.8,.66)*uC*.8+vE)),1.);}`,
    })
    const P = new T.BufferAttribute(pos, 3), U = new T.BufferAttribute(uv, 2, true), E = new T.BufferAttribute(e, 1)
    for (const [k, a, b] of z.groups) {
      const g = new T.BufferGeometry(); g.setAttribute("position", P); g.setAttribute("uv", U); g.setAttribute("em", E); g.setIndex(new T.BufferAttribute(ix.slice(a, a + b), 1))
      const m = new T.Mesh(g, mat); m.frustumCulled = false; inner.add(m); if (k !== "static") { const [wp, band] = k.split(":"); bands.push({ m, wp: +wp, hi: band === "hi" }) }
    }
    z.mat = mat; zones.push(z)
  }
  // the pictures come one after the other: surfaces and daylight first, then each lamp
  await Promise.all(zones.filter((z) => z.alb).flatMap((z) => [picture(z.alb).then((x) => { x.anisotropy = 4; z.mat.uniforms.tA.value = x }), picture(z.L[0].slice(1)).then((x) => (z.mat.uniforms.t0.value = x))]))
  const lamps = () => Promise.all(zones.filter((z) => z.alb).flatMap((z) => z.L.slice(1).map((l, i) => picture(l.slice(1)).then((x) => { z.mat.uniforms["t" + (i + 1)].value = x; c._dirty = true })))).catch((e) => console.warn("house-3d-upstairs", e))

  // ---- windows: glass, the sky behind it, and a blind that rolls down inside
  const cloth = new T.ShaderMaterial({ uniforms: { uF: fade, uC: { value: new T.Vector3() } }, side: T.DoubleSide, vertexShader: "varying vec3 q;void main(){q=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform vec3 uC;varying vec3 q;${GL}void main(){fade();float r=.94+.06*step(.5,fract(q.y*22.));gl_FragColor=vec4(sr(tm(vec3(.9,.85,.76)*uC*r)),1.);}` })
  const panes = [], blinds = {}
  for (const g of I.glass) {
    const hor = !!g.n[1], w = g.w / 100, h = (g.z1 - g.z0) / 100, face = (o, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, h).applyMatrix4(new T.Matrix4().makeRotationY(hor ? 0 : Math.PI / 2)).translate(g.x / 100 + g.n[0] * o, (g.z0 + g.z1) / 200, g.y / 100 + g.n[1] * o), d); m.frustumCulled = false; inner.add(m); return m }
    const gm = bk.gm.clone(); gm.side = T.DoubleSide; const glass = face(0, gm); glass.renderOrder = 2; panes.push({ m: glass, wp: g.wp })
    if (g.out === "out") { const sm = bk.sm.clone(); sm.uniforms = bk.sm.uniforms; sm.side = T.DoubleSide; panes.push({ m: face(-0.03, sm), wp: g.wp, sky: [g.x / 100, g.y / 100, -g.n[0], -g.n[1]] }) }
    if (/ensuite|landing/.test(g.key)) continue
    const b = new T.Group(); b.position.set(g.x / 100 + g.n[0] * 0.085, g.z1 / 100 + 0.02, g.y / 100 + g.n[1] * 0.085); b.rotation.y = hor ? 0 : Math.PI / 2; inner.add(b)
    const roll = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, w + 0.06, 14).rotateZ(Math.PI / 2), cloth), drop = new T.Mesh(new T.PlaneGeometry(w + 0.04, 1).translate(0, -0.5, 0), cloth), rail = new T.Mesh(new T.BoxGeometry(w + 0.05, 0.03, 0.025), cloth); b.add(roll, drop, rail)
    blinds[g.key] = { b, drop, rail, h: h + 0.04, wp: g.wp, n: g.n, v: 0, to: 0 }
  }

  // ---- the floors a tap lands on, and the stair that joins the two levels
  const floors = ROOMS.map((r) => { const [a, b, d, e] = r.box, s = new T.Shape(); s.moveTo(X(a), -Z(b)); s.lineTo(X(d), -Z(b)); s.lineTo(X(d), -Z(e)); s.lineTo(X(a), -Z(e)); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.userData.zone = r.id; m.userData.up = 1; m.layers.set(OFF); c._sc.add(m); return m })
  const stair = new T.Group(); stair.position.set(X((I.hole[0] + I.hole[2]) / 2), 0, Z((I.hole[1] + I.hole[3]) / 2)); c._sc.add(stair); stair.userData.stair = 1
  const lit = { value: new T.Vector3() }, tone = (r, g, b) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uC: lit, col: { value: new T.Vector3(r, g, b) }, uF: { value: 1 } }, vertexShader: "varying vec3 n;varying float y;void main(){n=mat3(modelMatrix)*normal;y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform vec3 uC;uniform vec3 col;varying vec3 n;varying float y;${GL}void main(){vec3 m=normalize(n);float k=.62+.3*max(0.,m.y)+.16*m.x+.1*m.z;gl_FragColor=vec4(sr(tm(col*uC*k)),1.);}` })
  const oak = tone(0.6, 0.36, 0.17), iron = tone(0.045, 0.05, 0.06), N = 13, R = 0.5, A0 = Math.PI * 0.98, DA = (Math.PI * 1.86) / N, mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); stair.add(q); return q }
  mesh(new T.CylinderGeometry(0.035, 0.035, STOREY + 0.92, 18), iron, 0, (STOREY + 0.92) / 2, 0); const rail = []
  for (let i = 0; i < N; i++) {
    const y = ((i + 1) * STOREY) / N - 0.02, a = A0 + i * DA, sh = new T.Shape(); sh.moveTo(0.03, 0); sh.lineTo(R * Math.cos(-DA * 0.62), R * Math.sin(-DA * 0.62)); sh.absarc(0, 0, R, -DA * 0.62, DA * 0.62, false); sh.lineTo(0.03, 0)
    const g = new T.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false, curveSegments: 8 }).rotateX(Math.PI / 2); mesh(g, oak, 0, y, 0).rotation.y = -a
    const px = Math.cos(a) * (R - 0.02), pz = Math.sin(a) * (R - 0.02); mesh(new T.CylinderGeometry(0.009, 0.009, 0.86, 8), iron, px, y + 0.43, pz); rail.push(new T.Vector3(px, y + 0.86, pz))
  }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rail), 90, 0.017, 8), oak)
  return { root, zones, bands, panes, blinds, floors, stair, I, fade, cloth, lit, lamps, w: I.pieces.map(() => ({ lo: 1, hi: 0, tlo: 1, thi: 0 })) }
}

// ---- the rooms join the dashboard's own list once the ground floor's are there
const lights0 = t._lights
t._lights = function () {
  lights0.call(this); const U = this._c.upstairs; if (!U || !this._c.detail) return
  const T = this.T, e = this._M.ext, X = (x) => (x - (e[0] + e[2]) / 2) / 100, Z = (y) => (y - (e[1] + e[3]) / 2) / 100
  for (const z of Object.values(this._z)) { const p = z.poly; Object.defineProperty(z, "poly", { configurable: true, get: () => (this._up?.level === 2 ? [] : p) }) }
  for (const r of ROOMS) {
    const [a, b, d, f] = r.box, cfg = U.zones[r.id] || {}, el = document.createElement("div"), c = r.at || [(a + d) / 2, (b + f) / 2], p = [[a, b], [d, b], [d, f], [a, f]]
    el.className = "lbl up2"; el.dataset.zone = r.id; el.innerHTML = `<i></i><span>${r.name}</span><b></b><em></em>`; el.addEventListener("click", () => { this._hap(); this._select(r.id) }); this._$(".lbls").appendChild(el)
    const z = (this._z[r.id] = { name: r.name, floor: r.floor || (r.out ? "deck" : "wood"), out: r.out || 0, id: r.id, c, bw: (d - a) / 100, bd: (f - b) / 100, bc: [(a + d) / 2, (b + f) / 2], rad: Math.hypot(d - a, f - b) / 200, el, cfg, pos: new T.Vector3(X(c[0]), r.out ? 0.3 : 1.3, Z(c[1])), lamps: [] })
    Object.defineProperty(z, "poly", { configurable: true, get: () => (this._up?.level === 2 ? p : []) })
    for (const l of cfg.lights || []) { const q = { ...l, kind: l.kind || (r.out ? "flood" : "ceiling"), zone: r.id, cur: 0, tgt: 0, objs: [], sprites: [] }; z.lamps.push(q); this._lamps.push(q) }
  }
}

const CSS = `
.up-sw{position:absolute;left:14px;top:50%;transform:translateY(-50%);z-index:6;display:flex;flex-direction:column;gap:3px;padding:5px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:rgba(46,48,58,.62);backdrop-filter:blur(22px) saturate(1.5);-webkit-backdrop-filter:blur(22px) saturate(1.5);transition:opacity .25s,visibility 0s}
.up-sw.hid{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s,visibility 0s .25s}
.up-sw button{height:46px;min-width:104px;padding:0 15px 0 11px;border:0;border-radius:17px;background:transparent;color:rgba(255,255,255,.84);font:inherit;font-size:14px;font-weight:600;white-space:nowrap;display:flex;align-items:center;gap:9px;cursor:pointer;transition:background .2s,color .2s}
.up-sw button[aria-pressed=true]{background:#fff;color:#16171c}
@media (hover:hover){.up-sw button:not([aria-pressed=true]):hover{background:rgba(255,255,255,.1)}}
.up-sw button:focus-visible{outline:2px solid #ffcf6b;outline-offset:2px}
@media (max-aspect-ratio:1/1){.up-sw{left:50%;top:auto;bottom:197px;transform:translateX(-50%);flex-direction:row-reverse;border-radius:20px;padding:4px}.up-sw button{height:42px;border-radius:16px}}
@media (max-width:480px) and (max-height:620px){.up-sw{bottom:150px}}
.lbl.up2{display:none}:host(.up-2) .lbl{display:none}:host(.up-2) .lbl.up2{display:flex}
:host(.up-2) .lv,:host(.up-2) .lv-chips,:host(.up-2) .lv-p{display:none!important}`
const ICON = (n) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.500 20.500 8 12 12.500 3.500 8z" ${n === 2 ? 'fill="currentColor"' : 'opacity=".45"'}/><path d="M3.500 14.500 12 19l8.500-4.500L12 10z" ${n === 1 ? 'fill="currentColor"' : 'opacity=".45"'}/></svg>`

function attach(c, m) {
  const sr = c.shadowRoot, css = document.createElement("style"); css.textContent = CSS; sr.appendChild(css)
  const sw = document.createElement("div"); sw.className = "up-sw hid"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Which level to show")
  sw.innerHTML = [2, 1].map((n) => `<button data-l="${n}" aria-pressed="${n === 1}">${ICON(n)}Level ${n}</button>`).join(""); sr.appendChild(sw)
  const bk = c._bk, up = { level: 1, k: 0, m, force: null }, sunk = new WeakMap(), geos = new Set(m.floors.map((f) => f.geometry)); let from = 0, t0 = 0, dur = 0, count = -1, wk = "", moving = true, held = false
  c._floors.push(...m.floors); for (const z of m.zones) for (const l of z.L || []) bk.keys.add(l[0])
  for (const r of ROOMS) { const z = c._z[r.id]; if (z?.cfg.zone) z.cfg.climate = z.cfg.zone } // after the live add-on has looked, so it draws no vent downstairs for it

  const layers = () => { // whatever is painted over a floor (a warm glow, a highlight, the heat map) shares that floor's shape
    count = c._sc.children.length
    c._sc.traverse((o) => { if (!o.isMesh) return; if (geos.has(o.geometry)) o.layers.set(up.level === 2 ? 0 : OFF); else if (o.userData.zone && !isUp(o.userData.zone)) o.layers.set(up.level === 2 ? OFF : 0) })
  }
  const sink = () => { // everything that belongs to the ground floor, however it got here
    const y = -STOREY * up.k
    for (const o of c._sc.children) { if (o.userData.up || geos.has(o.geometry)) continue; const s = sunk.get(o); if (!s) { if (!y) continue; sunk.set(o, { b: o.position.y, y: (o.position.y += y) }) } else { if (o.position.y !== s.y) s.b = o.position.y; o.position.y = s.y = s.b + y } }
  }
  up.go = (n, snap) => {
    n = n === 2 ? 2 : 1; if (n === up.level) return; if (n === 2) up.lamps(); up.level = n; from = up.k; t0 = performance.now(); dur = snap || calm() ? 0 : 900
    for (const b of sw.children) b.setAttribute("aria-pressed", +b.dataset.l === n)
    c.classList.toggle("up-2", n === 2); layers(); for (const z of Object.values(c._z)) z.lw = z.lh = 0
    if (n === 1) up.hold(null); c._bar?.(); wk = ""; c._dirty = true
  }
  up.has = (key) => m.blinds[key]
  up.beside = (b) => m.I.pieces.map((p, i) => i).filter((i) => m.I.pieces[i].m !== "up_landing" && m.I.pieces[i].n.join() === b.n.join() && (m.I.pieces[i].m === "out" || i === b.wp))
  up.hold = (keys) => { up.force = keys ? new Set(keys) : null; wk = ""; c._dirty = true }
  up.blind = (key, v, snap) => { const b = m.blinds[key]; if (!b) return; b.to = v; if (snap) b.v = v; c._dirty = true }
  up.lamps = () => { up.lamps = () => {}; m.lamps() }
  up.seat = (hid) => sw.classList.toggle("hid", hid)
  sw.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || +b.dataset.l === up.level) return; c._hap?.(); up.go(+b.dataset.l); if (!c._sel) c._home() })

  const walls = () => {
    const a = [Math.sin(c._o.az), Math.cos(c._o.az)], s = isUp(c._sel) ? c._sel : null, flat = !!c._flat || c._o.po < 0.16
    m.I.pieces.forEach((p, i) => {
      const w = m.w[i], l = p.n[0] * a[0] + p.n[1] * a[1], out = p.m === "out" || p.m === "up_balcony"; let f, u
      if (up.force?.has(i)) f = u = 1; else if (flat) { f = 1; u = 0 }
      else if (s && (p.p === s || p.m === s)) f = u = step(0, 0.22, (p.p === s ? 1 : -1) * l)
      else if (out) f = u = 1 - step(0.05, 0.27, -l); else { f = 1; u = 0 }
      w.tlo = f; w.thi = Math.min(u, f)
    })
  }
  up.frame = (dt) => {
    let run = false
    const to = up.level === 2 ? 1 : 0
    if (up.k !== to) { const u = dur ? Math.min(1, (performance.now() - t0) / dur) : 1; up.k = from + (to - from) * ease(u); if (u >= 1) up.k = to; run = true }
    if (run || moving || up.k) sink(); moving = run
    if (c._sc.children.length !== count) layers()
    m.root.visible = up.k > 0.02; m.fade.value = step(0.05, 0.75, up.k); m.root.position.y = (1 - up.k) * 2.6
    // downstairs is shut: its walls stand full height under the floor of the level above
    if (up.k > 0.02 && !c._mo?.stage?.on) { held = true; for (const w of bk.ws) if (w.tlo !== 1 || w.thi !== 1) { w.tlo = w.thi = 1; bk.wm = 1 } } else if (held) { held = false; bk.wk = ""; bk.wm = 1 }
    if (up.k) {
      const key = c._o.az.toFixed(3) + c._sel + c._flat + (c._o.po < 0.16); if (key !== wk) { wk = key; walls(); up.wm = 1 }
      if (up.wm) {
        const e = 1 - Math.exp(-dt / 130); let go = false
        for (const w of m.w) for (const b of ["lo", "hi"]) { const d = w["t" + b] - w[b]; if (Math.abs(d) > 0.004 && !up.snap) { w[b] += d * e; go = true } else w[b] = w["t" + b] }
        for (const b of m.bands) { const w = m.w[b.wp], v = b.hi ? w.hi : w.lo; b.m.visible = v > 0.012; b.m.scale.y = Math.max(0.001, v); b.m.position.y = b.hi ? 1.04 * (1 - v) * 1 : 0 }
        up.wm = go || up.snap; up.snap = 0; if (go) run = true
      }
      const cam = c._cam.position, ox = m.root.children[0].position
      for (const p of m.panes) { const w = m.w[p.wp]; p.m.visible = w.hi > 0.97 && (!p.sky || (cam.x - ox.x - p.sky[0]) * p.sky[2] + (cam.z - ox.z - p.sky[1]) * p.sky[3] < 0) }
      for (const k in m.blinds) { const b = m.blinds[k], d = b.to - b.v; if (d) { b.v = Math.abs(d) < 0.004 || calm() ? b.to : b.v + Math.sign(d) * Math.min(Math.abs(d), dt / 1700); run = true } b.b.visible = m.w[b.wp].hi > 0.97; const h = 0.05 + b.v * (b.h - 0.05); b.drop.scale.y = h; b.rail.position.y = -h }
    }
    // the light, from the same mix as downstairs
    const W = bk.W, ds = bk.ds ?? 1, day = W.day?.c || [1, 1, 1], nt = W.night?.c || [0, 0, 0], NIGHT = [0.037, 0.05, 0.081]; let any = 0
    for (const z of m.zones) { if (!z.L) continue; z.L.forEach((l, i) => { const q = W[l[0]]?.c || [0, 0, 0], s = l[3], v = z.mat.uniforms.w.value[i]; if (i) { v.set(q[0] * s, q[1] * s, q[2] * s); any = Math.max(any, (q[0] + q[1] + q[2]) / 3) } else v.set((day[0] + nt[0] * NIGHT[0]) * s, (day[1] + nt[1] * NIGHT[1]) * s, (day[2] + nt[2] * NIGHT[2]) * s) }) }
    const l = 0.95 * ds + 0.1 * (1 - ds) + 0.5 * Math.min(1, any), g = 0.6 * ds + 0.05 + 0.35 * Math.min(1, any)
    for (const z of m.zones) { z.mat.uniforms.uC.value.set(l, 0.975 * l, l * (0.93 + 0.07 * ds)); if (!z.alb) { z.mat.uniforms.uC.value.multiplyScalar(0.75); m.I.EM.forEach((n, i) => { const q = W[n]?.c || [0, 0, 0]; z.mat.uniforms.uE.value[i].set(q[0] * 2.2, q[1] * 1.75, q[2] * 1.2) }) } }
    m.cloth.uniforms.uC.value.set(g, g * 0.96, g * (0.86 + 0.14 * ds))
    { const a = (W.living_room_downlights?.c[0] || 0) * 0.55 + (W.dining_room_downlights?.c[0] || 0) * 0.2 + (W.living_room_lamp?.c[0] || 0) * 0.1; m.lit.value.set(0.62 * ds + 0.045 * (1 - ds) + a, 0.64 * ds + 0.06 * (1 - ds) + a * 0.76, 0.68 * ds + 0.1 * (1 - ds) + a * 0.52) }
    if (run) c._dirty = true
  }
  c._up = up; layers(); return up
}

const loop0 = t._loop
t._loop = function () { const u = this._up; if (u && !this._bk?.off) { const n = performance.now(), dt = Math.min(100, n - (u.lt || n)); u.lt = n; try { u.frame(dt) } catch (e) { console.error("house-3d-upstairs", e) } } return loop0.call(this) }

const select0 = t._select
t._select = function (k) { const u = this._up; if (u && k && this._z[k]) u.go(isUp(k) ? 2 : 1); return select0.call(this, k) }

// Level 2 is seen with a whole storey under it, so the view drops a little and stands back
const home0 = t._home
t._home = function (snap) { const r = home0.call(this, snap); if (this._up?.level === 2 && !this._flat) { const g = this._g; g.t.y = -1.2; g.d *= this._h > this._w ? 1.04 : 1.12; if (snap) { this._o.t.copy(g.t); this._o.d = g.d } } return r }

const sync0 = t._sync
t._sync = function () {
  sync0.call(this); const bk = this._bk, U = this._c.upstairs
  if (U && this._ready && bk?.shown && this._lv && !this._upI) {
    this._upI = 1
    build(this, U).then((m) => { const u = attach(this, m); this._sync(); u.seat(false); this._mo?.live?.(); this._mo?.seat?.(); setTimeout(() => u.lamps(), 1200); if (new URLSearchParams(location.search).get("level") === "2") { u.go(2, true); this._home() }; this.dispatchEvent(new CustomEvent("upstairs")) }).catch((e) => console.warn("house-3d-upstairs: one floor only.", e))
  }
}
