// Things that happen in the house which the dashboard has no drawing for: a light blooming at its fitting, people walking
// about, blinds and the sun behind them, cool air, music, watering and rain, wires, cameras, a leak. Places are the floor
// plan's centimetres, [x, y], with heights in metres. Each effect sleeps when it is not being used.
export function makeFx(kit) {
  const { T, M, X, Z, card, bk, to, still, clamp, lerp, LIGHT, sun, sunUp, wallUp, wake } = kit
  const G = new T.Group(); G.name = "feature-home"; G.userData.own = 1; card._sc.add(G)
  const V3 = (x, y, h = 0) => new T.Vector3(X(x), h, Z(y)), col = (c) => new T.Color(c)
  // the model carries its own light in its pictures, so lamps in here only touch what this file adds
  const hemi = new T.HemisphereLight(0xffffff, 0x6e6258, 1.7), key = new T.DirectionalLight(0xfff3e4, 1.9); key.position.set(5, 10, 6); if (bk) G.add(hemi, key)
  const tm = { value: 0 }, updates = []; let live = false
  const raw = (c) => { const k = col(c); return new T.Vector3(...[k.r, k.g, k.b].map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055))) } // a colour as the screen shows it
  const solid = (c, o = {}) => new T.MeshLambertMaterial({ color: c, toneMapped: false, ...o })
  const plain = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o })
  const picture = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t }
  const halo = picture(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.16, "rgba(255,255,255,.55)"); g.addColorStop(0.45, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128) })
  const blot = picture(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, "rgba(0,0,0,.62)"); g.addColorStop(0.55, "rgba(0,0,0,.26)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128) })
  const put = (g, m, x = 0, y = 0, z = 0, into = G) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); into.add(o); return o }
  const shader = (u, frag, o = {}, vert) => new T.ShaderMaterial({ uniforms: { t: tm, ...u }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: vert || "varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float t;varying vec2 q;" + frag, ...o })
  const every = (fn) => updates.push(fn) // fn(dt) returns true while it has something moving

  // ---- lights: a bloom at the fitting the moment it comes on, then a small steady glow. Ceiling lights throw a soft cone
  const bulbs = [], DOWN = { living_room_downlights: [[-150, 350], [10, 350], [170, 350], [-150, 530], [10, 530], [170, 530]], dining_room_downlights: [[-195, 690], [-50, 690], [-195, 850], [-50, 850]], kitchen_downlights: [[-190, 1010], [-60, 1010], [-190, 1150], [-60, 1150], [-190, 1290], [-60, 1290]], bedroom_downlights: [[400, 1100], [610, 1100], [400, 1270], [610, 1270]], office_downlights: [[230, 820], [380, 820], [300, 930]], hallway_entry_light: [[100, 670], [215, 670]], hallway_foyer_light: [[80, 1053], [215, 1053]] }
  const cone = (() => { const g = new T.CylinderGeometry(0.07, 0.62, 2.3, 28, 1, true); g.translate(0, 1.15, 0); return g })()
  const makeBulb = (L) => {
    const sp = [], cn = [], c = { value: new T.Vector3(1, 0.8, 0.55) }, a = { value: 0 }
    if (L.kind === "down") for (const p of DOWN[L.n] || L.at) { const m = put(cone, shader({ c, a }, "varying float f;uniform vec3 c;uniform float a;void main(){float y=q.y;float e=smoothstep(0.,.16,y)*(1.-smoothstep(.2,1.,y));gl_FragColor=vec4(c,a*e*pow(f,1.6));}", { blending: T.AdditiveBlending }, "varying vec2 q;varying float f;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}"), X(p[0]), 0.03, Z(p[1])); m.renderOrder = 6; cn.push(m) }
    else for (const p of L.kind === "pendant" ? [[-115, 770]] : L.at) { const s = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); s.position.set(X(p[0] + (L.kind === "flood" ? -8 : 0)), L.h, Z(p[1] + (L.kind === "strip" ? 6 : 0))); s.renderOrder = 7; G.add(s); sp.push(s) }
    const b = { L, sp, cn, c, a, f: 0, was: -1, size: { lamp: 1.5, pendant: 2.2, wall: 1.1, strip: 2.6, flood: 1.7 }[L.kind] || 1.4 }; bulbs.push(b); return (L.fx = b)
  }
  const bloom = (L) => { const b = L.fx || makeBulb(L); if (still) return; b.f = 0; to(b, "f", 1, 0.16, "out", () => to(b, "f", 0, 0.95, "io")) }
  every(() => {
    let m = false
    if (!kit.calm) for (const n in LIGHT) if (LIGHT[n].v > 0.02 && !LIGHT[n].fx) makeBulb(LIGHT[n])
    for (const b of bulbs) {
      const L = b.L, k = L.v + b.f * 3; if (k === b.was) continue; b.was = k; m = true
      const dark = 1 - sunUp() * 0.75, hi = Math.max(L.r, L.g * 0.8, L.b * 0.58, 0.01), r = L.r / hi, g = (L.g * 0.8) / hi, bl = (L.b * 0.58) / hi
      b.c.value.set(r, g, bl); b.a.value = (L.v * 0.09 + b.f * 0.5) * dark
      for (const s of b.cn) s.visible = b.a.value > 0.004
      for (const s of b.sp) { s.visible = L.v > 0.01 || b.f > 0.01; s.material.color.setRGB(r, Math.pow(g, 1.6), Math.pow(bl, 1.8)); s.material.opacity = Math.min(1, (L.v * 0.34 + b.f * 0.75) * dark); s.scale.setScalar(b.size * (0.62 + 0.2 * L.v + b.f * 0.75)) }
    }
    return m
  })

  // ---- floors: a colour that spreads across a room from one point and stops at its walls, or rings that travel out over it
  const shapeOf = (id) => { const r = M.rooms.find((q) => q.id === id); if (!r) return null; const s = new T.Shape(); r.poly.forEach((p, i) => (i ? s.lineTo(X(p[0]), -Z(p[1])) : s.moveTo(X(p[0]), -Z(p[1])))); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g }
  const boxOf = (id) => { const r = M.rooms.find((q) => q.id === id), xs = r.poly.map((p) => p[0]), ys = r.poly.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
  const midOf = (id) => { const b = boxOf(id); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }
  const floors = {}
  const floor = (id) => {
    if (floors[id]) return floors[id]; const g = shapeOf(id); if (!g) return null
    const f = { aA: 0, aB: 0, fr: 0, ln: 0, rg: 0, u: { o: { value: new T.Vector2() }, cA: { value: raw(0xff8a2a) }, cB: { value: raw(0x3f9bff) }, cR: { value: raw(0xffa95e) }, aA: { value: 0 }, aB: { value: 0 }, fr: { value: 0 }, ln: { value: 0 }, rg: { value: 0 }, wl: { value: 0.95 }, sp: { value: 0.75 }, t0: { value: 0 }, fa: { value: 0.2 }, fo: { value: 0.95 } } }
    f.m = put(g, new T.ShaderMaterial({ uniforms: { t: tm, ...f.u }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: "varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "varying vec2 p;uniform vec2 o;uniform vec3 cA,cB,cR;uniform float t,aA,aB,fr,ln,rg,wl,sp,t0,fa,fo;void main(){float d=distance(p,o);float i=1.-smoothstep(fr-.7,fr,d);vec4 c=mix(vec4(cA,aA),vec4(cB,aB),i);float l=ln*exp(-pow((d-fr)/.13,2.));c=mix(c,vec4(mix(cB,vec3(1.),.55),.9),clamp(l,0.,1.));float w=d/wl-(t-t0)*sp;float k=fract(w);float r=smoothstep(.38,.8,k)*(1.-smoothstep(.84,1.,k))*rg*fo*exp(-d*fa)*step(d,(t-t0)*sp*wl);c.rgb=mix(c.rgb,cR,r/(r+c.a+.0001));c.a=max(c.a,r);gl_FragColor=c;}" }), 0, id === "back" || id === "front" || id === "side" ? 0.012 : 0.034, 0)
    f.m.renderOrder = 3; f.m.visible = false; return (floors[id] = f)
  }
  every(() => {
    let m = false
    for (const id in floors) { const f = floors[id], on = f.aA > 0.004 || f.aB > 0.004 || f.rg > 0.01 || f.ln > 0.01; f.m.visible = on; if (!on) continue; for (const k of ["aA", "aB", "fr", "ln", "rg"]) { if (f.u[k].value !== f[k]) { f.u[k].value = f[k]; m = true } } if (f.rg > 0.01 && !still) m = true }
    return m
  })

  // ---- the aircon: a room starts warm, air pours from the ceiling vent, and the cool spreads from under it to the walls
  const vents = {}
  const vent = (id, at) => {
    if (vents[id]) return vents[id]; const N = 14, S = 12, pos = [], uv = [], ph = [], ix = [], b = boxOf(id), R = Math.min(1.9, Math.min(b[2] - b[0], b[3] - b[1]) / 200)
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = 0.72 + 0.28 * ((i * 7) % 5) / 4
      for (let j = 0; j <= S; j++) { const u = j / S, r = 0.1 + R * k * Math.pow(u, 1.15), h = 2.34 - 2.18 * Math.pow(u, 1.55), w = 0.035 + 0.11 * u; for (const s of [-1, 1]) { pos.push(ca * r - sa * w * s, h, sa * r + ca * w * s); uv.push(s * 0.5 + 0.5, u); ph.push(((i * 5) % N) / N) } if (j < S) { const q = (i * (S + 1) + j) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("ph", new T.Float32BufferAttribute(ph, 1)); g.setIndex(ix)
    const v = { v: 0, a: { value: 0 }, c: { value: raw(0x7cc6ff) } }, mt = shader({ a: v.a, c: v.c }, "varying float h;uniform float a;uniform vec3 c;void main(){float s=fract(q.y*.9-t*.62+h);float d=smoothstep(0.,.3,s)*(1.-smoothstep(.3,.75,s));float e=1.-pow(abs(q.x*2.-1.),2.);gl_FragColor=vec4(mix(c,vec3(1.),.35),a*d*e*smoothstep(0.,.05,q.y)*pow(1.-q.y,.55));}", {}, "attribute float ph;varying float h;varying vec2 q;void main(){q=uv;h=ph;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}")
    v.m = put(g, mt, X(at[0]), 0, Z(at[1])); v.m.renderOrder = 8
    const box = put(new T.BoxGeometry(0.44, 0.04, 0.44), solid(0xf4efe8, { transparent: true, opacity: 0 }), X(at[0]), 2.37, Z(at[1])), slot = put(new T.PlaneGeometry(0.34, 0.34), plain(0x2c3440, { transparent: true, opacity: 0 }), 0, -0.022, 0, box); slot.rotation.x = Math.PI / 2; v.box = box; v.slot = slot
    v.m.visible = box.visible = false; return (vents[id] = v)
  }
  every(() => { let m = false; for (const id in vents) { const v = vents[id], on = v.v > 0.01; v.m.visible = v.box.visible = on; v.a.value = v.v * 0.95; v.box.material.opacity = v.slot.material.opacity = Math.min(1, v.v * 1.4); if (on && !still) m = true } return m })
  const VENT = { living: [10, 440], dining: [-122, 765], kitchen: [-128, 1120], bedroom: [506, 1150], office: [300, 866] }
  const air = {
    warm: (id, a = 0.5, dur = 0.6) => { const f = floor(id), p = VENT[id] || midOf(id); f.u.o.value.set(X(p[0]), Z(p[1])); f.u.cA.value.copy(raw(0xff7a1f)); f.u.cB.value.copy(raw(0x2f8dff)); to(f, "fr", 0, 0); to(f, "aB", 0, 0); to(f, "ln", 0, 0); to(f, "aA", a, dur) },
    cool: (id, dur = 2.6) => { const f = floor(id), p = VENT[id] || midOf(id), b = boxOf(id), far = Math.hypot(b[2] - b[0], b[3] - b[1]) / 200 + 0.8; f.u.o.value.set(X(p[0]), Z(p[1])); f.fr = 0; to(f, "fr", far, dur, "soft"); to(f, "aB", 0.42, 0.4); to(f, "ln", 0.75, 0.3, "out", () => to(f, "ln", 0, Math.max(0.3, dur - 0.5))); to(vent(id, p), "v", 1, 0.5) },
    cold: (id) => { const f = floor(id), p = VENT[id] || midOf(id); f.u.o.value.set(X(p[0]), Z(p[1])); f.u.cB.value.copy(raw(0x2f8dff)); to(f, "fr", 9, 0); to(f, "aA", 0, 0); to(f, "ln", 0, 0); to(f, "aB", 0.42, 0.3); to(vent(id, p), "v", 1, 0.3) },
    off: (id, dur = 0.8) => { const f = floors[id]; if (vents[id]) to(vents[id], "v", 0, dur); if (f) { to(f, "aA", 0, dur); to(f, "aB", 0, dur * 1.6); to(f, "ln", 0, 0.2) } },
  }

  // ---- music: rings that travel over the floor from the speaker, and a few notes that rise from it
  const noteTex = [["M20 46V14l26-6v32", [13, 47], [39, 41]], ["M26 46V10c6 8 14 6 14 16", [18, 47]]].map(([d, ...o]) => picture(64, 64, (x) => { for (const [w, c] of [[11, "#fff4e6"], [5.5, "#ff640a"]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.stroke(new Path2D(d)); for (const p of o) { x.beginPath(); x.ellipse(p[0], p[1], 6 + w * 0.5, 4 + w * 0.5, -0.35, 0, 7); x.fill() } } }))
  const makeSpeaker = () => { const g = new T.Group(); put(new T.CylinderGeometry(0.105, 0.115, 0.24, 36), solid(0x3a3d44), 0, 0.12, 0, g); const r = put(new T.TorusGeometry(0.092, 0.013, 10, 48), plain(0x4a4d55), 0, 0.243, 0, g); r.rotation.x = Math.PI / 2; g.ring = r; g.visible = false; G.add(g); return g }
  // [x, y, height of what it stands on, needs drawing (the model already has one in the kitchen and by the dining table)]
  const SPEAKER = { kitchen: [-20, 1313, 0.92, 0], dining: [101, 775, 0.86, 0], living: [-150, 300, 0.66, 1], office: [350, 978, 0.74, 1], bedroom: [668, 1330, 0.5, 1], back: [-330, 700, 0, 1], bathroom: [165, 1335, 0.86, 1] }, tunes = {}
  const airRing = () => { const u = { c: { value: raw(0xff7a2b) }, k: { value: 0 }, a: { value: 0 } }, g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = put(g, shader(u, "uniform vec3 c;uniform float k,a;void main(){float r=length(q-.5)*2.;float w=.05+.08*k;float l=smoothstep(k-w,k-w*.3,r)*(1.-smoothstep(k,k+.02,r));gl_FragColor=vec4(c,a*l*(1.-k*k));}", { depthTest: false })); m.visible = false; m.renderOrder = 11; return { m, u } }
  const music = (id, v = 1, dur = 0.7) => {
    const f = floor(id), p = SPEAKER[id]; if (!f || !p) return; f.u.o.value.set(X(p[0]), Z(p[1])); f.u.cR.value.copy(raw(0xff9440)); f.u.fa.value = 0.2; f.u.wl.value = 0.95; f.u.sp.value = 0.75; if (v && f.rg < 0.05) f.u.t0.value = tm.value - (dur ? 0 : 6); to(f, "rg", v, dur)
    const n = (tunes[id] ||= { v: 0, p, spk: p[3] ? makeSpeaker() : null, rs: [airRing(), airRing()], ss: [0, 1, 2].map((i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: noteTex[i % 2], transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false })); s.renderOrder = 12; s.visible = false; G.add(s); return s }) }); to(n, "v", v, dur)
  }
  every(() => {
    let m = false
    for (const id in tunes) {
      const n = tunes[id], on = n.v > 0.02, [x, y, h] = n.p; if (n.spk) { n.spk.visible = on && !(id === "living" && props.spk > 0.01); n.spk.position.set(X(x), h, Z(y)); n.spk.scale.setScalar(Math.max(0.01, Math.min(1, n.v * 1.6))); n.spk.ring.material.color.set(0xff7a2b) } if (on && !still) m = true
      n.rs.forEach((r, i) => { r.m.visible = on; if (!on) return; const k = still ? 0.45 + i * 0.4 : (tm.value * 0.6 + i / 2) % 1; r.u.k.value = 0.96 * (1 - Math.pow(1 - k, 2)); r.u.a.value = n.v; r.m.position.set(X(x), h + 0.2, Z(y)); r.m.scale.setScalar(1.15) })
      n.ss.forEach((s, i) => { s.visible = on && !still; if (!s.visible) return; const u = (tm.value * 0.34 + i / 3) % 1; s.position.set(X(x) + Math.sin(tm.value * 1.3 + i * 2.1) * 0.2 + (i - 1) * 0.2, h + 0.35 + u * 1.3, Z(y)); s.material.opacity = Math.min(1, n.v * Math.sin(u * Math.PI) * 1.4); s.scale.setScalar((0.26 + 0.14 * u) * (card._w < 620 ? 1.35 : 1)) })
    }
    return m
  })
  const wave = (ids, from, v = 1, o = {}) => { for (const id of ids) { const f = floor(id); if (!f) continue; f.u.o.value.set(X(from[0]), Z(from[1])); f.u.cR.value.copy(raw(o.color ?? 0x62d394)); f.u.fa.value = o.fade ?? 0.2; f.u.wl.value = o.gap ?? 1.5; f.u.sp.value = o.speed ?? 1.3; if (v && f.rg < 0.05) f.u.t0.value = tm.value - (still ? 9 : 0); to(f, "rg", v, o.dur ?? 0.4) } }
  const wash = (id, c, a = 0.4, dur = 0.6) => { const f = floor(id), p = midOf(id); if (!f) return; f.u.o.value.set(X(p[0]), Z(p[1])); if (a) f.u.cA.value.copy(raw(c)); f.fr = -1; to(f, "aA", a, dur) }

  // ---- people: small figures with a walk of their own. They take real doorways, and sit when there is somewhere to sit
  const cap = (r, l, s = 14) => new T.CapsuleGeometry(r, l, 5, s), people = {}
  const makePerson = (id, look = {}) => {
    const top = solid(look.top ?? 0xff6a14), legs = solid(look.legs ?? 0x2f3644), skin = solid(look.skin ?? 0xe9b98f), hair = solid(look.hair ?? 0x3a2a20), g = new T.Group(), all = [top, legs, skin, hair], body = new T.Group(); g.add(body)
    const torso = put(cap(0.165, 0.34), top, 0, 1.16, 0, body); torso.scale.set(1.08, 1, 0.72); put(cap(0.155, 0.06), legs, 0, 0.92, 0, body).scale.set(1.02, 1, 0.72)
    const head = new T.Group(); head.position.y = 1.62; body.add(head); put(new T.SphereGeometry(0.128, 24, 18), skin, 0, 0, 0, head).scale.set(0.94, 1.08, 1); const h = put(new T.SphereGeometry(0.137, 24, 18, 0, Math.PI * 2, 0, 1.75), hair, 0, 0.012, -0.012, head); h.scale.set(0.96, 1.06, 1.02); h.rotation.x = -0.42; put(new T.CylinderGeometry(0.045, 0.05, 0.1, 12), skin, 0, 1.46, 0, body)
    const limb = (x, y, r, a, b, m1, m2, foot) => { const p = new T.Group(); p.position.set(x, y, 0); body.add(p); put(cap(r, a - r), m1, 0, -a / 2, 0, p); const k = new T.Group(); k.position.y = -a; p.add(k); put(cap(r * 0.9, b - r), m2, 0, -b / 2, 0, k); if (foot) put(new T.BoxGeometry(0.1, 0.07, 0.24), solid(0xf3ece2), 0, -b - 0.02, 0.05, k); return [p, k] }
    const lg = [-0.085, 0.085].map((x) => limb(x, 0.86, 0.075, 0.42, 0.4, legs, legs, true)), ar = [-0.215, 0.215].map((x) => limb(x, 1.38, 0.05, 0.29, 0.26, top, skin))
    const shade = put(new T.PlaneGeometry(0.9, 0.9), new T.MeshBasicMaterial({ map: blot, transparent: true, depthWrite: false, toneMapped: false }), 0, 0.036, 0, g); shade.rotation.x = -Math.PI / 2; shade.renderOrder = 4
    const box = new T.Group(); put(new T.BoxGeometry(0.42, 0.28, 0.32), solid(0xc99a62), 0, 0, 0, box); put(new T.BoxGeometry(0.424, 0.284, 0.07), solid(0xead2ab), 0, 0, 0, box); box.position.set(0, 1.12, 0.34); box.visible = !!look.parcel; body.add(box)
    const book = new T.Group(); for (const s of [-1, 1]) { const q = put(new T.BoxGeometry(0.15, 0.012, 0.2), solid(0xfaf5ec), s * 0.072, 0, 0, book); q.rotation.z = s * 0.24 } book.position.set(0, 1.17, 0.36); book.rotation.x = 0.7; book.visible = false; body.add(book)
    G.add(g); g.visible = false; g.scale.setScalar(look.size ?? 1.04)
    return (people[id] = { g, body, head, lg, ar, all, shade, box, book, v: 0, s: 0, sit: 0, hold: look.parcel ? 1 : 0, path: null, t0: 0, dur: 1, face: 0, wave: 0, dance: 0, go: 0, at: [0, 0] })
  }
  const LOOKS = { you: { top: 0xff6a14 }, two: { top: 0xf4e9da, legs: 0x4a5568, hair: 0x7a4a22, size: 0.99 }, kid: { top: 0xffc83d, legs: 0x3a4150, hair: 0x2c211a, size: 0.74 }, guest: { top: 0x2f7d6b, legs: 0x2b3040, hair: 0x1f1a17, parcel: 1 } }
  const person = (id = "you") => people[id] || makePerson(id, LOOKS[id] || {})
  // walk along a list of places. Gives back how long it takes and when it passes a place, so lights can come on just ahead
  const walk = (id, pts, o = {}) => {
    const p = person(id), far = p.v > 0.05 && Math.hypot(p.at[0] - pts[0][0], p.at[1] - pts[0][1]) > 25, curve = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(q[0], 0, q[1])), false, "catmullrom", o.round ?? 0.3), len = curve.getLength() / 100, dur = o.dur ?? len / (o.speed ?? 1.75)
    p.path = curve; p.len = len; p.go = still ? 1 : 0; p.sit = 0; p.read = false; p.dance = 0; p.book.visible = false; if (o.carry != null || !LOOKS[id]?.parcel) { p.hold = o.carry ? 1 : 0; p.box.visible = !!o.carry } p.s0 = p.s; if (far) p.v = 0; to(p, "go", 1, dur, o.ease ?? "soft"); if (p.v < 0.99) { if (o.fade === 0) p.v = 1; else to(p, "v", 1, o.fade ?? 0.25) } wake()
    return { dur, len, at: (q) => { let best = 1e9, bu = 1; for (let i = 0; i <= 80; i++) { const a = curve.getPointAt(i / 80), d = Math.hypot(a.x - q[0], a.z - q[1]); if (d < best - 0.5) { best = d; bu = i / 80 } } return dur * (Math.acos(1 - 2 * bu) / Math.PI) } }
  }
  const stand = (id, at, face = 0, o = {}) => { const p = person(id); if (p.v > 0.05 && Math.hypot(p.at[0] - at[0], p.at[1] - at[1]) > 25) p.v = 0; p.path = null; const turn = p.v > 0.5 && Math.hypot(p.at[0] - at[0], p.at[1] - at[1]) < 25; p.dance = o.dance ? 1 : 0; if (o.carry != null || !LOOKS[id]?.parcel) { p.hold = o.carry ? 1 : 0; p.box.visible = !!o.carry } p.at = at; if (turn) { let d = face - p.face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; to(p, "face", p.face + d, 0.35) } else to(p, "face", face, 0); to(p, "sit", o.sit ? 1 : 0, o.dur ?? 0); p.y = o.sit || 0; p.book.visible = !!o.book; p.read = !!o.book; to(p, "v", 1, o.fade ?? 0.3); wake() }
  const leave = (id, dur = 0.3) => { const p = people[id]; if (p) to(p, "v", 0, dur) }
  const whereIs = (id, h = 1.9) => { const p = person(id); return [p.at[0], p.at[1], h * (p.g.scale.y || 1) - (p.sit > 0.5 ? 0.35 : 0)] }
  every(() => {
    let m = false
    for (const id in people) {
      const p = people[id]; p.g.visible = p.v > 0.01; if (!p.g.visible) continue
      let amp = 0
      if (p.path) { const a = p.path.getPointAt(p.go), b = p.path.getTangentAt(clamp(p.go, 0.002, 0.998)); p.at = [a.x, a.z]; const f = Math.atan2(b.x, b.z); let d = f - p.face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.face += d * (p.go < 0.02 ? 1 : 0.25); p.s = p.s0 + p.go * p.len; amp = still ? 0 : Math.min(1, Math.sin(Math.PI * clamp(p.go, 0, 1)) * 4) }
      const dn = p.dance && !still ? Math.sin(tm.value * 7.4 + p.at[0]) : 0; if (dn) m = true; const ph = p.s * 4.3, sw = Math.sin(ph) * amp, st = p.sit
      p.g.position.set(X(p.at[0]), 0, Z(p.at[1])); p.g.rotation.y = p.face; p.body.position.y = Math.abs(Math.cos(ph)) * 0.035 * amp - st * (0.86 - (p.y || 0.46)); p.body.rotation.x = amp * 0.05; p.body.rotation.z = sw * 0.025 + dn * 0.09; if (p.dance) { p.body.position.y += Math.abs(dn) * 0.05; p.body.position.x = dn * 0.05 } else p.body.position.x = 0
      p.lg.forEach(([a, k], i) => { const s = i ? -sw : sw; a.rotation.x = lerp(s * 0.55, -1.5, st); k.rotation.x = lerp(Math.max(0, i ? Math.cos(ph) : -Math.cos(ph)) * 0.75 * amp, 1.45, st) })
      p.ar.forEach(([a, k], i) => { const s = i ? sw : -sw; let ax = s * 0.5, kx = -0.25 - amp * 0.2; if (p.hold) { ax = -0.72; kx = -0.95 } if (p.read) { ax = -0.62; kx = -1.05 } if (p.wave && i) { ax = -1.5 * p.wave; kx = -0.35 } if (p.dance) { ax = -0.55 + (i ? dn : -dn) * 0.5; kx = -1.15 } a.rotation.x = ax; k.rotation.x = kx; a.rotation.z = (i ? 1 : -1) * 0.07 })
      p.head.rotation.x = p.read ? 0.38 : 0; p.shade.material.opacity = p.v; const tr = p.v < 0.99; for (const q of p.all) if (q.transparent !== tr) { q.transparent = tr; q.needsUpdate = true } for (const q of p.all) q.opacity = p.v
    }
    return m
  })

  // ---- blinds and the sun behind them: fabric that rolls down over the real windows, and the light it lets in or cuts off
  const PIECE = { living_back_window_1: 36, living_back_window_2: 35, living_front_window: 1, bedroom_window_1: 21, kitchen_window: 32, bathroom_window: 31 }, OPENING = { living_back_window_1: 168, living_back_window_2: 172, living_front_window: 168, bedroom_window_1: 168, kitchen_window: 170, bathroom_window: 180 }
  const weave = picture(16, 256, (x) => { x.fillStyle = "#f2eadd"; x.fillRect(0, 0, 16, 256); for (let i = 0; i < 256; i += 32) { x.fillStyle = "rgba(120,96,70,.2)"; x.fillRect(0, i, 16, 2); x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(0, i + 2, 16, 2) } for (let i = 0; i < 256; i += 4) { x.fillStyle = "rgba(120,96,70,.05)"; x.fillRect(0, i, 16, 1) } }); weave.wrapT = weave.wrapS = T.RepeatWrapping
  const blinds = M.wins.filter((w) => PIECE[w.key] != null).map((w) => {
    const n = { living_back_window_1: [1, 0], living_back_window_2: [1, 0], living_front_window: [-1, 0], bedroom_window_1: [-1, 0], kitchen_window: [0, -1], bathroom_window: [0, -1] }[w.key], u = [-n[1], n[0]], g = new T.Group(); g.position.set(X(w.x + n[0] * 13), 0, Z(w.y + n[1] * 13)); g.rotation.y = Math.atan2(n[0], n[1]); g.visible = false; G.add(g)
    const tex = weave.clone(); tex.needsUpdate = true; const mt = plain(0xffffff, { map: tex, side: T.DoubleSide }), sheet = put(new T.PlaneGeometry(w.w / 100 + 0.04, 1), mt, 0, 0, 0, g), bar = put(new T.BoxGeometry(w.w / 100 + 0.06, 0.045, 0.045), plain(0xffffff), 0, 0, 0.01, g)
    return { key: w.key, piece: PIECE[w.key], w, n, u, g, sheet, bar, tex, mt, v: 0, sun: 0, top: (w.head + 4) / 100, open: OPENING[w.key] / 100, sill: Math.max(0.05, (w.sill - 4) / 100) }
  })
  const LEAN = 0.62, sheets = 9 // how far in the sun reaches for each metre of height, and how many layers a beam is drawn with
  for (const b of blinds) {
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array((sheets * 4 + 4) * 3), 3)); const uv = [], ix = []; for (let i = 0; i <= sheets; i++) { uv.push(0, 0, 1, 0, 0, 1, 1, 1); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2) } g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2))
    g.setIndex(ix.slice(0, sheets * 6)); b.a = { value: 0 }; b.c = { value: raw(0xffd9a0) }
    b.beam = put(g, shader({ a: b.a, c: b.c }, "uniform float a;uniform vec3 c;void main(){float e=smoothstep(0.,.06,q.x)*smoothstep(0.,.06,1.-q.x);gl_FragColor=vec4(c,a*.085*e*(1.-q.y*.75));}", { blending: T.AdditiveBlending })); b.beam.frustumCulled = false; b.beam.renderOrder = 9
    const g2 = new T.PlaneGeometry(1, 1); g2.rotateX(-Math.PI / 2); b.patch = put(g2, shader({ a: b.a, c: b.c }, "uniform float a;uniform vec3 c;void main(){float e=smoothstep(0.,.07,q.x)*smoothstep(0.,.07,1.-q.x)*smoothstep(0.,.07,q.y)*smoothstep(0.,.07,1.-q.y);float bars=.8+.2*smoothstep(.02,.05,abs(fract(q.x*4.)-.5));gl_FragColor=vec4(c,a*.55*e*bars);}", { blending: T.AdditiveBlending })); b.patch.renderOrder = 4; b.beam.visible = b.patch.visible = false; b.was = ""
  }
  every(() => {
    let m = false; const d = sunUp(), lamp = Math.max(0, ...["living_room_downlights", "living_room_lamp", "dining_room_downlights", "kitchen_pendant"].map((n) => LIGHT[n]?.v || 0), kit.calm ? kit.lamp || 0 : 0)
    for (const b of blinds) {
      const up = wallUp(PIECE[b.key]), low = lerp(b.open, b.sill, b.v), k = [b.v.toFixed(4), b.sun.toFixed(3), up.toFixed(2), d.toFixed(2), lamp.toFixed(2)].join(); if (k === b.was) continue; b.was = k; m = true
      b.g.visible = b.v > 0.003 && up > 0.5; const len = b.top - low; b.sheet.scale.y = len; b.sheet.position.y = b.top - len / 2; b.tex.repeat.y = len / 1.6; b.tex.offset.y = -len / 1.6; b.bar.position.y = low
      b.mt.color.setRGB(...[0.3, 0.33, 0.46].map((v, i) => Math.min(1, v * (1 - d) + d * [0.98, 0.95, 0.9][i] + (1 - d) * lamp * [0.62, 0.48, 0.24][i]))); b.bar.material.color.copy(b.mt.color).multiplyScalar(0.82)
      b.a.value = b.sun * up; b.beam.visible = b.patch.visible = b.a.value > 0.01 && low - b.sill > 0.02; if (!b.beam.visible) continue
      const W = b.w.w / 200 - 0.04, bx = X(b.w.x + b.n[0] * 6), bz = Z(b.w.y + b.n[1] * 6), P = b.beam.geometry.attributes.position, skew = 0.28, reach = (h) => h / LEAN * 1
      for (let i = 0; i < sheets; i++) { const h = lerp(b.sill, low, i / (sheets - 1)), r = reach(h); [[-W, 0], [W, 0], [-W, 1], [W, 1]].forEach(([s, f], j) => { const e = s + f * r * skew; P.setXYZ(i * 4 + j, bx + b.u[0] * e + b.n[0] * r * f, h * (1 - f) + 0.04, bz + b.u[1] * e + b.n[1] * r * f) }) }
      P.needsUpdate = true; const r0 = reach(b.sill), r1 = reach(low), A = b.patch.geometry.attributes.position; [[-W, r1], [W, r1], [-W, r0], [W, r0]].forEach(([s, r], j) => { const e = s + r * skew; A.setXYZ(j, bx + b.u[0] * e + b.n[0] * r, 0.037, bz + b.u[1] * e + b.n[1] * r) }); A.needsUpdate = true; b.patch.frustumCulled = false
    }
    return m
  })
  const blind = (v, dur = 2, which, e = "io") => { for (const b of blinds) if (!which || which.includes(b.key)) to(b, "v", v, dur, e) }
  const sunIn = (v, dur = 1, c, which) => { for (const b of blinds) if (!which || which.includes(b.key)) { if (c) b.c.value.copy(raw(c)); to(b, "sun", v, dur) } }

  // ---- water: sprinklers in the planters, rain over the terrace from a cloud, and a puddle that a leak makes
  const jets = [[-553, 362], [-553, 556], [-553, 750], [-553, 944]], wet = { v: 0 }, storm = { v: 0, cloud: 0, x: -455, y: 690, h: 3.35, k: 1 }
  const spray = (() => {
    const N = 110, pos = [], dir = [], ph = []; for (const j of jets) for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = 0.25 + 0.75 * Math.sqrt(Math.random()); pos.push(X(j[0]), 0.5, Z(j[1])); dir.push(Math.cos(a) * r * 0.42, 1.55 + Math.random() * 0.45, Math.sin(a) * r * 1.05); ph.push(Math.random()) }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("dir", new T.Float32BufferAttribute(dir, 3)); g.setAttribute("ph", new T.Float32BufferAttribute(ph, 1)); const u = { a: { value: 0 }, s: { value: 1 } }
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { t: tm, ...u }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: "attribute vec3 dir;attribute float ph;uniform float t,s;varying float k;void main(){float u=fract(t*.8+ph);k=u;float q=u*.78;vec3 p=position+vec3(dir.x*q*1.7,dir.y*q*1.5-3.4*q*q,dir.z*q*1.7);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=s*(1.-.35*u);}", fragmentShader: "uniform float a;varying float k;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(.78,.92,1.,a*(1.-smoothstep(.25,.5,d))*smoothstep(0.,.08,k)*(1.-smoothstep(.85,1.,k)));}" })); m.frustumCulled = false; m.visible = false; m.renderOrder = 10; G.add(m)
    const heads = jets.map((j) => put(new T.CylinderGeometry(0.025, 0.035, 0.16, 12), solid(0x2a2d33), X(j[0]), 0.43, Z(j[1]))), soak = put(new T.PlaneGeometry(0.2, 8.2), plain(0x0b1420, { transparent: true, opacity: 0, depthWrite: false }), X(-553), 0.345, Z(700)); soak.rotation.x = -Math.PI / 2; soak.renderOrder = 4; heads.forEach((h) => (h.visible = false)); return { m, u, heads, soak, wet: 0 }
  })()
  every((dt) => { const on = wet.v > 0.01; spray.m.visible = on; spray.heads.forEach((h) => (h.visible = wet.show > 0.01 || on)); if (on) { spray.u.a.value = wet.v * 0.95; spray.u.s.value = clamp(card._h / 90, 2.2, 5.5) * (card._pr || 1); spray.wet = Math.min(1, spray.wet + dt * 0.4) } spray.soak.material.opacity = spray.wet * 0.55; spray.soak.visible = spray.wet > 0.01; return on && !still })
  const rain = (() => {
    const N = 210, pos = [], ph = [], ix = []; for (let i = 0; i < N; i++) { const x = X(-600 + Math.random() * 310), z = Z(290 + Math.random() * 800), p = Math.random(), v = 0.8 + Math.random() * 0.4; for (const e of [0, 1]) for (const d of [-1, 1]) { pos.push(x, e, z); ph.push(p, v, d) } const q = i * 4; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("ph", new T.Float32BufferAttribute(ph, 3)); g.setIndex(ix); const u = { a: { value: 0 }, top: { value: 3.1 } }
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { t: tm, ...u }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: "attribute vec3 ph;uniform float t,top;varying float k;void main(){float u=fract(t*4.2/top*ph.y+ph.x);float h=top-u*(top+.4)+position.y*.42;k=position.y*smoothstep(top,top-.5,h)*step(.02,h);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);gl_Position=projectionMatrix*modelViewMatrix*vec4(vec3(position.x+u*.18,max(.02,h),position.z)+r*ph.z*.009,1.);}", fragmentShader: "uniform float a;varying float k;void main(){gl_FragColor=vec4(.78,.9,1.,a*(.12+.88*k));}" })); m.frustumCulled = false; m.visible = false; m.renderOrder = 10; G.add(m)
    const drips = [], dg = new T.RingGeometry(0.7, 1, 24); dg.rotateX(-Math.PI / 2); for (let i = 0; i < 22; i++) { const d = put(dg, plain(0xcfe6ff, { transparent: true, opacity: 0, depthWrite: false }), X(-515 + Math.random() * 220), 0.02, Z(300 + Math.random() * 780)); d.ph = Math.random(); d.visible = false; drips.push(d) }
    const cloud = new T.Group(), cm = solid(0xdfe6f0, { emissive: 0x39424f, transparent: true, opacity: 0 }); for (const [x, y, z, r] of [[0, 0, 0, 0.62], [0.05, -0.05, 0.85, 0.5], [-0.05, -0.06, -0.85, 0.54], [0.2, -0.12, 1.5, 0.34], [0.1, -0.13, -1.5, 0.38], [-0.32, -0.1, 0.35, 0.42], [0.34, -0.1, -0.35, 0.42]]) put(new T.SphereGeometry(r, 24, 18), cm, x, y, z, cloud).scale.y = 0.72; cloud.visible = false; G.add(cloud); return { m, u, drips, cloud, cm }
  })()
  every(() => {
    const on = storm.v > 0.01, c = storm.cloud > 0.01; rain.m.visible = on; rain.u.a.value = storm.v * 0.95; rain.u.top.value = storm.h - 0.2; rain.cloud.scale.setScalar(storm.k); rain.cloud.visible = c; rain.cm.opacity = Math.min(1, storm.cloud * 1.6); rain.cloud.position.set(X(storm.x), storm.h + (still ? 0 : Math.sin(tm.value * 0.9) * 0.04), Z(storm.y) - (1 - storm.cloud) * 4.2)
    for (const d of rain.drips) { d.visible = on; if (on) { const u = (tm.value * 1.3 + d.ph) % 1; d.scale.setScalar(0.02 + u * 0.12); d.material.opacity = storm.v * 0.75 * (1 - u) } } return (on || c) && !still
  })
  const puddle = { v: 0, u: { v: { value: 0 }, a: { value: 0 } } }
  { const g = new T.PlaneGeometry(1.9, 1.9); g.rotateX(-Math.PI / 2); puddle.m = put(g, shader({ v: puddle.u.v, a: puddle.u.a }, "uniform float v,a;float n(vec2 p){return sin(p.x*3.1+p.y*1.7)*.5+sin(p.x*1.3-p.y*3.7+1.3)*.5;}void main(){vec2 p=(q-.5)*2.;float an=atan(p.y,p.x);float r=length(p);float e=.86*v*(1.+.13*sin(an*3.+.6)+.09*sin(an*5.+2.1)+.05*sin(an*8.));float k=1.-smoothstep(e-.035,e,r);float rim=smoothstep(e-.12,e-.02,r)*k;float w=fract(r*4.2-t*.85);float rp=smoothstep(.8,.93,w)*(1.-smoothstep(.93,1.,w))*(1.-r/max(e,.01));vec3 c=mix(vec3(.13,.42,.78),vec3(.72,.9,1.),clamp(rim*.75+rp*.7+.12*n(p*3.),0.,1.));gl_FragColor=vec4(c,a*k*(.74+.26*rim));}")); puddle.m.renderOrder = 5; puddle.m.visible = false }
  const leakBits = { puck: put(new T.CylinderGeometry(0.075, 0.085, 0.045, 28), solid(0xfaf6ef)), drop: put(new T.SphereGeometry(0.035, 12, 10), plain(0xa9d8ff, { transparent: true, opacity: 0.95 })), led: null }; leakBits.led = put(new T.SphereGeometry(0.018, 10, 8), plain(0x62d394), 0, 0.03, 0, leakBits.puck); leakBits.puck.visible = leakBits.drop.visible = false
  let leakAt = null
  every(() => { const on = puddle.v > 0.01 || !!leakAt; puddle.m.visible = puddle.v > 0.01; leakBits.puck.visible = !!leakAt; if (!on) { leakBits.drop.visible = false; return false } puddle.u.v.value = puddle.v; puddle.u.a.value = Math.min(1, puddle.v * 4) * 0.92; const u = (tm.value * 1.25) % 1; leakBits.drop.visible = puddle.drip && !still; if (leakAt) leakBits.drop.position.set(X(leakAt.from[0]), leakAt.from[2] * (1 - u * u) + 0.04, Z(leakAt.from[1])); return !still && puddle.v > 0.01 })
  const leak = { ready: (from, puck) => { leakAt = { from }; puddle.v = 0; puddle.drip = false; puddle.m.position.set(X(from[0]), 0.04, Z(from[1])); leakBits.puck.position.set(X(puck[0]), 0.05, Z(puck[1])); leakBits.led.material.color.set(0x62d394) }, run: (v, dur) => { puddle.drip = true; to(puddle, "v", v, dur, "soft") }, seen: () => leakBits.led.material.color.set(0xff4a3d), end: (dur = 0.4) => { puddle.drip = false; to(puddle, "v", 0, dur, "io", () => (leakAt = null)) } }

  // ---- appliances: a drum that turns, and a fridge door that is left open
  const drumTex = picture(128, 128, (x) => { x.fillStyle = "#1b2430"; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); for (const [c, a, r, s] of [["#ff7a2b", 0.3, 34, 22], ["#f6efe4", 1.7, 32, 24], ["#5aa6e0", 3.1, 36, 20], ["#f3c05a", 4.3, 30, 18], ["#f6efe4", 5.3, 38, 16]]) { x.fillStyle = c; x.beginPath(); x.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, s, s * 0.62, a + 1.2, 0, 7); x.fill() } x.fillStyle = "rgba(190,225,255,.22)"; x.beginPath(); x.arc(64, 64, 63, 0.35, 2.8); x.fill() })
  const drums = {}
  const drum = (k, v, dur = 0.5) => {
    const at = { washer: [-341.5, 1333, 0.41], dryer: [-341.5, 1333, 1.27] }[k]; let d = drums[k]
    if (!d) { const g = new T.Group(); g.position.set(X(at[0]) - 0.02, at[2], Z(at[1])); g.rotation.y = -Math.PI / 2; G.add(g); const face = put(new T.CircleGeometry(0.155, 36), new T.MeshBasicMaterial({ map: drumTex, transparent: true, toneMapped: false }), 0, 0, 0, g), rim = put(new T.TorusGeometry(0.17, 0.016, 10, 48), plain(0xff7a2b, { transparent: true }), 0, 0, 0.004, g); d = drums[k] = { g, face, rim, v: 0, sp: 0 } }
    d.rim.material.color.set(0xff7a2b); to(d, "v", v ? 1 : 0, dur); to(d, "sp", v, dur * 1.6, "io")
  }
  const drumDone = (k) => { const d = drums[k]; if (d) { to(d, "sp", 0, 0.9, "out"); d.rim.material.color.set(0x62d394) } }
  every((dt) => { let m = false; for (const k in drums) { const d = drums[k]; d.g.visible = d.v > 0.01; if (!d.g.visible) continue; d.face.rotation.z -= still ? 0 : dt * 7.5 * d.sp; d.face.material.opacity = d.v; d.rim.material.opacity = d.v; if (d.sp > 0.01) m = !still || m } return m })
  const cold = { v: 0 }
  { const g = new T.Group(); g.position.set(X(-41.5) - 0.03, 0.95, Z(1194 + 48)); const p = put(new T.BoxGeometry(0.05, 1.7, 0.46), solid(0x23262b), 0, 0, -0.23, g); put(new T.BoxGeometry(0.02, 1.6, 0.4), solid(0xe8eef5), 0.032, 0, 0, p); for (const y of [-0.45, 0.05, 0.5]) put(new T.BoxGeometry(0.07, 0.1, 0.36), solid(0xcfe0ee), 0.06, y, 0, p); G.add(g)
    const inn = put(new T.PlaneGeometry(0.46, 1.66), new T.MeshBasicMaterial({ toneMapped: false, map: picture(64, 160, (x) => { const q = x.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, "#ffffff"); q.addColorStop(1, "#cfe4f7"); x.fillStyle = q; x.fillRect(0, 0, 64, 160); x.fillStyle = "rgba(120,160,195,.7)"; for (const y of [34, 68, 102, 134]) x.fillRect(0, y, 64, 3); for (const [c, a, b, w, h] of [["#f0a63c", 8, 18, 12, 16], ["#d9513c", 26, 22, 14, 12], ["#6fae5a", 44, 14, 12, 20], ["#e9d9b0", 10, 50, 18, 18], ["#8c6bb8", 36, 54, 14, 14], ["#f6f1e6", 8, 82, 10, 20], ["#f0a63c", 24, 88, 24, 14], ["#6fae5a", 10, 112, 40, 20]]) { x.fillStyle = c; x.fillRect(a, b, w, h) } }) }), X(-41.5) - 0.012, 0.95, Z(1194 + 24)); inn.rotation.y = -Math.PI / 2
    const spill = put(new T.PlaneGeometry(1.7, 1.5), new T.MeshBasicMaterial({ map: halo, color: 0xbfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), X(-105), 0.04, Z(1218)); spill.rotation.x = -Math.PI / 2; spill.renderOrder = 4; g.visible = inn.visible = spill.visible = false; every(() => { const on = cold.v > 0.004; g.visible = inn.visible = spill.visible = on; if (on) { g.rotation.y = 1.75 * cold.v; spill.material.opacity = 0.85 * Math.min(1, cold.v * 1.4) } return false }) }

  // ---- wires: power or a message running from one place to another. They go along the floor and up, not through the air
  const wires = {}
  const wire = (id, pts, o = {}) => {
    let w = wires[id]; if (!w) {
      const P = pts.map((p) => V3(p[0], p[1], p[2])); let path = new T.CurvePath(); if (o.arc) { const a = P[0], b = P[P.length - 1], c = a.clone().add(b).multiplyScalar(0.5); c.y = Math.max(a.y, b.y) + o.arc; path = new T.QuadraticBezierCurve3(a, c, b) } else for (let i = 1; i < P.length; i++) path.add(new T.LineCurve3(P[i - 1], P[i])); const len = path.getLength()
      const u = { c: { value: raw(o.color ?? 0xff7a2b) }, a: { value: 0 }, n: { value: len / (o.gap ?? 0.9) }, sp: { value: o.speed ?? 1.1 }, dr: { value: 0 } }, frag = "uniform vec3 c;uniform float a,n,sp,dr;void main(){float s=fract(q.x*n-t*sp);float d=smoothstep(.45,.95,s)*(1.-smoothstep(.95,1.,s));float on=step(q.x,dr);gl_FragColor=vec4(mix(c,vec3(1.),d*.65),a*on*(.34+.66*d)*K);}"
      const g = new T.TubeGeometry(path, Math.max(24, Math.ceil(len * 10)), o.r ?? 0.028, 6, false), m1 = put(g, shader(u, frag.replace("K", "1."))), m2 = put(g, shader(u, frag.replace("K", ".5"), { depthTest: false })); m1.renderOrder = 7; m2.renderOrder = 6; w = wires[id] = { u, ms: [m1, m2], v: 0, dr: 0 }
    }
    if (o.color) w.u.c.value.copy(raw(o.color)); if (o.speed) w.u.sp.value = o.speed; const v = o.on ?? 1; to(w, "v", v, o.dur ?? 0.4); if (v) { if (w.v < 0.02) w.dr = 0; to(w, "dr", 1, o.draw ?? 0.7, "out") } return w
  }
  every(() => { let m = false; for (const id in wires) { const w = wires[id], on = w.v > 0.01; w.ms.forEach((q) => (q.visible = on)); if (on) { w.u.a.value = w.v; w.u.dr.value = w.dr; m = !still || m } } return m })

  // ---- signals: arcs that open out from a point, for a speaker, a sensor that has noticed something, or a doorbell
  const pings = Array.from({ length: 10 }, () => { const u = { c: { value: raw(0xffa95e) }, k: { value: 0 }, a: { value: 0 } }, g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = put(g, shader(u, "uniform vec3 c;uniform float k,a;void main(){float r=length(q-.5)*2.;float w=.05+.06*k;float l=smoothstep(k-w,k,r)*(1.-smoothstep(k,k+.015,r));gl_FragColor=vec4(c,a*l*(1.-k*k));}", { depthTest: false })); m.visible = false; m.renderOrder = 11; return { m, u, t: -9, dur: 1, r: 1 } }); let pn = 0
  const ping = (at, o = {}) => { if (still) return; const n = o.n ?? 1; for (let i = 0; i < n; i++) { const p = pings[pn++ % pings.length]; p.t = tm.value + i * (o.gap ?? 0.32); p.dur = o.dur ?? 1.1; p.m.scale.setScalar(o.r ?? 1); p.u.c.value.copy(raw(o.color ?? 0xffa95e)); p.m.position.set(X(at[0]), at[2] ?? 0.06, Z(at[1])) } wake() }
  every(() => { let m = false; for (const p of pings) { const u = (tm.value - p.t) / p.dur, on = u >= 0 && u < 1; if (u < 1 && u > -3) m = true; p.m.visible = on; if (on) { p.u.k.value = 0.96 * (1 - Math.pow(1 - u, 2)); p.u.a.value = 1 } } return m })

  // ---- the hub and the speaker, on the cabinet under the TV, and the internet above the roof
  const hub = new T.Group(); { const b = put(new T.BoxGeometry(0.3, 0.075, 0.3), solid(0xf6f1ea), 0, 0.04, 0, hub); put(new T.BoxGeometry(0.306, 0.012, 0.306), plain(0xff640a), 0, 0.02, 0, b); hub.position.set(X(52), 0.66, Z(296)); hub.visible = false; G.add(hub) }
  const spk = makeSpeaker(); spk.position.set(X(-150), 0.66, Z(300))
  const props = { hub: 0, spk: 0, ring: 0, net: 0, cut: 0 }, ringC = [col(0x4a4d55), col(0x39c6ff)]
  const net = new T.Group(); { const cm = solid(0xeef3fa, { emissive: 0x55606e, transparent: true }); for (const [x, y, r] of [[0, 0.06, 0.42], [-0.44, -0.05, 0.3], [0.44, -0.04, 0.32], [0.1, -0.1, 0.36], [-0.2, -0.1, 0.34]]) put(new T.SphereGeometry(r, 24, 18), cm, x, y, 0, net); net.cm = cm; net.position.set(X(250), 3.3, Z(330)); net.visible = false; G.add(net) }
  every(() => { hub.visible = props.hub > 0.01; hub.scale.setScalar(Math.max(0.01, props.hub)); spk.visible = props.spk > 0.01; spk.scale.setScalar(Math.max(0.01, props.spk)); const p = props.ring * (still ? 1 : 0.7 + 0.3 * Math.sin(tm.value * 9)); spk.ring.material.color.copy(ringC[0]).lerp(ringC[1], p); net.visible = props.net > 0.01; net.cm.opacity = props.net; net.rotation.y = kit.C ? kit.C.az : 0.7; net.scale.setScalar(0.8 + 0.2 * props.net); net.cm.color.setHex(props.cut > 0.5 ? 0x8b8f98 : 0xeef3fa); return props.ring > 0.02 && !still })

  // where somebody went: dots along the floor behind them, for looking back over the day
  const trails = {}
  const trail = (id, c = 0xff7a2b) => {
    const p = person(id); if (!p.path) return; const t0 = trails[id]; if (t0) { G.remove(t0.m); t0.m.geometry.dispose() }
    const pts = Array.from({ length: 61 }, (_, i) => { const a = p.path.getPointAt(i / 60); return V3(a.x, a.z, 0.045) }), u = { a: { value: 1 }, dr: { value: 0 }, n: { value: p.len / 0.24 }, c: { value: raw(c) } }
    const m = put(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, 0.034, 6, false), shader(u, "uniform float a,dr,n;uniform vec3 c;void main(){float k=step(.45,fract(q.x*n));gl_FragColor=vec4(c,a*k*step(q.x,dr));}", { depthTest: false })); m.renderOrder = 5; trails[id] = { m, u, p, path: p.path, v: 1 }
  }
  every(() => { for (const id in trails) { const t = trails[id]; t.m.visible = t.v > 0.01; if (t.p.path === t.path) t.u.dr.value = t.p.go; t.u.a.value = t.v } return false })
  // the switchboard, a second Wi-Fi point, and smart power points with a light on them
  const wallBits = { board: 0, ap: 0, plugs: 0 }
  const board = new T.Group(); { put(new T.BoxGeometry(0.42, 0.56, 0.09), solid(0xd9dde2), 0, 0, 0, board); put(new T.BoxGeometry(0.34, 0.3, 0.02), solid(0x2a2f38), 0, 0.06, 0.05, board); for (let i = 0; i < 5; i++) put(new T.BoxGeometry(0.035, 0.09, 0.03), plain(i ? 0xf4efe8 : 0xff640a), -0.12 + i * 0.06, 0.06, 0.065, board); board.position.set(X(243), 1.42, Z(273)); board.visible = false; G.add(board) }
  const ap = new T.Group(); { put(new T.CylinderGeometry(0.17, 0.19, 0.06, 40), solid(0xfaf6ef), 0, 0, 0, ap); const r = put(new T.TorusGeometry(0.11, 0.014, 10, 40), plain(0x62d394), 0, 0.032, 0, ap); r.rotation.x = Math.PI / 2; ap.position.set(X(215), 2.3, Z(1053)); ap.visible = false; G.add(ap) }
  const plugs = {}
  const plug = (id, at, face, v = 1, dur = 0.4) => { let p = plugs[id]; if (!p) { const g = new T.Group(); put(new T.BoxGeometry(0.17, 0.17, 0.07), solid(0xfaf6ef), 0, 0, 0, g); const r = put(new T.TorusGeometry(0.055, 0.012, 10, 32), plain(0xff7a2b), 0, 0, 0.04, g); g.position.set(X(at[0]), at[2], Z(at[1])); g.rotation.y = face; g.visible = false; G.add(g); p = plugs[id] = { g, r, v: 0, on: 1 } } to(p, "v", v, dur); return p }
  const LED = [col(0x3b3f47), col(0xff7a2b)]
  every(() => { board.visible = wallBits.board > 0.01; board.scale.setScalar(Math.max(0.01, wallBits.board)); ap.visible = wallBits.ap > 0.01; ap.scale.setScalar(Math.max(0.01, wallBits.ap)); for (const id in plugs) { const p = plugs[id]; p.g.visible = p.v > 0.01; p.g.scale.setScalar(Math.max(0.01, p.v)); p.r.material.color.copy(LED[0]).lerp(LED[1], p.on) } return false })
  // the afternoon sun on the television, which goes as the blinds come down
  const glare = { v: 0 }; glare.m = put(new T.PlaneGeometry(1.6, 0.9), new T.MeshBasicMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, map: picture(256, 146, (x) => { x.fillStyle = "rgba(255,244,224,.55)"; x.fillRect(0, 0, 256, 146); const g = x.createRadialGradient(92, 62, 4, 92, 62, 120); g.addColorStop(0, "rgba(255,252,240,1)"); g.addColorStop(0.28, "rgba(255,244,220,.88)"); g.addColorStop(1, "rgba(255,236,200,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 146); x.globalCompositeOperation = "lighter"; x.fillStyle = "rgba(255,246,226,.3)"; for (const a of [40, 86, 150]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a + 34, 0); x.lineTo(a - 26, 146); x.lineTo(a - 60, 146); x.fill() } }) }), X(-52), 1.41, Z(277.6)); glare.m.renderOrder = 6; glare.m.visible = false
  every(() => { glare.m.visible = glare.v > 0.01; glare.m.material.opacity = glare.v; return false })

  // warm air coming in at an open window
  const breeze = { v: 0 }
  { const S = 14, pos = [], uv = [], ph = [], ix = []; for (let i = 0; i < 9; i++) { const y0 = 1085 + i * 24, h0 = 0.95 + ((i * 5) % 9) * 0.11, reach = 150 + ((i * 4) % 9) * 9; for (let j = 0; j <= S; j++) { const u = j / S, x = 712 - reach * u, h = h0 - 0.42 * u * u + Math.sin(u * 7 + i) * 0.05, y = y0 + Math.sin(u * 5 + i * 2) * 7; for (const d of [-1, 1]) { pos.push(X(x), h, Z(y) + d * (0.03 + 0.045 * u)); uv.push(d * 0.5 + 0.5, u); ph.push(((i * 5) % 9) / 9) } if (j < S) { const q = (i * (S + 1) + j) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("ph", new T.Float32BufferAttribute(ph, 1)); g.setIndex(ix); breeze.a = { value: 0 }
    breeze.m = put(g, shader({ a: breeze.a, c: { value: raw(0xff8a2a) } }, "varying float h;uniform float a;uniform vec3 c;void main(){float s=fract(q.y*.8-t*.5+h);float d=smoothstep(0.,.35,s)*(1.-smoothstep(.35,.85,s));float e=1.-pow(abs(q.x*2.-1.),2.);gl_FragColor=vec4(c,a*d*e*smoothstep(0.,.08,q.y)*pow(1.-q.y,.6));}", {}, "attribute float ph;varying float h;varying vec2 q;void main(){q=uv;h=ph;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}")); breeze.m.renderOrder = 8; breeze.m.visible = false }
  every(() => { const on = breeze.v > 0.01; breeze.m.visible = on; breeze.a.value = breeze.v; return on && !still })
  // little lights along the planters, and a pool of light where a lamp shines down
  const disc = picture(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.45, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128) })
  const lanterns = [316, 460, 604, 748, 892, 1036].map((y) => { const g = new T.Group(); g.position.set(X(-526), 0, Z(y)); G.add(g); put(new T.CylinderGeometry(0.03, 0.035, 0.46, 14), solid(0x23262b), 0, 0.23, 0, g); const b = put(new T.SphereGeometry(0.065, 18, 14), plain(0x5a5148), 0, 0.5, 0, g), s = new T.Sprite(new T.SpriteMaterial({ map: halo, color: 0xffb765, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); s.position.y = 0.5; s.renderOrder = 7; g.add(s); const f = put(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: disc, color: 0xffa24a, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, toneMapped: false }), 0.1, 0.03, 0, g); f.rotation.x = -Math.PI / 2; f.renderOrder = 4; g.visible = false; return { v: 0, show: 0, g, b, s, f } }), LAMP = [col(0x5a5148), col(0xffe2b4)]
  every(() => { for (const l of lanterns) { l.g.visible = l.show > 0.01 || l.v > 0.01; if (!l.g.visible) continue; l.b.material.color.copy(LAMP[0]).lerp(LAMP[1], Math.min(1, l.v)); l.s.material.opacity = Math.min(1, l.v); l.s.scale.setScalar(0.5 + 0.55 * l.v); l.f.material.opacity = 0.62 * Math.min(1.3, l.v) } return false })
  const pools = {}
  const pool = (id, at, o = {}) => {
    let p = pools[id]; if (!p) { const c = { value: raw(o.color ?? 0xffc98a) }, a = { value: 0 }, m = put(cone, shader({ c, a }, "varying float f;uniform vec3 c;uniform float a;void main(){float y=q.y;float e=smoothstep(0.,.16,y)*(1.-smoothstep(.35,1.,y)*.75);gl_FragColor=vec4(c,a*e*pow(f,1.6));}", { blending: T.AdditiveBlending }, "varying vec2 q;varying float f;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}"), X(at[0]), 0.03, Z(at[1])); m.renderOrder = 6; const k = o.r ?? 1; m.scale.set(k, (o.h ?? 2.3) / 2.3, k)
      const f = put(new T.PlaneGeometry(2.6 * k, 2.6 * k), new T.MeshBasicMaterial({ map: disc, color: o.color ?? 0xffc98a, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, toneMapped: false }), X(at[0]), 0.03, Z(at[1])); f.rotation.x = -Math.PI / 2; f.renderOrder = 4; p = pools[id] = { v: 0, a, m, f } } to(p, "v", o.on ?? 1, o.dur ?? 0.5, "out"); return p
  }
  every(() => { for (const id in pools) { const p = pools[id]; p.m.visible = p.f.visible = p.v > 0.01; p.a.value = p.v * 0.3; p.f.material.opacity = p.v * 0.6 } return false })

  // ---- security: a line that closes around the house once it is armed, and what each camera can see
  const HULL = [[-283, 258], [301, 258], [301, 720], [477, 720], [477, 999], [712, 999], [712, 1374], [-471, 1374], [-471, 1150], [-283, 1150]]
  const fence = { v: 0, dr: 0, u: { a: { value: 0 }, dr: { value: 0 }, c: { value: raw(0xff640a) } } }
  { const pts = HULL.concat([HULL[0]]), pos = [], uv = [], ix = []; let L = 0; const len = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); pts.forEach((p, i) => { if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); for (const h of [0, 1]) { pos.push(X(p[0]), 0.02 + h * 0.62, Z(p[1])); uv.push(L / len, h) } if (i) { const a = (i - 1) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }); const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
    fence.ms = [[1, true], [0.3, false]].map(([k, d]) => { const m = put(g, shader(fence.u, `uniform float a,dr;uniform vec3 c;void main(){float on=step(q.x,dr);float hd=dr<.999?exp(-pow((q.x-dr)*46.,2.)):0.;float b=1.-smoothstep(.04,.17,q.y);float s=pow(1.-q.y,1.8)*.55;float r=.85+.15*sin(q.x*150.-t*2.4);gl_FragColor=vec4(mix(c,vec3(1.,.93,.85),b*.35+hd*.6),a*${k.toFixed(2)}*on*(b+s*r+hd*(1.-q.y)));}`, { depthTest: d })); m.visible = false; m.renderOrder = 8; m.frustumCulled = false; return m }) }
  every(() => { const on = fence.v > 0.01; fence.ms.forEach((m) => (m.visible = on)); if (on) { fence.u.a.value = fence.v; fence.u.dr.value = fence.dr } return on && !still && fence.dr < 1 })
  // a picture for the phone shows people and the house, not our drawings on top of it
  const shy = (v) => { for (const id in eyes) { eyes[id].m.visible = !v && eyes[id].v > 0.01; eyes[id].c.visible = eyes[id].m.visible } for (const p of pings) if (v) p.m.visible = false; for (const b of bulbs) for (const q of b.cn) q.visible = !v && b.a.value > 0.004; if (v) fence.ms.forEach((m) => (m.visible = false)) }
  const eyes = {}
  const eye = (id, at, dir, o = {}) => {
    let e = eyes[id]; if (!e) { const R = o.range ?? 4.2, half = o.half ?? 0.62, g = new T.CircleGeometry(R, 40, -half, half * 2); g.rotateX(-Math.PI / 2); const u = { a: { value: 0 }, c: { value: raw(0xff7a2b) }, R: { value: R }, hf: { value: half } }, m = put(g, new T.ShaderMaterial({ uniforms: { t: tm, ...u }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: "varying vec2 p;void main(){p=vec2(position.x,-position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 p;uniform float t,a,R,hf;uniform vec3 c;void main(){float r=length(p)/R;float an=atan(p.y,p.x)/hf;float e=1.-smoothstep(.93,1.,abs(an));float ed=smoothstep(.93,.975,abs(an))*(1.-smoothstep(.985,1.,abs(an)));float sw=sin(t*1.5)*.9;float s=exp(-pow((an-sw)*5.,2.));float g=pow(1.-r,1.1);gl_FragColor=vec4(c,a*clamp((.4*g+.34*s*g)*e+ed*1.1*(1.-r*.8),0.,1.));}" }), X(at[0]), 0.03, Z(at[1])); m.rotation.y = Math.atan2(-(Z(dir[1]) - Z(0)), X(dir[0]) - X(0)); m.renderOrder = 5
      const c = new T.Group(); put(new T.SphereGeometry(0.1, 24, 18), solid(0xf6f1ea), 0, 0, 0, c); put(new T.SphereGeometry(0.062, 20, 14), solid(0x15171c), 0.062, -0.03, 0, c); c.position.set(X(at[0]), at[2], Z(at[1])); c.rotation.y = m.rotation.y; G.add(c); e = eyes[id] = { m, c, u, v: 0 } }
    if (o.color) e.u.c.value.copy(raw(o.color)); to(e, "v", o.on ?? 1, o.dur ?? 0.5); return e
  }
  every(() => { let m = false; for (const id in eyes) { const e = eyes[id], on = e.v > 0.01; e.m.visible = e.c.visible = on; e.u.a.value = e.v; e.c.scale.setScalar(Math.max(0.01, e.v)); if (on && !still) m = true } return m })

  // ---- the front door, as its camera sees it: the sky behind whatever the house has out there
  const sky = (x, w, h) => { const n = 1 - sunUp(), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, n > 0.5 ? "#141b33" : "#7db4e8"); g.addColorStop(0.55, n > 0.5 ? "#33406b" : "#cfe4f6"); g.addColorStop(0.75, n > 0.5 ? "#23305a" : "#dfe9ee"); g.addColorStop(1, n > 0.5 ? "#1c2744" : "#b9c4c8"); x.fillStyle = g; x.fillRect(0, 0, w, h) }

  // everything put away, ready for the next step. A step can keep what it needs: { keep: ["music"] }
  const clear = (dur = 0.4, p = {}) => {
    const keep = p.keep || []
    for (const id in floors) { const f = floors[id]; to(f, "aA", 0, dur); to(f, "aB", 0, dur); to(f, "ln", 0, dur); if (!keep.includes("music")) to(f, "rg", 0, dur) }
    for (const id in vents) to(vents[id], "v", 0, dur); if (!keep.includes("music")) for (const id in tunes) to(tunes[id], "v", 0, dur)
    if (!keep.includes("people")) for (const id in people) leave(id, dur)
    const bl = p.blinds ?? 0; for (const b of blinds) { to(b, "v", bl, dur * 1.6); to(b, "sun", p.sunIn ?? 0, dur) }
    to(wet, "v", 0, dur); to(wet, "show", p.sprinklers ? 1 : 0, dur); if (!keep.includes("wet")) spray.wet = 0; to(storm, "v", 0, dur); to(storm, "cloud", 0, dur * 1.5)
    if (leakAt) leak.end(dur); for (const k in drums) { to(drums[k], "v", 0, dur); to(drums[k], "sp", 0, dur) } to(cold, "v", 0, dur)
    for (const id in wires) to(wires[id], "v", 0, dur); for (const p2 of pings) p2.t = -99
    to(props, "hub", p.hub ? 1 : 0, dur); to(props, "spk", p.speaker ? 1 : 0, dur); to(props, "ring", 0, dur); to(props, "net", p.net ? 1 : 0, dur); props.cut = 0
    for (const id in trails) to(trails[id], "v", 0, dur); to(breeze, "v", 0, dur); for (const l of lanterns) { to(l, "v", 0, dur); to(l, "show", p.lanterns ? 1 : 0, dur) } for (const id in pools) to(pools[id], "v", 0, dur); to(wallBits, "board", p.board ? 1 : 0, dur); to(wallBits, "ap", p.ap ? 1 : 0, dur); for (const id in plugs) to(plugs[id], "v", 0, dur); to(glare, "v", p.glare ? 1 : 0, dur)
    if (!keep.includes("fence")) to(fence, "v", 0, dur, "io", () => (fence.dr = 0)); for (const id in eyes) to(eyes[id], "v", 0, dur)
  }
  const tick = (dt) => { tm.value += dt; live = false; for (const u of updates) if (u(dt)) live = true; return live }
  return { G, tick, clear, bloom, sky, trail, plug, wallBits, glare, breeze, lanterns, pool, shy, floor, midOf, boxOf, air, music, wave, wash, person, walk, stand, leave, whereIs, blind, sunIn, blinds, wet, storm, leak, drum, drumDone, cold, wire, ping, props, fence, eye, people, ring: (v, d) => to(props, "ring", v, d ?? 0.25), raw, every, put, solid, V3 }
}
