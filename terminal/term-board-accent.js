/* term-board extension: accent colour picker (⚙ next to ⟳). Saved to your Home Assistant user, so it follows you across devices. */
customElements.whenDefined("term-board").then(() => {
const C = customElements.get("term-board");
if (C.prototype._accApply) return;
const P = [["green", "#8ee59a", "#1d8139"], ["teal", "#5fe0c4", "#0b7a68"], ["blue", "#7fb4ff", "#1f5cc4"], ["violet", "#b49cff", "#6340c4"],
  ["pink", "#ff8cc6", "#b52d6c"], ["gold", "#f0cf62", "#8a6800"], ["white", "#e9e6de", "#2e302c"]];
const KEY = "term_board_accent", CSS = `
.tbar .cog{color:var(--dim);cursor:pointer;font-size:15px;line-height:1;padding:3px 7px;border:1px solid transparent;border-radius:5px;user-select:none;flex:none}
.tbar .cog:hover{color:var(--txt);border-color:var(--line2)}
.led.ok{box-shadow:0 0 6px 1px color-mix(in srgb,var(--green) 55%,transparent)}
.accg{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:12px 0}
.accg button{font:inherit;background:none;border:1px solid var(--line2);color:var(--txt);padding:10px 6px 8px;border-radius:6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px}
.accg button i{width:28px;height:28px;border-radius:50%;display:block}
.accg button.on{border-color:var(--sw);box-shadow:0 0 0 1px var(--sw) inset}
.accg button.on span:after{content:" ✓"}`;
const orig = { build: C.prototype._build, theme: C.prototype._setTheme, render: C.prototype._render };
Object.assign(C.prototype, {
  _accApply() {
    const p = P.find((x) => x[0] === this._acc) || P[0];
    if (p === P[0]) this.style.removeProperty("--green"); else this.style.setProperty("--green", this._theme === "day" ? p[2] : p[1]);
  },
  _accInject() {
    const r = this.shadowRoot; if (!r) return;
    if (!r.querySelector("style[data-acc]")) { const s = document.createElement("style"); s.dataset.acc = 1; s.textContent = CSS; r.appendChild(s); }
    const rld = r.querySelector(".tbar .rld");
    if (rld && !r.querySelector(".tbar .cog")) {
      const g = document.createElement("span"); g.className = "cog"; g.title = "accent colour"; g.textContent = "⚙";
      g.addEventListener("click", (e) => { e.stopPropagation(); this._accOpen(); }); rld.after(g);
    }
  },
  _accOpen() {
    const ov = this.shadowRoot?.querySelector(".ovl"); if (!ov) return;
    const sw = (p) => `<button data-acc="${p[0]}" class="${(this._acc || "green") === p[0] ? "on" : ""}" style="--sw:${this._theme === "day" ? p[2] : p[1]}"><i style="background:${this._theme === "day" ? p[2] : p[1]}"></i><span>${p[0]}</span></button>`;
    ov.innerHTML = `<div class="box calm" style="max-width:420px"><div class="ttl">settings --accent</div>
      <div class="dim">pick the main colour for the dashboard · saved to your account</div>
      <div class="accg">${P.map(sw).join("")}</div>
      <div class="hw"><span class="rule"></span><span class="seg"><button data-act="dismiss">DONE</button></span></div></div>`;
    ov.querySelectorAll("[data-acc]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); this._accSet(b.dataset.acc); this._accOpen(); }));
    ov.classList.add("show");
  },
  _accSet(name) {
    this._acc = name; this._accApply();
    try { localStorage.setItem("term-board-accent", name); } catch (e) { /* storage unavailable */ }
    this._hass?.callWS({ type: "frontend/set_user_data", key: KEY, value: name }).catch(() => {});
  },
  _accLoad() {
    if (this._accAsked || !this._hass) return; this._accAsked = true;
    this._hass.callWS({ type: "frontend/get_user_data", key: KEY }).then((r) => {
      const v = r?.value; if (v && v !== this._acc && P.some((p) => p[0] === v)) { this._acc = v; this._accApply(); try { localStorage.setItem("term-board-accent", v); } catch (e) { /* ignore */ } }
    }).catch(() => {});
  },
  _build(...a) { const out = orig.build.apply(this, a); this._accInject(); return out; },
  _setTheme(...a) { const out = orig.theme.apply(this, a); this._accApply(); return out; },
  _render(...a) { if (this._acc === undefined) { try { this._acc = localStorage.getItem("term-board-accent") || "green"; } catch (e) { this._acc = "green"; } this._accApply(); } this._accLoad(); this._accInject(); return orig.render.apply(this, a); },
});
for (const el of C.live || []) if (el.isConnected) el._render?.(true);
});
