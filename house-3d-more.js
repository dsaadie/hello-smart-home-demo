// Every feature we offer, on the dashboard:
//   the bar      all thirteen in a row along the bottom. Pick one and the house acts it out, step by step
//   the pages    blinds, watering, power points, energy, voice, network, cameras and the rest, to use by hand
//   the house    blinds, fans, watering and path lights show in the 3D home itself
// The acting is done by feature-home.js, the same stage the website uses, so the two can never disagree.
import { COVERS, PLUGS, ZONES, FANS } from "./sim-more.js"

await customElements.whenDefined("house-3d")
const t = customElements.get("house-3d").prototype
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
const P = {
  lighting: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.800 1-2.500A6 6 0 0 0 12 3z"/>',
  climate: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>',
  voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  appliances: '<rect x="5" y="3" width="14" height="18" rx="2.500"/><circle cx="12" cy="13.500" r="4"/><path d="M8 6.500h.1M11 6.500h2"/>',
  sensors: '<circle cx="12" cy="12" r="2"/><path d="M8 16a5.600 5.600 0 0 1 0-8M16 8a5.600 5.600 0 0 1 0 8M5.200 18.800a9.600 9.600 0 0 1 0-13.600M18.800 5.200a9.600 9.600 0 0 1 0 13.600"/>',
  blinds: '<path d="M4 4h16M6 4v10h12V4M6 7.500h12M6 11h12M12 14v4"/><circle cx="12" cy="19.500" r="1.500"/>',
  audio: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4h4"/><path d="M12 8v4.500l3 1.800"/>',
  energy: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  power: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9l1 2.500M15 9l-1 2.500M12 14v2.500"/>',
  garden: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 2.500-5 7-5 0 3.500-3 5-7 5z"/>',
  security: '<path d="M12 3 5 6v6c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6z"/><path d="M9 12l2.200 2.200L15 10"/>',
  network: '<path d="M4 9.500a12 12 0 0 1 16 0M7 13a7.500 7.500 0 0 1 10 0M10 16.500a3 3 0 0 1 4 0"/><path d="M12 19.500h.01"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', play: '<path d="M8 5v14l11-7z"/>', hand: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
  fan: '<circle cx="12" cy="12" r="1.800"/><path d="M12 10.200C9 8 9.500 3.500 12.500 3.500s3 4-.5 6.700M13.800 12c2.200-3 6.700-2.500 6.700.5s-4 3-6.700-.5M12 13.800c3 2.200 2.500 6.700-.5 6.700s-3-4 .5-6.700M10.200 12c-2.200 3-6.700 2.500-6.700-.5s4-3 6.700.5"/>',
  lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z"/>', bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500a2 2 0 0 0 4 0"/>', cam: '<path d="M3 8h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3zM16 11l5-3v8l-5-3"/>', drop: '<path d="M12 4c4 5 6 7.500 6 10.500a6 6 0 0 1-12 0C6 11.500 8 9 12 4z"/>', door: '<path d="M6 21V4h12v17M4 21h16M14.500 12.500h.01"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>', batt: '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21.500 11v3M6.500 11v3M10 11v3"/>', walk: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6l3 6M12 14l-3 6M8 11l4-2 4 3"/>', hub: '<rect x="4" y="13" width="16" height="6" rx="2"/><path d="M8 16h.01M11.500 16H16M12 13V9M8.500 7a5 5 0 0 1 7 0"/>',
}
const I = (k, n = 18) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ""}</svg>`

// name on the bar, the page that controls it, and for each step a short name and what is happening
const F = [
  ["lighting", "Lighting", "@lights", [["Sunset", "The lamps come on as the sun goes down."], ["Dinner", "The table stays bright. The rest dims."], ["Movie", "Lights down, strip on, screen on."], ["Goodnight", "One tap, and only the bedroom is lit."]]],
  ["blinds", "Blinds", "@blinds", [["Morning", "The blinds open with your alarm."], ["Glare", "Down just enough to see the screen."], ["Dusk", "Every blind closes itself at dusk."]]],
  ["climate", "Climate", "@climate", [["On your way", "The house is 22° before you walk in."], ["Bedtime", "The bedroom is cool before you get in."], ["Window", "Open a window and the aircon waits."], ["All out", "Last one out, and the aircon stops."]]],
  ["security", "Security", "@alarm", [["Doorbell", "See who it is, wherever you are."], ["Arm", "Doors and windows checked, alarm on."], ["Cameras", "Someone out the back. You see who."]]],
  ["audio", "Music", "@speakers", [["Kitchen", "Morning radio where you’re cooking."], ["Follow you", "Walk to the lounge and it comes along."], ["Whole home", "One playlist, every room in time."]]],
  ["voice", "Voice", "@voice", [["Lights", "Say it, and the lights dim."], ["Blinds", "Close the blinds without getting up."], ["Goodnight", "Two words, and the home goes dark."]]],
  ["sensors", "Sensors", "@sensors", [["Walk in", "The lights come on ahead of you."], ["Reading", "On while you read, off when you leave."], ["Left open", "Rain coming, and the door is still open."], ["Leak", "Water on the floor? Your phone tells you."]]],
  ["appliances", "Appliances", "@appliances", [["Washing", "When it’s done, your phone tells you."], ["Dishes", "It tells you when the dishes are done."], ["Fridge door", "Open for two minutes? You get a nudge."]]],
  ["energy", "Energy", "@energy", [["Right now", "1.4 kW, and exactly what’s using it."], ["11 pm", "Down to 140 W, and most is the fridge."]]],
  ["power", "Power points", "@power", [["In use", "Each one shows what it’s using."], ["Standby off", "At 11 pm the TV’s standby is cut."]]],
  ["garden", "Garden", "@garden", [["Before sunrise", "Ten minutes of water, then it stops."], ["Rain", "Rain on the way, so today is skipped."], ["Sunset", "Terrace lights on as it gets dark."]]],
  ["network", "Network", "@network", [["Weak spots", "We find the weak room and fix it."], ["Devices", "A network just for the smart devices."], ["Internet down", "The home carries on without it."]]],
  ["replay", "Replay", "#fxc", [["6:30 am", "First one up. Kitchen lights on."], ["8:20 am", "Everyone left. The alarm went on."], ["5:40 pm", "First one home, through the front door."], ["8:25 pm", "Movie night in the lounge."], ["10:30 pm", "Everything off, alarm on."]]],
].map(([k, name, page, steps]) => ({ k, name, page, steps }))
const byKey = Object.fromEntries(F.map((f) => [f.k, f]))

const CSS = `
.mo-bar{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:6;max-width:calc(100% - 20px);display:flex;border-radius:24px;border:1px solid rgba(255,255,255,.14);background:rgba(46,48,58,.62);backdrop-filter:blur(22px) saturate(1.5);-webkit-backdrop-filter:blur(22px) saturate(1.5);transition:opacity .25s,transform .3s}
.mo-bar.hid{opacity:0;pointer-events:none;transform:translateX(-50%) translateY(90px);visibility:hidden;transition:opacity .25s,transform .3s,visibility 0s .3s}
.mo-run{display:flex;gap:2px;padding:5px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;border-radius:23px;scroll-padding:0 40px}.mo-run::-webkit-scrollbar{display:none}
.mo-run.l{mask-image:linear-gradient(90deg,transparent,#000 34px);-webkit-mask-image:linear-gradient(90deg,transparent,#000 34px)}.mo-run.r{mask-image:linear-gradient(270deg,transparent,#000 34px);-webkit-mask-image:linear-gradient(270deg,transparent,#000 34px)}.mo-run.l.r{mask-image:linear-gradient(90deg,transparent,#000 34px,#000 calc(100% - 34px),transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 34px,#000 calc(100% - 34px),transparent)}
.mo-run button{flex:none;min-width:74px;height:54px;padding:0 9px;border:0;border-radius:18px;background:transparent;color:rgba(255,255,255,.84);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:12px;font-weight:550;white-space:nowrap;transition:background .2s,color .2s}
.mo-run button:active{background:rgba(255,255,255,.12)}@media (hover:hover){.mo-run button:hover{background:rgba(255,255,255,.1)}}
.mo-run button[aria-pressed=true]{background:#ffcf6b;color:#1b1c22}
.mo-bar button:focus-visible,.mo-cap button:focus-visible,.pan button:focus-visible{outline:2px solid #fff;outline-offset:-2px}
.mo-all{display:none;flex:none;width:66px;margin:5px 5px 5px 0;border:0;border-radius:18px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:12px;font-weight:650;cursor:pointer;flex-direction:column;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
.mo-bar.of .mo-all{display:flex}.mo-all:active{background:rgba(255,255,255,.26)}
.mo-bar.open{flex-direction:column;width:min(430px,calc(100% - 20px));background:rgba(38,40,50,.96);border-radius:26px}
.mo-bar.open .mo-run{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:8px 8px 2px;overflow:visible}.mo-bar.open .mo-run button{min-width:0;width:100%;height:64px;padding:0 2px}
.mo-bar.open .mo-all{width:auto;height:46px;margin:6px 8px 8px;flex-direction:row;font-size:14px;gap:8px}
:host(.mo-open) .mo-cap,:host(.mo-open) .px-sc,:host(.mo-open) .dock,:host(.mo-open) .up-sw{opacity:0!important;pointer-events:none}
.mo-cap{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);z-index:6;width:min(620px,calc(100% - 20px));box-sizing:border-box;padding:13px 14px 13px 18px;border-radius:24px;border:1px solid rgba(255,255,255,.16);background:rgba(40,42,52,.82);backdrop-filter:blur(26px) saturate(1.5);-webkit-backdrop-filter:blur(26px) saturate(1.5);box-shadow:0 18px 50px rgba(0,0,0,.4);transition:opacity .25s,transform .3s}
.mo-cap.hid{opacity:0;pointer-events:none;visibility:hidden;transform:translateX(-50%) translateY(16px)}
.mo-h{display:flex;align-items:flex-start;gap:12px}.mo-h div{flex:1;min-width:0}.mo-h b{display:block;font-size:19px;font-weight:700;letter-spacing:-.02em;line-height:1.2}.mo-h p{margin:3px 0 0;font-size:14.5px;line-height:1.35;opacity:.82;min-height:1.35em}
.mo-h .rb{width:38px;height:38px}
.mo-s{display:flex;gap:7px;margin-top:11px;flex-wrap:wrap}.mo-s button{position:relative;overflow:hidden;height:36px;padding:0 13px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer}
.mo-s button i{position:absolute;inset:0;background:rgba(255,207,107,.42);transform:scaleX(0);transform-origin:0 50%}.mo-s button[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px #ffcf6b}.mo-s button span{position:relative}
.mo-s button.mo-use{margin-left:auto;background:#fff;color:#16171c;display:flex;align-items:center;gap:7px}
:host(.fh-on) .up-sw,:host(.fh-on) .top,:host(.fh-on) .dock,:host(.fh-on) .lbls,:host(.fh-on) .lv,:host(.fh-on) .lv-chips,:host(.fh-on) .lv-fl,:host(.fh-on) .lv-cam,:host(.fh-on) .lv-bar,:host(.fh-on) .px-sc,:host(.fh-on) .px-t,:host(.fh-on) .brand,:host(.fh-on) .hb-ban,:host(.fh-on) .hb-glow,:host(.fh-on) .hb-menu,:host(.fh-on) .fxn,:host(.fh-on) .fl-note,:host(.fh-on) .fl-ob,:host(.fh-on) .fl-ch,:host(.fh-on) .lv-sh{display:none!important}
:host(.fh-on) canvas{pointer-events:none}
.brand{display:none}.px-sc{bottom:88px}
@media (max-aspect-ratio:1/1){.dock{bottom:84px}.px-sc{bottom:152px}.mo-bar{bottom:10px}.mo-cap{bottom:82px;padding:12px 11px 12px 15px}.mo-s button{padding:0 11px}.mo-h b{font-size:18px}}
@media (max-width:480px){.mo-cap .mo-use{margin-left:0!important}}
@media (max-width:480px) and (max-height:620px){.px-sc{display:none}}
.mo-seg{display:flex;gap:7px;margin-top:11px}.mo-seg button,.mo-btn{flex:1;height:42px;border-radius:13px;border:0;background:rgba(255,255,255,.13);color:#fff;font-size:13.5px;font-weight:650;cursor:pointer}.mo-seg button.on,.mo-btn.on{background:#fff;color:#16171c}.mo-seg button:active,.mo-btn:active{background:rgba(255,255,255,.3)}
.mo-btn{flex:none;padding:0 14px;height:36px;font-size:13px}.mo-btn.arm{background:#ffcf6b;color:#1b1c22}
.mo-sl{padding:10px 0 12px}.mo-sl+.mo-sl{border-top:1px solid rgba(255,255,255,.08)}.mo-sl>div{display:flex;justify-content:space-between;font-size:14px;font-weight:500}.mo-sl>div span{opacity:.72;font-size:13px}
.mo-sl input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:30px;margin:4px 0 0;background:none;cursor:pointer;touch-action:pan-y}
.mo-sl input::-webkit-slider-runnable-track{height:8px;border-radius:8px;background:linear-gradient(90deg,#ffcf6b var(--v),rgba(255,255,255,.2) var(--v))}.mo-sl input::-moz-range-track{height:8px;border-radius:8px;background:linear-gradient(90deg,#ffcf6b var(--v),rgba(255,255,255,.2) var(--v))}
.mo-sl input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-8px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4)}.mo-sl input::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:#fff}
.mo-watch{width:100%;height:46px;border-radius:15px;border:0;background:rgba(255,207,107,.16);color:#ffdf9d;font-size:14px;font-weight:650;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
.mo-note{font-size:13px;line-height:1.45;opacity:.74;margin-top:9px}
.mo-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mo-tiles button{min-height:88px;padding:12px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.09);color:#fff;text-align:left;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:8px}.mo-tiles b{display:block;font-size:14.5px;font-weight:650}.mo-tiles small{display:block;font-size:12.5px;opacity:.72;margin-top:2px;line-height:1.3}
.mo-m{margin-top:12px}.mo-m>div{display:flex;justify-content:space-between;gap:10px;font-size:13.5px}.mo-m>div span{opacity:.75}.mo-m>i{display:block;height:6px;border-radius:6px;margin-top:6px;background:rgba(255,255,255,.14);overflow:hidden}.mo-m>i::after{content:"";display:block;height:100%;width:var(--v);border-radius:6px;background:#ffcf6b}
.mo-three{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.mo-three b{display:block;font-size:21px;font-weight:500;letter-spacing:-.02em}.mo-three small{font-size:12.5px;opacity:.72}
.mo-cam{position:relative;border-radius:20px;overflow:hidden;background:#141b33;aspect-ratio:16/9}.mo-cam canvas{position:static;display:block;width:100%;height:100%;opacity:1;transition:none}.mo-cam span{position:absolute;left:10px;bottom:9px;padding:4px 9px;border-radius:9px;background:rgba(10,12,18,.66);font-size:12.5px;font-weight:600}.mo-cam em{position:absolute;right:10px;top:9px;padding:3px 8px;border-radius:8px;background:rgba(10,12,18,.66);font-style:normal;font-size:12px}
.mo-say{display:flex;flex-direction:column;gap:7px}.mo-say p{margin:0;max-width:86%;padding:9px 13px;border-radius:16px 16px 16px 5px;background:rgba(255,255,255,.14);font-size:14px;line-height:1.35}.mo-say p.me{align-self:flex-end;border-radius:16px 16px 5px 16px;background:#ffcf6b;color:#1b1c22}
.mo-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.mo-chips button{height:38px;padding:0 13px;border-radius:12px;border:0;background:rgba(255,255,255,.13);color:#fff;font-size:13.5px;font-weight:550;cursor:pointer}.mo-chips button.on{background:#fff;color:#16171c}
@media (prefers-reduced-motion:reduce){.mo-bar,.mo-cap{transition:none}}`

const card = (cap, body, icon) => `<div class="card" style="padding-top:12px;padding-bottom:10px">${cap ? `<div class="cap">${icon ? I(icon, 17) : ""}${esc(cap)}</div>` : ""}${body}</div>`
const row = (name, value, o = {}) => `<div class="row"${o.go ? ` data-mo="go" data-p="${o.go}" style="cursor:pointer"` : ""}>${o.icon ? `<span class="ico">${I(o.icon, 17)}</span>` : ""}<span class="n">${esc(name)}</span><span class="v ${o.bad ? "bad" : ""}">${esc(value)}</span>${o.tg ? `<button class="tg ${o.on ? "on" : ""}" data-mo="call" data-s="${o.tg.split(".")[0]}.toggle" data-e="${o.tg}" role="switch" aria-checked="${!!o.on}" aria-label="${esc(name)}"></button>` : ""}${o.btn || ""}</div>`
const watch = (k) => `<button class="mo-watch" data-mo="watch" data-f="${k}">${I("play", 16)}Watch it work</button>`
const kw = (w) => (Math.abs(w) >= 1000 ? (w / 1000).toFixed(1) + " kW" : Math.round(w) + " W")
const ago = (iso) => { const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000)); return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.floor(m / 60) + " h ago" }

const CAMS = [
  { name: "Front door", from: [298, 716, 1.75], at: [404, 638, 1.15], fov: 70 },
  { name: "Terrace", from: [-300, 300, 2.3], at: [-430, 720, 0.7], fov: 62 },
  { name: "Side path", from: [-290, 1145, 2.3], at: [-470, 900, 0.5], fov: 66 },
]
const SPEAKERS = [["living", "Living room", "media_player.living_room_echo"], ["kitchen", "Kitchen", "media_player.kitchen_echo"], ["office", "Nursery", "media_player.office_echo"], ["bedroom", "Bedroom", "media_player.bedroom_echo"]]
const SONGS = [["Morning mix", "Playlist"], ["Dinner party", "Playlist"], ["Evening jazz", "Playlist"], ["Acoustic covers", "Playlist"]]

const st = (c, id) => c.s(id), on = (c, id) => ["on", "playing"].includes(st(c, id)?.state), num = (c, id) => +(st(c, id)?.state || 0)
const pos = (c, id) => st(c, id)?.attributes.current_position ?? 100, posText = (p) => (p >= 98 ? "Open" : p <= 2 ? "Closed" : p + "% open")
const speakers = (c) => SPEAKERS.filter((s) => st(c, s[2]))
const slider = (c, b) => { const p = pos(c, b.id); return `<label class="mo-sl"><div>${esc(b.name)}<span>${posText(p)}</span></div><input type="range" min="0" max="100" step="5" value="${p}" style="--v:${p}%" data-cover="${b.id}" aria-label="${esc(b.name)}, how far open"></label>` }
const fanRow = (c, f) => { const s = st(c, f.id), pc = s?.attributes.percentage || 0; return `<div class="row"><span class="ico">${I("fan", 17)}</span><span class="n">${esc(f.name)}</span></div><div class="mo-seg" style="margin:0 0 8px">${[["Off", 0], ["Low", 33], ["Medium", 66], ["High", 100]].map(([n, v]) => `<button class="${(v === 0 ? !pc : Math.abs(pc - v) < 20) ? "on" : ""}" data-mo="call" data-s="fan.set_percentage" data-e="${f.id}" data-d='{"percentage":${v}}'>${n}</button>`).join("")}</div>` }
const plugRow = (c, p) => row(p.name, on(c, p.id) ? kw(num(c, p.id.replace("switch.", "sensor.") + "_power")) : "Off", { icon: "power", tg: p.id, on: on(c, p.id) })

const status = {
  lighting: (c) => { const n = Object.values(c._z).reduce((a, z) => a + (z.st?.n || 0), 0); return n ? n + (n > 1 ? " lights on" : " light on") : "All off" },
  blinds: (c) => { const n = COVERS.filter((b) => pos(c, b.id) > 2).length; return n ? `${n} of ${COVERS.length} open` : "All closed" },
  climate: (c) => { const a = st(c, "climate.aircon"); return a?.state === "off" ? "Aircon off" : `Set to ${a?.attributes.temperature}°` },
  security: (c) => ({ disarmed: "Alarm off", armed_away: "Armed, away", armed_night: "Armed for bed", arming: "Arming" })[st(c, c._c.alarm)?.state] || "Alarm on",
  audio: (c) => { const p = speakers(c).filter((s) => on(c, s[2])); return p.length ? `Playing in ${p.length} room${p.length > 1 ? "s" : ""}` : "Nothing playing" },
  voice: () => "Ready", sensors: (c) => { const n = openings(c).filter((o) => o.on).length; return n ? n + " open" : "All closed" },
  appliances: (c) => { const r = MACHINES.filter((m) => running(c, m[1])); return r.length ? r.map((m) => m[0]).join(", ") + " on" : "Nothing running" },
  energy: (c) => "Using " + kw(num(c, "sensor.home_power")), power: (c) => `${PLUGS.filter((p) => on(c, p.id)).length} of ${PLUGS.length} on`,
  garden: (c) => (ZONES.some((z) => on(c, z.id)) ? "Watering now" : "Next at 5:00 am"), network: (c) => (on(c, "input_boolean.internet") ? "All connected" : "Internet down, home running"), replay: () => "Last 24 hours",
}
const MACHINES = [["Washer", "laundry_washer"], ["Dryer", "laundry_dryer"], ["Dishwasher", "kitchen_dishwasher"]]
const running = (c, n) => st(c, `sensor.${n}_machine_state`)?.state === "run"
const openings = (c) => { const seen = new Set(); return Object.values(c._z).flatMap((z) => (z.cfg.openings || []).filter((o) => !/leak/.test(o.entity) && !seen.has(o.entity) && seen.add(o.entity)).map((o) => ({ name: `${z.cfg.name || z.name}, ${o.name.toLowerCase()}`, on: on(c, o.entity) }))) }

const pages = {
  "@all": (c) => ({ h: c._head("Everything", ["Tap one to use it"]), b: `<div class="mo-tiles">${F.map((f) => `<button data-mo="go" data-p="${f.page}">${I(f.k, 21)}<span><b>${f.name}</b><small>${esc(status[f.k](c))}</small></span></button>`).join("")}</div>` }),
  "@blinds": (c) => {
    const ps = COVERS.map((b) => pos(c, b.id)), all = (v) => ps.every((p) => Math.abs(p - v) < 3)
    return { h: c._head("Blinds", [status.blinds(c)]), b: card("Every blind", `<div class="mo-seg">${[["Open", 100], ["Half", 50], ["Close", 0]].map(([n, v]) => `<button class="${all(v) ? "on" : ""}" data-mo="blinds" data-v="${v}">${n}</button>`).join("")}</div>`, "blinds") + [["Level 1", false], ["Level 2", true]].map(([n, u]) => [n, COVERS.filter((b) => b.room.startsWith("up_") === u)]).filter(([, l]) => l.length && (c._up || l[0].room[2] !== "_")).map(([n, l]) => card(n, l.map((b) => slider(c, b)).join(""))).join("") + watch("blinds") + card("On their own", row("Open", "7:00 am") + row("Part way for the glare", "2:30 pm") + row("Close", "At dusk")) }
  },
  "@garden": (c) => ({ h: c._head("Garden", [status.garden(c)]), b: card("Watering", ZONES.map((z) => row(z.name, on(c, z.id) ? "Watering" : z.min + " min", { icon: "drop", tg: z.id, on: on(c, z.id) })).join("") + '<div class="mo-note">It turns itself off when the time is up. Here, ten minutes takes twenty seconds.</div>', "garden") + card("", row("Skip when rain is forecast", "", { icon: "drop", tg: "switch.skip_watering_when_rain", on: on(c, "switch.skip_watering_when_rain") }) + row("Path lights", on(c, "switch.path_lights") ? "On" : "Off", { icon: "lighting", tg: "switch.path_lights", on: on(c, "switch.path_lights") })) + watch("garden") }),
  "@power": (c) => ({ h: c._head("Power points", [status.power(c), kw(PLUGS.reduce((a, p) => a + num(c, p.id.replace("switch.", "sensor.") + "_power"), 0))]), b: card("What each one is using", PLUGS.map((p) => plugRow(c, p)).join(""), "power") + `<button class="wide" data-mo="standby">${I("power", 18)}Turn off standby</button>` + watch("power") + card("", '<div class="mo-note" style="margin:0">We don’t connect plug-in heaters.</div>') }),
  "@energy": (c) => {
    const use = num(c, "sensor.home_power"), sol = num(c, "sensor.solar_power"), bat = num(c, "sensor.battery_power"), grid = num(c, "sensor.grid_power"), soc = num(c, "sensor.home_battery"), u = c.demoHome.using()
    const plugs = PLUGS.reduce((a, p) => a + (u[p.id] || 0), 0), list = [["Aircon", u.aircon], ["Dishwasher", u.dishwasher], ["Dryer", u.dryer], ["Washer", u.washer], ["Fridge", u.fridge], ["TV, lamps and chargers", plugs], ["Lights", u.lights], ["Always on", u.standby]].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1])
    return { h: c._head("Energy", [`Using ${kw(use)}`]), b: card("Right now", row("Solar", kw(sol), { icon: "sun" }) + row(`Battery, ${soc}%`, bat < -5 ? `Charging, ${kw(-bat)}` : bat > 5 ? `Giving ${kw(bat)}` : "Resting", { icon: "batt" }) + row(grid < 0 ? "Sent to the grid" : "From the grid", kw(Math.abs(grid)), { icon: "energy" }), "energy") + card("What’s using it", list.map(([n, w]) => `<div class="mo-m"><div>${esc(n)}<span>${kw(w)}</span></div><i style="--v:${Math.max(2, Math.round((w / list[0][1]) * 100))}%"></i></div>`).join("")) + card("Cost", '<div class="mo-three"><div><b>$2.10</b><small>Today</small></div><div><b>$16.40</b><small>This week</small></div><div><b>$71.80</b><small>This month</small></div></div>') + watch("energy") }
  },
  "@voice": (c) => ({ h: c._head("Voice", ["Tap a line to say it"]), b: `<div class="card"><div class="mo-say">${(c._moSaid ||= [["", "Hi. What would you like?"]]).slice(-4).map(([w, x]) => `<p class="${w}">${esc(x)}</p>`).join("")}</div><div class="mo-chips">${["Dim the lights", "Close the blinds", "Open the blinds", "Play some jazz", "How warm is it?", "Is anything open?", "Goodnight"].map((q) => `<button data-mo="say">${q}</button>`).join("")}</div></div>` + watch("voice") + card("", `<div class="mo-note" style="margin:0">${on(c, "input_boolean.internet") ? "This assistant stays inside the home. Alexa and Google speakers can be added, and they need the internet." : "The internet is down, and this assistant still answers. An Alexa or Google speaker would not."}</div>`) }),
  "@sensors": (c) => {
    const M = [["Living room", "binary_sensor.living_room_presence"], ["Kitchen", "binary_sensor.kitchen_motion"], ["Dining", "binary_sensor.dining_room_motion"], ["Bedroom", "binary_sensor.bedroom_motion"], ["Nursery", "binary_sensor.office_motion"]].filter((m) => st(c, m[1])), leak = on(c, "binary_sensor.laundry_leak")
    return { h: c._head("Sensors", [status.sensors(c)]), b: card("Rooms", M.map(([n, id]) => row(n, on(c, id) ? "Someone’s here" : "Quiet", { icon: "walk" })).join(""), "sensors") + card("Doors and windows", openings(c).map((o) => row(o.name, o.on ? "Open" : "Closed", { icon: "door", bad: o.on })).join("")) + card("Leaks", row("Laundry floor", leak ? "Water found" : "Dry", { icon: "drop", bad: leak, btn: `<button class="mo-btn" data-mo="leak" ${leak ? "disabled" : ""}>Spill some</button>` }) + '<div class="mo-note">A leak sensor sends an alert. It doesn’t turn the water off.</div>') + watch("sensors") }
  },
  "@appliances": (c) => ({
    h: c._head("Appliances", [status.appliances(c)]),
    b: card("Laundry and dishes", MACHINES.filter((m) => st(c, `sensor.${m[1]}_machine_state`)).map(([n, k]) => { const f = st(c, `sensor.${k}_estimated_finish`)?.state, left = Math.round((new Date(f) - Date.now()) / 60000); return row(n, running(c, k) ? (left > 0 ? left + " min left" : "Running") : "Off", { icon: "appliances" }) }).join(""), "appliances") + card("Fridge", row("Door", on(c, "binary_sensor.kitchen_fridge_door") ? "Open" : "Closed", { bad: on(c, "binary_sensor.kitchen_fridge_door") }) + row("Fridge", num(c, "sensor.kitchen_fridge_temperature") + "°") + row("Freezer", num(c, "sensor.kitchen_fridge_freezer_temperature") + "°") + row("Water filter used", num(c, "sensor.kitchen_fridge_water_filter_usage") + "%")) + watch("appliances") + card("", '<div class="mo-note" style="margin:0">It watches and reminds. It never switches an appliance on.</div>'),
  }),
  "@network": (c) => {
    const up = on(c, "input_boolean.internet"), R = [["Living room", 98], ["Kitchen", 91], ["Nursery", 88], ["Bedroom", 84], ["Rumpus room", 86], ["Terrace", 72]]
    return { h: c._head("Network", [status.network(c)]), b: card("", row("Internet", up ? "Connected" : "Down", { icon: "network", bad: !up, btn: `<button class="mo-btn" data-mo="call" data-s="input_boolean.toggle" data-e="input_boolean.internet">${up ? "Unplug it" : "Plug it in"}</button>` }) + row("The hub, in your home", "Running", { icon: "hub" }) + row("Smart devices, own network", "46 online") + row("Phones and laptops", "9 online")) + (up ? "" : card("", '<div class="mo-note" style="margin:0;opacity:.9">Lights, blinds, sensors and automations are all still working. Go back to the home and try them.</div>')) + card("Wi-Fi, room by room", R.map(([n, v]) => `<div class="mo-m"><div>${n}<span>${v > 85 ? "Strong" : "Good"}</span></div><i style="--v:${v}%"></i></div>`).join(""), "network") + watch("network") }
  },
  "@cams": (c) => ({ h: c._head("Cameras", [`${CAMS.length} cameras`, "Doorbell " + ago(st(c, "event.front_doorbell")?.state)]), b: `<button class="wide" data-mo="ring">${I("bell", 18)}Ring the doorbell</button>` + CAMS.map((k, i) => `<div class="mo-cam"><canvas width="640" height="360" data-cam3="${i}" role="img" aria-label="${k.name} camera"></canvas><span>${k.name}</span><em>Live</em></div>`).join("") + watch("security") }),
  "@speakers": (c) => {
    const sp = speakers(c), pl = sp.filter((s) => on(c, s[2])), cur = pl[0] && st(c, pl[0][2]).attributes, pick = (c._moRooms ||= new Set(pl.length ? pl.map((s) => s[0]) : ["living"]))
    return { h: c._head("Music", [status.audio(c)]), b: card(cur ? "Now playing" : "Choose something", `${cur ? `<div style="font-size:21px;font-weight:650;letter-spacing:-.02em;margin-top:9px">${esc(cur.media_title)}</div><div class="mo-note" style="margin-top:2px">${pl.map((s) => s[1]).join(", ")}</div><button class="wide" style="margin-top:12px" data-mo="stop">Stop</button>` : ""}<div class="mo-chips">${SONGS.map(([s]) => `<button class="${cur?.media_title === s ? "on" : ""}" data-mo="song">${s}</button>`).join("")}</div>`, "audio") + card("Where it plays", `<div class="mo-chips">${sp.map((s) => `<button class="${pick.has(s[0]) ? "on" : ""}" data-mo="room" data-r="${s[0]}" aria-pressed="${pick.has(s[0])}">${s[1]}</button>`).join("")}<button class="${sp.every((s) => pick.has(s[0])) ? "on" : ""}" data-mo="room" data-r="*">Whole home</button></div>`) + card("Volume", sp.map((s) => { const v = Math.round((st(c, s[2]).attributes.volume_level ?? 0.35) * 100); return `<label class="mo-sl"><div>${s[1]}<span>${v}%</span></div><input type="range" min="0" max="100" step="5" value="${v}" style="--v:${v}%" data-vol="${s[2]}" aria-label="${s[1]} volume"></label>` }).join("")) + watch("audio") }
  },
}

// ---- pages the dashboard already had keep what they show, with the new things added
const addTo = (name, fn) => { const f = t[name]; t[name] = function (...a) { const r = f.apply(this, a); if (r && this.demoHome) try { r.b += fn(this, ...a) } catch (e) { console.error("house-3d-more", e) } return r } }
addTo("_pClimate", (c) => card("Ceiling fans", FANS.map((f) => fanRow(c, f)).join(""), "fan") + watch("climate"))
addTo("_pAll", () => watch("lighting"))
addTo("_pAlarm", (c) => { const open = st(c, "lock.front_door")?.state === "unlocked"; return card("Front door", row(open ? "Unlocked" : "Locked", open ? "Locks again in 15 seconds" : "", { icon: "lock", bad: open, btn: `<button class="mo-btn ${c._moArm > Date.now() ? "arm" : ""}" data-mo="lock">${open ? "Lock" : c._moArm > Date.now() ? "Tap again" : "Unlock"}</button>` }) + row("Doorbell", ago(st(c, "event.front_doorbell")?.state), { icon: "bell", go: "@cams" }) + row("Cameras", CAMS.length + " live", { icon: "cam", go: "@cams" }), "door") + watch("security") })
addTo("_pRoom", (c, z) => {
  const b = COVERS.filter((x) => x.room === z.id), p = PLUGS.filter((x) => x.room === z.id), f = FANS.filter((x) => x.room === z.id)
  return (b.length ? card("Blinds", b.map((x) => slider(c, x)).join(""), "blinds") : "") + (f.length ? card("Ceiling fan", f.map((x) => fanRow(c, x)).join(""), "fan") : "") + (p.length ? card("Power points", p.map((x) => plugRow(c, x)).join(""), "power") : "") + (z.id === "back" ? card("Garden", row(ZONES[0].name, on(c, ZONES[0].id) ? "Watering" : "Next at 5:00 am", { icon: "drop", tg: ZONES[0].id, on: on(c, ZONES[0].id) }) + row("Path lights", on(c, "switch.path_lights") ? "On" : "Off", { icon: "lighting", tg: "switch.path_lights", on: on(c, "switch.path_lights") }), "garden") : "") + (["front", "foyer"].includes(z.id) ? card("Front door", row("Lock", st(c, "lock.front_door")?.state === "unlocked" ? "Unlocked" : "Locked", { icon: "lock", go: "@alarm" }) + row("Doorbell and cameras", CAMS.length + " live", { icon: "cam", go: "@cams" }), "door") : "")
})
const panel0 = t._panel
t._panel = function (...a) {
  if (this._moDrag) return
  const mk = this.demoHome && pages[this._sel]; if (!mk) return panel0.apply(this, a)
  const p = mk(this), key = p.h + p.b
  if (key === this._pkey) return
  // a redraw must not lose the button somebody is on
  const act = this.shadowRoot.activeElement, path = act && this._$("#pb").contains(act) ? [...this._$("#pb").querySelectorAll("button,input")].indexOf(act) : -1
  this._pkey = key; this._$("#ph").innerHTML = p.h; this._$("#ph").style.background = ""; this._$("#pb").innerHTML = p.b
  if (path >= 0) this._$("#pb").querySelectorAll("button,input")[path]?.focus({ preventScroll: true })
  if (this._sel === "@cams") this._mo?.film()
}
const select0 = t._select
t._select = function (k) {
  // the dashboard settles on the quarter turn nearest to where it is, so coming off the blinds page it is told where it stood before
  const was = this._moAz, o = this._o, now = o?.az
  if (was != null && k !== "@blinds") { o.az = was; this._moAz = null }
  const r = select0.call(this, k)
  if (was != null && k !== "@blinds") { let a = now; const to = this._g.az; while (a - to > Math.PI) a -= 2 * Math.PI; while (to - a > Math.PI) a += 2 * Math.PI; o.az = a; if (this._tw) this._tw.f.az = a }
  this._mo?.face(k === "@blinds" ? (this._up?.level === 2 ? "up_kids_window" : "living_back_window_1") : null); return r
}
const act0 = t._act
t._act = function (e) { const b = e.target.closest?.("[data-mo]"); if (b && this._mo) { this._hap?.(); return this._mo.act(b) } return act0.call(this, e) }
// the bar takes a strip along the bottom, so the house stands a little higher
const offset0 = t._offset
t._offset = function (snap) {
  offset0.call(this, snap); if (this._sel || !this._mo) return
  const lift = this._h > this._w ? 0.035 * this._h : 0.075 * this._h, k = this._vc[1] === this._vt[1]
  this._vt[1] += lift; if (snap || k) { this._vc[1] += lift; this._cam.setViewOffset(this._w, this._h, this._vc[0], this._vc[1], this._w, this._h); this._cam.updateProjectionMatrix() }
}

function init(c) {
  const root = c.shadowRoot, el = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; root.appendChild(d); return d }
  const css = document.createElement("style"); css.textContent = CSS; root.appendChild(css)
  const bar = el("mo-bar hid", `<div class="mo-run" role="toolbar" aria-label="See each feature working">${F.map((f) => `<button data-f="${f.k}" aria-pressed="false">${I(f.k, 21)}<span>${f.name}</span></button>`).join("")}</div><button class="mo-all" aria-expanded="false" aria-label="Show all ${F.length} features"></button>`), run = bar.firstChild, all = bar.lastChild
  const cap = el("mo-cap hid"); cap.setAttribute("role", "status")
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, sc = root.querySelector(".px-sc")
  let stage = null, making = null, cur = null, step = 0, dur = 0, back = 1
  const call = (s, id, data = {}) => { const [d, v] = s.split("."); c._call(d, v, { entity_id: id, ...data }); c._pkey = ""; if (c._sel) c._panel() }

  // ---- the stage is fetched once the detailed house is standing
  const ready = () => { const b = c._bk; return c._ready && c._lv && (!c._c.detail || (b && (b.shown || b.off || b.dead))) }
  const make = () => (making ||= (async () => {
    while (!ready()) await new Promise((r) => setTimeout(r, 150))
    const { start } = await import("./feature-home.js"); stage = start(c, c.demoHome, { live: true, tell }); fans(); live(); return stage
  })().catch((e) => { making = null; throw e }))
  const tell = (m) => {
    if (!cur) return
    if (m.step && m.step[0] === cur.k) { step = m.step[1]; dur = m.dur; caption() }
    if (m.end && m.end[0] === cur.k && !still) stage.play(cur.k, (m.end[1] + 1) % cur.steps.length) // round again until something else is picked
  }

  // ---- the bar and its words
  const caption = (msg) => {
    const [, line] = cur.steps[step]
    cap.innerHTML = `<div class="mo-h"><div><b>${cur.name}</b><p>${esc(msg || line)}</p></div><button class="rb" data-c="x" aria-label="Back to the dashboard">${I("x", 17)}</button></div><div class="mo-s">${cur.steps.map(([n], i) => `<button data-i="${i}" aria-pressed="${i === step}">${i === step && !msg ? "<i></i>" : ""}<span>${n}</span></button>`).join("")}<button class="mo-use" data-c="use">${I("hand", 16)}Try it yourself</button></div>`
    const f = cap.querySelector("i"); if (f && dur && f.animate) f.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: still ? 0 : dur * 1000, fill: "forwards" })
    room()
  }
  const room = () => { if (stage?.on) { const h = c._h || 1, top = cap.offsetTop || h - 200; stage.pad({ t: 0.09, b: Math.min(0.52, (h - top + 10) / h), l: 0.03, r: 0.03, left: 0.03 }) } }
  // on a narrow screen the row runs off the edge, so a button that never moves says how many there are and lays them all out
  const spread = (v) => { if (v === bar.classList.contains("open") && all.innerHTML) return; bar.classList.toggle("open", v); c.classList.toggle("mo-open", v); all.setAttribute("aria-expanded", v); all.setAttribute("aria-label", v ? "Close the list of features" : `Show all ${F.length} features`); all.innerHTML = v ? I("x", 19) + "<span>Close</span>" : I("grid", 21) + `<span>All ${F.length}</span>`; if (v) run.scrollLeft = 0; else mark(); edges() }
  const edges = () => { const o = bar.classList.contains("open"); bar.classList.toggle("of", o || run.scrollWidth > (c._w || 0) - 24); if (o) return void run.classList.remove("l", "r"); run.classList.toggle("l", run.scrollLeft > 6); run.classList.toggle("r", run.scrollLeft + run.clientWidth < run.scrollWidth - 6) }
  const show = async (k, i = 0) => {
    const f = byKey[k]; if (!f) return; cur = f; step = i; dur = 0
    if (c._sel) c._select(null)
    bar.classList.remove("hid"); cap.classList.remove("hid"); mark()
    if (!stage) { caption("Getting the house ready…"); try { await make() } catch (e) { console.error("house-3d-more", e); if (cur === f) caption("That didn’t load. Check your connection and tap it again."); return } if (cur !== f) return }
    caption(); if (!stage.on) { face(null); if (c._up) { back = c._up.level; c._up.go(1, true) } stage.enter() } room(); stage.play(k, step)
  }
  const mark = () => { for (const b of run.children) { const on = !!cur && b.dataset.f === cur.k; b.setAttribute("aria-pressed", on); if (on) run.scrollTo({ left: b.offsetLeft - (run.clientWidth - b.offsetWidth) / 2, behavior: still ? "auto" : "smooth" }) } }
  const close = () => { if (!cur) return; const k = cur.k; cur = null; cap.classList.add("hid"); mark(); if (stage?.on) { stage.leave(); if (back === 2) c._up?.go(2); if (back === 2 && !c._sel) c._home(); back = 1 } live(); seat(); return k }
  const go = (p) => { if (p[0] === "#") { c._select(null); root.querySelector(p)?.click() } else c._select(p) }
  run.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; c._hap?.(); spread(false); if (cur?.k === b.dataset.f) close(); else show(b.dataset.f) })
  all.addEventListener("click", () => { c._hap?.(); spread(!bar.classList.contains("open")) })
  root.addEventListener("pointerdown", (e) => { if (bar.classList.contains("open") && !bar.contains(e.target)) spread(false) }, true)
  run.addEventListener("scroll", edges, { passive: true })
  run.addEventListener("wheel", (e) => { if (!e.deltaX && run.scrollWidth > run.clientWidth) { run.scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false })
  cap.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; c._hap?.()
    if (b.dataset.i) { step = +b.dataset.i; dur = 0; caption(); if (stage?.on) stage.play(cur.k, step) } else if (b.dataset.c === "x") close(); else { const p = cur.page; close(); go(p) }
  })
  window.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (bar.classList.contains("open")) { spread(false); all.focus() } else if (cur) close() })
  // the bar is there whenever the scenes are: not over a page, a menu or the replay
  const seat = () => { const away = !!c._sel || c._rpT != null || !!root.querySelector(".hb-ov:not(.hid)") || c.classList.contains("fl-amb") || c.classList.contains("lv-x"); c._up?.seat(away || !!cur); if (away) spread(false); if (!cur) bar.classList.toggle("hid", away) }
  const mo = new MutationObserver(seat); if (sc) mo.observe(sc, { attributes: true, attributeFilter: ["class"] }); mo.observe(c, { attributes: true, attributeFilter: ["class"] })
  new ResizeObserver(() => { edges(); room() }).observe(c)

  // ---- the dashboard's own house: blinds, watering, path lights, fans and music as they really stand
  const fan = {}, was = {}
  const fans = () => { const { T, X, Z } = stage.kit, fx = stage.fx
    for (const f of FANS) { const g = new T.Group(), m = fx.solid(0xefe7da), h = fx.solid(0x4a3a2c); g.position.set(X(f.at[0]), 2.25, Z(f.at[1])); fx.put(new T.CylinderGeometry(0.1, 0.12, 0.1, 24), h, 0, 0, 0, g); for (let i = 0; i < 4; i++) { const b = new T.Group(); b.rotation.y = (i * Math.PI) / 2; fx.put(new T.BoxGeometry(0.56, 0.015, 0.13), m, 0.36, 0, 0, b); g.add(b) } g.visible = false; fx.G.add(g); fan[f.id] = { g, v: 0 } }
    fx.every((dt) => { let m = false; for (const k in fan) { const q = fan[k]; q.g.visible = q.v > 0.02 && !stage.on; if (q.g.visible) { q.g.scale.setScalar(Math.min(1, q.v * 4)); if (!still) { q.g.rotation.y -= dt * q.v * 9; m = true } } } return m })
  }
  const live = () => {
    if (c._up) for (const b of COVERS) if (c._up.has(b.key)) c._up.blind(b.key, 1 - pos(c, b.id) / 100)
    if (!stage || stage.on) return; const { fx, to, sun } = stage, sky = c._bk?.sky
    sun.el = sky === "day" ? 40 : sky === "night" ? -14 : st(c, "sun.sun")?.attributes.elevation ?? 40
    stage.kit.lamp = Math.max(0, ...["living_room_downlights", "living_room_lamp", "dining_room_downlights", "kitchen_downlights"].map((n) => (on(c, "light." + n) ? 0.7 : 0)))
    for (const b of fx.blinds) { const k = COVERS.find((x) => x.key === b.key), v = 1 - pos(c, k.id) / 100; if (was[k.id] !== v || Math.abs(b.v - v) > 0.01) { was[k.id] = v; to(b, "v", v, 1.8) } }
    const w = on(c, ZONES[0].id) ? 1 : 0; if (was.wet !== w || w !== Math.round(fx.wet.v)) { was.wet = w; to(fx.wet, "v", w, 0.8) } fx.wet.show = 1
    const p = on(c, "switch.path_lights") ? 1 : 0; for (const l of fx.lanterns) { l.show = 1; to(l, "v", p, 0.6) }
    for (const f of FANS) to(fan[f.id], "v", (st(c, f.id)?.attributes.percentage || 0) / 100, 1)
    stage.wake()
  }
  const hear = (rooms) => { if (!stage || stage.on) return; for (const [r] of SPEAKERS) stage.fx.music(r, rooms.includes(r) ? 1 : 0); clearTimeout(hear.t); hear.t = setTimeout(() => { if (!stage.on) for (const [r] of SPEAKERS) stage.fx.music(r, 0) }, 9000) }

  // on the blinds page the house turns to the window being worked, and keeps that wall standing
  let facing = null
  const face = (key) => {
    const u = c._up, mine = u?.has(key); if (u) { if (mine) u.go(2); else if (key) u.go(1); u.hold(mine ? u.beside(mine) : null) }
    if (!stage || stage.on || c._flat) return; const b = mine ? { n: mine.n } : key && stage.fx.blinds.find((x) => x.key === key), side = b ? b.n.join() : null
    if (side === facing) return; facing = side; if (b) c._moAz ??= c._o.az
    if (!b || mine) stage.hold(null); if (!b) return
    if (!mine) stage.hold(Object.fromEntries(stage.fx.blinds.filter((x) => x.n.join() === side).map((x) => [x.piece, 1])))
    const lean = 0.45, az = Math.atan2(b.n[0], b.n[1]) - lean * (b.n[0] ? 1 : -1) * (b.n[0] || 1), g = c._g; g.az = az; while (g.az - c._o.az > Math.PI) g.az -= 2 * Math.PI; while (c._o.az - g.az > Math.PI) g.az += 2 * Math.PI; c._dirty = true
  }

  // ---- camera pictures are taken inside the 3D house itself
  const shoot = (i, cv) => { const k = CAMS[i]; stage.snap(k.from, k.at, k.fov, cv.width, cv.height, cv); stage.wake(); c._dirty = true }
  const film = () => make().then(() => { if (c._sel === "@cams") for (const cv of root.querySelectorAll("[data-cam3]")) shoot(+cv.dataset.cam3, cv) }).catch(() => {})
  setInterval(() => { if (c.isConnected && !document.hidden && c._sel === "@cams") film() }, 4000)

  const plain = (q) => {
    const h = c.demoHome.states, lit = Object.keys(h).filter((id) => id.startsWith("light.") && !/outside|foyer/.test(id))
    if (/dim/i.test(q)) { const o = lit.filter((id) => on(c, id)), dim = o.length ? o : ["light.living_room_lamp"]; c._call("light", "turn_on", { entity_id: dim, brightness_pct: 25 }); return o.length ? "Dimmed to 25%." : "They were off, so I’ve put the lamp on low." }
    if (/close.*blind/i.test(q)) { blinds(0); return "Closing every blind." } if (/open.*blind/i.test(q)) { blinds(100); return "Opening every blind." }
    if (/jazz/i.test(q)) { play("Evening jazz", ["living"]); return "Evening jazz, in the living room." }
    if (/warm/i.test(q)) return `It’s ${num(c, "sensor.living_room_echo_temperature").toFixed(1)}° in the living room, and ${Math.round(st(c, "weather.forecast_home").attributes.temperature)}° outside.`
    if (/open\?/i.test(q)) { const o = openings(c).filter((x) => x.on); return o.length ? "Yes: " + o.map((x) => x.name.toLowerCase()).join("; ") + "." : "No, everything’s closed." }
    c._call("light", "turn_off", { entity_id: Object.keys(h).filter((id) => id.startsWith("light.")) }); blinds(0); c._call("alarm_control_panel", "alarm_arm_night", { entity_id: c._c.alarm }); return "Goodnight. Lights off, blinds closed, alarm on."
  }
  const blinds = (v) => c._call("cover", "set_cover_position", { entity_id: COVERS.map((b) => b.id), position: v })
  const play = (title, rooms) => { for (const [r, , id] of speakers(c)) c.demoHome.set(id, rooms.includes(r) ? "playing" : "idle", rooms.includes(r) ? { media_title: title, media_artist: "Playlist" } : null, "you"); c.demoHome.flush(); hear(rooms) }
  const act = (b) => {
    const d = b.dataset, k = d.mo, redraw = () => { c._pkey = ""; if (c._sel) c._panel() }
    if (k === "go") return go(d.p)
    if (k === "watch") return void show(d.f)
    if (k === "call") return call(d.s, d.e, d.d ? JSON.parse(d.d) : {})
    if (k === "blinds") { blinds(+d.v); return redraw() }
    if (k === "standby") { for (const p of PLUGS) if (p.idle && num(c, p.id.replace("switch.", "sensor.") + "_power") <= p.idle) c._call("switch", "turn_off", { entity_id: p.id }); c._toast?.("Standby is off. Anything in use stays on."); return redraw() }
    if (k === "leak") { const id = "binary_sensor.laundry_leak"; c.demoHome.set(id, "on", null, "you"); c.demoHome.flush(); setTimeout(() => { c.demoHome.set(id, "off", null, "you"); c.demoHome.flush() }, 9000); return redraw() }
    if (k === "lock") { const open = st(c, "lock.front_door").state === "unlocked"; if (open) call("lock.lock", "lock.front_door"); else if (c._moArm > Date.now()) { c._moArm = 0; call("lock.unlock", "lock.front_door") } else { c._moArm = Date.now() + 4000; setTimeout(redraw, 4100) } return redraw() }
    if (k === "ring") { c.demoHome.set("event.front_doorbell", new Date().toISOString(), null, "you"); c.demoHome.flush(); if (stage) stage.fx.ping([298, 738, 1.25], { n: 3, r: 1, gap: 0.4 }); c._toast?.("Someone’s at the front door."); root.querySelector("#pb").scrollTop = 0; return redraw() }
    if (k === "say") { const q = b.textContent; c._moSaid.push(["me", q], ["", plain(q)]); return redraw() }
    if (k === "song") { const r = [...c._moRooms]; play(b.textContent, r.length ? r : ["living"]); return redraw() }
    if (k === "stop") { play("", []); return redraw() }
    if (k === "room") { const s = c._moRooms, all = speakers(c).map((x) => x[0]); if (d.r === "*") { const full = all.every((r) => s.has(r)); s.clear(); (full ? ["living"] : all).forEach((r) => s.add(r)) } else if (s.has(d.r)) s.delete(d.r); else s.add(d.r); const now = speakers(c).find((x) => on(c, x[2])); if (now) play(st(c, now[2]).attributes.media_title, [...s]); return redraw() }
  }
  const pan = root.querySelector(".pan")
  pan.addEventListener("input", (e) => { const i = e.target; if (i.type !== "range") return; c._moDrag = 1; i.style.setProperty("--v", i.value + "%"); i.previousElementSibling.lastChild.textContent = i.dataset.cover ? posText(+i.value) : i.value + "%"; if (i.dataset.cover) { const k0 = COVERS.find((k) => k.id === i.dataset.cover).key, b = stage?.fx.blinds.find((x) => x.key === k0); if (c._up?.has(k0)) { face(k0); c._up.blind(k0, 1 - i.value / 100, 1) } else if (b) { face(b.key); stage.to(b, "v", 1 - i.value / 100, 0.25); stage.wake() } } })
  pan.addEventListener("change", (e) => { const i = e.target; if (i.type !== "range") return; c._moDrag = 0; if (i.dataset.cover) call("cover.set_cover_position", i.dataset.cover, { position: +i.value }); else call("media_player.volume_set", i.dataset.vol, { volume_level: i.value / 100 }) })

  ;(c._menuX ||= []).unshift({ first: true, icon: P.grid, label: "Everything in this home", fn: () => c._select("@all") })
  root.querySelector(".px-r .blk")?.addEventListener("click", (e) => { e.stopImmediatePropagation(); c._select("@energy") }, true)
  c._mo = { act, face, film, live, seat, show, close, get stage() { return stage } }
  spread(false); c._offset(1); seat(); edges(); setTimeout(edges, 600)
  const want = new URLSearchParams(location.search).get("feature"); if (want && byKey[want]) show(want)
  else if (window.requestIdleCallback) requestIdleCallback(() => make().catch(() => {}), { timeout: 4000 }); else setTimeout(() => make().catch(() => {}), 2500)
}
const sync0 = t._sync
t._sync = function () {
  sync0.call(this)
  if (this._ready && this.demoHome && this._pxs && this._lv && !this._moI) { this._moI = 1; try { init(this) } catch (e) { console.error("house-3d-more", e) } }
  if (this._mo && !this._mo.stage?.on) try { if (!this._moDrag) this._mo.live(); this._mo.seat() } catch (e) { console.error("house-3d-more", e) }
}
