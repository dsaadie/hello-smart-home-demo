/* Night House: a demo dashboard for a made-up household. Nothing here is connected to a real home. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), P = new URLSearchParams(location.search)
const L = window.LAYERS, still = matchMedia("(prefers-reduced-motion:reduce)").matches

/* ---------- icons ---------- */
const I = {
 home: '<path d="M4 10.2 12 4l8 6.2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 15.5c1.8 1.4 4.200 1.4 6 0"/>', devices: '<rect x="3" y="4" width="13" height="10" rx="2"/><path d="M8 18h4M10 14v4"/><rect x="17" y="9" width="4.500" height="11" rx="1.500"/>',
 climate: '<path d="M14 14.500V5a2 2 0 0 0-4 0v9.500a4 4 0 1 0 4 0M12 9v8"/>', energy: '<path d="M13 3 5.500 13.500H12L11 21l7.500-10.500H12z"/>', security: '<path d="M12 3.500 5 6v5.500c0 4.300 2.900 7.300 7 9 4.100-1.700 7-4.700 7-9V6zM12 10v4"/>',
 power: '<path d="M12 4v7M7.500 7.200a7 7 0 1 0 9 0"/>', bulb: '<path d="M9 17.500h6M10 20.500h4M9.500 17.500c0-2-3-3.400-3-7a5.500 5.500 0 0 1 11 0c0 3.600-3 5-3 7"/>', tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.500 20.500h7"/>',
 music: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', air: '<path d="M3 8.500h10.500a2.500 2.500 0 1 0-2.400-3.300M3 12.500h15a2.700 2.700 0 1 1-2.600 3.500M3 16.500h7a2.200 2.200 0 1 1-2.100 2.900"/>',
 wash: '<rect x="4" y="3" width="16" height="18" rx="2.500"/><circle cx="12" cy="13.500" r="4.500"/><path d="M7.500 6.500h.01M11 6.500h.01"/>', dish: '<rect x="4" y="3" width="16" height="18" rx="2.500"/><path d="M4 8h16M8 5.500h.01M9 17v-5M12 17v-5M15 17v-5"/>', robot: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="9" r="2.200"/><path d="M6 16.500h12"/>',
 blind: '<path d="M4 4h16M5.500 4v11h13V4M5.500 8h13M5.500 11.500h13M12 15v4"/>', door: '<path d="M6 21V4.500A1.500 1.500 0 0 1 7.500 3h9A1.500 1.500 0 0 1 18 4.500V21M3.500 21h17M14.500 12h.01"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>', unlock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 7.700-1.500M12 14.500v2"/>',
 cam: '<rect x="3" y="7" width="13" height="10" rx="2.500"/><path d="m16 11 5-3v8l-5-3"/>', drop: '<path d="M12 3.500s6 6 6 10.500a6 6 0 0 1-12 0c0-4.500 6-10.500 6-10.500z"/>', ask: '<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4.500 19.500 6 15.300a7.500 7.500 0 1 1 14-3.800zM9.500 10h5M9.500 13h3"/>', bell: '<path d="M6.500 10a5.500 5.500 0 0 1 11 0c0 5 2 6 2 6.500h-15c0-.500 2-1.500 2-6.500M10 19.500a2.200 2.200 0 0 0 4 0"/>',
 x: '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100"/>', batt: '<rect x="3" y="7.500" width="16" height="9" rx="2.500"/><path d="M21.500 11v2M6.500 10.500v3M10 10.500v3M13.500 10.500v3"/>', grid: '<path d="M8 21 10.500 3h3L16 21M6 8h12M5 12.500h14M9.500 12.500l5.300 6M14.500 12.500l-5.300 6"/>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', film: '<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><path d="M8 5v14M16 5v14M3.500 12h17"/>', cup: '<path d="M5 5v5a3 3 0 0 0 6 0V5M8 13v7M16 20v-6h-2.500c0-5 1-8 2.500-9z"/>', send: '<path d="M5 12h13M12.500 6l6 6-6 6"/>', person: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.500-4 3-6 7-6s6.500 2 7 6"/>'
}
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`

/* ---------- dotted figures: our own numerals, drawn as strokes made of dots ---------- */
const G = {
 0: [11, "M5.5 1C9 1 10 4.500 10 8s-1 7-4.500 7S1 11.500 1 8 2 1 5.500 1z"], 1: [6, "M1 4 4.500 1V15"], 2: [11, "M1 4.500C1 2.300 2.800 1 5.300 1 8 1 9.700 2.500 9.700 4.800 9.700 8.500 1 10.500 1 15H10"], 3: [11, "M1.300 3.500C2 1.800 3.500 1 5.400 1 8 1 9.500 2.400 9.500 4.300 9.500 6.400 8 7.500 5 7.500 8.300 7.500 10 9 10 11.200 10 13.500 8.200 15 5.400 15 3.200 15 1.500 14 1 12.200"], 4: [12, "M8.500 15V1L1 11H11"],
 5: [11, "M9.300 1H2.500L1.800 7.300C2.700 6.500 4 6 5.500 6 8.300 6 10 7.900 10 10.400 10 13.200 8.100 15 5.300 15 3 15 1.500 14 1 12.500"], 6: [11, "M8.800 2.300C8 1.400 6.900 1 5.800 1 2.500 1 1 4.500 1 9 1 13 2.800 15 5.500 15 8.200 15 10 13.200 10 10.600 10 8 8.300 6.300 5.700 6.300 3.500 6.300 1.500 7.500 1 9.500"], 7: [10, "M1 1H9.500L4 15"], 8: [11, "M5.500 7.500C3.200 7.500 1.700 6.200 1.700 4.200S3.200 1 5.500 1 9.300 2.300 9.300 4.200 7.800 7.500 5.500 7.500 1 8.900 1 11.300 2.800 15 5.500 15 10 13.700 10 11.300 8.200 7.500 5.500 7.500z"],
 9: [11, "M2.200 13.700C3 14.600 4.100 15 5.200 15 8.500 15 10 11.500 10 7 10 3 8.200 1 5.500 1 2.800 1 1 2.800 1 5.400 1 8 2.700 9.700 5.300 9.700 7.500 9.700 9.500 8.500 10 6.500"], ".": [3, "M1.500 15h.01"], ",": [3, "M1.500 15h.01"]
}
const dots = (v, h = 44) => { let x = 0, p = ""; for (const c of String(v)) { const g = G[c]; if (!g) continue; p += `<path transform="translate(${x})" d="${g[1]}"/>`; x += g[0] + 2.200 } return `<svg class="dots" style="--h:${h}px" viewBox="0 0 ${Math.max(1, x - 2.200)} 16" stroke-width="1.150" stroke-dasharray="0 1.780" role="img" aria-label="${v}">${p}</svg>` }

/* ---------- the household ---------- */
const now0 = Date.now(), T0 = (() => { const d = new Date(); d.setHours(21, 12, 0, 0); return d.getTime() })()
const DAY = new Date().toLocaleDateString("en-AU", { weekday: "long" })
const now = () => T0 + Date.now() - now0
const R = {
 living: { n: "Living room", l: 72, t: 23.1, lo: 21, hi: 24, w: 46, b: "Blinds", bo: 1 }, kitchen: { n: "Kitchen", l: 64, t: 23.4, lo: 21, hi: 24, w: 58 }, dining: { n: "Dining room", l: 80, t: 23.2, lo: 21, hi: 24, w: 38 },
 office: { n: "Office", l: 0, t: 22.6, lo: 20, hi: 25, w: 24 }, entry: { n: "Front door", l: 60, w: 14 }, bedroom: { n: "Main bedroom", l: 55, t: 22.2, lo: 19, hi: 23, w: 36, b: "Blinds", bo: 1 },
 kids: { n: "Kids’ room", l: 30, t: 22.4, lo: 20, hi: 23, w: 26 }, lounge: { n: "Upstairs lounge", l: 0, t: 22.8, lo: 20, hi: 25, w: 30 }, bathroom: { n: "Bathroom", l: 0, t: 23.0, lo: 21, hi: 25, w: 40 },
 terrace: { n: "Terrace", l: 70, w: 18 }, pool: { n: "Pool light", l: 60, w: 45 }, garden: { n: "Garden", l: 85, w: 62 }
}
const S = { page: "home", room: "", climate: "living", mode: "auto", on: true, air: 60, scene: "Evening", kind: "all", alarm: "disarmed", pin: "", col: 5, read: false, armAs: "" }
const ago = (h, m = 0, s = 0) => now() - ((h * 60 + m) * 60 + s) * 1000
const D = []
for (const k in R) { const r = R[k]; D.push({ id: "l-" + k, n: k === "pool" ? "Pool light" : k === "entry" ? "Front door light" : k === "garden" ? "Garden lights" : k === "terrace" ? "Terrace lights" : r.n.replace("Upstairs l", "L") + " lights", r: k, k: "light", i: "bulb", since: ago(1 + (r.w % 4), r.w, r.w * 7 % 60) }) }
D.push({ id: "tv", n: "Living room TV", r: "living", k: "media", i: "tv", on: 1, w: 118, s: "Streaming", since: ago(1, 12, 48) }, { id: "kspk", n: "Kitchen speaker", r: "kitchen", k: "media", i: "music", on: 1, w: 9, s: "Playing", since: ago(0, 41, 6) }, { id: "lspk", n: "Lounge speakers", r: "lounge", k: "media", i: "music", on: 0, w: 32, s: "Playing", since: ago(0) },
 { id: "ac", n: "Air conditioning", r: "", k: "climate", i: "air", on: 1, w: 780, s: "Cooling", since: ago(3, 14, 22) }, { id: "dish", n: "Dishwasher", r: "kitchen", k: "appliance", i: "dish", on: 1, w: 410, s: "Drying", ro: "25 min left", since: ago(1, 5, 10) }, { id: "wash", n: "Washing machine", r: "", k: "appliance", i: "wash", on: 0, w: 0, s: "Finished", ro: "Ready", since: ago(0) }, { id: "robot", n: "Robot vacuum", r: "", k: "appliance", i: "robot", on: 0, w: 4, s: "Cleaning", os: "On its dock", since: ago(0) },
 { id: "lb", n: "Living room blinds", r: "living", k: "door", i: "blind", room: "living", v: 1 }, { id: "bb", n: "Bedroom blinds", r: "bedroom", k: "door", i: "blind", room: "bedroom", v: 1 }, { id: "lock", n: "Front door", r: "entry", k: "door", i: "lock", locked: 1 }, { id: "bellcam", n: "Front door camera", r: "entry", k: "camera", i: "cam", on: 1, w: 6, s: "Watching", since: ago(212, 3, 9) }, { id: "water", n: "Garden watering", r: "garden", k: "garden", i: "drop", on: 0, w: 8, s: "Watering", os: "Next 5:30 am", since: ago(0) })
const dev = id => D.find(d => d.id === id)
const isOn = d => d.k === "light" ? R[d.r].l > 0 : d.room ? !!R[d.room].bo : d.id === "lock" ? !d.locked : d.id === "ac" ? S.on : !!d.on
const active = d => d.id === "lock" || d.v ? false : isOn(d)
const watts = d => !isOn(d) ? 0 : d.k === "light" ? Math.round(R[d.r].w * R[d.r].l / 100) : d.id === "ac" ? Math.round((S.mode === "fan" ? 90 : 420 + S.air * 6)) : d.w || 0
const BASE = 286, total = () => BASE + D.reduce((a, d) => a + watts(d), 0), kw = w => (w / 1000).toFixed(1)
const status = d => d.k === "light" ? (R[d.r].l ? `On at ${R[d.r].l}%` : "Off") : d.v ? (R[d.room].bo ? "Open" : "Closed") : d.id === "lock" ? (d.locked ? "Locked" : "Unlocked") : d.id === "ac" ? (S.on ? { auto: "Cooling", cool: "Cooling", dry: "Drying the air", fan: "Fan only" }[S.mode] : "Off") : isOn(d) ? d.s : d.os || (d.ro ? d.s : "Off")
const since = d => { if (!active(d)) return "–"; let s = Math.max(0, Math.floor((now() - d.since) / 1000)), p = n => String(n).padStart(2, "0"), h = Math.floor(s / 3600); return h > 48 ? Math.floor(h / 24) + " days" : `${p(h)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` }
const lights = () => Object.values(R).filter(r => r.l > 0).length

/* ---------- live bindings: each page is built once, then its pieces keep themselves up to date ---------- */
let B = [], uid = 0, zone = ""
const b = fn => { const i = "b" + ++uid; B.push({ i, fn, zone }); return `data-b="${i}"` }
const tx = fn => `<span ${b(e => { const v = String(fn()); if (e._v !== v) { e._v = v; e.textContent = v } })}>${fn()}</span>`
const ht = fn => `<span ${b(e => { const v = fn(); if (e._v !== v) { e._v = v; e.innerHTML = v } })}></span>`
const put = (z, el, make) => { B = B.filter(x => x.zone !== z); zone = z; el.innerHTML = make(); wire(z) }
const wire = z => { for (const x of B) if (x.zone === z) { x.el = document.querySelector(`[data-b="${x.i}"]`); x.el && x.fn(x.el) } }
const sync = z => { for (const x of B) if (x.el && (!z || x.zone === z)) x.fn(x.el); paint(); tell() }
const act = {}
document.addEventListener("click", e => { const t = e.target.closest("[data-a]"); if (t) { const [n, ...a] = t.dataset.a.split(":"); act[n] && act[n](...a, t) } else if (!e.target.closest("#pop")) pop("") })
const say = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove("on"), 2600) }

/* ---------- the house: one picture in the dark, plus one per light that only adds that light ---------- */
const house = $("#house"), stage = $("#stage"), spots = $("#spots"), app = $("#app")
house.innerHTML = `<img class="base" alt="A two-storey house at night with its rooms lit" src="${L.base.src}" srcset="${L.base.small} 1100w, ${L.base.src} 2200w" sizes="(max-width:820px) 128vw, 74vw">` + Object.entries(L.layers).map(([k, q]) => `<img alt="" data-l="${k}" style="left:${q.box[0]}%;top:${q.box[1]}%;width:${q.box[2]}%;height:${q.box[3]}%" src="${q.src}">`).join("")
const imgs = Object.fromEntries($$("[data-l]", house).map(e => [e.dataset.l, e]))
const paint = () => { for (const k in imgs) { const v = k === "tv" ? (dev("tv").on ? .8 : 0) : Math.pow(R[k].l / 100, .75); if (imgs[k]._o !== v) { imgs[k]._o = v; imgs[k].style.opacity = v } } }
const drop = f => { house.classList.toggle("live", f) }
if (!still) setInterval(() => { if (imgs.tv && dev("tv").on && !document.hidden) imgs.tv.style.opacity = imgs.tv._o = .6 + Math.random() * .35 }, 900)
const place = () => {
 const w = stage.clientWidth, h = w * 1430 / 2200, H = stage.clientHeight, m = S.room && L.marks[S.room], small = innerWidth <= 820
 const base = small ? 1 : 1.02, z = small ? 1 : L.zoom[S.room] || 2.1, k = m ? z * (small ? 1.9 : 1) : base, cx = small ? .5 : .47, cy = small ? .46 : .4
 let x = m ? w * cx - w * k * m[0] / 100 : small ? 0 : w * .035, y = m ? H * cy - h * k * m[1] / 100 : small ? 0 : -h * .035
 if (m) { x = clamp(x, w - w * k - w * .1, w * .2); y = clamp(y, H - h * k - H * .1, 0) }
 house.style.transform = `translate(${x}px,${y}px) scale(${k})`
 for (const s of $$(".spot", spots)) { const q = L.marks[s.dataset.r]; s.style.left = (small ? 0 : w * .035) + w * base * q[0] / 100 + "px"; s.style.top = (small ? 0 : -h * .035) + h * base * q[1] / 100 + "px" }
}
addEventListener("resize", place)
const tagFor = { climate: k => R[k].t ? R[k].t.toFixed(0) + "°" : "", energy: k => { const w = D.filter(d => d.r === k).reduce((a, d) => a + watts(d), 0); return w ? w + " W" : "" } }
const SEC = { entry: [() => dev("lock").locked ? "Locked" : "Unlocked", "cam:door"], pool: [() => "Camera", "cam:pool"], garden: [() => "Camera", "cam:side"], dining: [() => "Closed", "cam:pool"], terrace: [() => "Closed", "cam:path"] }
tagFor.security = k => SEC[k][0]()
const drawSpots = () => put("spots", spots, () => Object.keys(R).filter(k => S.page !== "climate" || R[k].t).filter(k => S.page !== "security" || SEC[k]).map(k => {
 const tf = tagFor[S.page]
 return `<button class="spot" data-r="${k}" data-a="${S.page === "climate" ? "zone:" + k : S.page === "security" ? SEC[k][1] : "room:" + k}" ${b(e => { const t = tf && tf(k); e.classList.toggle("tag", !!t); e.classList.toggle("on", S.page === "climate" ? S.climate === k : S.page === "security" ? k === "entry" && !dev("lock").locked : R[k].l > 0); $("i", e).textContent = t || ""; e.setAttribute("aria-label", `${R[k].n}, ${t || (R[k].l ? "lights at " + R[k].l + "%" : "lights off")}`) })}><i></i><b>${R[k].n}</b></button>`
}).join(""))

/* ---------- shared pieces ---------- */
const sw = (a, on, label) => `<button class="sw" role="switch" data-a="${a}" aria-label="${label}" ${b(e => e.setAttribute("aria-checked", !!on()))}><span class="k">${ic("power")}</span><span class="l" aria-hidden="true">off</span><span class="l" aria-hidden="true">on</span></button>`
const row = d => `<div class="row" ${b(e => e.classList.toggle("on", isOn(d)))}><div class="n"><span class="ic">${ic(d.i)}</span><span><strong>${d.n}</strong>${innerWidth <= 1100 ? `<small>${tx(() => innerWidth <= 820 ? status(d) + (active(d) && watts(d) ? ", " + watts(d) + " W" : "") : active(d) ? watts(d) + " W" : d.r ? R[d.r].n : "Whole home")}</small>` : ""}</span></div><div class="st">${tx(() => status(d))}</div><div class="num rt2">${tx(() => since(d))}</div><div class="num w">${tx(() => active(d) ? watts(d) + " W" : "–")}</div><div class="c">${d.ro ? `<span class="off-t">${d.ro}</span>` : d.k === "camera" ? `<button class="link" data-a="cam:door">View</button>` : d.id === "lock" ? `<button class="pill" data-a="lock">${tx(() => d.locked ? "Unlock" : "Lock")}</button>` : d.v ? `<button class="pill" data-a="blind:${d.room}">${tx(() => R[d.room].bo ? "Close" : "Open")}</button>` : sw("dev:" + d.id, () => isOn(d), d.n)}</div></div>`
const th = `<div class="row th"><span>Device</span><span>Status</span><span class="rt2">On for</span><span class="w">Using</span><span class="c" style="justify-self:start">Control</span></div>`
const pills = () => `<div class="pills"><button class="pill" data-a="go:climate">${ic("climate")}${tx(() => R.living.t.toFixed(0) + "°C")}</button><button class="pill" data-a="go:energy">${ic("energy")}${tx(() => kw(total()) + " kW")}</button><button class="pill" data-a="go:security" ${b(e => e.classList.toggle("warn", !dev("lock").locked))}>${ic("security")}${tx(() => dev("lock").locked ? "Secure" : "Front door unlocked")}</button></div>`
const ticks = (n, fn) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, y = 14 - u * u * 6; return `<line x1="${10 + i * 280 / (n - 1)}" x2="${10 + i * 280 / (n - 1)}" y1="${y}" y2="${y - fn(i)}" stroke="currentColor" stroke-width="1.6"/>` }).join("")

/* the comfort dial. The two orange handles are the coolest and warmest the room may get. */
const C = { x: 200, y: 214, r: 172, t0: 16, t1: 30, a0: 200, a1: 340 }
const ang = t => C.a0 + (t - C.t0) / (C.t1 - C.t0) * (C.a1 - C.a0), pt = (t, r = C.r) => { const a = ang(t) * Math.PI / 180; return [C.x + r * Math.cos(a), C.y + r * Math.sin(a)] }
const arc = (a, z, r = C.r) => { const p = pt(a, r), q = pt(z, r); return `M${p.map(v => v.toFixed(1))}A${r} ${r} 0 0 1 ${q.map(v => v.toFixed(1))}` }
const wedge = (a, z) => { const o = pt(a, 158), p = pt(z, 158), q = pt(z, 108), s = pt(a, 108); return `M${o}A158 158 0 0 1 ${p}L${q}A108 108 0 0 0 ${s}Z` }
const dial = () => `<svg class="dial" viewBox="0 22 400 178" ${b(e => { const r = R[S.climate]; $(".band", e).setAttribute("d", arc(r.lo, r.hi)); $(".wed", e).setAttribute("d", wedge(r.lo, r.hi)); e.style.opacity = S.on ? 1 : .4
 for (const k of ["lo", "hi"]) { const p = pt(r[k]), l = pt(r[k], 194), g = $("." + k, e); g.setAttribute("transform", `translate(${p})`); g.setAttribute("aria-valuenow", r[k]); g.setAttribute("aria-valuetext", r[k] + " degrees"); const q = $(".v" + k, e); q.setAttribute("x", l[0]); q.setAttribute("y", l[1] + 5); q.textContent = r[k] + "°" }
 const n = pt(clamp(r.t, 16, 30), 133); $(".nowp", e).setAttribute("transform", `translate(${n})`); $(".nowt", e).textContent = Math.round(r.t) + "°" })}>
 <defs><radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="200" cy="214" r="160"><stop offset=".65" stop-color="#f28a3c" stop-opacity=".07"/><stop offset="1" stop-color="#f28a3c" stop-opacity=".34"/></radialGradient></defs>
 <path d="${arc(16, 30)}" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="1.500" stroke-dasharray="7 7"/>
 ${[16, 30].map(t => { const p = pt(t); return `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#3a3d41"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#c9c5be"/><text x="${p[0] + (t === 16 ? 15 : -15)}" y="${p[1] + 5}" text-anchor="${t === 16 ? "start" : "end"}" font-size="15" fill="#aaa59d">${t}°</text>` }).join("")}
 <path class="wed" fill="url(#wg)"/><path class="band" fill="none" stroke="#f28a3c" stroke-width="3" stroke-linecap="round"/>
 <g class="nowp"><circle r="19" fill="#f28a3c"/><text class="nowt" text-anchor="middle" y="5.500" font-size="15.500" font-weight="600" fill="#1d0e04"></text></g>
 ${["lo", "hi"].map(k => `<text class="v${k}" text-anchor="middle" font-size="16" fill="#f4f0e9"></text><g class="grab ${k}" data-h="${k}" tabindex="0" role="slider" aria-label="${k === "lo" ? "Coolest" : "Warmest"} the room may get" aria-valuemin="16" aria-valuemax="30"><circle r="26" fill="transparent"/><circle r="12" fill="#4a3426"/><circle class="h" r="7" fill="#f28a3c"/></g>`).join("")}</svg>`
const airRule = () => `<div class="air"><span>Airflow</span>${ht(() => dots(S.air, 30))}<span style="margin-left:-6px">%</span></div>
 <div class="rule" data-rule tabindex="0" role="slider" aria-label="Airflow" aria-valuemin="10" aria-valuemax="100" ${b(e => { e.setAttribute("aria-valuenow", S.air); $(".tk", e).setAttribute("transform", `translate(${-((S.air / 5) % 1) * 7},0)`) })}><svg viewBox="0 0 300 40" preserveAspectRatio="xMidYMid meet"><path d="M150 1.500l4 0-4 5.500-4-5.500z" fill="#f28a3c"/><g class="tk" opacity=".75">${ticks(41, i => i % 5 ? 5 : 9)}</g><path d="M4 11Q150 27 296 11" transform="translate(0,3)" fill="none" stroke="url(#ln)" stroke-width="1.500"/><defs><linearGradient id="ln"><stop stop-color="#f28a3c" stop-opacity="0"/><stop offset=".5" stop-color="#f28a3c"/><stop offset="1" stop-color="#f28a3c" stop-opacity="0"/></linearGradient></defs></svg><div class="pm"><button data-a="air:-5" aria-label="Less air">−</button><button data-a="air:5" aria-label="More air">+</button></div></div>`
const climateCard = () => `<section class="card wide"><h2>Climate</h2><p class="sub">${tx(() => R[S.climate].n + (S.on ? ", " + { auto: "on auto", cool: "cooling", dry: "drying", fan: "fan only" }[S.mode] : ", off"))}</p>${dial()}${airRule()}</section>`

/* power through the evening: two-hourly average, the last one live */
const HOURS = ["11 am", "1 pm", "3 pm", "5 pm", "7 pm", "9 pm"], W = [640, 510, 890, 1240, 2080, 0], USUAL = [610, 560, 850, 1330, 1960, 1980]
const colW = i => i === 5 ? total() : W[i], colTop = i => clamp(100 - colW(i) / 2600 * 78 - 12, 12, 80)
const powerCard = big => `<section class="card wide"><h2>Power</h2><p class="sub">${tx(() => `<b>${D.filter(active).length}</b>`.replace(/<\/?b>/g, "") + " things running")}</p><div class="now">${ht(() => dots(colW(S.col), 32))}<span>watts</span></div>
 <div class="cols" role="group" aria-label="Average power by time of day">${HOURS.map((h, i) => `<button data-a="col:${i}" ${b(e => { e.classList.toggle("sel", S.col === i); e.setAttribute("aria-pressed", S.col === i); const t = colTop(i) + "%"; $("i", e).style.top = t; const u = $("u", e); u.style.top = t; const p = (colW(i) / USUAL[i] - 1) * 100; u.textContent = (p >= 0 ? "+" : "−") + Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0) + "%"; e.setAttribute("aria-label", `${h}: ${colW(i)} watts, ${u.textContent} compared with usual`) })}><i></i><u></u><em>${h}</em></button>`).join("")}</div><p class="sub" style="margin-top:12px">Compared with a usual ${DAY}</p></section>`
const strands = () => { const c = 100, r = 84, a0 = -100, a1 = 5; let o = ""; for (let k = 0; k < 3; k++) { let d = ""; for (let i = 0; i <= 60; i++) { const u = i / 60, a = (a0 + (a1 - a0) * u) * Math.PI / 180, q = r + Math.sin(u * Math.PI) * 13 * Math.sin(u * Math.PI * 2 + k * 2.100); d += (i ? "L" : "M") + (c + q * Math.cos(a)).toFixed(1) + " " + (c + q * Math.sin(a)).toFixed(1) } o += `<path d="${d}" fill="none" stroke="#f0a24a" stroke-width="1.500" opacity="${1 - k * .2}"/>` } return o }
const used = () => 26 + Math.floor((now() - T0) / 36e5)
const ring = () => `<div class="ring"><svg class="r" viewBox="0 0 200 200" aria-hidden="true"><path d="${(() => { const f = a => [100 + 84 * Math.cos(a * Math.PI / 180), 100 + 84 * Math.sin(a * Math.PI / 180)]; return `M${f(5)}A84 84 0 1 1 ${f(-100)}` })()}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.200"/>${strands()}</svg><div class="mid">${ht(() => dots(used(), 44))}<span>kWh</span></div></div>`

/* ---------- pages ---------- */
const KINDS = [["all", "Everything", "devices"], ["light", "Lights", "bulb"], ["media", "TV and music", "tv"], ["door", "Blinds and doors", "blind"], ["appliance", "Appliances", "wash"], ["other", "Air, garden, camera", "air"]]
const inKind = (d, k) => k === "all" || d.k === k || (k === "other" && ["climate", "garden", "camera"].includes(d.k))
const SCENES = { Evening: ["sun", { living: 72, kitchen: 64, dining: 80, office: 0, entry: 60, bedroom: 55, kids: 30, lounge: 0, bathroom: 0, terrace: 70, pool: 60, garden: 85 }], Dinner: ["cup", { living: 25, kitchen: 45, dining: 90, office: 0, entry: 60, bedroom: 0, kids: 0, lounge: 0, bathroom: 0, terrace: 90, pool: 80, garden: 85 }], Film: ["film", { living: 12, kitchen: 10, dining: 0, office: 0, entry: 30, bedroom: 0, kids: 0, lounge: 0, bathroom: 0, terrace: 0, pool: 0, garden: 40 }], "Good night": ["moon", { living: 0, kitchen: 0, dining: 0, office: 0, entry: 25, bedroom: 20, kids: 8, lounge: 0, bathroom: 0, terrace: 0, pool: 0, garden: 30 }], "All on": ["bulb", Object.fromEntries(Object.keys(R).map(k => [k, 100]))] }
const scenes = () => `<div class="scenes" role="group" aria-label="Scenes">${Object.entries(SCENES).map(([k, v]) => `<button class="pill" data-a="scene:${k}" ${b(e => { e.classList.toggle("on", S.scene === k); e.setAttribute("aria-pressed", S.scene === k) })}>${ic(v[0])}${k}</button>`).join("")}<button class="pill" data-a="off">${ic("power")}Lights off</button></div>`
const TOP = ["tv", "l-living", "l-dining", "ac", "kspk", "l-garden"]
const PAGE = {
 home: { l: () => climateCard() + `<button class="card" data-a="go:energy"><h2>Energy</h2><p class="sub">Used today</p>${ring()}</button><button class="card" data-a="go:devices"><h2>Devices</h2><p class="sub">${tx(() => D.filter(active).length + " of " + D.length + " on now")}</p><div class="mid count">${dots(D.length, 44)}<svg class="t" viewBox="0 0 300 26" preserveAspectRatio="xMidYMid meet" ${b(e => { const n = D.filter(active).length; $$("line", e).forEach((l, i) => { l.setAttribute("stroke", i < n ? "#f28a3c" : "rgba(255,255,255,.4)"); l.setAttribute("stroke-width", i < n ? 2.600 : 1.600) }) })}>${ticks(24, i => 9)}<path d="M4 15Q150 31 296 15" fill="none" stroke="rgba(242,138,60,.55)"/></svg></div></button>` + powerCard(),
  r: () => `<div class="head"><h1>Around the house</h1>${pills()}</div>${scenes()}<div class="bar"><div>What’s on <span>${tx(() => D.filter(active).length + " devices")}</span></div><button class="link" data-a="go:devices">See all ${D.length}</button></div><div class="tb">${th}${TOP.map(i => row(dev(i))).join("")}</div>` },
 devices: { l: () => KINDS.map(([k, n, i]) => `<button class="card kind" data-a="kind:${k}" ${b(e => e.setAttribute("aria-pressed", S.kind === k))}><span class="ic">${ic(i)}${ht(() => dots(D.filter(d => inKind(d, k)).length, 26))}</span><span><h2>${n}</h2><p class="sub">${tx(() => { const n = D.filter(d => inKind(d, k) && (k === "door" ? isOn(d) : active(d))).length; return k === "door" ? (n ? n + " open" : "All closed") : n ? n + " on now" : "All off" })}</p></span></button>`).join(""),
  r: () => `<div class="head"><h1>${KINDS.find(k => k[0] === S.kind)[1]}</h1>${pills()}</div><div class="tb" style="padding-top:12px">${th}${D.filter(d => inKind(d, S.kind)).sort((x, y) => active(y) - active(x)).map(row).join("")}</div>` },
 climate: { l: () => climateCard() + `<section class="card wide"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><div><h2>Air conditioning</h2><p class="sub">${tx(() => S.on ? status(dev("ac")) + ", " + watts(dev("ac")) + " W" : "Off")}</p></div>${sw("dev:ac", () => S.on, "Air conditioning")}</div><div class="seg" role="group" aria-label="Mode">${[["auto", "Auto"], ["cool", "Cool"], ["dry", "Dry"], ["fan", "Fan"]].map(([k, n]) => `<button data-a="mode:${k}" ${b(e => e.setAttribute("aria-pressed", S.on && S.mode === k))}>${n}</button>`).join("")}</div></section><section class="card"><h2>Outside</h2><p class="sub">Clear night</p><div class="mid count" style="height:96px"><div>${dots(19, 44)}<span class="unit">°C</span></div></div></section><section class="card"><h2>Humidity</h2><p class="sub">Comfortable</p><div class="mid count" style="height:96px"><div>${dots(52, 44)}<span class="unit">%</span></div></div></section>`,
  r: () => `<div class="head"><h1>Rooms</h1>${pills()}</div><div class="tb" style="padding-top:8px">${Object.keys(R).filter(k => R[k].t).map(k => `<div class="use" style="grid-template-columns:minmax(0,1fr) auto auto;min-height:72px"><button class="press" data-a="zone:${k}" style="min-height:44px"><span>${R[k].n}</span><small class="sub" style="display:block;margin:0">${tx(() => `${R[k].t.toFixed(1)}° now`)}</small></button><span class="step"><button data-a="warm:${k}:-1" aria-label="${R[k].n} cooler">−</button><output>${tx(() => R[k].lo + "–" + R[k].hi + "°")}</output><button data-a="warm:${k}:1" aria-label="${R[k].n} warmer">+</button></span></div>`).join("")}</div>` },
 energy: { l: () => `<section class="card wide"><h2>Right now</h2><p class="sub">${tx(() => "The battery is running the house")}</p><div class="flow"><div>${ic("sun")}<strong>0 kW</strong><small>Solar</small></div><div>${ic("batt")}<strong>${tx(() => kw(total()) + " kW")}</strong><small>${tx(() => "Battery, " + batt() + "%")}</small></div><div>${ic("grid")}<strong>0 kW</strong><small>Grid</small></div></div></section>` + powerCard() + `<section class="card"><h2>Used</h2><p class="sub">Today</p>${ring()}</section><section class="card"><h2>Solar made</h2><p class="sub">Today</p><div class="ring"><div class="mid">${dots(34, 44)}<span>kWh</span></div></div></section>`,
  r: () => { const G2 = { "Air conditioning": () => watts(dev("ac")), Lights: () => D.filter(d => d.k === "light").reduce((a, d) => a + watts(d), 0), "TV and music": () => D.filter(d => d.k === "media").reduce((a, d) => a + watts(d), 0), Appliances: () => D.filter(d => d.k === "appliance").reduce((a, d) => a + watts(d), 0), "Always on": () => BASE + 6 }
   return `<div class="head"><h1>Where it’s going</h1>${pills()}</div><div class="tb" style="padding-top:8px">${Object.entries(G2).map(([n, f]) => `<div class="use"><span>${n}</span><span class="tr"><i ${b(e => e.style.transform = `scaleX(${Math.min(1, f() / 1100)})`)}></i></span><span class="num">${tx(() => f() + " W")}</span></div>`).join("")}</div><p class="sub" style="pointer-events:auto;margin-top:16px;font-size:16px">The battery should last until about ${tx(() => { const h = batt() / 100 * 13.5 * 1000 / Math.max(300, total() * .55); const t = new Date(now() + h * 36e5), H = t.getHours(); return h > 9 ? "sunrise" : (H % 12 || 12) + (H < 12 ? " am" : " pm") })} at tonight’s pace.</p>` } },
 security: { l: () => `<section class="card wide"><div class="shield" ${b(e => e.classList.toggle("on", S.alarm !== "disarmed"))}><i>${ic("security")}</i><div><h2>${tx(() => ({ disarmed: "Alarm is off", home: "On, with you home", away: "On, nobody home" })[S.alarm])}</h2><p class="sub">${tx(() => dev("lock").locked ? "Doors and windows closed" : "The front door is unlocked")}</p></div></div><div class="seg" role="group" aria-label="Alarm">${[["disarmed", "Off"], ["home", "Home"], ["away", "Away"]].map(([k, n]) => `<button data-a="alarm:${k}" ${b(e => { e.setAttribute("aria-pressed", S.alarm === k); e.classList.toggle("hot", k !== "disarmed") })}>${n}</button>`).join("")}</div><div id="pad"></div></section>
  <section class="card wide"><div class="li"><span>${ic("lock")}<span>Front door<small class="sub" style="display:block;margin:0">${tx(() => dev("lock").locked ? "Locked" : "Unlocked")}</small></span></span><button class="pill" data-a="lock">${tx(() => dev("lock").locked ? "Unlock" : "Lock")}</button></div>${["Pool doors", "Terrace doors", "Windows"].map(n => `<div class="li"><span>${ic("door")}${n}</span><span class="sub">Closed</span></div>`).join("")}</section>`,
  r: () => `<div class="head"><h1>Cameras</h1>${pills()}</div><div class="cams">${Object.entries(CAMS).map(([k, n]) => `<button class="cam" data-a="cam:${k}" aria-label="Open the ${n} camera"><img src="img/cam-${k}.webp" alt="" loading="lazy"><span>${n}<small class="num">${tx(clock)}</small></span></button>`).join("")}</div>` }
}
const CAMS = { door: "Front door", pool: "Pool", path: "Front garden", side: "Side path" }
const clock = () => { const d = new Date(now()), h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}` }
const batt = () => 78

/* ---------- the room that has been opened ---------- */
const drawRoom = () => { const k = S.room, r = R[k]; if (!r) return
 put("room", $("#room"), () => `<div class="card"><div class="rt"><div><h2>${r.n}</h2><p class="sub">${tx(() => { const w = D.filter(d => d.r === k).reduce((a, d) => a + watts(d), 0); return w ? "Using " + w + " W" : "Nothing on" })}</p></div><button class="x" data-a="back" aria-label="Back to the whole house">${ic("x")}</button></div>
 <div class="dim" data-dim="${k}" tabindex="0" role="slider" aria-label="${r.n} brightness" aria-valuemin="0" aria-valuemax="100" ${b(e => { e.style.setProperty("--v", r.l / 100); e.setAttribute("aria-valuenow", r.l); $$("output", e).forEach(o => o.textContent = r.l ? r.l + "%" : "Off") })}><div class="f"></div>${["", " d"].map(c => `<div class="t${c}"${c ? ' aria-hidden="true"' : ""}><span>${ic("bulb")}Lights</span><output></output></div>`).join("")}</div>
 ${r.t ? `<div class="rl"><span>${ic("climate")}${tx(() => r.t.toFixed(1) + "° now")}</span><span class="step"><button data-a="warm:${k}:-1" aria-label="Cooler">−</button><output>${tx(() => r.lo + "–" + r.hi + "°")}</output><button data-a="warm:${k}:1" aria-label="Warmer">+</button></span></div>` : ""}
 ${r.b ? `<div class="rl"><span>${ic("blind")}${tx(() => "Blinds " + (r.bo ? "open" : "closed"))}</span><button class="pill" data-a="blind:${k}">${tx(() => r.bo ? "Close" : "Open")}</button></div>` : ""}
 ${D.filter(d => d.r === k && d.k === "media").map(d => `<div class="rl"><span>${ic(d.i)}${d.n.replace(r.n + " ", "")}</span>${sw("dev:" + d.id, () => isOn(d), d.n)}</div>`).join("")}
 ${k === "entry" ? `<div class="rl"><span>${ic("lock")}${tx(() => status(dev("lock")))}</span><button class="pill" data-a="lock">${tx(() => dev("lock").locked ? "Unlock" : "Lock")}</button></div>` : ""}</div>`) }

/* ---------- actions ---------- */
const NAV = [["home", "Home"], ["devices", "Devices"], ["climate", "Climate"], ["energy", "Energy"], ["security", "Security"]]
const draw = () => {
 app.className = "page-" + S.page + (S.room ? " zoomed" : ""); $("main").classList.toggle("stack", S.page === "home" || S.page === "devices")
 put("nav", $("nav"), () => NAV.map(([k, n]) => `<button data-a="go:${k}" ${S.page === k ? 'aria-current="page"' : ""}>${ic(k)}${n}</button>`).join(""))
 put("left", $("#left"), PAGE[S.page].l); put("low", $("#low"), PAGE[S.page].r); drawSpots(); place()
}
act.go = p => { if (p === S.page && !S.room) { scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); return } S.page = p; S.room = ""; S.pin = ""; S.armAs = ""; pop(""); draw(); scrollTo(0, 0) }
act.room = k => { S.room = k; drawRoom(); app.classList.add("zoomed"); place(); if (innerWidth > 820) scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); $("#room .x").focus({ preventScroll: true }) }
act.back = () => { const k = S.room; S.room = ""; app.classList.remove("zoomed"); place(); const s = $(`.spot[data-r="${k}"]`); s && s.focus({ preventScroll: true }) }
const set = (k, v) => { v = clamp(Math.round(v), 0, 100); if (!R[k].l && v) dev("l-" + k).since = now(); if (R[k].l) R[k].was = R[k].l; R[k].l = v; S.scene = "" }
act.dev = id => { const d = dev(id); if (d.k === "light") set(d.r, R[d.r].l ? 0 : R[d.r].was || 70); else if (id === "ac") { S.on = !S.on; d.since = now() } else { d.on = d.on ? 0 : 1; d.since = now() } sync() }
act.blind = k => { R[k].bo = R[k].bo ? 0 : 1; sync(); say(`${R[k].n} blinds ${R[k].bo ? "opening" : "closing"}`) }
act.lock = () => { const d = dev("lock"); d.locked = d.locked ? 0 : 1; sync(); say(d.locked ? "Front door locked" : "Front door unlocked") }
act.scene = k => { for (const r in SCENES[k][1]) set(r, SCENES[k][1][r]); if (k === "Film") { dev("tv").on = 1; dev("kspk").on = 0 } if (k === "Good night") { dev("tv").on = 0; dev("kspk").on = 0; dev("lspk").on = 0; dev("lock").locked = 1; R.living.bo = R.bedroom.bo = 0 } S.scene = k; sync(); say(k === "Good night" ? "Good night. Lights down and front door locked" : k + " set") }
act.off = () => { for (const k in R) set(k, 0); sync(); say("All lights off") }
act.col = i => { S.col = +i; sync() }
act.kind = k => { S.kind = k; sync("left"); put("low", $("#low"), PAGE.devices.r) }
act.air = d => { S.air = clamp(S.air + +d, 10, 100); sync() }
act.mode = m => { S.on = true; S.mode = m; sync() }
act.zone = k => { S.climate = k; sync() }
act.warm = (k, d) => { const r = R[k]; d = +d; if (r.lo + d < 16 || r.hi + d > 30) return; r.lo += d; r.hi += d; sync() }
act.cam = k => { const v = $("#view"); v.innerHTML = `<button class="x" data-a="shut" aria-label="Close">${ic("x")}</button><div class="cam"><img src="img/cam-${k}.webp" alt="${CAMS[k]} at night"><span>${CAMS[k]}<small>${clock()}</small></span></div>`; v.showModal() }
act.shut = () => $("#view").close()
$("#view").addEventListener("click", e => { if (e.target.id === "view") act.shut() })
const pad = () => { $("#pad").innerHTML = S.armAs ? `<p class="sub" style="margin-top:18px;text-align:center">Enter your PIN to turn it off. Any four digits work here.</p><div class="pin" role="status" aria-label="${S.pin.length} of 4 digits">${[0, 1, 2, 3].map(i => `<i class="${i < S.pin.length ? "f" : ""}"></i>`).join("")}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="key:${n}">${n}</button>`).join("")}<span></span><button data-a="key:0">0</button><button data-a="key:x" aria-label="Cancel" style="font-size:16px">Cancel</button></div>` : "" }
act.alarm = k => { if (k === S.alarm) return; if (S.alarm !== "disarmed" && k === "disarmed") { S.armAs = "off"; S.pin = ""; pad(); return } S.alarm = k; S.armAs = ""; pad(); sync(); say(k === "home" ? "Alarm on, with you home" : "Alarm on, nobody home") }
act.key = n => { if (n === "x") { S.armAs = ""; pad(); return } S.pin += n; pad(); const q = $(`[data-a="key:${n}"]`); q && q.focus({ preventScroll: true }); if (S.pin.length > 3) setTimeout(() => { S.alarm = "disarmed"; S.armAs = ""; S.pin = ""; $("#pad") && pad(); sync(); say("Alarm is off") }, 260) }

/* pop-ups from the top bar */
const pop = w => { const p = $("#pop"), was = p.dataset.w; p.classList.toggle("open", !!w && was !== w); p.dataset.w = was === w ? "" : w; $$(".tools button").forEach(t => t.setAttribute("aria-expanded", p.dataset.w === t.dataset.a.split(":")[1])) }
const li = (i, n, s) => `<div class="li"><span>${ic(i)}<span>${n}<small class="sub" style="display:block;margin:0">${s}</small></span></span></div>`
act.pop = w => { const same = $("#pop").dataset.w === w; pop(w); if (same) return
 put("pop", $("#pop"), () => `<div class="card">${w === "ask" ? `<h2>Ask your home</h2><form><label class="sr" for="q">What would you like?</label><input id="q" autocomplete="off" placeholder="Turn off the kitchen"><button aria-label="Send">${ic("send")}</button></form><div class="pills">${["Dim the living room", "Is the front door locked?", "Good night"].map(q => `<button class="pill" data-a="q:${q}">${q}</button>`).join("")}</div><p class="ans" role="status"></p>` : w === "bell" ? `<h2>Tonight</h2>${li("wash", "Washing machine finished", "8:46 pm")}${li("person", "Sam arrived home", "6:32 pm")}${li("cam", "Parcel at the front door", "4:15 pm")}` : `<h2>Who’s home</h2>${li("person", "Alex", "Home since 5:50 pm")}${li("person", "Sam", "Home since 6:32 pm")}`}</div>`)
 if (w === "bell") $(".round .dot")?.remove()
 if (w === "ask") { $("#pop form").onsubmit = e => { e.preventDefault(); ask($("#q").value) }; setTimeout(() => $("#q")?.focus(), 60) } }
act.q = q => { $("#q").value = q; ask(q) }
const ask = raw => { const q = raw.toLowerCase().replace(/’/g, "'"), out = m => { $(".ans").textContent = m; sync() }; if (!q.trim()) return
 const keys = Object.keys(R).filter(k => q.includes(k === "kids" ? "kid" : k)), off = /\boff\b/.test(q), pc = q.match(/(\d+)\s*(%|per ?cent)/)
 if (/good ?night/.test(q)) { act.scene("Good night"); return out("Lights down and the front door is locked.") }
 if (/lock/.test(q)) return out(dev("lock").locked ? "Yes, the front door is locked." : "No, the front door is unlocked.")
 if (/temperature|warm|cold|hot/.test(q) && !keys.length) return out(`It’s ${R.living.t.toFixed(0)}° in the living room and 19° outside.`)
 if (/(all|every).*(light|thing)|lights off/.test(q) && !keys.length) { if (off) { act.off(); return out("All the lights are off.") } act.scene("All on"); return out("All the lights are on.") }
 if (keys.length) { const k = keys[0], v = off ? 0 : pc ? +pc[1] : /\bdim\b|\blow\b/.test(q) ? 25 : /bright|full/.test(q) ? 100 : 80; set(k, v); return out(v ? `${R[k].n} lights are at ${v}%.` : `${R[k].n} lights are off.`) }
 out("This demo understands lights by room, good night, the temperature and the front door.") }

/* ---------- dragging ---------- */
const drag = (sel, start) => document.addEventListener("pointerdown", e => { const t = e.target.closest(sel); if (!t || e.button || e.target.closest("[data-a]")) return; const mv = start(t, e); if (!mv) return; t.setPointerCapture(e.pointerId); const up = () => { t.removeEventListener("pointermove", mv); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); drop(false) }; t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up) })
drag("[data-dim]", (t, e) => { const k = t.dataset.dim, w = t.clientWidth, x0 = e.clientX, v0 = R[k].l; let moved = false, r = t.getBoundingClientRect()
 const tap = () => { if (!moved) { set(k, (x0 - r.left) / w * 100); sync() } t.removeEventListener("pointerup", tap) }; t.addEventListener("pointerup", tap)
 return m => { const dx = m.clientX - x0; if (!moved && Math.abs(dx) < 4) return; moved = true; drop(true); set(k, v0 + dx / w * 100); sync() } })
drag("[data-h]", (t, e) => { const k = t.dataset.h, svg = t.closest("svg"); e.preventDefault(); return m => { const q = new DOMPoint(m.clientX, m.clientY).matrixTransform(svg.getScreenCTM().inverse()); let a = Math.atan2(q.y - C.y, q.x - C.x) * 180 / Math.PI; if (a < 0) a += 360; if (a < 90) a = 360; tempTo(k, Math.round(C.t0 + (a - C.a0) / (C.a1 - C.a0) * (C.t1 - C.t0))) } })
const tempTo = (k, v) => { const r = R[S.climate]; v = k === "lo" ? clamp(v, 16, r.hi - 2) : clamp(v, r.lo + 2, 30); if (v !== r[k]) { r[k] = v; sync() } }
drag("[data-rule]", (t, e) => { const x0 = e.clientX, v0 = S.air; return m => { const v = clamp(Math.round(v0 - (m.clientX - x0) / 3), 10, 100); if (v !== S.air) { S.air = v; sync() } } })
document.addEventListener("keydown", e => { if (e.key === "Escape") { if ($("#pop").dataset.w) pop(""); else if (S.room && !$("#view").open) act.back() }
 const st = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key], t = e.target; if (!st || !t.dataset) return
 if (t.dataset.dim) { set(t.dataset.dim, R[t.dataset.dim].l + st * 5); sync() } else if (t.dataset.h) tempTo(t.dataset.h, R[S.climate][t.dataset.h] + st); else if (t.dataset.rule != null) act.air(st * 5); else return; e.preventDefault() })

/* ---------- on the website, all the dashboards share one household ---------- */
const MAP = { living: ["living_room_downlights", "living_room_lamp", "living_room_tv_light_strip"], kitchen: ["kitchen_downlights", "kitchen_pendant"], dining: ["dining_room_downlights"], bedroom: ["bedroom_downlights", "bedroom_wall_light"], office: ["office_downlights", "office_desk_light"], entry: ["hallway_entry_light"], terrace: ["outside_porch_wall_lights"] }
const framed = (() => { try { return parent !== window } catch (e) { return true } })(); let sent = "", ready = false
const tell = () => { if (!framed || !ready) return; const l = {}; for (const k in MAP) for (const n of MAP[k]) l[n] = [R[k].l ? 1 : 0, R[k].l || R[k].was || 70]; const m = JSON.stringify({ l, a: { disarmed: "disarmed", home: "armed_night", away: "armed_away" }[S.alarm], t: R.living.hi }); if (m !== sent) { sent = m; try { parent.postMessage({ hsh: "home", state: JSON.parse(m) }, "*") } catch (e) {} } }
if (framed) addEventListener("message", e => { const d = e.data; if (e.source !== parent || !d || d.hsh !== "set" || !d.state) return
 for (const k in MAP) { const q = MAP[k].map(n => (d.state.l || {})[n]).filter(Boolean); if (!q.length) continue; const v = Math.max(...q.map(x => x[0] ? +x[1] || 0 : 0)); if (Math.abs(v - R[k].l) > 1) set(k, v) }
 if (d.state.a) S.alarm = d.state.a === "disarmed" ? "disarmed" : d.state.a === "armed_away" ? "away" : "home"
 if (d.state.t >= 17 && d.state.t <= 28) { R.living.hi = d.state.t; R.living.lo = Math.min(R.living.lo, R.living.hi - 2) } sync() })

/* ---------- start ---------- */
$(".tools").innerHTML = `<button class="round press" data-a="pop:ask" aria-label="Ask your home">${ic("ask")}</button><button class="round press" data-a="pop:bell" aria-label="Notifications">${ic("bell")}<span class="dot"></span></button><button class="round me press" data-a="pop:who" aria-label="Who’s home">A</button>`
$(".hello").innerHTML = `<small>${DAY}, <span data-clock></span></small><h1>Good evening, Alex</h1>`
if (PAGE[P.get("page")]) S.page = P.get("page")
if (framed) try { parent.postMessage({ hsh: "loading" }, "*") } catch (e) {}
draw(); paint(); if (R[P.get("room")]) act.room(P.get("room"))
new ResizeObserver(place).observe(stage)
let wasSmall = innerWidth <= 1100; addEventListener("resize", () => { const s = innerWidth <= 1100; if (s !== wasSmall) { wasSmall = s; draw() } })
const tick = () => { $("[data-clock]").textContent = clock() }; tick()
setInterval(() => { if (!document.hidden) { tick(); for (const x of B) if (x.el && x.zone !== "spots") x.fn(x.el) } }, 1000)
Promise.all($$("img", house).map(i => i.decode().catch(() => {}))).then(() => { ready = true; tell(); if (framed) try { parent.postMessage({ hsh: "drawn" }, "*") } catch (e) {} })
window.__night = { S, R, D, act, set, sync }
})()
