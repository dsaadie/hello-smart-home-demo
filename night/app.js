/* Night House: a demo dashboard for a made-up household. Nothing here is connected to a real home. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), Q = new URLSearchParams(location.search), L = window.LAYERS
const still = matchMedia("(prefers-reduced-motion:reduce)").matches, small = () => innerWidth <= 820
const I = {
 home: '<path d="M4 10.2 12 4l8 6.2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 15.5c1.8 1.4 4.200 1.4 6 0"/>', devices: '<rect x="3" y="4" width="13" height="10" rx="2"/><path d="M8 18h4M10 14v4"/><rect x="17" y="9" width="4.500" height="11" rx="1.500"/>',
 climate: '<path d="M14 14.500V5a2 2 0 0 0-4 0v9.500a4 4 0 1 0 4 0M12 9v8"/>', energy: '<path d="M13 3 5.500 13.500H12L11 21l7.500-10.500H12z"/>', security: '<path d="M12 3.500 5 6v5.500c0 4.300 2.900 7.300 7 9 4.100-1.700 7-4.700 7-9V6zM12 10v4"/>',
 power: '<path d="M12 4v7M7.500 7.200a7 7 0 1 0 9 0"/>', bulb: '<path d="M9 17.500h6M10 20.500h4M9.500 17.500c0-2-3-3.400-3-7a5.500 5.500 0 0 1 11 0c0 3.600-3 5-3 7"/>', tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.500 20.500h7"/>',
 music: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', air: '<path d="M3 8.500h10.500a2.500 2.500 0 1 0-2.400-3.300M3 12.500h15a2.700 2.700 0 1 1-2.600 3.500M3 16.500h7a2.200 2.200 0 1 1-2.100 2.900"/>',
 wash: '<rect x="4" y="3" width="16" height="18" rx="2.500"/><circle cx="12" cy="13.500" r="4.500"/><path d="M7.500 6.500h.01M11 6.500h.01"/>', dish: '<rect x="4" y="3" width="16" height="18" rx="2.500"/><path d="M4 8h16M8 5.500h.01M9 17v-5M12 17v-5M15 17v-5"/>', robot: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="9" r="2.200"/><path d="M6 16.500h12"/>',
 blind: '<path d="M4 4h16M5.500 4v11h13V4M5.500 8h13M5.500 11.500h13M12 15v4"/>', door: '<path d="M6 21V4.500A1.500 1.500 0 0 1 7.500 3h9A1.500 1.500 0 0 1 18 4.500V21M3.500 21h17M14.500 12h.01"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>', unlock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 7.700-1.500M12 14.500v2"/>',
 cam: '<rect x="3" y="7" width="13" height="10" rx="2.500"/><path d="m16 11 5-3v8l-5-3"/>', drop: '<path d="M12 3.500s6 6 6 10.500a6 6 0 0 1-12 0c0-4.500 6-10.500 6-10.500z"/>', ask: '<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4.500 19.500 6 15.300a7.500 7.500 0 1 1 14-3.800zM9.500 10h5M9.500 13h3"/>', bell: '<path d="M6.500 10a5.500 5.500 0 0 1 11 0c0 5 2 6 2 6.500h-15c0-.500 2-1.500 2-6.500M10 19.500a2.200 2.200 0 0 0 4 0"/>',
 x: '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100"/>', batt: '<rect x="3" y="7.500" width="16" height="9" rx="2.500"/><path d="M21.500 11v2M6.500 10.500v3M10 10.500v3M13.500 10.500v3"/>', grid: '<path d="M8 21 10.500 3h3L16 21M6 8h12M5 12.500h14M9.500 12.500l5.300 6M14.500 12.500l-5.300 6"/>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', film: '<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><path d="M8 5v14M16 5v14M3.500 12h17"/>', cup: '<path d="M5 5v5a3 3 0 0 0 6 0V5M8 13v7M16 20v-6h-2.500c0-5 1-8 2.500-9z"/>', send: '<path d="M5 12h13M12.500 6l6 6-6 6"/>', person: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.500-4 3-6 7-6s6.500 2 7 6"/>',
 left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>', rooms: '<rect x="4" y="4" width="7" height="9" rx="2"/><rect x="13" y="4" width="7" height="5" rx="2"/><rect x="4" y="15" width="7" height="5" rx="2"/><rect x="13" y="11" width="7" height="9" rx="2"/>', play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3"/>', next: '<path d="M6 6v12l8.500-6zM18 6v12" fill="currentColor"/>', dusk: '<path d="M7 15a5 5 0 0 1 10 0M3 15h2M19 15h2M5.600 8.600 7 10M18.400 8.600 17 10M12 5v2M5 19h14"/>', away: '<path d="M10 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12h-9"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', check: '<path d="m5.500 12.500 4.500 4.500 8.500-10"/>', frame: '<rect x="3.500" y="5" width="17" height="12" rx="2.500"/><path d="M9 20.500h6"/>', fan: '<circle cx="12" cy="12" r="1.800"/><path d="M12 10.200C10 7 11 3.500 13.500 3.500S16 8 13.700 11M13.600 12.900c3.800.100 6.200 2.900 5 5s-5.200.400-6.600-2.700M10.500 13c-1.800 3.300-5.400 4.100-6.600 2s2-5 5.600-4"/>'
}
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`
const G = {
 0: [11, "M5.5 1C9 1 10 4.500 10 8s-1 7-4.500 7S1 11.500 1 8 2 1 5.500 1z"], 1: [6, "M1 4 4.500 1V15"], 2: [11, "M1 4.500C1 2.300 2.800 1 5.300 1 8 1 9.700 2.500 9.700 4.800 9.700 8.500 1 10.500 1 15H10"], 3: [11, "M1.300 3.500C2 1.800 3.500 1 5.400 1 8 1 9.500 2.400 9.500 4.300 9.500 6.400 8 7.500 5 7.500 8.300 7.500 10 9 10 11.200 10 13.500 8.200 15 5.400 15 3.200 15 1.500 14 1 12.200"], 4: [12, "M8.500 15V1L1 11H11"],
 5: [11, "M9.300 1H2.500L1.800 7.300C2.700 6.500 4 6 5.500 6 8.300 6 10 7.900 10 10.400 10 13.200 8.100 15 5.300 15 3 15 1.500 14 1 12.500"], 6: [11, "M8.800 2.300C8 1.400 6.900 1 5.800 1 2.500 1 1 4.500 1 9 1 13 2.800 15 5.500 15 8.200 15 10 13.200 10 10.600 10 8 8.300 6.300 5.700 6.300 3.500 6.300 1.500 7.500 1 9.500"], 7: [10, "M1 1H9.500L4 15"], 8: [11, "M5.500 7.500C3.200 7.500 1.700 6.200 1.700 4.200S3.200 1 5.500 1 9.300 2.300 9.300 4.200 7.800 7.500 5.500 7.500 1 8.900 1 11.300 2.800 15 5.500 15 10 13.700 10 11.300 8.200 7.500 5.500 7.500z"],
 9: [11, "M2.200 13.700C3 14.600 4.100 15 5.200 15 8.500 15 10 11.500 10 7 10 3 8.200 1 5.500 1 2.800 1 1 2.800 1 5.400 1 8 2.700 9.700 5.300 9.700 7.500 9.700 9.500 8.500 10 6.500"], ".": [3, "M1.500 15h.01"], ",": [3, "M1.500 15h.01"]
}
const dots = (v, h = 44) => { let x = 0, p = ""; for (const c of String(v)) { const g = G[c]; if (!g) continue; p += `<path transform="translate(${x})" d="${g[1]}"/>`; x += g[0] + 2.200 } return `<svg class="dots" style="--h:${h}px" viewBox="0 0 ${Math.max(1, x - 2.200)} 16" stroke-width="1.150" stroke-dasharray="0 1.780" role="img" aria-label="${v}">${p}</svg>` }

/* ---------- the household ---------- */
const lt = (id, n, layer, l, w) => ({ id, n, layer, l, w, was: l || 70 })
const R = {
 living: { n: "Living room", f: "down", t: 23.1, lo: 21, hi: 24, blind: 0, tone: 0, x: [lt("living-d", "Downlights", "living-d", 60, 32), lt("living-a", "Lamp and shelf", "living", 85, 14)] },
 kitchen: { n: "Kitchen", f: "down", t: 23.4, lo: 21, hi: 24, tone: 0, x: [lt("kitchen-d", "Downlights", "kitchen-d", 45, 36), lt("kitchen-a", "Pendants and bench", "kitchen", 80, 22)] },
 dining: { n: "Dining room", f: "down", t: 23.2, lo: 21, hi: 24, tone: 0, x: [lt("dining-d", "Downlights", "dining-d", 50, 26), lt("dining-a", "Table pendant", "dining", 85, 12)] },
 office: { n: "Office", f: "down", t: 22.6, lo: 20, hi: 25, blind: 0, tone: 1, x: [lt("office", "Office lights", "office", 0, 24)] },
 entry: { n: "Front door", f: "down", tone: 0, x: [lt("entry", "Porch lights", "entry", 60, 14)] },
 bedroom: { n: "Main bedroom", f: "up", t: 22.2, lo: 19, hi: 23, blind: 0, tone: 0, x: [lt("bedroom-d", "Downlights", "bedroom-d", 25, 28), lt("bedroom-a", "Bedside lamps", "bedroom", 80, 10)] },
 kids: { n: "Kids’ room", f: "up", t: 22.4, lo: 20, hi: 23, blind: 0, tone: 0, x: [lt("kids-d", "Downlights", "kids-d", 0, 20), lt("kids-a", "Night light", "kids", 70, 6)] },
 lounge: { n: "Upstairs lounge", f: "up", t: 22.8, lo: 20, hi: 25, tone: 0, x: [lt("lounge-d", "Downlights", "lounge-d", 0, 22), lt("lounge-a", "Floor lamp", "lounge", 0, 9)] },
 bathroom: { n: "Bathroom", f: "up", t: 23.0, lo: 21, hi: 25, tone: 1, x: [lt("bathroom", "Bathroom lights", "bathroom", 0, 40)] },
 terrace: { n: "Terrace", f: "out", tone: 0, x: [lt("terrace", "Lanterns", "terrace", 70, 18)] }, pool: { n: "Pool", f: "out", tone: 0, x: [lt("pool", "Pool light", "pool", 65, 45)] }, garden: { n: "Garden", f: "out", tone: 0, x: [lt("garden", "Garden lights", "garden", 85, 62)] }
}
const LIGHTS = Object.values(R).flatMap(r => r.x), light = id => LIGHTS.find(l => l.id === id)
const ORDER = Object.keys(R), FLOORS = [["all", "All"], ["down", "Downstairs"], ["up", "Upstairs"], ["out", "Outside"]]
/* the time of day the demo shows; a real home follows its own sky */
const WHEN = {
 day: { n: "Day", i: "sun", h: 13, m: 5, hi: "Good afternoon", out: 27, sky: "Sunny", solar: 5.2, batt: 82 },
 sunset: { n: "Sunset", i: "dusk", h: 20, m: 6, hi: "Good evening", out: 22, sky: "Clear", solar: .2, batt: 96 },
 night: { n: "Night", i: "moon", h: 21, m: 12, hi: "Good evening", out: 19, sky: "Clear", solar: 0, batt: 92 }
}
const S = { page: "home", room: "", when: "night", zone: "living", mode: "auto", ac: true, fan: "auto", scene: "Evening", floor: "all", view: "rooms", kind: "all", alarm: "off", pin: "", pad: 0, col: 5, seen: 0, hint: 1, locked: 1, sleep: true, vol: 35, skip: {} }
let W0 = Date.now()
const now = () => { const w = WHEN[S.when], d = new Date(); d.setHours(w.h, w.m, 0, 0); return new Date(d.getTime() + Date.now() - W0) }
const DAY = new Date().toLocaleDateString("en-AU", { weekday: "long" }), hm = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`, clock = () => { const d = now(); return hm(d.getHours(), d.getMinutes()) }
const D = [
 { id: "tv", n: "TV", r: "living", k: "media", i: "tv", on: 1, w: 118, s: "Streaming", since: "7:58 pm" }, { id: "music", n: "Kitchen speaker", r: "kitchen", k: "media", i: "music", on: 1, w: 9, s: "Playing", since: "8:31 pm" }, { id: "lspk", n: "Lounge speakers", r: "lounge", k: "media", i: "music", on: 0, w: 32, s: "Playing" },
 { id: "dish", n: "Dishwasher", r: "kitchen", k: "appliance", i: "dish", on: 1, w: 410, s: "25 min left", ro: 1, since: "8:07 pm" }, { id: "wash", n: "Washing machine", k: "appliance", i: "wash", on: 0, w: 0, os: "Finished 8:46 pm", ro: 1 }, { id: "robot", n: "Robot vacuum", k: "appliance", i: "robot", on: 0, w: 4, s: "Cleaning", os: "On its dock" },
 { id: "water", n: "Garden watering", r: "garden", k: "outside", i: "drop", on: 0, w: 8, s: "Watering", os: "Next at 5:30 am" }
]
const dev = id => D.find(d => d.id === id), lvl = r => r.x.some(l => l.l) ? Math.round(r.x.reduce((a, l) => a + l.l, 0) / r.x.filter(l => l.l).length) : 0
const lw = l => Math.round(l.w * l.l / 100), acW = () => S.ac ? (S.mode === "fan" ? 90 : { quiet: 520, auto: 780, strong: 1350 }[S.fan]) : 0
const roomW = k => R[k].x.reduce((a, l) => a + lw(l), 0) + D.filter(d => d.r === k && d.on).reduce((a, d) => a + d.w, 0)
const BASE = 292, total = () => BASE + acW() + ORDER.reduce((a, k) => a + roomW(k), 0) + D.filter(d => !d.r && d.on).reduce((a, d) => a + d.w, 0), kw = w => (w / 1000).toFixed(1)
const lit = () => LIGHTS.filter(l => l.l).length, litRooms = () => ORDER.filter(k => lvl(R[k])).length, plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + "s"}`

/* what a normal day looks like in this house at each time */
const MOMENT = {
 day: { l: { office: 45, "kitchen-a": 40 }, tv: 0, music: "12:20 pm", dish: "Finished 9:35 am", wash: ["Finished 11:50 am", "11:50 am"], alex: "Home since 11:15 am", sam: "Out since 8:05 am", lock: "11:16 am", ev: [["8:05 am", "Sam went out", ""], ["10:40 am", "Parcel left at the front door", "door"], ["11:15 am", "Alex came home", ""]] },
 sunset: { l: { "living-d": 40, "living-a": 80, "kitchen-d": 70, "kitchen-a": 80, "dining-a": 60, "kids-d": 45, entry: 50 }, tv: 0, music: "7:10 pm", dish: "Off", wash: ["12 min left", ""], alex: "Home since 5:50 pm", sam: "Home since 6:32 pm", lock: "6:33 pm", ev: [["4:15 pm", "Parcel left at the front door", "door"], ["5:50 pm", "Alex came home", ""], ["6:32 pm", "Sam came home", ""]] },
 night: { l: null, tv: "7:58 pm", music: "8:31 pm", dish: 0, wash: ["Finished 8:46 pm", "8:46 pm"], alex: "Home since 5:50 pm", sam: "Home since 6:32 pm", lock: "8:33 pm", ev: [["4:15 pm", "Parcel left at the front door", "door"], ["5:50 pm", "Alex came home", ""], ["6:32 pm", "Sam came home", ""], ["8:20 pm", "Someone walked along the side path", "side"]] }
}
const live = () => { const m = MOMENT[S.when]; for (const l of LIGHTS) l.l = (m.l || SCENES.Evening.l)[l.id] || 0; const q = (id, v) => { const d = dev(id); d.on = v ? 1 : 0; if (v) d.since = v }
 q("tv", m.tv); q("music", m.music); q("lspk", 0); const d = dev("dish"); d.on = m.dish ? 0 : 1; d.os = m.dish || "Off"; const w = dev("wash"); w.on = S.when === "sunset" ? 1 : 0; w.s = "12 min left"; w.os = m.wash[0]; w.w = 380; dev("water").os = "Next at 5:30 am"
 for (const k of ORDER) { if (R[k].blind != null) R[k].blind = 0; R[k].keep = null } S.scene = S.when === "night" ? "Evening" : ""; S.lockAt = m.lock; S.seen = 0 }

/* ---------- live bindings: each part is built once, then keeps itself up to date ---------- */
let B = [], uid = 0, zone = ""
const b = fn => { const i = "b" + ++uid; B.push({ i, fn, zone }); return `data-b="${i}"` }
const tx = fn => `<span ${b(e => { const v = String(fn()); if (e._v !== v) { e._v = v; e.textContent = v } })}>${fn()}</span>`
const ht = (fn, c = "") => `<span class="${c}" ${b(e => { const v = fn(); if (e._v !== v) { e._v = v; e.innerHTML = v } })}></span>`
const at = (fn, a = "aria-pressed") => b(e => e.setAttribute(a, fn()))
const put = (z, el, make) => { B = B.filter(x => x.zone !== z); zone = z; el.innerHTML = make(); for (const x of B) if (x.zone === z) { x.el = document.querySelector(`[data-b="${x.i}"]`); x.el && x.fn(x.el) } }
const sync = () => { for (const x of B) if (x.el) x.fn(x.el); paint(); tell() }
const act = {}
document.addEventListener("click", e => { const t = e.target.closest("[data-a]"); if (t) { const [n, ...a] = t.dataset.a.split(":"); act[n] && act[n](...a, t, e) } else if (!e.target.closest("#pop")) pop("") })
let undoTo = null
const snap = () => JSON.stringify([R, D, S.locked, S.scene, S.ac])
const say = (m, undo) => { const t = $("#toast"); undoTo = undo || null; t.innerHTML = `<span></span>${undo ? '<button data-a="undo">Undo</button>' : ""}`; t.firstChild.textContent = m; t.classList.add("on"); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove("on"), undo ? 6000 : 2600) }
act.undo = () => { if (!undoTo) return; const [r, d, k, s, a] = JSON.parse(undoTo); for (const i in r) { const x = r[i].x; delete r[i].x; Object.assign(R[i], r[i]); x.forEach((l, j) => Object.assign(R[i].x[j], l)) } d.forEach((x, i) => Object.assign(D[i], x)); S.locked = k; S.scene = s; S.ac = a; after(); say("Put back how it was") }

/* ---------- the house: the picture by day, at sunset or at night, plus one picture per light that only adds that light ---------- */
const app = $("#app"), house = $("#house"), stage = $("#stage"), tags = $("#tags")
const bbox = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }
const pic = (keys, main) => Object.entries(L.sky).map(([w, q]) => `<img class="base" data-w="${w}" alt="" ${main ? `src="${q.src}" srcset="${q.small} 1100w, ${q.src} 2200w" sizes="(max-width:820px) 130vw, 74vw"` : `src="${q.src}"`} ${main || w === S.when ? "" : 'loading="lazy"'}>`).join("")
 + keys.flatMap(k => R[k].x.map(l => [l.layer, k])).concat(keys.includes("living") ? [["tv", "living"]] : []).map(([l, k]) => { const q = L.layers[l]; return q ? `<img alt="" data-l="${l}" data-r="${k}" style="left:${q.box[0]}%;top:${q.box[1]}%;width:${q.box[2]}%;height:${q.box[3]}%" src="${q.src}">` : "" }).join("")
 + keys.filter(k => L.blinds[k]).map(k => { const q = L.blinds[k]; return `<div class="blind" data-bl="${k}" style="left:${q.box[0]}%;top:${q.box[1]}%;width:${q.box[2]}%;height:${q.box[3]}%;-webkit-mask-image:url(${q.src});mask-image:url(${q.src})"></div>` }).join("")
house.innerHTML = pic(ORDER, 1) + `<svg id="zones" viewBox="0 0 100 100" preserveAspectRatio="none">${ORDER.map(k => `<polygon data-a="room:${k}" data-k="${k}" tabindex="0" role="button" points="${L.poly[k].map(p => p.join(",")).join(" ")}"/>`).join("")}</svg>`
const TONE = ["none", "saturate(.62) brightness(1.06)", "saturate(.18) brightness(1.1) hue-rotate(160deg)"]
const setTo = (e, k, v) => { if (e["_" + k] !== v) { e["_" + k] = v; e.style[k] = v } }
const bl = {}, SHADE = { day: [168, 160, 148], sunset: [112, 78, 66], night: [27, 29, 36] }
const drawBlind = k => { const v = bl[k] / 100, q = L.blinds[k], [x, y, w, h] = q.box, P = q.quad.map(p => [(p[0] - x) / w * 100, (p[1] - y) / h * 100]), m = (a, z) => a.map((n, i) => n + (z[i] - n) * v), c = [[-4, P[0][1] - 6], [104, P[1][1] - 6], m(P[1], [104, P[2][1] + 4]), m(P[0], [-4, P[3][1] + 4])]; c[2][0] = 104; c[3][0] = -4
 const s = SHADE[S.when], g = lvl(R[k]) / 100, col = s.map((n, i) => Math.min(255, n + [150, 98, 52][i] * g * (S.when === "day" ? .25 : .8)))
 for (const e of $$(`[data-bl="${k}"]`)) { e.style.clipPath = `polygon(${c.map(p => p.map(n => n.toFixed(2) + "%").join(" ")).join(",")})`; e.style.backgroundColor = `rgb(${col.map(Math.round)})`; e.style.visibility = v > .004 ? "visible" : "hidden" } }
let raf = 0
const moveBlinds = () => { cancelAnimationFrame(raf); let more = false; for (const k in L.blinds) { const to = R[k].blind; if (bl[k] == null || still || house.classList.contains("live")) bl[k] = to; else if (Math.abs(to - bl[k]) > .3) { bl[k] += (to - bl[k]) * .085; more = true } else bl[k] = to; drawBlind(k) } if (more) raf = requestAnimationFrame(moveBlinds) }
let tvO = .7
const paint = () => { const dim = { day: .34, sunset: .78, night: 1 }[S.when]
 for (const e of $$("[data-l]")) { const k = e.dataset.l; if (k === "tv") setTo(e, "opacity", dev("tv").on ? tvO * dim : 0); else { const l = LIGHTS.find(l => l.layer === k); setTo(e, "opacity", Math.pow(l.l / 100, .72) * dim); setTo(e, "filter", TONE[R[e.dataset.r].tone]) } }
 for (const e of $$("img.base")) setTo(e, "opacity", e.dataset.w === S.when ? 1 : 0)
 moveBlinds() }
if (!still) setInterval(() => { if (dev("tv").on && !document.hidden) { tvO = .5 + Math.random() * .4; for (const e of $$('[data-l="tv"]')) setTo(e, "opacity", tvO * { day: .34, sunset: .78, night: 1 }[S.when]) } }, 1100)
const FR = { kitchen: [56.5, 47.5, 73, 59], entry: [28, 51, 42, 71], garden: [2, 76, 32, 99], pool: [29, 71, 72, 92], bathroom: [70, 29, 85, 47] }, area = k => FR[k] || bbox(L.poly[k])
const frame = (k, w, h, fill = .82, max = 5) => { const q = area(k), W = house.offsetWidth, H = W * 1430 / 2200, bw = (q[2] - q[0]) / 100 * W, bh = (q[3] - q[1]) / 100 * H, z = clamp(Math.min(w * fill / bw, h * fill / bh), 1.2, max); return [w / 2 - (q[0] + q[2]) / 200 * W * z, h / 2 - (q[1] + q[3]) / 200 * H * z, z] }
let cam = [0, 0, 1]
const place = () => { const w = stage.clientWidth, h = stage.clientHeight, W = house.offsetWidth, H = W * 1430 / 2200; if (!w) return
 const amb = app.classList.contains("ambient")
 if (S.room && !amb) { cam = frame(S.room, w, h * .94, small() ? .86 : .8, 3.4); cam[0] = clamp(cam[0], w - W * cam[2] - w * .06, w * .1); cam[1] = clamp(cam[1], h - H * cam[2] - h * .12, 0) } else cam = amb ? [0, Math.min(0, (h - H) * .6), 1] : small() ? [-w * .01, -h * .02, 1] : [w * .03, -H * .035, 1.02]
 house.style.transform = `translate(${cam[0]}px,${cam[1]}px) scale(${cam[2]})`
 for (const t of $$(".tag", tags)) { const q = bbox(L.poly[t.dataset.k]), p = L.tag[t.dataset.k] || [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; t.style.left = clamp(cam[0] + p[0] / 100 * W * cam[2], 46, w - 50) + "px"; t.style.top = cam[1] + p[1] / 100 * H * cam[2] + "px" } }
const SEC = { entry: [() => S.locked ? "Locked" : "Unlocked", "lock"], pool: [() => "Camera", "cam"], garden: [() => "Camera", "cam"], dining: [() => "Closed", "door"], terrace: [() => "Closed", "door"], living: [() => "Closed", "door"] }
const TAG = { climate: k => R[k].t && [R[k].t.toFixed(0) + "°", S.zone === k], energy: k => roomW(k) > 4 && [roomW(k) + " W", roomW(k) > 100], security: k => SEC[k] && [SEC[k][0](), k === "entry" && !S.locked, SEC[k][1]] }
const drawTags = () => { const f = TAG[S.page]; tags.className = S.page === "home" ? "names" : ""
 put("tags", tags, () => ORDER.filter(k => S.page === "home" || (f && f(k) !== undefined && (S.page !== "security" || SEC[k]) && (S.page !== "climate" || R[k].t))).map(k => `<span class="tag" data-k="${k}" ${b(e => { const v = f ? f(k) : [R[k].n]; e.classList.toggle("none", !v); if (v) { e.classList.toggle("hot", !!v[1]); const h = v[2] ? ic(v[2]) + "<em>" + v[0] + "</em>" : v[0]; if (e._h !== h) { e._h = h; e.innerHTML = h } } })}></span>`).join(""))
 for (const z of $$("#zones polygon")) { const k = z.dataset.k; z.dataset.a = S.page === "climate" && R[k].t ? "zone:" + k : S.page === "security" ? "cam:" + ({ entry: "door", pool: "pool", garden: "side" }[k] || "path") : "room:" + k; z.setAttribute("aria-label", S.page === "security" ? "Camera near " + R[k].n : R[k].n) } }
house.addEventListener("pointerover", e => hot(e.target.dataset.k)); house.addEventListener("pointerleave", () => hot("")); house.addEventListener("focusin", e => hot(e.target.dataset.k)); house.addEventListener("focusout", () => hot(""))
const hot = k => $$(".tag", tags).forEach(t => t.classList.toggle("show", t.dataset.k === k))

/* ---------- controls ---------- */
const sw = (a, on, label) => `<button class="sw" role="switch" data-a="${a}" aria-label="${label}" ${at(() => !!on(), "aria-checked")}><span class="k">${ic("power")}</span></button>`
/* one slider for everything that has a level. get and put give and take 0 to 100. */
const SL = {}
const slider = (id, label, icon, get, set, word, cls = "") => { SL[id] = { get, set }; return `<div class="dim ${cls}" data-sl="${id}" tabindex="0" role="slider" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" ${b(e => { const v = get(); e.style.setProperty("--v", v / 100); e.setAttribute("aria-valuenow", v); e.setAttribute("aria-valuetext", word(v)); $$("output", e).forEach(o => o.textContent = word(v)) })}><div class="f"></div>${["", " d"].map(c => `<div class="t${c}"${c ? ' aria-hidden="true"' : ""}><span>${icon ? ic(icon) : ""}${label}</span><output></output></div>`).join("")}</div>` }
const setL = (l, v) => { v = clamp(Math.round(v), 0, 100); if (l.l) l.was = l.l; if (!l.l && v) l.since = clock(); l.l = v; S.scene = "" }
const setRoom = (k, v) => { const r = R[k], c = lvl(r); v = clamp(Math.round(v), 0, 100); if (!v) r.x.forEach(l => setL(l, 0)); else if (!c) r.x.forEach(l => setL(l, v)); else r.x.forEach(l => l.l && setL(l, Math.max(1, l.l * v / c))) }
const toggleRoom = k => { const r = R[k]; if (lvl(r)) { r.keep = r.x.map(l => l.l); r.x.forEach(l => setL(l, 0)) } else { const q = r.keep && r.keep.some(Boolean) ? r.keep : r.x.map(l => l.was || 70); r.x.forEach((l, i) => setL(l, q[i])) } }
const pct = v => v ? v + "%" : "Off", lightSl = l => slider("l-" + l.id, l.n, "bulb", () => l.l, v => setL(l, v), pct)
const blindWord = v => v < 3 ? "Open" : v > 97 ? "Closed" : v + "% closed"
const seg = (items, a, on, label, cls = "") => `<div class="seg ${cls}" role="group" aria-label="${label}">${items.map(([k, n, i]) => `<button data-a="${a}:${k}" ${at(() => on() === k)}>${i ? ic(i) : ""}${n}</button>`).join("")}</div>`
const step = k => `<span class="step"><button data-a="warm:${k}:-1" aria-label="${R[k].n}, cooler">−</button><output>${tx(() => R[k].lo + "–" + R[k].hi + "°")}</output><button data-a="warm:${k}:1" aria-label="${R[k].n}, warmer">+</button></span>`
const lockBtn = () => `<button class="hold" data-hold ${b(e => { e.dataset.a = S.locked ? "" : "lock"; $("span", e).textContent = S.locked ? "Hold to unlock" : "Lock now"; e.classList.toggle("warn", !S.locked) })}><i></i><span></span></button>`

/* the comfort dial. The two orange handles are the coolest and warmest the room may get. */
const C = { x: 200, y: 214, r: 172, t0: 16, t1: 30, a0: 200, a1: 340 }
const ang = t => C.a0 + (t - C.t0) / (C.t1 - C.t0) * (C.a1 - C.a0), pt = (t, r = C.r) => { const a = ang(t) * Math.PI / 180; return [C.x + r * Math.cos(a), C.y + r * Math.sin(a)] }
const arc = (a, z, r = C.r) => { const p = pt(a, r), q = pt(z, r); return `M${p.map(v => v.toFixed(1))}A${r} ${r} 0 0 1 ${q.map(v => v.toFixed(1))}` }
const wedge = (a, z) => `M${pt(a, 160)}A160 160 0 0 1 ${pt(z, 160)}L${pt(z, 118)}A118 118 0 0 0 ${pt(a, 118)}Z`
const doing = k => { const r = R[k]; return !S.ac ? "Air conditioning is off" : S.mode === "fan" ? "Fan only" : r.t > r.hi ? `Cooling to ${r.hi}°` : r.t < r.lo ? `Warming to ${r.lo}°` : `Holding between ${r.lo}° and ${r.hi}°` }
const dial = () => `<div class="dw"><svg class="dial" viewBox="0 6 400 182" ${b(e => { const r = R[S.zone]; $(".band", e).setAttribute("d", arc(r.lo, r.hi)); $(".wed", e).setAttribute("d", wedge(r.lo, r.hi)); e.style.opacity = S.ac ? 1 : .45
 for (const k of ["lo", "hi"]) { const p = pt(r[k]), l = pt(r[k], 193), g = $("." + k, e); g.setAttribute("transform", `translate(${p})`); g.setAttribute("aria-valuenow", r[k]); g.setAttribute("aria-valuetext", r[k] + " degrees"); const q = $(".v" + k, e); q.setAttribute("x", l[0]); q.setAttribute("y", l[1] + 6); q.textContent = r[k] + "°" }
 const n = pt(clamp(r.t, 16, 30), 139); $(".nowp", e).setAttribute("transform", `translate(${n})`) })}>
 <defs><radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="200" cy="214" r="160"><stop offset=".7" stop-color="#f28a3c" stop-opacity=".04"/><stop offset="1" stop-color="#f28a3c" stop-opacity=".4"/></radialGradient></defs>
 <path d="${arc(16, 30)}" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="1.500" stroke-dasharray="7 7"/>
 ${[16, 30].map(t => { const p = pt(t); return `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#3a3d41"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#c9c5be"/>` }).join("")}
 <path class="wed" fill="url(#wg)"/><path class="band" fill="none" stroke="#f28a3c" stroke-width="3.500" stroke-linecap="round"/><circle class="nowp" r="5.500" fill="#fff"/>
 ${["lo", "hi"].map(k => `<text class="v${k}" text-anchor="middle" font-size="18" fill="#f4f0e9"></text><g class="grab ${k}" data-h="${k}" tabindex="0" role="slider" aria-label="${k === "lo" ? "Coolest" : "Warmest"} the room may get" aria-valuemin="16" aria-valuemax="30"><circle r="28" fill="transparent"/><circle r="13" fill="#4a3426"/><circle class="h" r="7.500" fill="#f28a3c"/></g>`).join("")}</svg>
 <div class="dc">${ht(() => dots(Math.round(R[S.zone].t), 54) + "<sup>°</sup>", "big")}</div></div>
 <div class="rule" data-rule aria-hidden="true"><svg viewBox="0 0 300 30" preserveAspectRatio="xMidYMid meet"><path d="M146 0h8l-4 6z" fill="#f28a3c"/><g class="tk" ${b(e => { const r = R[S.zone], x = -((r.lo + r.hi) / 2 % 5) * 7; e.style.transform = `translateX(${x}px)` })}>${Array.from({ length: 47 }, (_, i) => `<line x1="${-11 + i * 7}" x2="${-11 + i * 7}" y1="17" y2="${i % 5 ? 12 : 8}" stroke="currentColor" stroke-width="1.500"/>`).join("")}</g><path d="M4 18Q150 32 296 18" fill="none" stroke="url(#ln)" stroke-width="1.500"/><defs><linearGradient id="ln"><stop stop-color="#f28a3c" stop-opacity="0"/><stop offset=".5" stop-color="#f28a3c"/><stop offset="1" stop-color="#f28a3c" stop-opacity="0"/></linearGradient></defs></svg></div><div class="pm"><button data-a="warmz:-1" aria-label="Cooler">−</button><button data-a="warmz:1" aria-label="Warmer">+</button></div>`
const climateCard = open => `<section class="card wide climate"><div class="ct"><div><h2>${tx(() => R[S.zone].n)}</h2><p class="sub">${tx(() => doing(S.zone))}</p></div>${open ? sw("ac", () => S.ac, "Air conditioning") : `<button class="more" data-a="go:climate" aria-label="Open Climate">${ic("right")}</button>`}</div>${dial()}</section>`

/* ---------- home ---------- */
const SCENES = {
 Evening: { i: "dusk", w: "Warm and lived in", l: { "living-d": 60, "living-a": 85, "kitchen-d": 45, "kitchen-a": 80, "dining-d": 50, "dining-a": 85, entry: 60, "bedroom-d": 25, "bedroom-a": 80, "kids-a": 70, terrace: 70, pool: 65, garden: 85 }, bl: 0 },
 Dinner: { i: "cup", l: { "living-a": 50, "kitchen-a": 55, "dining-a": 100, "dining-d": 15, entry: 60, terrace: 90, pool: 80, garden: 85 }, bl: 0 },
 Film: { i: "film", l: { "living-a": 18, "kitchen-a": 12, entry: 30, garden: 40 }, tv: 1, music: 0, blinds: { living: 100 } },
 "Good night": { i: "moon", l: { "bedroom-a": 25, "kids-a": 15, entry: 25, garden: 30 }, tv: 0, music: 0, bl: 100, lock: 1 },
 Away: { i: "away", l: { entry: 40, garden: 40 }, tv: 0, music: 0, bl: 100, lock: 1 }
}
const scenes = () => `<div class="scenes" role="group" aria-label="Scenes">${Object.entries(SCENES).map(([k, v]) => `<button class="pill" data-a="scene:${k}" ${at(() => S.scene === k)}>${ic(v.i)}${k}</button>`).join("")}</div>`
const ROUT = [{ id: "wind", n: "Wind down", h: "10:30 pm", d: "Lights dim and blinds close", i: "moon", w: ["night", "sunset", "day"] }, { id: "water", n: "Water the garden", h: "5:30 am", d: "12 minutes, skipped if it rains", i: "drop", w: ["night"] }, { id: "wake", n: "Gentle wake-up", h: "6:45 am", d: "Bedroom blinds open slowly", i: "dusk", w: ["night"] }, { id: "shade", n: "Afternoon shade", h: "2:30 pm", d: "Office and kids’ blinds close", i: "blind", w: ["day"] }, { id: "lamps", n: "Lights at sunset", h: "8:09 pm", d: "Porch, garden and terrace", i: "bulb", w: ["sunset", "day"] }]
const ORD = { day: ["shade", "lamps", "wind"], sunset: ["lamps", "wind", "water"], night: ["wind", "water", "wake"] }
const upRow = r => `<div class="up" ${b(e => e.classList.toggle("skip", !!S.skip[r.id]))}><time>${r.h}</time><div><strong>${r.n}</strong><small>${tx(() => S.skip[r.id] ? "Skipped this time" : r.d)}</small></div><button class="link" data-a="skip:${r.id}">${tx(() => S.skip[r.id] ? "Keep" : "Skip")}</button></div>`
const upCard = n => `<section class="card wide"><div class="ct"><h2>Coming up</h2><button class="more" data-a="sheet:routines" aria-label="All routines">${ic("right")}</button></div>${ORD[S.when].slice(0, n).map(i => upRow(ROUT.find(r => r.id === i))).join("")}</section>`
const TRACKS = ["Soft jazz", "Classics", "Quiet piano"]
const musicCard = () => `<section class="card play"><div class="ct"><div><h2>${tx(() => TRACKS[S.track || 0])}</h2><p class="sub">Kitchen</p></div><span class="bars" ${b(e => e.classList.toggle("on", !!dev("music").on))}><i></i><i></i><i></i><i></i></span></div><div class="pc"><button class="round big press" data-a="dev:music" ${b(e => { const o = dev("music").on; e.setAttribute("aria-label", o ? "Pause" : "Play"); if (e._o !== o) { e._o = o; e.innerHTML = ic(o ? "pause" : "play") } })}></button><button class="round press" data-a="track" aria-label="Next playlist">${ic("next")}</button></div>${slider("vol", "Volume", "", () => S.vol, v => S.vol = v, v => v + "%", "thin")}</section>`
const arcOf = (a0, a1, n) => { const o = []; for (let k = 0; k < n; k++) { let d = ""; for (let i = 0; i <= 120; i++) { const u = i / 120, a = (a0 + (a1 - a0) * u) * Math.PI / 180, q = 84 + (n > 1 ? Math.min(1, u * 5, (1 - u) * 5) * 7 * Math.sin(u * Math.PI * 7 + k * 2.1) : 0); d += (i ? "L" : "M") + (100 + q * Math.cos(a)).toFixed(1) + " " + (100 + q * Math.sin(a)).toFixed(1) } o.push(d) } return o }
const ring = p => { const e = -90 + p * 3.6; return arcOf(-90, e, 3).map((d, k) => `<path d="${d}" fill="none" stroke="#f0a24a" stroke-width="2" opacity="${1 - k * .22}"/>`).join("") + (p < 98 ? `<path d="${arcOf(e + 4, 266, 1)[0]}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.6"/>` : "") }
const energyCard = () => `<button class="card energy" data-a="go:energy"><h2>Your own power</h2><p class="sub">Share of today</p><div class="ring"><svg class="r" viewBox="0 0 200 200" aria-hidden="true" ${b(e => { const p = WHEN[S.when].batt; if (e._p !== p) { e._p = p; e.innerHTML = ring(p) } })}></svg><div class="mid">${ht(() => dots(WHEN[S.when].batt, 40))}<span>per cent</span></div></div></button>`
const items = () => { const o = []; for (const k of ["living", "dining", "kitchen", "bedroom", "garden", "pool", "terrace", "kids", "entry", "office", "lounge", "bathroom"]) if (lvl(R[k])) o.push({ t: "l", k }); for (const d of D) if (d.on && !d.ro) o.splice(d.id === "tv" ? 0 : 2, 0, { t: "d", k: d.id }); const w = dev("dish"); w.on && o.push({ t: "d", k: "dish" }); return o }
const rowRoom = k => `<div class="row on"><button class="n" data-a="room:${k}"><span class="ic">${ic("bulb")}</span><strong>${R[k].n}</strong></button><span class="st">${plural(R[k].x.filter(l => l.l).length, "light")}</span>${slider("r-" + k, R[k].n + " brightness", "", () => lvl(R[k]), v => setRoom(k, v), pct, "mini")}${sw("light:" + k, () => lvl(R[k]), R[k].n + " lights")}</div>`
const rowDev = d => `<div class="row ${d.on ? "on" : ""}" ${b(e => e.classList.toggle("on", !!d.on))}><${d.r ? `button data-a="room:${d.r}"` : "span"} class="n"><span class="ic">${ic(d.i)}</span><strong>${d.r && d.id === "tv" ? "Living room TV" : d.n}</strong></${d.r ? "button" : "span"}><span class="st wide2">${tx(() => d.on ? d.s + (d.since && !d.ro && !small() ? " since " + d.since : "") : d.os || "Off")}</span>${d.ro ? "<span></span>" : sw("dev:" + d.id, () => d.on, d.n)}</div>`
let rows = 3, shown = ""
const onNow = () => { const o = items(); shown = o.slice(0, rows).map(x => x.k).join(); return o.length ? o.slice(0, rows).map(x => x.t === "l" ? rowRoom(x.k) : rowDev(dev(x.k))).join("") : `<p class="none">Everything is off. Choose a scene above, or tap a room in the picture.</p>` }
const status = () => { const a = [], l = litRooms(); if (!S.locked) return `<button class="alert" data-a="lock">${ic("unlock")}<span>The front door is unlocked</span><b>Lock it</b></button>`
 a.push(S.alarm === "off" ? "Doors are locked" : S.alarm === "home" ? "Doors locked, alarm on" : "Everything’s locked, alarm on"); a.push(l ? `lights on in ${plural(l, "place")}` : "all lights off"); return `<p>${a.join(", ")}.</p>` }

/* ---------- the other pages ---------- */
const thumb = k => `<span class="thumb" data-th="${k}"><span class="in">${pic([k])}</span></span>`
const sizeThumbs = () => { for (const t of $$(".thumb")) { const w = t.clientWidth, h = t.clientHeight; if (!w) continue; const q = area(t.dataset.th), H = w * 1430 / 2200; let z = Math.max(w / ((q[2] - q[0]) / 100 * w), h / ((q[3] - q[1]) / 100 * H)) * .92; if (z > 4.6) z = 4.6; t.firstChild.style.transform = `translate(${w / 2 - (q[0] + q[2]) / 200 * w * z}px,${h / 2 - (q[1] + q[3]) / 200 * H * z}px) scale(${z})` } }
const roomLine = k => { const r = R[k], a = []; if (r.t) a.push(r.t.toFixed(0) + "°"); const v = lvl(r); a.push((a.length ? "lights " : "Lights ") + (v ? v + "%" : "off")); if (r.blind > 97) a.push("blinds closed"); return a.join(", ") }
const card = k => `<div class="rc" ${b(e => e.classList.toggle("on", !!lvl(R[k])))}><button data-a="room:${k}" class="rb">${thumb(k)}<span class="rn"><strong>${R[k].n}</strong><small>${tx(() => roomLine(k))}</small></span></button>${sw("light:" + k, () => lvl(R[k]), R[k].n + " lights")}</div>`
const KINDS = [["all", "Everything"], ["light", "Lights"], ["blind", "Blinds"], ["media", "TV and music"], ["appliance", "Appliances"]]
const listAll = () => { const o = [], on = k => S.kind === "all" || S.kind === k, sec = (n, h) => h && o.push(`<section class="grp"><h2>${n}</h2>${h}</section>`)
 for (const [f, n] of FLOORS.slice(1)) { const rs = ORDER.filter(k => R[k].f === f); sec(n, (on("light") ? rs.flatMap(k => R[k].x.map(l => `<div class="row" ${b(e => e.classList.toggle("on", !!l.l))}><button class="n" data-a="room:${k}"><span class="ic">${ic("bulb")}</span><strong>${R[k].n}<small>${l.n}</small></strong></button><span class="st"></span>${slider("a-" + l.id, `${R[k].n}, ${l.n}`, "", () => l.l, v => setL(l, v), pct, "mini")}${sw("one:" + l.id, () => l.l, `${R[k].n}, ${l.n}`)}</div>`)).join("") : "") + (on("blind") ? rs.filter(k => R[k].blind != null).map(k => `<div class="row"><button class="n" data-a="room:${k}"><span class="ic">${ic("blind")}</span><strong>${R[k].n}<small>Blinds</small></strong></button><span class="st"></span>${slider("ab-" + k, R[k].n + " blinds", "", () => R[k].blind, v => R[k].blind = v, blindWord, "mini")}<button class="pill sm" data-a="blind:${k}">${tx(() => R[k].blind > 50 ? "Open" : "Close")}</button></div>`).join("") : "")) }
 sec("Around the house", D.filter(d => S.kind === "all" || d.k === S.kind).map(rowDev).join("")); return o.join("") }
const HRS = ["11 am", "1 pm", "3 pm", "5 pm", "7 pm", "9 pm"], USE = { day: [.9, 0, 0, 0, 0, 0], sunset: [.9, 1.1, 1.3, 1.6, 0, 0], night: [.9, 1.1, 1.3, 1.6, 2.1, 0] }, USUAL = [1, 1.3, 1.4, 1.6, 1.9, 2], LAST = { day: 1, sunset: 4, night: 5 }
const colV = i => i === LAST[S.when] ? total() / 1000 : USE[S.when][i], colT = i => clamp(100 - colV(i) / 2.8 * 78 - 12, 12, 80)
const chart = () => `<section class="card wide"><div class="ct"><div><h2>Power through the day</h2><p class="sub">${tx(() => { const i = S.col, v = colV(i), p = Math.round((v / USUAL[i] - 1) * 100); return `${i === LAST[S.when] ? "Now" : "Around " + HRS[i]}, ${Math.abs(p) < 4 ? "about usual" : Math.abs(p) + "% " + (p > 0 ? "more" : "less") + " than usual"}` })}</p></div><span class="now">${ht(() => dots(colV(S.col).toFixed(1), 30))}<span>kW</span></span></div><div class="cols" role="group" aria-label="Power by time of day">${HRS.map((h, i) => `<button data-a="col:${i}" ${b(e => { const v = colV(i), f = i > LAST[S.when]; e.disabled = f; e.classList.toggle("sel", S.col === i); e.setAttribute("aria-pressed", S.col === i); $("i", e).style.top = $("u", e).style.top = colT(i) + "%"; $("i", e).style.opacity = f ? 0 : 1; $("u", e).textContent = v.toFixed(1); e.setAttribute("aria-label", f ? h + ", later today" : `${h}, ${v.toFixed(1)} kilowatts`) })}><i></i><u></u><em>${h}</em></button>`).join("")}</div></section>`
const flows = () => { const w = WHEN[S.when], u = total() / 1000, s = w.solar, bat = s > u ? s - u : u - s; return { u, s, bat, dir: s > u ? 1 : -1 } }
const flow = () => `<section class="card wide"><h2>${tx(() => flows().dir > 0 ? "The sun is running the house" : "Your battery is running the house")}</h2><p class="sub">${tx(() => flows().dir > 0 ? "What’s left over is charging the battery" : `Nothing from the grid since 6 am. Battery at ${WHEN[S.when].batt - 13}%`)}</p>
 <svg class="fl" viewBox="0 0 400 168" ${b(e => { const f = flows(); $(".p1", e).classList.toggle("run", f.s > .3); $(".p2", e).classList.toggle("run", true); $(".p2", e).classList.toggle("rev", f.dir > 0); const t = $$("text.v", e); t[0].textContent = f.s.toFixed(1); t[1].textContent = f.u.toFixed(1); t[2].textContent = f.bat.toFixed(1); t[3].textContent = "0.0" })}>
 <path class="p1" d="M72 56C130 56 140 84 168 84"/><path class="p2" d="M328 56C270 56 260 84 232 84"/><path class="p3" d="M200 118V138"/>
 ${[[46, 56, "Solar"], [200, 84, "Home"], [354, 56, "Battery"]].map(([x, y, n], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 34 : 28}" class="${i === 1 ? "hm" : ""}"/><text class="v" x="${x}" y="${y + 6}">0</text><text class="n" x="${x}" y="${y + (i === 1 ? -44 : 50)}">${n}</text>`).join("")}<text class="n" x="200" y="160">Grid <tspan class="gv">0.0 kW</tspan></text><text class="v" style="display:none"></text></svg><p class="unit2">Kilowatts, right now</p></section>`
const shotOf = k => `img/cam-${k}${S.when === "night" ? "" : "-" + S.when}.webp`
const CAMS = { door: "Front door", pool: "Pool", path: "Front garden", side: "Side path" }
const PAGE = {
 home: { h: () => `${WHEN[S.when].hi}, Alex`, s: status, l: () => climateCard() + musicCard() + energyCard() + upCard(small() ? 3 : innerHeight < 890 ? 1 : innerHeight < 1060 ? 2 : 3), r: () => scenes() + `<div class="bar"><h2>On now</h2><span class="acts"><button class="link" data-a="off" ${b(e => { e.disabled = !lit() })}>All lights off</button><button class="link" data-a="list">All devices</button></span></div><div id="on" class="tb">${onNow()}</div>` },
 rooms: { h: () => "Rooms", s: () => `<p>${litRooms() ? `Lights on in ${litRooms()} of ${ORDER.length}. Tap a room to open it.` : "All lights are off. Tap a room to open it."}</p>`, l: () => "", r: () => `<div class="tools2">${S.view === "rooms" ? seg(FLOORS, "floor", () => S.floor, "Floor") : seg(KINDS, "kind", () => S.kind, "Kind of device")}${seg([["rooms", "Rooms"], ["list", "List"]], "view", () => S.view, "View")}</div>${S.view === "rooms" ? `<div class="grid">${ORDER.filter(k => S.floor === "all" || R[k].f === S.floor).map(card).join("")}</div>` : `<div class="lists">${listAll()}</div>`}` },
 climate: { h: () => "Climate", s: () => `<p>${S.ac ? "Keeping the house comfortable on " + kw(acW()) + " kW." : "Air conditioning is off."}</p>`, l: () => climateCard(1) + `<section class="card wide"><h2>How it runs</h2><div class="stack2">${seg([["auto", "Auto"], ["cool", "Cool"], ["dry", "Dry"], ["fan", "Fan"]], "mode", () => S.ac ? S.mode : "", "Mode")}${seg([["quiet", "Quiet"], ["auto", "Normal"], ["strong", "Strong"]], "fan", () => S.ac ? S.fan : "", "Fan speed")}</div></section><section class="card wide"><div class="ct mid2"><div><h2>Quieter overnight</h2><p class="sub">From 10 pm the bedrooms stay between 19° and 22°, with the fan on low</p></div>${sw("sleep", () => S.sleep, "Quieter overnight")}</div></section>`,
  r: () => `<div class="bar"><h2>Every room</h2><span class="sub">Tap a name to see it on the dial</span></div><div class="tb">${ORDER.filter(k => R[k].t).map(k => `<div class="row zr" ${b(e => e.classList.toggle("pick", S.zone === k))}><button class="n" data-a="zone:${k}"><strong>${R[k].n}<small>${tx(() => doing(k))}</small></strong></button><span class="tn">${tx(() => R[k].t.toFixed(0) + "°")}</span>${step(k)}</div>`).join("")}</div>` },
 security: { h: () => "Security", s: () => S.locked ? `<p>Every door and window is closed and locked.</p>` : status(), l: () => `<section class="card wide"><div class="shield" ${b(e => e.classList.toggle("on", S.alarm !== "off"))}><i>${ic("security")}</i><div><h2>${tx(() => ({ off: "Alarm is off", home: "Alarm on, you’re home", away: "Alarm on, nobody home" })[S.alarm])}</h2><p class="sub">${tx(() => ({ off: "Turn it on when you go to bed or go out", home: "Watching doors and windows only", away: "Watching the whole house" })[S.alarm])}</p></div></div>${seg([["off", "Off"], ["home", "Home"], ["away", "Away"]], "alarm", () => S.alarm, "Alarm", "tall")}<div id="pad"></div></section><section class="card wide"><div class="ct mid2"><span class="nm">${ht(() => ic(S.locked ? "lock" : "unlock"))}<span><h2>Front door</h2><p class="sub">${tx(() => S.locked ? "Locked at " + S.lockAt : "Unlocked just now")}</p></span></span>${lockBtn()}</div></section><section class="card wide"><h2>Today</h2>${MOMENT[S.when].ev.map(([t, n, c]) => `<div class="up"><time>${t}</time><div><strong>${n}</strong></div>${c ? `<button class="link" data-a="cam:${c}">Watch</button>` : ""}</div>`).reverse().join("")}</section>`,
  r: () => `<div class="bar"><h2>Cameras</h2></div><div class="cams">${Object.entries(CAMS).map(([k, n]) => `<button class="cam" data-a="cam:${k}" aria-label="Open the ${n} camera"><img src="${shotOf(k)}" alt=""><span>${n}<small>${tx(clock)}</small></span></button>`).join("")}</div>` },
 energy: { h: () => "Energy", s: () => `<p>${WHEN[S.when].batt}% of today’s power came from your own roof.</p>`, l: () => flow() + chart() + `<section class="card wide"><div class="facts"><div><h3>Made today</h3>${ht(() => dots(S.when === "day" ? 17 : 34, 38))}<span>kWh</span></div><div><h3>Used today</h3>${ht(() => dots({ day: 11, sunset: 23, night: 26 }[S.when], 38))}<span>kWh</span></div><div><h3>From the grid</h3>${ht(() => dots({ day: 2, sunset: 1, night: 2 }[S.when], 38))}<span>kWh</span></div></div></section>`, r: () => { const G2 = [["Air conditioning", acW, "go:climate"], ["Lights", () => LIGHTS.reduce((a, l) => a + lw(l), 0), "off"], ["TV and music", () => D.filter(d => d.k === "media" && d.on).reduce((a, d) => a + d.w, 0)], ["Dishwasher", () => dev("dish").on ? dev("dish").w : 0], ["Fridge, internet, standby", () => BASE]]
   return `<div class="bar"><h2>Using power now</h2><span class="sub">${tx(() => kw(total()) + " kW in total")}</span></div><div class="tb">${G2.map(([n, f, a]) => `<div class="use"><span>${n}</span><span class="tr"><i ${b(e => e.style.transform = `scaleX(${Math.min(1, f() / 1400)})`)}></i></span><span class="num">${tx(() => f() + " W")}</span>${a ? `<button class="link" data-a="${a}">${a === "off" ? "Turn off" : "Adjust"}</button>` : "<span></span>"}</div>`).join("")}</div>` } }
}
/* one room: its controls take the left side and the house moves in close, so nothing covers the picture */
const roomL = k => { const r = R[k]; return `<section class="card wide"><div class="ct"><h2>Lights</h2>${sw("light:" + k, () => lvl(r), "All " + r.n + " lights")}</div><div class="stack2">${r.x.map(lightSl).join("")}${k === "pool" ? "" : seg([["0", "Warm"], ["1", "Soft"], ["2", "Cool"]], "tone:" + k, () => String(r.tone), "Colour of the light")}</div></section>`
 + (r.blind != null ? `<section class="card wide"><div class="ct mid2"><h2>Blinds</h2><span class="acts"><button class="pill sm" data-a="blindto:${k}:0">Open</button><button class="pill sm" data-a="blindto:${k}:100">Close</button></span></div><div class="stack2">${slider("bl-" + k, "Blinds", "blind", () => r.blind, v => r.blind = v, blindWord, "cool")}</div></section>` : "")
 + (r.t ? `<section class="card wide"><div class="ct mid2"><div><h2>${tx(() => r.t.toFixed(0) + "° now")}</h2><p class="sub">${tx(() => doing(k))}</p></div>${step(k)}</div></section>` : "")
 + D.filter(d => d.r === k && !d.ro).map(d => `<section class="card wide"><div class="ct mid2"><span class="nm">${ic(d.i)}<span><h2>${d.n}</h2><p class="sub">${tx(() => d.on ? d.s : d.os || "Off")}</p></span></span>${sw("dev:" + d.id, () => d.on, d.n)}</div></section>`).join("")
 + (k === "entry" ? `<section class="card wide"><div class="ct mid2"><span class="nm">${ht(() => ic(S.locked ? "lock" : "unlock"))}<span><h2>Front door</h2><p class="sub">${tx(() => S.locked ? "Locked" : "Unlocked")}</p></span></span>${lockBtn()}</div></section><button class="card wide" data-a="cam:door"><span class="ct mid2"><span class="nm">${ic("cam")}<h2>See who’s there</h2></span>${ic("right")}</span></button>` : "") }
const roomR = () => `<div class="rail" aria-label="Other rooms">${ORDER.map(k => `<button data-a="room:${k}" ${at(() => S.room === k, "aria-current")}>${thumb(k)}<span>${R[k].n}</span></button>`).join("")}</div>`

/* ---------- drawing ---------- */
const NAV = [["home", "Home"], ["rooms", "Rooms"], ["climate", "Climate"], ["security", "Security"], ["energy", "Energy"]]
const cls = () => { app.className = "page-" + S.page + (S.room ? " in-room" : "") + " at-" + S.when }
const head = () => put("head", $("#head"), () => S.room ? `<div class="crumb"><button class="pill sm" data-a="back">${ic("left")}${NAV.find(n => n[0] === S.page)[1] === "Home" ? "Whole house" : NAV.find(n => n[0] === S.page)[1]}</button></div><h1 tabindex="-1">${R[S.room].n}</h1><div class="say">${ht(() => `<p>${roomLine(S.room)}</p>`)}</div>` : `<small>${tx(() => `${DAY}, ${clock()}, ${WHEN[S.when].out}° outside`)}</small><h1>${tx(PAGE[S.page].h)}</h1><div class="say" aria-live="polite">${ht(PAGE[S.page].s)}</div>`)
const fit = () => { if (S.page !== "home" || S.room) return; const o = $("#on"); if (!o) return; const n = small() ? 5 : clamp(Math.floor((innerHeight - (o.getBoundingClientRect().top + scrollY) - 14) / 60), 3, 7); if (n !== rows) { rows = n; reOn() } }
const reOn = () => { const o = $("#on"); if (o) put("on", o, onNow) }
const draw = () => { cls()
 put("nav", $("nav"), () => NAV.map(([k, n]) => `<button data-a="go:${k}" ${S.page === k ? 'aria-current="page"' : ""}>${ic(k)}<span>${n}</span></button>`).join(""))
 head(); put("left", $("#left"), S.room ? () => roomL(S.room) : PAGE[S.page].l); put("low", $("#low"), S.room ? roomR : PAGE[S.page].r); B = B.filter(x => x.zone !== "on"); if (S.page === "home" && !S.room) reOn()
 drawTags(); place(); paint(); sizeThumbs(); fit(); $("#hint").classList.toggle("on", !!S.hint && S.page === "home" && !S.room) }
const top = () => scrollTo(0, 0)
act.go = p => { S.page = p; S.room = ""; S.pin = ""; S.pad = 0; pop(""); draw(); top() }
act.room = k => { S.room = k; S.hint = 0; if (R[k].t) S.zone = k; pop(""); draw(); if (scrollY > 40) top(); $("#head h1").focus({ preventScroll: true }); const c = $('.rail [aria-current="true"]'); c && (c.parentNode.scrollLeft += c.getBoundingClientRect().left - c.parentNode.getBoundingClientRect().left - c.parentNode.clientWidth / 2 + 66) }
act.back = () => { const k = S.room; S.room = ""; draw(); top(); const z = $(`#zones [data-k="${k}"]`); z && S.page === "home" && z.focus({ preventScroll: true }) }
act.list = () => { S.page = "rooms"; S.view = "list"; draw(); top() }
const low = () => { put("low", $("#low"), PAGE[S.page].r); paint(); sizeThumbs() }
act.floor = k => { S.floor = k; low() }; act.view = k => { S.view = k; low() }; act.kind = k => { S.kind = k; low() }
const after = () => { sync(); if (S.page === "home" && !S.room && items().slice(0, rows).map(x => x.k).join() !== shown) { clearTimeout(after.t); after.t = setTimeout(reOn, 650) } }
act.when = k => { if (k === S.when) return; S.when = k; W0 = Date.now(); S.col = LAST[k]; live(); draw(); sync() }
act.light = k => { toggleRoom(k); after() }; act.one = id => { const l = light(id); setL(l, l.l ? 0 : l.was || 70); after() }
act.dev = id => { const d = dev(id); d.on = d.on ? 0 : 1; if (d.on) d.since = clock(); after() }
act.track = () => { S.track = ((S.track || 0) + 1) % 3; dev("music").on = 1; after() }
act.tone = (k, t) => { R[k].tone = +t; sync() }
act.blind = k => { R[k].blind = R[k].blind > 50 ? 0 : 100; sync() }; act.blindto = (k, v) => { R[k].blind = +v; sync() }
act.lock = () => { if (!S.locked) { S.locked = 1; S.lockAt = clock(); sync(); say("Front door locked") } }
act.scene = k => { const s = SCENES[k], was = snap(); for (const l of LIGHTS) setL(l, s.l[l.id] || 0); if (s.tv != null) dev("tv").on = s.tv; if (s.music != null) dev("music").on = s.music; if (s.bl != null) for (const r of ORDER) if (R[r].blind != null) R[r].blind = s.bl; if (s.blinds) for (const r in s.blinds) R[r].blind = s.blinds[r]; if (s.lock) S.locked = 1; S.scene = k; after()
 say({ Evening: "Evening lights are on", Dinner: "Table lit, everything else low", Film: "Lights low, blinds closed, TV on", "Good night": "Lights down, blinds closed, door locked", Away: "Lights down, blinds closed, door locked" }[k], was) }
act.off = () => { const was = snap(); LIGHTS.forEach(l => setL(l, 0)); after(); say("All lights are off", was) }
act.sleep = () => { S.sleep = !S.sleep; sync() }; act.col = i => { S.col = +i; sync() }; act.ac = () => { S.ac = !S.ac; sync() }; act.mode = m => { S.ac = true; S.mode = m; sync() }; act.fan = m => { S.ac = true; S.fan = m; sync() }
act.zone = k => { S.zone = k; sync() }
act.warm = (k, d) => { const r = R[k]; d = +d; if (r.lo + d < 16 || r.hi + d > 30) return; r.lo += d; r.hi += d; sync() }; act.warmz = d => act.warm(S.zone, d)
act.skip = id => { S.skip[id] = S.skip[id] ? 0 : 1; sync() }
act.cam = k => { const v = $("#view"); v.className = "camv"; v.innerHTML = `<button class="x" data-a="shut" aria-label="Close">${ic("x")}</button><div class="cam"><img src="${shotOf(k)}" alt="${CAMS[k]} camera"><span>${CAMS[k]}<small>${clock()}</small></span></div><div class="cr">${Object.entries(CAMS).map(([i, n]) => `<button class="pill" data-a="cam:${i}" aria-pressed="${i === k}">${n}</button>`).join("")}</div>`; v.open || v.showModal() }
act.sheet = () => { const v = $("#view"); v.className = "sheet"; v.innerHTML = `<div class="card"><div class="ct"><div><h2>Routines</h2><p class="sub">Things the house does for you. Turn any of them off.</p></div><button class="x" data-a="shut" aria-label="Close">${ic("x")}</button></div>${ROUT.map(r => `<div class="up rt3"><span class="ic">${ic(r.i)}</span><div><strong>${r.n}</strong><small>${r.h}. ${r.d}</small></div><button class="sw" role="switch" data-a="rout:${r.id}" aria-label="${r.n}" aria-checked="${!S.skip[r.id]}"><span class="k">${ic("power")}</span></button></div>`).join("")}</div>`; v.showModal() }
act.rout = (id, t) => { act.skip(id); t.setAttribute("aria-checked", !S.skip[id]) }
act.shut = () => $("#view").close(); $("#view").addEventListener("click", e => { if (e.target.id === "view") act.shut() })
const pad = () => { const p = $("#pad"); if (!p) return; p.innerHTML = S.pad ? `<p class="sub pinp">Enter your PIN to turn it off. In this demo, any four digits work.</p><div class="pin" role="status" aria-label="${S.pin.length} of 4 digits">${[0, 1, 2, 3].map(i => `<i class="${i < S.pin.length ? "f" : ""}"></i>`).join("")}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="key:${n}">${n}</button>`).join("")}<button data-a="key:x" class="tx">Cancel</button><button data-a="key:0">0</button><button data-a="key:d" class="tx">Delete</button></div>` : "" }
act.alarm = k => { if (k === S.alarm) return; if (S.alarm !== "off") { if (k === "off") { S.pad = 1; S.pin = ""; pad(); return } } S.alarm = k; S.pad = 0; pad(); sync(); say(k === "home" ? "Alarm on. Move around freely inside" : "Alarm on. See you soon") }
act.key = n => { if (n === "x") { S.pad = 0; pad(); return } S.pin = n === "d" ? S.pin.slice(0, -1) : (S.pin + n).slice(0, 4); pad(); const q = $(`[data-a="key:${n}"]`); q && q.focus({ preventScroll: true }); if (S.pin.length > 3) setTimeout(() => { S.alarm = "off"; S.pad = 0; S.pin = ""; pad(); sync(); say("Alarm is off") }, 260) }

/* pop-ups from the top bar */
const pop = w => { const p = $("#pop"), was = p.dataset.w || ""; p.classList.toggle("open", !!w && was !== w); p.dataset.w = was === w ? "" : w; $$(".tools button").forEach(t => t.setAttribute("aria-expanded", !!w && p.dataset.w === t.dataset.a.split(":")[1])) }
act.pop = w => { const same = $("#pop").dataset.w === w; pop(w); if (same) return; if (w === "bell") { S.seen = 1; $(".tools .dot")?.remove() }
 put("pop", $("#pop"), () => `<div class="card">${w === "ask" ? `<h2>Ask your home</h2><form><label class="sr" for="q">What would you like?</label><input id="q" autocomplete="off" placeholder="Turn off the kitchen"><button aria-label="Send">${ic("send")}</button></form><p class="ans" role="status"></p><div class="pills">${["Dim the living room", "Close the blinds", "Is the front door locked?", "Good night"].map(q => `<button class="pill sm" data-a="q:${q}">${q}</button>`).join("")}</div>`
  : w === "bell" ? `<h2>Worth knowing</h2><div class="up rt3"><span class="ic">${ic("wash")}</span><div><strong>${MOMENT[S.when].wash[1] ? "Washing is ready to hang" : "Washing is nearly done"}</strong><small>${MOMENT[S.when].wash[1] ? "Finished at " + MOMENT[S.when].wash[1] : "12 minutes left"}</small></div></div><div class="up rt3"><span class="ic">${ic("cam")}</span><div><strong>Parcel at the front door</strong><small>Left at ${S.when === "day" ? "10:40 am" : "4:15 pm"}</small></div><button class="link" data-a="cam:door">Watch</button></div>`
  : `<h2>Who’s home</h2><div class="up rt3"><span class="av">A</span><div><strong>Alex</strong><small>${MOMENT[S.when].alex}</small></div></div><div class="up rt3"><span class="av s">S</span><div><strong>Sam</strong><small>${MOMENT[S.when].sam}</small></div></div><button class="pill full" data-a="ambient">${ic("frame")}Rest the screen</button><p class="sub">Shows only your house and the time, for a tablet on the wall. Tap to wake it.</p>`}</div>`)
 if (w === "ask") { $("#pop form").onsubmit = e => { e.preventDefault(); ask($("#q").value) }; setTimeout(() => $("#q")?.focus(), 60) } }
act.q = q => { $("#q").value = q; ask(q) }
const ask = raw => { const q = raw.toLowerCase().replace(/’/g, "'"), out = m => { $(".ans").textContent = m; after() }; if (!q.trim()) return
 const k = ORDER.find(k => q.includes({ kids: "kid", entry: "porch" }[k] || k)), off = /\boff\b/.test(q), pc = q.match(/(\d+)\s*(%|per ?cent)/)
 for (const s in SCENES) if (q.trim().replace(/[.!]/g, "") === s.toLowerCase()) { act.scene(s); return out("Done.") }
 if (/good ?night/.test(q)) { act.scene("Good night"); return out("Lights down, blinds closed and the front door is locked.") }
 if (/blind/.test(q)) { const v = /open/.test(q) ? 0 : 100, rs = k && R[k].blind != null ? [k] : ORDER.filter(r => R[r].blind != null); rs.forEach(r => R[r].blind = v); return out(`${rs.length > 1 ? "All blinds are" : R[rs[0]].n + " blinds are"} ${v ? "closing" : "opening"}.`) }
 if (/lock/.test(q)) return out(S.locked ? "Yes, the front door is locked." : "No, the front door is unlocked.")
 if (/temperature|warm|cold|hot/.test(q) && !k) return out(`It’s ${R.living.t.toFixed(0)}° in the living room and ${WHEN[S.when].out}° outside.`)
 if (/(all|every)|lights off/.test(q) && !k) { if (off) { act.off(); return out("All the lights are off.") } act.scene("Evening"); return out("The evening lights are on.") }
 if (k) { const v = off ? 0 : pc ? +pc[1] : /\bdim\b|\blow\b/.test(q) ? 20 : /bright|full/.test(q) ? 100 : 75; if (!lvl(R[k]) || !v) setRoom(k, v); else R[k].x.forEach(l => setL(l, v)); return out(v ? `${R[k].n} lights are at ${v}%.` : `${R[k].n} lights are off.`) }
 out("Try a room’s lights, the blinds, good night, the temperature or the front door.") }

/* resting: only the house and the time. Starts by itself after five quiet minutes. */
let idle = 0
const rest = on => { app.classList.toggle("ambient", on); if (on) { pop(""); top() } setTimeout(place, 20) }
act.ambient = (t, e) => { e && e.stopPropagation(); S.room && act.back(); rest(true) }
const wake = () => { clearTimeout(idle); idle = setTimeout(() => { if (!$("#view").open) { S.room && act.back(); rest(true) } }, 3e5) }
addEventListener("pointerdown", e => { wake(); if (app.classList.contains("ambient")) { e.preventDefault(); e.stopPropagation(); rest(false); const k = q => { q.stopPropagation(); q.preventDefault() }; addEventListener("click", k, { capture: true, once: true }); setTimeout(() => removeEventListener("click", k, true), 500) } }, true)

/* ---------- dragging, holding and keys ---------- */
const drag = (sel, start) => document.addEventListener("pointerdown", e => { const t = e.target.closest(sel); if (!t || e.button || e.target.closest("[data-a]")) return; const mv = start(t, e); if (!mv) return; t.setPointerCapture(e.pointerId); const up = v => { t.removeEventListener("pointermove", mv); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); house.classList.remove("live"); mv.end && mv.end(v) }; t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up) })
drag("[data-sl]", (t, e) => { const s = SL[t.dataset.sl], w = t.clientWidth, x0 = e.clientX, v0 = s.get(), r = t.getBoundingClientRect(); let moved = false
 const mv = m => { const d = m.clientX - x0; if (!moved && Math.abs(d) < 5) return; moved = true; house.classList.add("live"); s.set(clamp(Math.round(v0 + d / w * 100), 0, 100)); sync() }
 mv.end = v => { if (!moved && v.type === "pointerup") s.set(clamp(Math.round((x0 - r.left) / w * 100), 0, 100)); after() }; return mv })
drag("[data-h]", (t, e) => { const k = t.dataset.h, svg = t.closest("svg"); e.preventDefault(); return m => { const q = new DOMPoint(m.clientX, m.clientY).matrixTransform(svg.getScreenCTM().inverse()); let a = Math.atan2(q.y - C.y, q.x - C.x) * 180 / Math.PI; if (a < 0) a += 360; if (a < 90) a = 360; tempTo(k, Math.round(C.t0 + (a - C.a0) / (C.a1 - C.a0) * (C.t1 - C.t0))) } })
const tempTo = (k, v) => { const r = R[S.zone]; v = k === "lo" ? clamp(v, 16, r.hi - 2) : clamp(v, r.lo + 2, 30); if (v !== r[k]) { r[k] = v; sync() } }
drag("[data-rule]", (t, e) => { let x = e.clientX; return m => { const d = Math.trunc((x - m.clientX) / 16); if (d) { x -= d * 16; act.warm(S.zone, d) } } })
const unlock = () => { S.locked = 0; sync(); say("Front door unlocked"); navigator.vibrate && navigator.vibrate(20) }
const hold = t => { if (!S.locked || t._t) return; t.classList.add("go"); t._t = setTimeout(() => { let_(t); unlock() }, 900) }, let_ = t => { clearTimeout(t._t); t._t = 0; t.classList.remove("go") }
document.addEventListener("pointerdown", e => { const t = e.target.closest("[data-hold]"); if (!t || !S.locked) return; hold(t); const u = () => { let_(t); removeEventListener("pointerup", u); removeEventListener("pointercancel", u) }; addEventListener("pointerup", u); addEventListener("pointercancel", u) })
document.addEventListener("keyup", e => { const t = e.target.closest && e.target.closest("[data-hold]"); t && let_(t) })
document.addEventListener("keydown", e => { wake(); const t = e.target, st = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
 if (app.classList.contains("ambient")) { rest(false); return }
 if (e.key === "Escape") { if ($("#pop").dataset.w) pop(""); else if (S.room && !$("#view").open) act.back(); return }
 if ((e.key === "Enter" || e.key === " ") && t.matches && t.matches("polygon")) { e.preventDefault(); const [n, ...a] = t.dataset.a.split(":"); act[n](...a); return }
 if ((e.key === "Enter" || e.key === " ") && t.matches && t.matches("[data-hold]") && S.locked) { e.preventDefault(); e.repeat || hold(t); return }
 if (!st || !t.dataset) return
 if (t.dataset.sl) { const s = SL[t.dataset.sl]; s.set(clamp(s.get() + st * 5, 0, 100)); after() } else if (t.dataset.h) tempTo(t.dataset.h, R[S.zone][t.dataset.h] + st); else return; e.preventDefault() })

/* ---------- on the website, all the dashboards share one household ---------- */
const MAP = { living_room_downlights: "living-d", living_room_lamp: "living-a", living_room_tv_light_strip: "", kitchen_downlights: "kitchen-d", kitchen_pendant: "kitchen-a", dining_room_downlights: "dining-d", bedroom_downlights: "bedroom-d", bedroom_wall_light: "bedroom-a", office_downlights: "office", outside_porch_wall_lights: "entry" }
const framed = (() => { try { return parent !== window } catch (e) { return true } })(); let sent = "", ready = false
const tell = () => { if (!framed || !ready) return; const l = {}; for (const n in MAP) if (MAP[n]) { const x = light(MAP[n]); l[n] = [x.l ? 1 : 0, x.l || x.was || 70] } const m = JSON.stringify({ l, a: { off: "disarmed", home: "armed_night", away: "armed_away" }[S.alarm], t: R.living.hi }); if (m !== sent) { sent = m; try { parent.postMessage({ hsh: "home", state: JSON.parse(m) }, "*") } catch (e) {} } }
if (framed) addEventListener("message", e => { const d = e.data; if (e.source !== parent || !d || d.hsh !== "set" || !d.state) return
 for (const n in MAP) { const q = MAP[n] && (d.state.l || {})[n]; if (!q) continue; const x = light(MAP[n]), v = q[0] ? clamp(+q[1] || 0, 0, 100) : 0; if (Math.abs(v - x.l) > 1) setL(x, v) }
 if (d.state.a) S.alarm = d.state.a === "disarmed" ? "off" : d.state.a === "armed_away" ? "away" : "home"
 if (d.state.t >= 18 && d.state.t <= 28) { R.living.hi = d.state.t; R.living.lo = Math.min(R.living.lo, R.living.hi - 2) } after() })

/* ---------- start ---------- */
$(".tools").innerHTML = `<button class="round press" data-a="pop:ask" aria-label="Ask your home">${ic("ask")}</button><button class="round press" data-a="pop:bell" aria-label="Notifications">${ic("bell")}<span class="dot"></span></button><button class="round me press" data-a="pop:who" aria-label="Who’s home">A</button>`
if (PAGE[Q.get("page")]) S.page = Q.get("page"); if (WHEN[Q.get("when")]) S.when = Q.get("when"); if (R[Q.get("room")]) { S.room = Q.get("room"); S.hint = 0 } if (Q.get("view") === "list") S.view = "list"; S.col = LAST[S.when]; live()
put("when", $("#when"), () => seg(Object.entries(WHEN).map(([k, w]) => [k, w.n, w.i]), "when", () => S.when, "Time of day in this demo"))
put("rest", $("#rest"), () => `<b>${tx(() => clock().replace(/ .m/, ""))}</b><span>${DAY}. ${tx(() => `${WHEN[S.when].out}° outside, ${R.living.t.toFixed(0)}° inside`)}</span>`)
if (framed) try { parent.postMessage({ hsh: "loading" }, "*") } catch (e) {}
draw(); wake(); if (Q.has("rest")) rest(true)
let ww = innerWidth; const re = () => { place(); sizeThumbs(); fit(); if ((ww <= 820) !== small()) draw(); ww = innerWidth }
new ResizeObserver(re).observe(stage); addEventListener("resize", re); document.fonts && document.fonts.ready.then(() => { fit(); sizeThumbs() })
setInterval(() => { if (!document.hidden) for (const x of B) if (x.el && x.zone !== "tags") x.fn(x.el) }, 5000)
Promise.all($$(`#house img[data-l], #house img[data-w="${S.when}"]`).map(i => i.decode().catch(() => {}))).then(() => { ready = true; tell(); app.dataset.ready = 1; if (framed) try { parent.postMessage({ hsh: "drawn" }, "*") } catch (e) {} })
window.__night = { S, R, D, LIGHTS, act, sync, light, lvl }
})()
