// Everything written over the picture: labels tied to a place in the house, the time of day, a message arriving on a phone,
// words spoken out loud, and a power meter. They are ordinary page elements, so they stay sharp and never hide behind a wall.
export function makeWords({ T, X, Z, root, card, to, still, clamp, narrow, now }) {
  const css = document.createElement("style")
  css.textContent = `
.fh{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden;font-family:Geist,system-ui,sans-serif;color:#fcf8f2;font-size:16px;letter-spacing:-.008em;--hot:#ff640a}
.fh-t{position:absolute;left:0;top:0;opacity:0;transition:opacity .3s}.fh-t.on{opacity:1}.fh-t.on.under{opacity:0;transition-duration:.15s}
.fh-t>i{position:absolute;left:-5px;top:-5px;width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px rgba(16,13,11,.55),0 0 0 4.5px var(--c)}
.fh-t.on>i::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid var(--c);animation:fhp 1.1s cubic-bezier(.2,.7,.3,1) 2 both}
@keyframes fhp{from{transform:scale(.6);opacity:.95}to{transform:scale(3.4);opacity:0}}
.fh-t>s{position:absolute;left:0;top:0;height:1.5px;background:linear-gradient(90deg,var(--c),rgba(252,248,242,.55));transform-origin:0 50%}
.fh-t>div{position:absolute;left:0;top:0;white-space:nowrap;padding:8px 14px 8px 13px;border-radius:14px;background:rgba(20,16,13,.9);border:1px solid rgba(252,248,242,.17);box-shadow:0 8px 24px rgba(0,0,0,.38);line-height:1.2;transform-origin:50% 100%}
.fh-t.on>div{animation:fhi .42s cubic-bezier(.2,1.5,.4,1) both}@keyframes fhi{from{scale:.72;opacity:0}to{scale:1;opacity:1}}
.fh-t b{font-weight:500}.fh-t em{font-style:normal;color:rgba(252,248,242,.76);margin-left:7px}.fh-t u{text-decoration:none;font-variant-numeric:tabular-nums}
.fh-t.big>div{padding:8px 16px 9px;text-align:left}.fh-t.big b{display:block;font-size:30px;letter-spacing:-.03em;line-height:1.05}.fh-t.big em{display:block;margin:2px 0 0;font-size:15px}
.fh-t.bare>i,.fh-t.bare>s{display:none}
.fh-t svg.rg{width:34px;height:34px;margin:-3px 10px -3px -4px;vertical-align:middle}.fh-t svg.ic{width:19px;height:19px;margin:-3px 8px -2px -1px;vertical-align:middle}
.fh-t .eq{display:inline-flex;gap:2px;align-items:flex-end;height:14px;margin-right:9px}.fh-t .eq q{width:3px;height:100%;border-radius:2px;background:var(--c);transform-origin:50% 100%;animation:fhe .9s ease-in-out infinite alternate}.fh-t .eq q:nth-child(2){animation-duration:.62s}.fh-t .eq q:nth-child(3){animation-duration:.76s;animation-delay:-.3s}
.fh-t .eq q::before,.fh-t .eq q::after{content:none}
@keyframes fhe{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
.fh-time{position:absolute;left:var(--l,3%);top:4%;display:flex;align-items:center;gap:10px;padding:8px 15px 8px 13px;border-radius:14px;background:rgba(20,16,13,.72);border:1px solid rgba(252,248,242,.12);opacity:0;transition:opacity .3s;font-size:19px;font-weight:500;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.fh-time.on{opacity:1}.fh-time svg{width:42px;height:24px;overflow:visible}
.fh-note{position:absolute;right:3%;top:4%;width:min(360px,62%);box-sizing:border-box;padding:11px 14px 12px 12px;border-radius:20px;background:rgba(252,248,242,.97);color:#1b1511;box-shadow:0 18px 50px rgba(0,0,0,.5);display:grid;grid-template-columns:42px 1fr;column-gap:12px;align-items:center;opacity:0;translate:0 -26px;scale:.95;transition:opacity .3s,translate .5s cubic-bezier(.2,1.35,.4,1),scale .5s cubic-bezier(.2,1.35,.4,1)}
.fh-note.on{opacity:1;translate:0 0;scale:1}
.fh-note>i{width:42px;height:42px;border-radius:12px;background:var(--hot) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 11.5L12 5l8 6.5M6.5 10v9h11v-9'/%3E%3C/svg%3E") center/24px no-repeat}
.fh-note p{margin:0;min-width:0}.fh-note small{display:flex;justify-content:space-between;gap:8px;font-size:15px;color:#6b5f55;line-height:1.3}.fh-note b{display:block;font-weight:500;font-size:17px;line-height:1.25}
.fh-note canvas{display:none;position:static!important;inset:auto;grid-column:1/-1;width:100%!important;height:auto!important;aspect-ratio:16/9;margin-top:10px;border-radius:12px;background:#1a2233;opacity:1!important}.fh-note.pic canvas{display:block}
.fh-say{position:absolute;left:0;top:0;opacity:0;transition:opacity .25s}.fh-say.on{opacity:1}
.fh-say div{position:absolute;left:0;bottom:0;width:max-content;max-width:340px;padding:10px 17px;border-radius:20px 20px 20px 6px;background:#fcf8f2;color:#1b1511;font-weight:500;font-size:19px;line-height:1.25;box-shadow:0 12px 34px rgba(0,0,0,.45)}
.fh-say.left div{left:auto;right:0;border-radius:20px 20px 6px 20px}.fh-say div::before{content:attr(data-all);visibility:hidden}.fh-say div span{position:absolute;left:17px;right:14px;top:10px}
.fh-meter{position:absolute;left:var(--l,3%);bottom:calc(var(--b,16%) + 4px);width:min(300px,46%);opacity:0;translate:0 10px;transition:opacity .35s,translate .35s}.fh-meter.on{opacity:1;translate:0 0}
.fh-meter b{display:block;font-size:38px;font-weight:500;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}.fh-meter b small{font-size:17px;letter-spacing:0;color:rgba(252,248,242,.78);margin-left:5px;font-weight:400}
.fh-meter div{display:flex;gap:2px;height:8px;margin-top:9px}.fh-meter div i{height:100%;border-radius:4px;background:var(--c);min-width:0}
@media (max-width:620px){.fh{font-size:15px}.fh-t>div{padding:6px 11px 6px 10px;border-radius:12px}.fh-t.big b{font-size:23px}.fh-t.big>div{padding:6px 13px 7px}.fh-t>i{left:-4px;top:-4px;width:8px;height:8px;box-shadow:0 0 0 2px rgba(16,13,11,.55),0 0 0 3.5px var(--c)}
.fh-t svg.rg{width:26px;height:26px;margin:-3px 8px -3px -3px}.fh-t svg.ic{width:17px;height:17px;margin-right:6px}.fh-time{font-size:15px;gap:7px;top:3%;padding:6px 11px 6px 9px;border-radius:12px}.fh-time svg{width:29px;height:17px}
.fh-note{top:3%;padding:9px 13px 10px 10px;border-radius:18px;grid-template-columns:34px 1fr;column-gap:10px;width:min(250px,61%)}.fh-note>i{width:34px;height:34px;border-radius:10px;background-size:20px}.fh-note b{font-size:16px;line-height:1.2}
.fh-note.pic{width:min(210px,54%)}.fh-note.pic small span:last-child{display:none}.fh-note.pic canvas{margin-top:8px;border-radius:10px}
.fh-say div{font-size:17px;padding:8px 14px;max-width:236px}.fh-say div span{left:14px;top:8px}.fh-meter b{font-size:29px}.fh-meter b small{font-size:15px}.fh-meter div{height:7px;margin-top:7px}}
@media (prefers-reduced-motion:reduce){.fh *,.fh *::after{animation:none!important;transition:none!important}}`
  root.appendChild(css)
  const el = document.createElement("div"); el.className = "fh"; root.appendChild(el)
  const make = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; el.appendChild(d); return d }
  const TONE = { hot: "#ff7a2b", cool: "#6fbdff", ok: "#62d394", red: "#ff5a4d", cream: "#f3e6d6" }, V = new T.Vector3()
  const ICON = { shield: '<path d="M12 3l7 2.800v5.200c0 5-3 8-7 10-4-2-7-5-7-10V5.800z"/><path d="M9 12l2.200 2.200L15 10"/>', lock: '<path d="M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z"/>', tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', drop: '<path d="M12 4c4 5 6 7.500 6 10.500a6 6 0 01-12 0C6 11.500 8 9 12 4z"/>', wifi: '<path d="M4 10a12 12 0 0116 0M7 13.500a7.500 7.500 0 0110 0M10 17a3 3 0 014 0"/>', eye: '<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.500"/>', bolt: '<path d="M13 3L6 13.500h5L10 21l7-10.500h-5z"/>', plug: '<path d="M9 3v5M15 3v5M6.500 8h11v3.500a5.500 5.500 0 01-11 0zM12 17v4"/>' }
  const icon = (n) => (ICON[n] ? `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>` : "")

  // ---- labels. A dot on the thing itself, a short line, and the words to one side of it, so the words never cover it
  const tags = new Map()
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])
  // at: [x, y, height]. o: { text, sub, num: [from, to], unit, dur, tone, side: [dx, dy] in label heights, big, ring: seconds, icon, eq, follow }
  const tag = (id, at, o = {}) => {
    let t = tags.get(id)
    if (!t) { t = { el: make("fh-t", "<i></i><s></s><div></div>") }; tags.set(id, t); t.dot = t.el.children[0]; t.line = t.el.children[1]; t.box = t.el.children[2] }
    t.at = at; t.o = { ...(t.o || {}), ...o }; const q = t.o
    t.el.style.setProperty("--c", TONE[q.tone || "hot"] || q.tone); t.el.classList.toggle("big", !!q.big); t.el.classList.toggle("bare", !!q.bare)
    const num = q.num ? `${q.lead ? esc(q.lead) + " " : ""}<u>${q.num[0]}</u>${q.unit || ""}` : ""
    t.box.innerHTML = (q.ring != null ? '<svg class="rg" viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="rgba(252,248,242,.2)" stroke-width="4"/><circle class="v" cx="15" cy="15" r="12" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round" stroke-dasharray="75.4" stroke-dashoffset="75.4" transform="rotate(-90 15 15)"/></svg>' : "") + (q.eq ? '<span class="eq"><q></q><q></q><q></q></span>' : "") + icon(q.icon) + `<b>${num}${num && q.text ? " " : ""}${q.text ? esc(q.text) : ""}</b>${q.sub ? `<em>${esc(q.sub)}</em>` : ""}`
    t.w = 0
    if (q.num) { const dp = Math.max(...q.num.map((n) => (String(n).split(".")[1] || "").length)), c = { v: q.num[0] }, u = t.box.querySelector("u"); t.count = c; t.write = () => { const s = c.v.toFixed(dp); if (s !== t.shown) { t.shown = s; u.textContent = s } }; t.shown = null; t.write(); t.most = q.num.map((n) => n.toFixed(dp)).sort((a, b) => b.length - a.length)[0]; to(c, "v", q.num[1], q.dur ?? 1.8, "io") } else t.count = t.most = null
    if (q.ring != null) { const v = t.box.querySelector(".v"); t.r = { v: q.from ?? 0 }; t.spin = () => v.setAttribute("stroke-dashoffset", (75.4 * (1 - t.r.v)).toFixed(1)); t.spin(); to(t.r, "v", q.to ?? 1, q.ring, "line") } else t.r = null
    requestAnimationFrame(() => { if (tags.get(id) === t) t.el.classList.add("on") }); if (still) t.el.classList.add("on")
    key = ""; return t
  }
  const untag = (id) => { const t = tags.get(id); if (!t) return; tags.delete(id); t.el.classList.remove("on"); gone(t.el) }
  const gone = (e) => { if (still) e.remove(); else setTimeout(() => e.remove(), 340) }

  // ---- the time of day: a small arc with the sun or the moon on it
  const timeEl = make("fh-time", `<svg viewBox="0 0 46 27" fill="none"><path d="M3 24a20 20 0 0140 0" stroke="rgba(252,248,242,.28)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 4.200"/><path d="M0 24h46" stroke="rgba(252,248,242,.5)" stroke-width="1.500" stroke-linecap="round"/><g><circle r="5" fill="#ffb03a"/><path d="M1.500 -5a5 5 0 103.500 6.500A4.200 4.200 0 011.500 -5z" fill="#dfe6ff"/></g></svg><span></span>`)
  const clockAt = { h: 12 }, dial = timeEl.querySelector("g"), [disc, moon] = dial.children, say12 = timeEl.querySelector("span"); let said = ""
  const parse = (t) => { if (typeof t === "number") return t; const m = /(\d+):(\d+)\s*(am|pm)/i.exec(t); return (+m[1] % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0) + +m[2] / 60 }
  const showTime = () => {
    const h = ((clockAt.h % 24) + 24) % 24, day = h >= 6 && h < 20, u = day ? (h - 6) / 14 : ((h + 4) % 24) / 10, a = Math.PI * (1 - u)
    dial.setAttribute("transform", `translate(${(23 + Math.cos(a) * 20).toFixed(1)} ${(24 - Math.sin(a) * 20).toFixed(1)})`); disc.style.display = day ? "" : "none"; moon.style.display = day ? "none" : ""
    const step = Math.round(h * 12) / 12, H = Math.floor(step + 1e-6) % 24, m = Math.round((step - Math.floor(step + 1e-6)) * 60) % 60, s = `${H % 12 || 12}:${String(m).padStart(2, "0")} ${H < 12 ? "am" : "pm"}`
    if (s !== said) say12.textContent = said = s
  }
  const time = (t, dur = 0.9, e = "io") => { if (t == null) return timeEl.classList.remove("on"); if (!timeEl.classList.contains("on")) { timeEl.classList.add("on"); if (dur < 1.5) dur = 0; key = "" } let h = parse(t); const n = clockAt.h; while (h < n - 0.01 && n - h > 0.02 && dur > 1.5) h += 24; to(clockAt, "h", h, dur, e, () => (clockAt.h = ((clockAt.h % 24) + 24) % 24)) }

  // ---- a message on a phone, with a picture if there is one
  const noteEl = make("fh-note", "<i></i><p><small><span>Hello Smart Home</span><span>now</span></small><b></b></p><canvas></canvas>")
  const note = (text, o = {}) => { key = ""; if (!text) return noteEl.classList.remove("on"); noteEl.querySelector("b").textContent = text; noteEl.classList.toggle("pic", !!o.pic); noteEl.classList.add("on"); return noteEl.querySelector("canvas") }

  // ---- something said out loud, typed as it is spoken
  const sayEl = make("fh-say", "<div data-all=''><span></span></div>"), sayBox = sayEl.firstChild, saySpan = sayBox.firstChild; let sayAt = null, sayLeft = false; const typed = { n: 0 }; let line = "", put = -1
  const say = (at, text, dur = 1, o = {}) => { sayEl.classList.toggle("left", !!o.left); sayLeft = !!o.left; if (!text) { sayAt = null; sayEl.classList.remove("on"); return } line = text; sayAt = at; sayBox.dataset.all = text; typed.n = 0; put = -1; sayEl.classList.add("on"); to(typed, "n", text.length, dur, "line"); key = "" }

  // ---- how much power the home is using, and by what
  const meterEl = make("fh-meter", "<b></b><div></div>"), kw = { v: 0 }, parts = []; let meterOn = false, kwSaid = ""
  const meter = (list, dur = 1) => { // [[watts, colour], …]
    if (!list) { meterOn = false; meterEl.classList.remove("on"); return }
    const bar = meterEl.lastChild; meterOn = true; meterEl.classList.add("on")
    list.forEach(([w, c], i) => { if (!parts[i]) { parts[i] = { w: 0, el: document.createElement("i") }; bar.appendChild(parts[i].el) } parts[i].el.style.setProperty("--c", c); to(parts[i], "w", w, dur) })
    to(kw, "v", list.reduce((a, q) => a + q[0], 0), dur)
  }

  // ---- put everything where it belongs, after the house is drawn
  let key = "", lift = 0.16
  const place = () => {
    const c = card._cam, w = card._w, h = card._h
    for (const t of tags.values()) { if (t.count) t.write(); if (t.r) t.spin() }
    if (timeEl.classList.contains("on")) showTime()
    if (sayAt) { const n = Math.round(typed.n); if (n !== put) { put = n; saySpan.textContent = line.slice(0, n) } }
    if (meterOn) { const s = kw.v >= 1000 ? (kw.v / 1000).toFixed(1) + "k" : Math.round(kw.v) + ""; if (s !== kwSaid) { kwSaid = s; meterEl.firstChild.innerHTML = (kw.v >= 1000 ? (kw.v / 1000).toFixed(1) : Math.round(kw.v)) + `<small>${kw.v >= 1000 ? "kW" : "W"} right now</small>` } const top = 1500; for (const p of parts) p.el.style.width = (100 * p.w) / top + "%" }
    let k = c.position.x.toFixed(3) + c.position.y.toFixed(3) + c.position.z.toFixed(3) + w + h; for (const t of tags.values()) k += t.follow || t.o.follow ? Math.random() : t.at.join()
    if (k === key && !sayAt) return; key = k
    const spot = (at) => { V.set(X(at[0]), at[2], Z(at[1])).project(c); return [((V.x + 1) / 2) * w, ((1 - V.y) / 2) * h] }
    const taken = [], box = (e) => [e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth, e.offsetTop + e.offsetHeight]
    if (timeEl.classList.contains("on")) taken.push(box(timeEl)); const msg = noteEl.classList.contains("on") ? box(noteEl) : null; if (msg) taken.push(msg)
    for (const t of tags.values()) {
      const at = t.o.follow ? t.o.follow() : t.at, [px, py] = spot(at), q = t.o
      // a message that lands on top of the thing hides its label too, so no dot is left sitting on the message
      const under = !!msg && px > msg[0] - 8 && px < msg[2] + 8 && py > msg[1] - 8 && py < msg[3] + 8; if (under !== !!t.under) { t.under = under; t.el.classList.toggle("under", under) } if (under) continue
      // a label that counts keeps room for its longest number from the start
      if (!t.w) { const u = t.most && t.box.querySelector("u"); if (u) u.textContent = t.most; t.w = t.box.offsetWidth; t.h = t.box.offsetHeight; if (u) u.textContent = t.shown }
      const [sx, sy] = (narrow() && q.near) || q.side || [0, -1.5]; let bx = px + sx * t.h - (sx < 0 ? t.w : sx > 0 ? 0 : t.w / 2), by = py + sy * t.h - t.h / 2
      const low = h * (1 - lift) - t.h - 4; bx = clamp(bx, 6, w - t.w - 6); by = clamp(by, 4, low)
      // where another label, the clock or a message is in the way, the nearest free place around it. The place it had last time wins, so nothing flickers
      const free = ([, x, y]) => x >= 5 && x + t.w <= w - 5 && y >= 3 && y <= low + 1 && !taken.some((r) => x < r[2] + 5 && x + t.w > r[0] - 5 && y < r[3] + 5 && y + t.h > r[1] - 5)
      if (free(["", bx, by])) t.way = null
      else {
        const xs = [["", bx]], ys = [["", by]]; taken.forEach((r, i) => { xs.push(["l" + i, r[0] - t.w - 6], ["r" + i, r[2] + 6]); ys.push(["u" + i, r[1] - t.h - 6], ["d" + i, r[3] + 6]) })
        const far = (q) => Math.hypot(q[1] - bx, q[2] - by), ways = xs.flatMap(([a, x]) => ys.map(([c, y]) => [a + c, x, y])).filter(free).sort((a, b) => far(a) - far(b))
        const go = ways.find((q) => q[0] === t.way) || ways[0]; if (go) { t.way = go[0]; bx = go[1]; by = go[2] }
      }
      taken.push([bx, by, bx + t.w, by + t.h])
      t.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; t.box.style.transform = `translate(${(bx - px).toFixed(1)}px,${(by - py).toFixed(1)}px)`
      const ex = clamp(px, bx + 10, bx + t.w - 10) - px, ey = clamp(py, by, by + t.h) - py, len = Math.hypot(ex, ey)
      t.line.style.width = Math.max(0, len) + "px"; t.line.style.transform = `rotate(${Math.atan2(ey, ex).toFixed(3)}rad)`
    }
    if (sayAt) { const [px, py] = spot(sayAt), bw = sayBox.offsetWidth; sayEl.style.transform = `translate(${(sayLeft ? clamp(px - 6, bw + 6, w - 6) : clamp(px + 6, 6, w - bw - 6)).toFixed(1)}px,${Math.max(sayBox.offsetHeight + 4, py - 8).toFixed(1)}px)` }
  }
  const clear = () => { for (const id of [...tags.keys()]) untag(id); note(null); say(null); meter(null); kwSaid = "" }
  return { tag, untag, note, time, say, meter, place, clear, veil: (v) => (el.style.opacity = v), room: (b, l) => { lift = b; el.style.setProperty("--b", b * 100 + "%"); if (l != null) el.style.setProperty("--l", l * 100 + "%"); key = "" }, spot: (at) => { V.set(X(at[0]), at[2], Z(at[1])).project(card._cam); return [((V.x + 1) / 2) * card._w, ((1 - V.y) / 2) * card._h] } }
}
