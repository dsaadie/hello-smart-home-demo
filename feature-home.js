// The feature home. It is the dashboard's own 3D home without the dashboard, acting out one feature at a time for the page
// around it. The page says which one ({ hsh: "show", play: ["lighting", 2] }) and hears back when that step starts and ends.
//   feature-home.js   the stage: one clock, the lights and the sun, the walls and doors, the camera
//   feature-words.js  everything written over the picture: labels, the time of day, a message on a phone
//   feature-fx.js     things the dashboard has no drawing for: people, blinds, cool air, music, water, wires
//   feature-plays.js  what each feature does, step by step
// Nothing is read from the page, and nothing here talks to a real home.
//
// The dashboard itself uses the same stage for its bar of features (house-3d-more.js): start(card, home, { live: true, tell }).
// There the house stays an ordinary dashboard until enter() hands it to the stage, and leave() gives it back as it was.
import { makeWords } from "./feature-words.js"
import { makeFx } from "./feature-fx.js"
import { makePlays } from "./feature-plays.js"

export function start(card, home, opts = {}) {
  const live = !!opts.live; let on = !live
  const T = card.T, M = card._M, X = card._lv.X, Z = card._lv.Z, root = card.shadowRoot, bk = card._bk && card._bk.shown ? card._bk : null
  const still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u

  // ---- one clock. Everything that moves is moved by it, so a slow phone runs late as a whole and never falls apart,
  // and it stops while the picture is out of sight
  const EASE = {
    io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), soft: (u) => 0.5 - Math.cos(Math.PI * u) / 2,
    out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, line: (u) => u,
    back: (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2),
  }
  let clock = 0, last = performance.now(), rest = false, alive = true
  const moving = new Map(); let ids = 0
  const to = (o, k, v, dur = 0.6, e = "io", done) => {
    if (!o.__id) Object.defineProperty(o, "__id", { value: ++ids })
    const id = o.__id + ":" + k
    if (still || dur <= 0) { moving.delete(id); o[k] = v; alive = true; if (done) done(); return }
    moving.set(id, { o, k, a: o[k] ?? 0, b: v, t0: clock, dur, e: EASE[e] || EASE.io, done })
  }
  const stepMoves = () => {
    if (!moving.size) return false
    for (const [id, m] of moving) {
      const u = Math.min(1, (clock - m.t0) / m.dur); m.o[m.k] = m.a + (m.b - m.a) * m.e(u)
      if (u >= 1) { moving.delete(id); m.o[m.k] = m.b; if (m.done) m.done() }
    }
    return true
  }

  // ---- only the house: the clock, buttons, room labels and panels of the dashboard are not part of this picture
  const hide = () => { for (const n of root.children) if (!/^(STYLE|CANVAS)$/.test(n.tagName) && !n.classList.contains("fh")) n.style.setProperty("display", "none", "important") }
  if (!live) {
    hide(); new MutationObserver(hide).observe(root, { childList: true })
    card.style.background = "transparent"
    card._lv.G.visible = false
    for (const z of Object.values(card._z)) z.lw = z.lh = 1
  }
  const canvas = root.querySelector("canvas")
  // the simple home stands on a wide pool of light and shadow, which reads as a grey haze on the page's dark background
  if (!bk && !live) card._sc.traverse((n) => { if (n.isMesh && n.position.y < -0.3) n.visible = false })

  // ---- lights. Each one has a strength and a colour, mixed straight into the model's baked light, so it can fade and bloom
  const LIGHT = {}
  for (const z of Object.values(card._c.zones || {})) for (const l of z.lights || []) if (l.pos && l.entity) LIGHT[l.entity.slice(6)] = { n: l.entity.slice(6), v: 0, r: 1, g: 1, b: 1, at: [l.pos, ...(l.more || [])], h: l.kind ? l.h ?? (l.kind === "strip" ? 1.3 : 1.5) : 2.4, kind: l.kind || (l.aim ? "flood" : "down"), zone: z.name }
  const lin = (t) => ((t /= 255) <= 0.04045 ? t / 12.92 : Math.pow((t + 0.055) / 1.055, 2.4)), BULB = [1, 0.8, 0.58], lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  const tint = (rgb) => { if (!rgb) return [1, 1, 1]; const c = rgb.map(lin), k = Math.min(2.6, Math.pow(lum(BULB) / Math.max(0.02, lum(c)), 0.55)); return c.map((v, i) => (v / BULB[i]) * k) }
  const strength = (pc) => (pc > 0 ? 0.08 + 0.92 * Math.pow(pc / 100, 1.6) : 0)
  const sun = { el: 42 }, tv = { v: 0 }, glow = {}, ring = { v: 0 }
  const sunUp = () => { const u = clamp((sun.el + 5) / 11); return u * u * (3 - 2 * u) }
  const light = (n, pc, o = {}) => {
    const L = LIGHT[n]; if (!L) return; const v = strength(pc), was = L.v
    const c = tint(o.rgb); if (was < 0.02) { L.r = c[0]; L.g = c[1]; L.b = c[2] } else if (v) { to(L, "r", c[0], o.dur ?? 0.8); to(L, "g", c[1], o.dur ?? 0.8); to(L, "b", c[2], o.dur ?? 0.8) }
    to(L, "v", v, o.dur ?? (v > was ? 0.75 : 0.6), v > was ? "out" : "io")
    if (v && was < 0.05 && !o.quiet && fx) fx.bloom(L)
    if (!bk) { home.set("light." + n, v ? "on" : "off", v ? { brightness: Math.round(pc * (L.kind === "flood" ? 0.2 : 2.55)), rgb_color: o.rgb || [255, 206, 150], color_mode: "rgb", supported_color_modes: ["rgb"] } : null, "you"); dirtyHome = true }
  }
  let dirtyHome = false, toldTv = false, toldSun = 99, warm = new Set()
  const GAIN = bk ? { day: 1.05, night: bk.cfg.gain?.night ?? 2.4, lamps: bk.cfg.gain?.lamps ?? 0.8 } : null
  const mix = (k, r, g, b) => {
    const o = bk.W[k] || (bk.W[k] = { c: [0, 0, 0], t: [0, 0, 0] }); if (o.c[0] === r && o.c[1] === g && o.c[2] === b && o.t[0] === r && o.t[1] === g && o.t[2] === b) return
    if (o.c[0] !== r || o.c[1] !== g || o.c[2] !== b) bk.fu = 1
    o.c[0] = r; o.c[1] = g; o.c[2] = b; o.t = [r, g, b]
  }
  const paint = () => {
    if (!bk) { const on = tv.v > 0.1; if (dirtyHome || on !== toldTv || Math.abs(sun.el - toldSun) > 2) { dirtyHome = false; toldTv = on; toldSun = sun.el; home.set("sun.sun", sun.el > 0 ? "above_horizon" : "below_horizon", { elevation: sun.el, rising: false }, "you"); home.set("media_player.living_room_tv", on ? "on" : "off", { source: "Streaming" }, "you"); card.hass = { ...home.hass, states: home.states }; card._sync() } return }
    const c = sunUp(), d = GAIN.day, k = GAIN.lamps, g = bk.idx.gain || {}, own = bk.cfg.gain || {}
    bk.day = bk.ds = c
    mix("day", c * d, c * d * (0.8 + 0.2 * c), c * d * (0.6 + 0.4 * c)); mix("night", (1 - c) * GAIN.night, (1 - c) * GAIN.night, (1 - c) * GAIN.night)
    for (const n in LIGHT) { const L = LIGHT[n], q = k * (g[n] ?? 1) * (own[n] ?? 1), low = warm.has(n) ? 0.0012 : 0; mix(n, Math.max(low, L.v * L.r * q), L.v * L.g * q, L.v * L.b * q) }
    { const q = k * (g.tv ?? 1); mix("tv", Math.max(warm.has("tv") ? 0.0012 : 0, tv.v * q), tv.v * q, tv.v * q) }
    for (const n in glow) { const q = k * (g[n] ?? 1) * glow[n].v; mix(n, q, q, q) }
    { const v = 1 + ring.v; mix("echoring", v, v, v) }
  }
  // a light's own picture of the room is fetched the first time it is needed: ask for a feature's lights before it starts
  const warmUp = (names) => { warm = new Set(names); if (bk) bk.fu = 1; alive = true }
  const warmed = () => !bk || bk.Z.every((z) => z.L.every((l, i) => !warm.has(l[0]) || z.tx[i]))

  // ---- doors and windows: the model opens and closes them by itself once told
  const state = {}, home0 = card.s.bind(card)
  const cfg0 = card._c, stageC = { ...card._c, openings: {} }; if (!live) card._c = stageC
  for (const k of bk ? [...Object.keys(bk.doors), ...Object.keys(bk.slides)] : Object.keys(card._doors || {})) stageC.openings[k] = "fh." + k
  // the red line of an armed house belongs to the alarm's own scene, which draws it; at night the made-up home is armed for bed
  const stageS = (id) => (String(id).startsWith("fh.") ? { state: state[id] ? "on" : "off", attributes: {} } : id && id === cfg0.alarm ? { state: "disarmed", attributes: {} } : home0(id)); if (!live) { card.s = stageS; card._fxSync?.() }
  const open = (k, v = 1) => { state["fh." + k] = v ? 1 : 0; alive = true; if (!bk) card._sync() }

  // ---- walls. The model lowers the ones between you and the room; a view can hold others up or down
  // (a wall that is down still leaves its foot, a few centimetres high, so the rooms keep their outline)
  let force = {}; const KERB = 0.05
  // (and one that is all the way up has its lower half pushed a hair into the upper one, or the join shows as a dashed line)
  const holdWalls = () => bk.ws.forEach((w, i) => {
    const raw = { tlo: w.tlo ?? w.lo, thi: w.thi ?? w.hi }, want = (e) => { const f = force[i]; return f == null ? raw[e] : Array.isArray(f) ? f[e === "tlo" ? 0 : 1] : f }
    Object.defineProperty(w, "thi", { configurable: true, get: () => want("thi"), set: (v) => (raw.thi = v) })
    Object.defineProperty(w, "tlo", { configurable: true, get: () => { const v = want("tlo"); return v > 0.99 && want("thi") > 0.99 ? 1.004 : Math.max(v, KERB) }, set: (v) => (raw.tlo = v) })
  })
  const freeWalls = () => { for (const w of bk.ws) for (const k of ["tlo", "thi"]) Object.defineProperty(w, k, { configurable: true, enumerable: true, writable: true, value: w[k] }); bk.wk = ""; bk.wm = 1 }
  if (bk && !live) holdWalls()
  if (bk) { const gl = card._rn.getContext(); for (const o of bk.dyn) if (o.band === "hi") { o.mesh.onBeforeRender = () => { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2) }; o.mesh.onAfterRender = () => gl.disable(gl.POLYGON_OFFSET_FILL) } }
  const walls = (f, snap) => { force = f || {}; if (!bk) return; bk.wm = 1; if (snap) bk.ws.forEach((w) => (w.n = 1)); alive = true }
  // the dashboard can ask for walls to stay up while somebody is working the blinds in them
  let held = false
  const hold = (f) => { if (!bk || on) return; if (held) freeWalls(); held = !!f; force = f || {}; if (f) holdWalls(); bk.wm = 1; alive = true }
  const wallUp = (i) => (bk ? bk.ws[i].hi : 0)

  // ---- the camera. A view is a box of the house to keep in frame and a direction to look from. Where to stand is worked out
  // from the size of the picture on every frame, so the same view holds on a phone and on a wide screen
  const C = { az: 0.72, po: 0.98, x0: -460, y0: 270, x1: 700, y1: 1366, h0: 0, h1: 1.6, dr: 0 }, pad = { t: 0.05, r: 0.03, b: 0.16, l: 0.03 }
  const o3 = card._o, g3 = card._g, cam = card._cam
  const stand = () => {
    const az = C.az + C.dr, sa = Math.sin(az), ca = Math.cos(az), sp = Math.sin(C.po), cp = Math.cos(C.po)
    const f = [-sp * sa, -cp, -sp * ca], r = [ca, 0, -sa], u = [-sa * cp, sp, -ca * cp]
    const tv0 = Math.tan((cam.fov * Math.PI) / 360), th = tv0 * cam.aspect, tl = th * (1 - 2 * pad.l), tr = th * (1 - 2 * pad.r), tu = tv0 * (1 - 2 * pad.t), td = tv0 * (1 - 2 * pad.b)
    let R = -1e9, L = 1e9, U = -1e9, D = 1e9
    for (const px of [X(C.x0), X(C.x1)]) for (const pz of [Z(C.y0), Z(C.y1)]) for (const py of [C.h0, C.h1]) {
      const a = px * r[0] + pz * r[2], b = px * f[0] + py * f[1] + pz * f[2], v = px * u[0] + py * u[1] + pz * u[2]
      R = Math.max(R, a - tr * b); L = Math.min(L, a + tl * b); U = Math.max(U, v - tu * b); D = Math.min(D, v + td * b)
    }
    const cz = Math.min((L - R) / (tr + tl), (D - U) / (tu + td)), cx = (R + tr * cz + L - tl * cz) / 2, cy = (U + tu * cz + D - td * cz) / 2
    const px = cx * r[0] + cy * u[0] + cz * f[0], py = cy * u[1] + cz * f[1], pz = cx * r[2] + cy * u[2] + cz * f[2], k = py / cp
    o3.az = g3.az = az; o3.po = g3.po = C.po; o3.d = g3.d = k; o3.t.set(px + f[0] * k, 0, pz + f[2] * k); g3.t.copy(o3.t); card._tw = null
  }
  const hooks = { _home: () => { stand(); card._dirty = true }, _select: () => {}, _offset: () => { card._vt = [0, 0]; card._vc = [0, 0]; cam.clearViewOffset(); cam.updateProjectionMatrix() } }
  if (!live) { Object.assign(card, hooks); card._offset() }
  const narrow = () => card._w < 620
  const near = (a, b) => { while (a - b > Math.PI) a -= 2 * Math.PI; while (b - a > Math.PI) a += 2 * Math.PI; return a }
  const pick = (v) => (narrow() && v.phone ? { ...v, ...v.phone } : v)
  const view = (v, dur = 1.3, e = "io") => {
    v = pick(v); const b = v.box, h = v.h || [0, 1.6]; C.az += C.dr; C.dr = 0; C.az = near(C.az, v.az ?? 0.72)
    const q = { az: v.az ?? 0.72, po: v.po ?? 0.98, x0: b[0], y0: b[1], x1: b[2], y1: b[3], h0: h[0], h1: h[1] }
    for (const k in q) to(C, k, q[k], dur, e)
    walls(v.walls, dur <= 0); alive = true
  }
  // a slow push of the view while a step plays; it comes to rest, and then the picture is drawn at its sharpest
  const drift = (d, dur) => { C.dr = 0; if (!still && d) to(C, "dr", d, dur, "out") }

  // the picture runs out softly at its edges and under the page's words, but the labels on top of it stay whole.
  // On a phone it fills the width of the screen, so there it simply runs off the sides
  const soften = () => {
    if (live) return // the dashboard has a sky of its own behind the house
    const side = narrow() ? 0 : 6, b = pad.b * 100, m = `linear-gradient(90deg,transparent,#000 ${side}%,#000 ${100 - side}%,transparent),linear-gradient(transparent,#000 5%,#000 ${(95 - b).toFixed(1)}%,transparent ${(108 - b).toFixed(1)}%)`
    canvas.style.webkitMaskImage = canvas.style.maskImage = side ? m : m.slice(m.indexOf("),") + 2); canvas.style.webkitMaskComposite = "source-in"; canvas.style.maskComposite = "intersect"
  }
  soften()

  // on a slow phone the picture is drawn a little coarser while something moves, and sharp again as soon as it settles
  const cut0 = card._cut.bind(card); let busy = false
  hooks._cut = () => { if (!bk) cut0(); if (busy) card._anim = true }; if (!live) card._cut = hooks._cut

  // ---- what the plays are given to work with
  const words = makeWords({ T, X, Z, root, card, to, still, clamp, narrow, now: () => clock })
  let fx = null
  const kit = { T, M, X, Z, card, bk, to, still, clamp, lerp, EASE, LIGHT, sun, sunUp, tv, wallUp, words, narrow, now: () => clock, wake: () => (alive = true), get calm() { return !on } }
  fx = makeFx(kit)
  const PLAYS = makePlays()

  // ---- playing a step: set the scene, then run its cues against the clock
  let cur = null, first = true
  const tell = (m) => { if (opts.tell) return opts.tell(m); try { window.parent.postMessage({ hsh: "show", ...m }, "*") } catch (e) {} }
  const scene = (st, dur, c) => { // how the house stands before anything happens
    const p = st.pre || {}, on = p.on || {}
    view(p.view, dur); to(sun, "el", p.sun ?? 42, dur * 0.8, "soft")
    for (const n in LIGHT) { const v = on[n], pc = Array.isArray(v) ? v[0] : v || 0; if (pc || LIGHT[n].v) light(n, pc, { rgb: Array.isArray(v) ? v[1] : null, dur: dur * 0.6, quiet: true }) }
    to(tv, "v", p.tv ? 1 : 0, dur * 0.6); for (const n in glow) to(glow[n], "v", 0, dur * 0.4); to(ring, "v", 0, dur * 0.4)
    for (const k in stageC.openings) open(k, (p.open || []).includes(k))
    fx.clear(dur * 0.5, p); words.clear(dur > 0 ? 0.25 : 0)
    words.time(p.time ?? null, dur > 0 ? 0.9 : 0)
    dirtyHome = true
    if (st.set) st.set(kitFor(c || { cues: [] }))
  }
  const kitFor = (c) => ({
    ...kit, fx, view, light, open, walls, drift, clamp,
    at: (t, fn) => { c.cues.push([t, fn]); c.cues.sort((a, b) => a[0] - b[0]) },
    on: (n, pc = 80, o) => light(n, pc, o), off: (n, dur = 0.6) => light(n, 0, { dur }),
    allOff: (but = [], dur = 0.7) => { for (const n in LIGHT) if (LIGHT[n].v && !but.includes(n)) light(n, 0, { dur }) },
    sunTo: (el, dur = 2, e = "soft") => to(sun, "el", el, dur, e), screen: (v, dur = 0.7) => to(tv, "v", v, dur), speaker: (v, dur = 0.3) => to(ring, "v", v, dur), lit: (n, v = 1, dur = 0.4) => to(glow[n] || (glow[n] = { v: 0 }), "v", v, dur),
    tag: words.tag, untag: words.untag, note: words.note, time: words.time, say: words.say, meter: words.meter, snap: kit.snap,
  })
  const begin = (c) => {
    c.t0 = clock; c.ran = 0; const s = kitFor(c); c.step.go(s); if (c.step.drift !== 0) drift(c.step.drift ?? 0.05, Math.min(4.2, c.step.dur * 0.7)); c.on = true
    if (still) { for (const [, fn] of c.cues) fn(); c.ran = c.cues.length }
    tell({ step: [c.k, c.i], dur: c.step.dur })
  }
  const veil = { v: 1 }
  const play = (k, i = 0) => {
    const P = PLAYS[k]; if (!P) return; const n = P.steps.length; i = ((i % n) + n) % n
    const step = P.steps[i], c = { k, i, step, cues: [], ran: 0, on: false, asked: clock }, v = pick(step.pre.view), turn = Math.abs(near(v.az ?? 0.72, C.az) - C.az)
    if (!cur || cur.k !== k) warmUp(P.lights || [])
    // a big turn is a cut, not a spin: the picture dips to dark and comes back up on the new view
    c.cut = first || turn > 1.15; cur = c; alive = true
    if (first || still) { first = false; scene(step, 0, c); c.go = true } else if (c.cut) to(veil, "v", 0, 0.2, "line", () => { if (cur !== c) return; scene(step, 0, c); c.go = true }); else { scene(step, 1.1, c); c.go = true; c.from = clock + 0.7; if (veil.v < 1) to(veil, "v", 1, 0.3) }
  }
  const run = () => {
    const c = cur; if (!c || !c.go) return
    if (!c.on) { // the lights this step needs have to be here first
      if (!warmed() && clock - c.asked < 2.2) { alive = true; return }
      if (c.from > clock) return
      if (c.cut) to(veil, "v", 1, 0.35, "line"); begin(c); return
    }
    const t = clock - c.t0
    while (c.ran < c.cues.length && c.cues[c.ran][0] <= t) { const fn = c.cues[c.ran++][1]; fn(); alive = true }
    if (!c.done && t >= c.step.dur) { c.done = true; tell({ end: [c.k, c.i] }) }
  }

  // ---- every frame: move the clock on, run what is due, and only draw if something changed
  const loop0 = card._loop.bind(card), snaps = []
  let shown = -1, drawn = 0
  const frame = () => {
    const now = performance.now(), dt = clamp((now - last) / 1000, 0, 0.1); last = now
    clock += dt; run()
    const m = stepMoves(), f = fx.tick(dt)
    busy = m || f
    if (veil.v !== shown) { shown = veil.v; canvas.style.opacity = shown; words.veil(shown) }
    if (!busy && !alive) return
    alive = false; paint(); stand(); card._dirty = true
  }
  const idle = () => { // the dashboard is itself: only what was left running in the house moves on
    const now = performance.now(), dt = clamp((now - last) / 1000, 0, 0.1); last = now; clock += dt
    const m = stepMoves(), f = fx.tick(dt); if (m || f || alive) { alive = false; card._dirty = true; if (m || f) card._anim = true }
  }
  card._loop = () => {
    if (!on) { if (card._ready) try { idle() } catch (e) { console.error("feature-home", e) } while (snaps.length) snaps.shift()(); return loop0() }
    if (rest && drawn > 2) { last = performance.now(); card._raf = requestAnimationFrame(() => card._loop()); return }
    try { frame() } catch (e) { console.error("feature-home", e) }
    while (snaps.length) snaps.shift()()
    const r = loop0(); words.place()
    if (cur && drawn < 3 && ++drawn === 3) tell({ drawn: true }) // the first scene is on the screen: the page can show it
    return r
  }
  // a picture from another camera in the house, for the message on the phone
  kit.snap = (from, at, fov, w, h, into) => snaps.push(() => {
    const a0 = card._w / card._h, want = w / h, f2 = a0 < want ? (Math.atan((Math.tan((fov * Math.PI) / 360) * want) / a0) * 360) / Math.PI : fov // on a tall screen the picture is cut from a taller one
    const c2 = new T.PerspectiveCamera(f2, a0, 0.05, 200); c2.position.set(X(from[0]), from[2], Z(from[1])); c2.lookAt(X(at[0]), at[2], Z(at[1]))
    fx.shy(true); card._rn.render(card._sc, c2); fx.shy(false); const src = card._rn.domElement, k = Math.max(w / src.width, h / src.height), dw = src.width * k, dh = src.height * k
    into.width = w; into.height = h; const x = into.getContext("2d"); fx.sky(x, w, h); x.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh); card._dirty = true
  })

  // ---- taking the house over from the dashboard, and giving it back
  let kept = null
  const enter = () => {
    if (on) return; const own = (o, k) => Object.getOwnPropertyDescriptor(o, k)
    kept = { d: Object.fromEntries([...Object.keys(hooks), "s", "_sync"].map((k) => [k, own(card, k)])), c: card._c, flat: card._flat, G: card._lv.G.visible, st: bk ? null : { ...home.states }, lw: Object.values(card._z).map((z) => [z.lw, z.lh]) }
    on = true; first = true; cur = null; card._flat = false; card._c = stageC; card.s = stageS; Object.assign(card, hooks); card._lv.G.visible = false; for (const z of Object.values(card._z)) z.lw = z.lh = 1
    for (const n in LIGHT) LIGHT[n].v = 0; moving.clear(); fx.clear(0, {}); if (bk) { holdWalls(); card._sync = () => {} } // the household carries on, but the stage has the lights
    card._fxSync?.(); card._offset(); veil.v = 1; veil.a = 0; card.classList.add("fh-on"); alive = true
  }
  const leave = () => {
    if (!on || !live) return; on = false; cur = null; moving.clear(); words.clear(0); words.time(null, 0); fx.clear(0, {}); for (const n in LIGHT) LIGHT[n].v = 0; tv.v = 0; ring.v = 0
    for (const k in glow) glow[k].v = 0; warm = new Set(); veil.v = 1; canvas.style.opacity = ""; words.veil(1); shown = -1
    for (const k in kept.d) if (kept.d[k]) Object.defineProperty(card, k, kept.d[k]); else delete card[k]
    card._c = kept.c; card._flat = kept.flat; card._lv.G.visible = kept.G; Object.values(card._z).forEach((z, i) => ([z.lw, z.lh] = kept.lw[i])); card.classList.remove("fh-on")
    if (bk) freeWalls(); else Object.assign(home.states, kept.st)
    force = {}; card._sync(); card._offset(1); card._home(true); card._tw = null; card._relight = true; card._dirty = true; kept = null
  }
  if (live) return { enter, leave, play, view, pad: (p) => { Object.assign(pad, p); words.room(pad.b, p.left); alive = true }, fx, kit, sun, to, snap: kit.snap, hold, PLAYS, wake: () => (alive = true), get on() { return on }, get cur() { return cur }, C, words }

  window.addEventListener("message", (e) => {
    const d = e.data; if (!d || d.hsh !== "show" || e.source !== window.parent) return
    if (d.pad) { Object.assign(pad, d.pad); words.room(pad.b, d.left); soften(); alive = true }
    if (d.play) play(d.play[0], d.play[1])
    if (d.rest != null) { rest = !!d.rest; last = performance.now(); alive = true } // out of sight: nothing moves, nothing is drawn
  })
  window.show = { play, view, C, pad, light, LIGHT, sun, walls, open, scene, words, fx, kit, PLAYS, wake: () => (alive = true), get cur() { return cur }, get clock() { return clock }, rest: (v) => { rest = v; last = performance.now() } }
  stand(); tell({ ready: true })
}
