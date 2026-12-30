// The feature house. It is the dashboard's own 3D home with the dashboard's buttons hidden, and it shows one thing at a time
// for the page around it. The page sends { hsh: "show", st } and this draws st: which lights are on, the time of day, the
// camera, and a few extras the dashboard has no drawing for (blinds, music, watering, the hub's links, a walk through the day).
// Nothing is read from the page, and nothing here talks to a real home.
export function start(card, home) {
  const T = card.T, lv = card._lv, M = card._M, X = lv.X, Z = lv.Z, S = home.states, root = card.shadowRoot
  const still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)

  // ---- only the house: the clock, buttons, room labels and panels of the dashboard are not part of this picture
  const hide = () => { for (const n of root.children) if (!/^(STYLE|CANVAS)$/.test(n.tagName) && !n.classList.contains("lv") && !n.classList.contains("shx")) n.style.setProperty("display", "none", "important") }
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
    ".lv-p.sh u{text-decoration:none;font-variant-numeric:tabular-nums}",
    // a message arriving on a phone, and the clock of a day being played back
    ".shx{position:absolute;z-index:3;pointer-events:none;font-family:Geist,system-ui,sans-serif;color:#fcf8f2}",
    ".shx.note{right:9%;top:9%;display:flex;align-items:center;gap:10px;max-width:min(300px,74%);padding:10px 14px 10px 10px;border-radius:18px;background:rgba(252,248,242,.96);color:#1b1511;box-shadow:0 14px 40px rgba(0,0,0,.5);opacity:0;transform:translateY(-18px) scale(.94);transition:opacity .35s,transform .5s cubic-bezier(.2,1.4,.4,1)}",
    ".shx.note.on{opacity:1;transform:none}",
    ".shx.note i{flex:none;width:34px;height:34px;border-radius:10px;background:#ff640a url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 9a6 6 0 10-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9zM10 20a2 2 0 004 0'/%3E%3C/svg%3E\") center/20px no-repeat}",
    ".shx.note b{display:block;font-size:11px;font-weight:500;letter-spacing:.01em;color:#8a7d72}",
    ".shx.note span{display:block;font-size:13.5px;font-weight:500;line-height:1.25}",
    ".shx.tl{left:50%;top:5%;width:min(400px,80%);transform:translateX(-50%);opacity:0;transition:opacity .4s;padding:10px 16px 9px;border-radius:16px;background:rgba(16,13,11,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(252,248,242,.12)}",
    ".shx.tl.on{opacity:1}",
    ".shx.tl b{display:block;margin-bottom:8px;text-align:center;font-size:20px;font-weight:500;letter-spacing:-.02em;font-variant-numeric:tabular-nums;text-shadow:0 2px 14px rgba(0,0,0,.7)}",
    ".shx.tl .tr{position:relative;height:5px;border-radius:5px;background:rgba(252,248,242,.2)}",
    ".shx.tl .tr s{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:#ff640a;transition:width 1.1s cubic-bezier(.3,.9,.3,1)}",
    ".shx.tl .tr i{position:absolute;top:50%;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;border-radius:50%;background:#fcf8f2;box-shadow:0 0 0 5px rgba(255,100,10,.35);transition:left 1.1s cubic-bezier(.3,.9,.3,1)}",
    ".shx.tl p{display:flex;justify-content:space-between;margin:8px 0 0;font-size:10.5px;color:rgba(252,248,242,.6)}",
    "@media (max-width:560px){.shx.note{right:auto;left:50%;top:4%;width:max-content;max-width:88%;transform:translate(-50%,-18px) scale(.94)}.shx.note.on{transform:translate(-50%,0)}.shx.note span{font-size:12.5px}.shx.tl b{font-size:16px;margin-bottom:6px}.shx.tl{top:3%;padding:7px 12px 6px}.shx.tl p{font-size:9.5px;margin-top:5px}}",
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
  const LPOS = {}
  for (const z of Object.values(card._c.zones || {})) for (const l of z.lights || []) if (l.pos && l.entity) LPOS[l.entity.slice(6)] = [l.pos[0], l.pos[1], l.kind ? l.h || 1.3 : 2.3]
  let timers = []
  const later = (ms, fn) => timers.push(setTimeout(fn, ms))
  const light = (id, v) => {
    if (!v) return set(id, "off")
    const lvl = Array.isArray(v) ? v[0] : v === true ? 100 : v, rgb = Array.isArray(v) ? v[1] : null
    set(id, "on", rgb ? { brightness: Math.round(lvl * 2.55), rgb_color: rgb, color_mode: "rgb", supported_color_modes: ["rgb"] } : { brightness: Math.round(lvl * 2.55), rgb_color: WARM, color_mode: "color_temp", color_temp_kelvin: 2900 })
  }
  // the phone message and the day's clock sit over the picture
  const noteEl = document.createElement("div"); noteEl.className = "shx note"; noteEl.innerHTML = "<i></i><div><b></b><span></span></div>"; root.appendChild(noteEl)
  const tlEl = document.createElement("div"); tlEl.className = "shx tl"; tlEl.innerHTML = "<b></b><div class='tr'><s></s><i></i></div><p><span>Midnight</span><span>Midday</span><span>Midnight</span></p>"; root.appendChild(tlEl)

  // ---- the camera: frame some rooms from a direction, the way the dashboard frames the whole home
  let pose = null, baseAz = 0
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
    g.az = to; baseAz = to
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
      p.cnt = null
      lv.show(p, true, "<i></i><span>" + String(a[3]).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]).replace(/\|(.*)$/, " <b>$1</b>").replace(/\{([\d.]+)&gt;([\d.]+)\}/, (m, f, t) => { p.cnt = { f: +f, t: +t, dp: (t.split(".")[1] || "").length, t0: clock + 0.7, shown: f }; return "<u>" + f + "</u>" }) + "</span>")
    })
    marks(list)
    lv.n++; lv.key = ""
  }

  // ---- extras drawn into the house
  const G = new T.Group(); lv.G.add(G)
  const ease = (o, k, to, dt, sp = 3.2) => { const d = to - o[k]; if (Math.abs(d) < 0.002) { if (o[k] !== to) { o[k] = to; return true } return false } o[k] += d * Math.min(1, dt * sp); return true }
  const flat = (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, depthTest: false })
  const LINEN = new T.Color(0xe9e2d6), DUSK = new T.Color(0x3b3f52)
  const want = { blinds: 0, water: 0, net: 0, rain: 0, shafts: 0, music: {}, cool: {}, walk: null }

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
  const walkDot = new T.Group(), walkBody = new T.Mesh(new T.CylinderGeometry(0.13, 0.17, 0.62, 18), flat(0xff640a, 0)), walkHead = new T.Mesh(new T.SphereGeometry(0.15, 18, 14), flat(0xffb27a, 0))
  walkBody.position.y = 0.46; walkHead.position.y = 0.95; walkBody.renderOrder = walkHead.renderOrder = 18; walkDot.add(walkBody, walkHead)
  const walkHalo = new T.Mesh(new T.CircleGeometry(0.34, 28), flat(0xff640a, 0))
  walkHalo.rotation.x = -Math.PI / 2; walkLine.renderOrder = 16; walkHalo.renderOrder = 17
  walkLine.visible = walkDot.visible = walkHalo.visible = false; walkLine.frustumCulled = false; G.add(walkLine, walkDot, walkHalo)
  let walk = null, walkV = 0

  const COL = { "": 0xff7a26, cool: 0x6db8ff, red: 0xff5a4d, ok: 0x62d394, say: 0xfcf8f2 }
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  // a mark under every label: rings that spread on the floor and a thin line up to the label, so it is plain which thing is meant
  const MARKS = Array.from({ length: 6 }, () => {
    const g = new T.Group(); g.visible = false; G.add(g)
    const rs = [0, 1].map(() => { const m = new T.Mesh(new T.RingGeometry(0.82, 1, 48), flat(0xffffff, 0)); m.rotation.x = -Math.PI / 2; m.renderOrder = 15; g.add(m); return m })
    const disc = new T.Mesh(new T.CircleGeometry(0.16, 24), flat(0xffffff, 0)); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 15; g.add(disc)
    const stem = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0)]), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); stem.renderOrder = 15; g.add(stem)
    return { g, rs, disc, stem, v: 0, on: 0, ph: Math.random() }
  })
  const marks = (list) => MARKS.forEach((m, i) => {
    const a = (list || [])[i]; m.on = a ? 1 : 0; if (!a) return
    const c = COL[a[4] || ""] ?? COL[""]; m.g.position.set(X(a[0]), 0.07, Z(a[1])); m.stem.scale.y = Math.max(0.2, (a[2] ?? 1.5) - 0.12)
    for (const o of [...m.rs, m.disc, m.stem]) o.material.color.setHex(c)
  })
  // a pop on the floor under a light at the moment it comes on
  const POPS = Array.from({ length: 14 }, () => { const m = new T.Mesh(new T.RingGeometry(0.7, 1, 40), flat(0xffd9a8, 0)); m.rotation.x = -Math.PI / 2; m.renderOrder = 15; m.visible = false; G.add(m); return { m, t0: -9 } })
  let popAt = 0
  const pop = (name) => { const q = LPOS[name]; if (!q || still) return; const o = POPS[popAt++ % POPS.length]; o.m.position.set(X(q[0]), 0.08, Z(q[1])); o.t0 = clock; kick() }
  // something travelling from one place to another: a voice command to the lights, power to an appliance
  const FLOWS = Array.from({ length: 12 }, () => {
    const line = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0, depthTest: false, depthWrite: false }))
    const dots = [0, 1].map(() => { const d = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), flat(0xffffff, 0)); d.renderOrder = 17; d.visible = false; G.add(d); return d })
    line.renderOrder = 16; line.visible = false; line.frustumCulled = false; G.add(line)
    return { line, dots, curve: null, v: 0, on: 0, ph: Math.random(), sp: 0.5, t0: 0 }
  })
  let flowKey = ""
  const flows = (list, delay = 0) => {
    const key = JSON.stringify(list || []); if (key === flowKey) return; flowKey = key
    FLOWS.forEach((f, i) => {
      const a = (list || [])[i]; f.on = a ? 1 : 0; if (!a) return
      const A = new T.Vector3(X(a[0]), a[2], Z(a[1])), B = new T.Vector3(X(a[3]), Math.min(a[5], 2), Z(a[4])), mid = A.clone().lerp(B, 0.5); mid.y = Math.max(A.y, B.y) + 0.8
      f.curve = new T.QuadraticBezierCurve3(A, mid, B); f.line.geometry.dispose(); f.line.geometry = new T.BufferGeometry().setFromPoints(f.curve.getPoints(26))
      const c = COL[a[6] || ""] ?? COL[""]; f.line.material.color.setHex(c); f.dots.forEach((d) => d.material.color.setHex(c)); f.sp = a[7] || 0.55; f.v = 0; f.t0 = clock + delay + i * 0.07
    })
  }
  // cool air: flecks that drift down through each room the aircon is on in
  const AIRN = 64, AIRZ = 4, airAt = new Float32Array(AIRN * AIRZ * 3), airSeed = Array.from({ length: AIRN * AIRZ }, () => [Math.random(), Math.random(), Math.random(), Math.random()])
  const airGeo = new T.BufferGeometry(); airGeo.setAttribute("position", new T.BufferAttribute(airAt, 3))
  const air = new T.Points(airGeo, new T.PointsMaterial({ color: 0xcfeaff, size: 2.6 * dpr, transparent: true, opacity: 0, depthWrite: false, depthTest: false, sizeAttenuation: false }))
  air.visible = false; air.frustumCulled = false; air.renderOrder = 15; G.add(air)
  const boxOf = (zid) => { const r = M.rooms.find((q) => q.id === zid); if (!r) return null; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const e of r.poly) { a = Math.min(a, e[0]); b = Math.max(b, e[0]); c = Math.min(c, e[1]); d = Math.max(d, e[1]) } const mx = (b - a) * 0.1, my = (d - c) * 0.1; return [a + mx, b - mx, c + my, d - my] }
  let airBoxes = [], airV = 0
  // rain over the whole block
  const RAIN = 260, rainAt = new Float32Array(RAIN * 3), rainSeed = Array.from({ length: RAIN }, () => [Math.random(), Math.random(), Math.random()])
  const rainGeo = new T.BufferGeometry(); rainGeo.setAttribute("position", new T.BufferAttribute(rainAt, 3))
  const rain = new T.Points(rainGeo, new T.PointsMaterial({ color: 0x9cc8ee, size: 2.2 * dpr, transparent: true, opacity: 0, depthWrite: false, depthTest: false, sizeAttenuation: false }))
  rain.visible = false; rain.frustumCulled = false; rain.renderOrder = 15; G.add(rain)
  const LOT = (() => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const r of M.rooms) for (const e of r.poly) { a = Math.min(a, e[0]); b = Math.max(b, e[0]); c = Math.min(c, e[1]); d = Math.max(d, e[1]) } return [a - 60, b + 60, c - 60, d + 60] })()
  let rainV = 0
  // sunlight on the floor inside each window; it goes as the blind comes down
  const shaft = (() => { const c = document.createElement("canvas"); c.width = 8; c.height = 64; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "rgba(255,226,170,1)"); g.addColorStop(1, "rgba(255,226,170,0)"); x.fillStyle = g; x.fillRect(0, 0, 8, 64); return new T.CanvasTexture(c) })()
  for (const b of blinds) {
    const w = b.w, inx = -b.out[0], iny = -b.out[1], D = 150
    const g = new T.Group(); g.position.set(X(w.x + inx * (D / 2 + 12)), 0.045, Z(w.y + iny * (D / 2 + 12))); g.rotation.y = -w.a
    const m = new T.Mesh(new T.PlaneGeometry(w.w / 100 - 0.1, D / 100), new T.MeshBasicMaterial({ map: shaft, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; g.add(m)
    // the bright end goes at the window
    const lz = new T.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), to = new T.Vector3(X(w.x + inx * 100) - X(w.x), 0, Z(w.y + iny * 100) - Z(w.y)); if (lz.dot(to) < 0) g.scale.z = -1
    g.visible = false; m.renderOrder = 3; G.add(g); b.sun = g; b.sunM = m.material
  }
  // water on the floor by a leak sensor
  const puddle = new T.Mesh(new T.CircleGeometry(0.6, 36), flat(0x4aa8ff, 0)); puddle.rotation.x = -Math.PI / 2; puddle.renderOrder = 14; puddle.visible = false; G.add(puddle)
  let leak = null, leakV = 0
  // what a camera can see: a fan on the ground that sweeps a little
  const CAMS = [0, 1].map(() => { const g = new T.Group(); const m = new T.Mesh(new T.CircleGeometry(3.4, 28, -0.42, 0.84), flat(0xff5a4d, 0)); m.rotation.x = -Math.PI / 2; m.renderOrder = 14; g.add(m); g.visible = false; G.add(g); return { g, m, v: 0, on: 0, a: 0 } })
  // armed: a line around the house with a light running along it
  const hull = (() => {
    const pts = []; for (const r of M.rooms) if (!r.out) for (const e of r.poly) pts.push(e)
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []
    for (const q of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q) }
    for (const q of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q) }
    return lo.slice(0, -1).concat(up.slice(0, -1))
  })()
  const cx0 = hull.reduce((a, q) => a + q[0], 0) / hull.length, cy0 = hull.reduce((a, q) => a + q[1], 0) / hull.length
  const fence = new T.CatmullRomCurve3(hull.map((q) => new T.Vector3(X(cx0 + (q[0] - cx0) * 1.05), 0.12, Z(cy0 + (q[1] - cy0) * 1.05))), true, "catmullrom", 0.02)
  const fenceLine = new T.LineLoop(new T.BufferGeometry().setFromPoints(fence.getPoints(160)), new T.LineBasicMaterial({ color: 0xff5a4d, transparent: true, opacity: 0, depthTest: false, depthWrite: false }))
  const fenceDots = [0, 1, 2].map(() => { const d = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), flat(0xffd0c8, 0)); d.renderOrder = 17; d.visible = false; G.add(d); return d })
  fenceLine.renderOrder = 16; fenceLine.visible = false; fenceLine.frustumCulled = false; G.add(fenceLine)
  let armV = 0, armed = 0
  // music: notes that rise from each room that is playing
  const noteTex = ["\u266a", "\u266b"].map((ch) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#ffc48f"; x.font = "52px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 32, 34); return new T.CanvasTexture(c) })
  const tunes = {}
  const tuneOf = (zid) => {
    if (tunes[zid]) return tunes[zid]
    const z = card._z[zid]; if (!z) return null
    const ss = [0, 1, 2, 3].map((i) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: noteTex[i % 2], transparent: true, opacity: 0, depthTest: false, depthWrite: false })); sp.scale.setScalar(0.5); sp.renderOrder = 18; sp.visible = false; G.add(sp); return sp })
    return (tunes[zid] = { ss, x: X(z.bc[0]), z: Z(z.bc[1]) })
  }

  let clock = 0, rest = false, sway0 = null, first = true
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
      const moving = u > 0 && u < 1 && !still
      walkDot.position.set(p.x, moving ? Math.abs(Math.sin(clock * 9)) * 0.05 : 0, p.z); walkHalo.position.set(p.x, 0.07, p.z); walkHalo.scale.setScalar(1.25 + (still ? 0 : 0.3 * Math.sin(clock * 4)))
      walkLine.material.opacity = walkV * 0.55; walkBody.material.opacity = walkHead.material.opacity = walkV; walkHalo.material.opacity = walkV * 0.34
    }
    // marks under the labels
    for (const m of MARKS) {
      if (ease(m, "v", m.on, dt, 4)) busy = true
      m.g.visible = m.v > 0.01; if (!m.g.visible) continue
      busy = busy || !still
      m.rs.forEach((r, i) => { const u = still ? 0.6 : (clock * 0.55 + m.ph + i / 2) % 1; r.scale.setScalar(0.18 + u * 0.75); r.material.opacity = m.v * 0.8 * (1 - u) })
      m.disc.material.opacity = m.v * 0.75; m.stem.material.opacity = m.v * 0.5
    }
    // pops
    for (const o of POPS) { const u = (clock - o.t0) / 0.9; o.m.visible = u >= 0 && u < 1; if (o.m.visible) { busy = true; const e = 1 - Math.pow(1 - u, 3); o.m.scale.setScalar(0.2 + e * 1.5); o.m.material.opacity = 0.75 * (1 - u) } }
    // things in flight
    for (const f of FLOWS) {
      if (ease(f, "v", f.on && clock >= f.t0 ? 1 : 0, dt, 5)) busy = true
      const vis = f.v > 0.01 && !!f.curve; f.line.visible = vis; f.dots.forEach((d) => (d.visible = vis)); if (!vis) { if (f.on) busy = true; continue }
      busy = busy || !still; f.line.material.opacity = f.v * 0.42
      f.dots.forEach((d, i) => { const u = still ? 0.55 : ((clock - f.t0) * f.sp + f.ph * 0.3 + i / 2) % 1; d.position.copy(f.curve.getPoint(u)); d.material.opacity = f.v * Math.sin(u * Math.PI) })
    }
    // cool air
    const aa = { v: airV }; if (ease(aa, "v", airBoxes.length ? 1 : 0, dt)) busy = true; airV = aa.v
    air.visible = airV > 0.01
    if (air.visible) {
      busy = busy || !still
      for (let i = 0; i < AIRN * AIRZ; i++) {
        const bx = airBoxes[Math.floor(i / AIRN)], q = airSeed[i]
        if (!bx) { airAt[i * 3 + 1] = -50; continue }
        const u = still ? q[1] : (clock * (0.16 + q[3] * 0.1) + q[1]) % 1
        airAt[i * 3] = X(bx[0] + (bx[1] - bx[0]) * ((q[0] + (still ? 0 : clock * 0.03)) % 1)); airAt[i * 3 + 1] = 2.3 - u * 2.1; airAt[i * 3 + 2] = Z(bx[2] + (bx[3] - bx[2]) * q[2] + Math.sin(clock * 0.9 + q[3] * 6) * 14)
      }
      airGeo.attributes.position.needsUpdate = true; air.material.opacity = airV * 0.8
    }
    // rain
    const rr = { v: rainV }; if (ease(rr, "v", want.rain, dt)) busy = true; rainV = rr.v
    rain.visible = rainV > 0.01
    if (rain.visible) {
      busy = busy || !still
      for (let i = 0; i < RAIN; i++) { const q = rainSeed[i], u = still ? q[2] : (clock * (0.9 + q[2] * 0.5) + q[1]) % 1; rainAt[i * 3] = X(LOT[0] + (LOT[1] - LOT[0]) * q[0]) + u * 0.3; rainAt[i * 3 + 1] = 4.2 - u * 4.2; rainAt[i * 3 + 2] = Z(LOT[2] + (LOT[3] - LOT[2]) * q[1]) }
      rainGeo.attributes.position.needsUpdate = true; rain.material.opacity = rainV * 0.75
    }
    // sunlight through the windows
    for (const b of blinds) { const o = Math.max(0, day - 0.35) * (1 - b.v) * want.shafts * 0.85; b.sun.visible = o > 0.01; b.sunM.opacity = o }
    // the leak
    const lk = { v: leakV }; if (ease(lk, "v", leak ? 1 : 0, dt, 0.9)) busy = true; leakV = lk.v
    puddle.visible = leakV > 0.01; if (puddle.visible) { puddle.scale.setScalar(0.25 + leakV * 0.75); puddle.material.opacity = 0.5 * Math.min(1, leakV * 3) }
    // cameras
    for (const c of CAMS) { if (ease(c, "v", c.on, dt)) busy = true; c.g.visible = c.v > 0.01; if (c.g.visible) { busy = busy || !still; c.g.rotation.y = c.a + (still ? 0 : Math.sin(clock * 0.8 + c.a) * 0.3); c.m.material.opacity = c.v * (0.2 + (still ? 0 : 0.05 * Math.sin(clock * 3))) } }
    // armed
    const ar = { v: armV }; if (ease(ar, "v", armed, dt)) busy = true; armV = ar.v
    fenceLine.visible = armV > 0.01; fenceDots.forEach((d) => (d.visible = fenceLine.visible))
    if (fenceLine.visible) { busy = busy || !still; fenceLine.material.opacity = armV * (0.55 + (still ? 0 : 0.2 * Math.sin(clock * 2.4))); fenceDots.forEach((d, i) => { d.position.copy(fence.getPointAt(still ? i / 3 : (clock * 0.09 + i / 3) % 1)); d.material.opacity = armV }) }
    // notes
    for (const zid in tunes) { const tn = tunes[zid], r = rings[zid], v = r ? r.v : 0; tn.ss.forEach((sp, i) => { sp.visible = v > 0.01 && !still; if (!sp.visible) return; const u = (clock * 0.3 + i / 4) % 1; sp.position.set(tn.x + Math.sin(clock * 1.4 + i * 1.7) * 0.35 + (i - 1.5) * 0.4, 0.9 + u * 1.7, tn.z + Math.cos(i * 2.1) * 0.4); sp.material.opacity = v * Math.sin(u * Math.PI); sp.scale.setScalar(0.34 + u * 0.3) }) }
    // numbers that count
    for (const p of pins) { const c = p.cnt; if (!c) continue; const u = still ? 1 : Math.max(0, Math.min(1, (clock - c.t0) / 2.2)), e = 1 - Math.pow(1 - u, 3), txt = (c.f + (c.t - c.f) * e).toFixed(c.dp); if (txt !== c.shown) { c.shown = txt; const el = p.el.querySelector("u"); if (el) el.textContent = txt } if (u < 1) busy = true; else p.cnt = null }
    // the view drifts a little, so the house never sits dead still
    if (!still) { if (card._tw) sway0 = null; else { if (sway0 === null) sway0 = clock; card._g.az = baseAz + Math.sin((clock - sway0) * 0.42) * 0.05; card._dirty = true; busy = true } }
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
    for (const t of timers) clearTimeout(t); timers = []
    // lights that were already on change at once; the ones this picture adds come on one after another, so the eye can follow them
    const on = st.on || {}, fresh = []
    for (const id of LIGHTS) {
      const k = id.slice(6), v = on[k]
      if (v && S[id].state !== "on" && !still && !first) fresh.push(k); else light(id, v)
    }
    const say = (st.pins || []).find((a) => a[4] === "say")
    // a walk brings each light on as the walker gets near it; a voice command sends for them first
    let path = null
    if (st.walk) { const c = new T.CatmullRomCurve3(st.walk.map((q) => new T.Vector3(q[0], 0, q[1])), false, "catmullrom", 0.25); path = Array.from({ length: 41 }, (_, i) => { const u = i / 40; return [c.getPointAt(u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2), u] }) }
    const base = st.wait ?? (say ? 1500 : 250), gap = st.gap ?? (fresh.length > 5 ? 150 : 230)
    fresh.forEach((k, i) => {
      let ms = base + i * gap
      const q = LPOS[k]
      if (path && q) { let best = 1e9, at = 1, hit = false; for (const [pt, u] of path) { const d = Math.hypot(pt.x - q[0], pt.z - q[1]); if (d < 190) { at = u; hit = true; break } if (d < best) { best = d; at = u } } ms = Math.max(200, (0.9 + (st.walkDur || 5) * at) * 1000 - 150) }
      later(ms, () => { light("light." + k, on[k]); push(); pop(k) })
    })
    first = false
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
    want.blinds = st.blinds || 0; want.water = st.water ? 1 : 0; want.net = st.net ? 1 : 0; want.rain = st.rain ? 1 : 0; want.shafts = st.blinds != null ? 1 : 0
    for (const z of st.music || []) tuneOf(z)
    airBoxes = ((ac && ac.z) || []).map(boxOf).filter(Boolean).slice(0, AIRZ)
    leak = st.leak || null; if (leak) puddle.position.set(X(leak[0]), 0.06, Z(leak[1])); else leakV = 0
    CAMS.forEach((c, i) => { const a = (st.cams || [])[i]; c.on = a ? 1 : 0; if (a) { c.g.position.set(X(a[0]), 0.09, Z(a[1])); const wx = X(a[0] + a[2]) - X(a[0]), wz = Z(a[1] + a[3]) - Z(a[1]); c.a = Math.atan2(-wz, wx) } })
    armed = /^armed/.test(st.alarm || "") ? 1 : 0
    // a voice command travels to each light it brings on; power and the like are given as they are
    const fl = (st.flow || []).slice()
    if (say) for (const k of fresh) { const q = LPOS[k]; if (q) fl.push([say[0], say[1], say[2] ?? 1.5, q[0], q[1], q[2], "say", 0.9]) }
    flows(fl, say ? 0.7 : 0.3)
    // a message on a phone
    noteEl.classList.remove("on")
    if (st.note) later(still ? 0 : st.noteAt ?? 1700, () => { const n = Array.isArray(st.note) ? st.note : ["Hello Smart Home", st.note]; noteEl.querySelector("b").textContent = n[0]; noteEl.querySelector("span").textContent = n[1]; noteEl.classList.add("on") })
    // the clock of a day being played back
    tlEl.classList.toggle("on", !!st.clock)
    if (st.clock) { tlEl.querySelector("b").textContent = st.clock[0]; const pc = (st.clock[1] / 24) * 100 + "%"; tlEl.querySelector("s").style.width = pc; tlEl.querySelector("i").style.left = pc }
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
