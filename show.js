// The feature house. It is the dashboard's own 3D home with the dashboard's buttons hidden, and it shows one thing at a time
// for the page around it. The page sends { hsh: "show", st } and this draws st: which lights are on, the time of day, the
// camera, and a few extras the dashboard has no drawing for (blinds, music, watering, the hub's links, a walk through the day).
// Nothing is read from the page, and nothing here talks to a real home.
export function start(card, home) {
  const T = card.T, lv = card._lv, M = card._M, X = lv.X, Z = lv.Z, S = home.states, root = card.shadowRoot
  const still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)

  // ---- only the house: the clock, buttons, room labels and panels of the dashboard are not part of this picture
  const hide = () => { for (const n of root.children) if (!/^(STYLE|CANVAS)$/.test(n.tagName) && !n.classList.contains("lv")) n.style.setProperty("display", "none", "important") }
  hide(); new MutationObserver(hide).observe(root, { childList: true })
  card.style.background = "transparent"
  const css = document.createElement("style")
  css.textContent = [
    ".lv-p.sh{gap:7px;padding:6px 11px 6px 9px;border-radius:999px;background:rgba(22,17,13,.9);border:1px solid rgba(252,248,242,.2);color:#fcf8f2;font:500 12px/1.2 Geist,system-ui,sans-serif;letter-spacing:.005em;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:default;transition:opacity .45s}",
    ".lv-p.sh i{width:7px;height:7px;background:#ff640a;box-shadow:0 0 0 3px rgba(255,100,10,.22)}",
    ".lv-p.sh.cool i{background:#6db8ff;box-shadow:0 0 0 3px rgba(109,184,255,.22)}",
    ".lv-p.sh.red i{background:#ff5a4d;box-shadow:0 0 0 3px rgba(255,90,77,.25)}",
    ".lv-p.sh.ok i{background:#62d394;box-shadow:0 0 0 3px rgba(98,211,148,.22)}",
    ".lv-p.sh.say{padding:8px 13px;border-radius:15px 15px 15px 4px;background:#fcf8f2;border-color:transparent;color:#1b1511;font-weight:500}",
    ".lv-p.sh.say i{display:none}",
    ".lv-p.sh b{font-weight:500;color:rgba(252,248,242,.62)}",
    "@media (max-width:560px){.lv-p.sh{font-size:11px;padding:5px 9px 5px 8px}}",
  ].join("\n")
  root.appendChild(css)

  // ---- the household's devices, set directly (the pretend household's own clock is not running here)
  const LIGHTS = Object.keys(S).filter((id) => id.startsWith("light.") && !/\.turn_o|front_and_back/.test(id))
  const OPEN = Object.keys(S).filter((id) => /^binary_sensor\..*(window|door)/.test(id) && !/any_|fridge/.test(id))
  const MOTION = { living: "binary_sensor.living_room_presence", kitchen: "binary_sensor.kitchen_motion", dining: "binary_sensor.dining_room_motion", office: "binary_sensor.office_motion", bedroom: "binary_sensor.bedroom_motion" }
  const ZONES = { living: "switch.aircon_living_room_zone", dining: "switch.aircon_dining_room_zone", office: "switch.aircon_office_zone", bedroom: "switch.aircon_bedroom_zone" }
  const set = (id, v, a) => { if (S[id]) home.set(id, v, a || null, "you") }
  const push = () => { card.hass = { ...home.hass, states: S } }
  const WARM = [255, 206, 150]

  // ---- the camera: frame some rooms from a direction, the way the dashboard frames the whole home
  let pose = null
  const aim = (p, now) => {
    const az = p.az ?? 0.72, po = p.po ?? 0.98, rooms = M.rooms.filter((r) => (p.z ? p.z.includes(r.id) : !r.out)), g = card._g, o = card._o
    const r = Math.cos(az), l = Math.sin(az), h = Math.cos(po), d = Math.sin(po)
    let c = 1e9, q = -1e9, f = 1e9, m = -1e9
    for (const t of rooms) for (const e of t.poly) { const s = X(e[0]), n = Z(e[1]), a = s * r - n * l, b = -(s * l + n * r) * h; c = Math.min(c, a); q = Math.max(q, a); f = Math.min(f, b - 0.3 * d); m = Math.max(m, b + (t.out ? 1 : 2.5) * d) }
    const cx = (c + q) / 2, cy = -(f + m) / 2 / h, wide = card._w >= card._h
    g.t.set(r * cx + l * cy, 0, -l * cx + r * cy)
    g.d = card._dist((wide ? 1.2 : 1.06) * (q - c), (wide ? 1.28 : 1.5) * (m - f)) * (p.k || 1)
    g.po = po
    let to = az; while (to - o.az > Math.PI) to -= 2 * Math.PI; while (o.az - to > Math.PI) to += 2 * Math.PI
    g.az = to
    if (now || still) { o.az = g.az; o.po = g.po; o.d = g.d; o.t.copy(g.t); card._tw = null }
    else card._tw = { t0: performance.now(), dur: 1500, f: { az: o.az, po: o.po, d: o.d }, ft: o.t.clone(), fv: [...(card._vc || [0, 0])] }
    card._dirty = true
  }
  // (the dashboard goes back to its own view when the window changes size; this one goes back to the view it was asked for)
  const home0 = card._home.bind(card)
  card._home = (t) => { home0(t); if (pose) aim(pose, true) }
  card._select = () => {}

  // ---- labels: small pills pinned to a place in the house
  const pins = []
  const label = (list) => {
    list = list || []
    while (pins.length < list.length) pins.push(lv.pin("sh", "", 0, 1, 0, null, { any: true }))
    pins.forEach((p, i) => {
      const a = list[i]
      if (!a) return lv.show(p, false)
      p.v.set(X(a[0]), a[2] ?? 1.5, Z(a[1])); p.el.className = "lv-p sh " + (a[4] || "") + (p.vis ? "" : " hid"); p.vis = !!p.vis
      lv.show(p, true, "<i></i><span>" + String(a[3]).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]).replace(/\|(.*)$/, " <b>$1</b>") + "</span>")
    })
    lv.n++; lv.key = ""
  }

  // ---- extras drawn into the house
  const G = new T.Group(); lv.G.add(G)
  const ease = (o, k, to, dt, sp = 3.2) => { const d = to - o[k]; if (Math.abs(d) < 0.002) { if (o[k] !== to) { o[k] = to; return true } return false } o[k] += d * Math.min(1, dt * sp); return true }
  const flat = (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, depthTest: false })
  const LINEN = new T.Color(0xe9e2d6), DUSK = new T.Color(0x3b3f52)
  const want = { blinds: 0, water: 0, net: 0, music: {}, cool: {}, walk: null }

  // blinds: a sheet of fabric in every window, as far down as asked. A wall that is cut away to see inside keeps only the low part.
  const blinds = M.wins.map((w) => {
    const u = [Math.cos(w.a), Math.sin(w.a)], n = [-u[1], u[0]]
    const zi = lv.zoneAt(w.x + n[0] * 30, w.y + n[1] * 30), inIsN = zi && !card._z[zi].out, s = inIsN ? 1 : -1
    const mat = new T.MeshBasicMaterial({ color: 0xe6dfd2, side: T.DoubleSide, clippingPlanes: [] })
    const me = new T.Mesh(new T.BoxGeometry(w.w / 100 - 0.08, 1, 0.025), mat)
    me.position.set(X(w.x + n[0] * s * 7), 0, Z(w.y + n[1] * s * 7)); me.rotation.y = -w.a; me.visible = false; me.renderOrder = 2; G.add(me)
    return { w, me, mat, out: [-n[0] * s, -n[1] * s], v: 0, cut: null }
  })
  // music: slow rings on the floor of each room that is playing
  const rings = {}
  const ringOf = (zid) => {
    if (rings[zid]) return rings[zid]
    const z = card._z[zid]; if (!z) return null
    const g = new T.Group(); g.position.set(X(z.bc[0]), 0.06, Z(z.bc[1])); G.add(g)
    const ms = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(0.9, 1, 56), flat(0xffa257, 0)); m.rotation.x = -Math.PI / 2; m.renderOrder = 14; g.add(m); return m })
    return (rings[zid] = { g, ms, v: 0 })
  }
  // cooling: a cool wash over the floor of each room the aircon is on in
  const cool = {}
  const coolOf = (zid) => {
    if (cool[zid]) return cool[zid]
    const fs = card._floors.filter((f) => f.userData.zone === zid); if (!fs.length) return null
    const mat = new T.MeshBasicMaterial({ color: 0x3d95ff, transparent: true, opacity: 0, depthWrite: false, depthTest: false })
    const ms = fs.map((f) => { const m = new T.Mesh(f.geometry, mat); m.rotation.copy(f.rotation); m.position.copy(f.position); m.position.y += 0.05; m.renderOrder = 13; m.visible = false; G.add(m); return m })
    return (cool[zid] = { mat, ms, v: 0 })
  }
  // watering: drops over the planters along the back terrace
  const DROPS = 150, dropAt = new Float32Array(DROPS * 3), dropSeed = Array.from({ length: DROPS }, (_, i) => [Math.random(), Math.random(), Math.random(), i % 9])
  const dropGeo = new T.BufferGeometry(); dropGeo.setAttribute("position", new T.BufferAttribute(dropAt, 3))
  const drops = new T.Points(dropGeo, new T.PointsMaterial({ color: 0x8fd2ff, size: 3.4 * Math.min(2, window.devicePixelRatio || 1), transparent: true, opacity: 0, depthWrite: false, depthTest: false, sizeAttenuation: false }))
  drops.visible = false; drops.frustumCulled = false; drops.renderOrder = 15; G.add(drops)
  const PLANT = { x: -538, y0: 330, y1: 1010 }
  let waterV = 0
  // the hub's links: a line from the hub to each device, with a dot that travels along it
  const HUB = [300, 925, 0.95]
  const devices = []
  for (const z of Object.values(card._c.zones || {})) for (const l of z.lights || []) if (l.pos) devices.push([l.pos[0], l.pos[1], l.kind === "lamp" ? (l.h || 1.2) : 2.3])
  for (const w of M.wins) devices.push([w.x, w.y, 1.2])
  devices.push([-52, 280, 1.5], [-340, 1333, 0.9], [-41, 1194, 1.6], [102, 800, 1], [290, 620, 1.1])
  const links = devices.filter((d, i) => i % 2 === 0 || d[2] < 2).slice(0, 18).map((d) => {
    const a = new T.Vector3(X(HUB[0]), HUB[2], Z(HUB[1])), b = new T.Vector3(X(d[0]), Math.min(d[2], 1.9), Z(d[1])), mid = a.clone().lerp(b, 0.5); mid.y = Math.max(a.y, b.y) + 0.9
    const curve = new T.QuadraticBezierCurve3(a, mid, b)
    const line = new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(28)), new T.LineBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0, depthTest: false, depthWrite: false }))
    const dot = new T.Mesh(new T.SphereGeometry(0.055, 10, 8), flat(0xffc79a, 0))
    line.renderOrder = 16; dot.renderOrder = 17; line.visible = dot.visible = false; G.add(line, dot)
    return { curve, line, dot, ph: Math.random() }
  })
  const hubMe = new T.Mesh(new T.BoxGeometry(0.2, 0.06, 0.2), new T.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 0.5, emissive: 0xff640a, emissiveIntensity: 0 }))
  hubMe.position.set(X(HUB[0]), HUB[2] - 0.05, Z(HUB[1])); hubMe.visible = false; G.add(hubMe)
  let netV = 0
  // a walk: a dot that follows a path through the rooms, with the path drawn behind it
  const walkLine = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0, depthTest: false, depthWrite: false }))
  const walkDot = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), flat(0xff640a, 0)), walkHalo = new T.Mesh(new T.CircleGeometry(0.34, 28), flat(0xff640a, 0))
  walkHalo.rotation.x = -Math.PI / 2; walkLine.renderOrder = 16; walkDot.renderOrder = 18; walkHalo.renderOrder = 17
  walkLine.visible = walkDot.visible = walkHalo.visible = false; walkLine.frustumCulled = false; G.add(walkLine, walkDot, walkHalo)
  let walk = null, walkV = 0

  let clock = 0, rest = false
  const tick = (dt) => {
    if (rest) return false
    clock += dt
    let busy = false
    // blinds
    const day = Math.min(1, Math.max(0, (card._bk && card._bk.day) ?? 1))
    const az = card._o.az, cx = Math.sin(az), cy = Math.cos(az)
    for (const b of blinds) {
      if (ease(b, "v", want.blinds, dt, 1.6)) busy = true
      const cut = b.out[0] * cx + b.out[1] * cy > 0.2
      if (cut !== b.cut) { b.cut = cut; b.mat.clippingPlanes = cut ? card._clip : []; b.mat.needsUpdate = true; busy = true }
      const head = b.w.head / 100, len = Math.max(0.001, (b.w.head - b.w.sill) / 100 * b.v)
      b.me.visible = b.v > 0.01; b.me.scale.y = len; b.me.position.y = head - len / 2; b.mat.color.copy(DUSK).lerp(LINEN, day)
    }
    // music
    for (const zid in rings) {
      const r = rings[zid], on = want.music[zid] ? 1 : 0
      if (ease(r, "v", on, dt)) busy = true
      r.g.visible = r.v > 0.01
      if (r.g.visible) { busy = busy || !still; r.ms.forEach((m, i) => { const u = still ? (i + 1) / 3 : (clock * 0.32 + i / 3) % 1; m.scale.setScalar(0.25 + u * 1.25); m.material.opacity = r.v * 0.85 * (1 - u) }) }
    }
    // cooling
    for (const zid in cool) {
      const c = cool[zid], on = want.cool[zid] ? 1 : 0
      if (ease(c, "v", on, dt)) busy = true
      const vis = c.v > 0.01; for (const m of c.ms) m.visible = vis
      c.mat.opacity = c.v * (0.34 + (still ? 0 : 0.07 * Math.sin(clock * 1.6)))
      if (vis && !still) busy = true
    }
    // watering
    const ww = { v: waterV }; if (ease(ww, "v", want.water, dt)) busy = true; waterV = ww.v
    drops.visible = waterV > 0.01
    if (drops.visible) {
      busy = busy || !still
      for (let i = 0; i < DROPS; i++) {
        const s = dropSeed[i], u = (clock * (0.55 + s[2] * 0.35) + s[0]) % 1, y = PLANT.y0 + (PLANT.y1 - PLANT.y0) * (s[3] + 0.5) / 9, spread = (s[1] - 0.5) * 2
        dropAt[i * 3] = X(PLANT.x + spread * 34 * u + 6); dropAt[i * 3 + 1] = 0.55 + 0.75 * u * (1 - u) * 4 * 0.5 - 0.5 * u * u + 0.25; dropAt[i * 3 + 2] = Z(y + spread * 30 * u * (s[2] - 0.5) * 2)
      }
      dropGeo.attributes.position.needsUpdate = true; drops.material.opacity = waterV * 0.9
    }
    // the hub's links
    const nn = { v: netV }; if (ease(nn, "v", want.net, dt)) busy = true; netV = nn.v
    const nv = netV > 0.01; hubMe.visible = nv; hubMe.material.emissiveIntensity = netV * 1.4
    for (const k of links) {
      k.line.visible = k.dot.visible = nv
      if (!nv) continue
      busy = busy || !still
      k.line.material.opacity = netV * 0.34
      const u = still ? 0.6 : (clock * 0.42 + k.ph) % 1; k.dot.position.copy(k.curve.getPoint(u)); k.dot.material.opacity = netV * Math.sin(u * Math.PI)
    }
    // the walk
    const wv = { v: walkV }; if (ease(wv, "v", walk ? 1 : 0, dt)) busy = true; walkV = wv.v
    const wOn = walkV > 0.01 && !!walk; walkLine.visible = walkDot.visible = walkHalo.visible = wOn
    if (wOn) {
      busy = busy || !still
      const u = still ? 1 : Math.min(1, (clock - walk.t0) / walk.dur), p = walk.curve.getPointAt(u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2)
      walkDot.position.copy(p); walkHalo.position.set(p.x, 0.07, p.z); walkHalo.scale.setScalar(1 + (still ? 0 : 0.18 * Math.sin(clock * 4)))
      walkLine.material.opacity = walkV * 0.5; walkDot.material.opacity = walkV; walkHalo.material.opacity = walkV * 0.28
    }
    return busy ? undefined : false
  }
  // (the dashboard drops an animation that reports nothing to do; this one is asked for again whenever something changes)
  const kick = () => { if (!rest) lv.anim(tick, 60, false); card._dirty = true }

  // ---- one picture of the house
  const apply = (st) => {
    st = st || {}
    const el = st.sun ?? 42
    set("sun.sun", el > 0 ? "above_horizon" : "below_horizon", { elevation: el, rising: false })
    set("weather.forecast_home", st.rain ? "rainy" : el > 0 ? "sunny" : "clear-night", { temperature: 24 })
    const on = st.on || {}
    for (const id of LIGHTS) {
      const v = on[id.slice(6)]
      if (!v) { set(id, "off"); continue }
      const lvl = Array.isArray(v) ? v[0] : v === true ? 100 : v, rgb = Array.isArray(v) ? v[1] : null
      set(id, "on", rgb ? { brightness: Math.round(lvl * 2.55), rgb_color: rgb, color_mode: "rgb", supported_color_modes: ["rgb"] } : { brightness: Math.round(lvl * 2.55), rgb_color: WARM, color_mode: "color_temp", color_temp_kelvin: 2900 })
    }
    set("media_player.living_room_tv", st.tv ? "on" : "off", { media_title: st.tv || "", source: "Streaming" })
    set("alarm_control_panel.alarmo", st.alarm || "disarmed")
    const ac = st.ac || null
    set("climate.aircon", ac ? "cool" : "off", { hvac_action: ac ? "cooling" : "off", temperature: (ac && ac.t) || 23 })
    for (const z in ZONES) set(ZONES[z], ac && (ac.z || []).includes(z) ? "on" : "off")
    for (const id of OPEN) set(id, (st.open || []).includes(id.slice(14)) ? "on" : "off")
    for (const z in MOTION) set(MOTION[z], (st.motion || []).includes(z) ? "on" : "off")
    for (const k of ["laundry_washer", "laundry_dryer", "kitchen_dishwasher"]) {
      const p = (st.run || {})[k.split("_")[1]]
      set("sensor." + k + "_machine_state", p ? "run" : "stop"); set("sensor." + k + "_progress_percent", p || 0)
      set("sensor." + k + "_estimated_finish", p ? new Date(Date.now() + (100 - p) * 36000).toISOString() : "unknown")
    }
    set("binary_sensor.kitchen_fridge_door", st.fridge ? "on" : "off")
    push()
    want.blinds = st.blinds || 0; want.water = st.water ? 1 : 0; want.net = st.net ? 1 : 0
    want.music = {}; for (const z of st.music || []) { want.music[z] = 1; ringOf(z) }
    want.cool = {}; for (const z of (ac && ac.z) || []) { want.cool[z] = 1; coolOf(z) }
    if (st.walk) {
      const pts = st.walk.map((p) => new T.Vector3(X(p[0]), 0.9, Z(p[1])))
      const curve = new T.CatmullRomCurve3(pts, false, "catmullrom", 0.25)
      walkLine.geometry.dispose(); walkLine.geometry = new T.BufferGeometry().setFromPoints(curve.getPoints(80))
      walk = { curve, t0: clock + 0.9, dur: st.walkDur || 5 }
    } else walk = null
    label(st.pins)
    pose = st.v || {}
    aim(pose)
    kick()
  }

  window.addEventListener("message", (e) => {
    const d = e.data; if (!d || d.hsh !== "show" || e.source !== window.parent) return
    if (d.st) apply(d.st)
    if (d.rest != null) { rest = !!d.rest; kick() } // out of sight: nothing moves, nothing is drawn
  })
  window.show = { apply }
  aim({}, true)
  try { window.parent.postMessage({ hsh: "show", ready: true }, "*") } catch (e) {}
}
