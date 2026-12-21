/* term-board extension: a confirmation box when the alarm is disarmed from the keypad (or while the keypad is open) */
customElements.whenDefined("term-board").then(() => {
const C = customElements.get("term-board"), { esc } = C.util;
if (C.prototype._hideKeypad.okWrap) return;
const H0 = C.prototype._hideKeypad, K0 = C.prototype._keypad;
C.prototype._keypad = function (...a) { clearTimeout(this._okT); return K0.apply(this, a); };
C.prototype._hideKeypad = function () {
  const ov = this.shadowRoot?.querySelector(".ovl"), al = this.s(this._config.alarm);
  if (!ov || !this._kpShown || al?.state !== "disarmed") return H0.call(this);
  this._kpShown = false; this._kpKind = null;
  const by = al.attributes?.changed_by, t = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  ov.innerHTML = `<style>
    .okbx{max-width:360px;text-align:center;border-color:var(--green)!important;cursor:pointer;animation:okin .25s ease-out}
    .okbx .ck{font-size:54px;line-height:1;color:var(--green);margin:6px 0 4px;animation:okpop .4s ease-out}
    .okbx .bar{height:2px;background:var(--green);margin-top:12px;animation:okbar 3s linear forwards;transform-origin:left}
    @keyframes okin{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
    @keyframes okpop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}
    @keyframes okbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}</style>
    <div class="box calm okbx" data-act="dismiss"><div class="ttl g">access granted</div>
    <div class="ck">✓</div><div class="b g" style="font-size:20px;letter-spacing:.08em">ALARM DISARMED</div>
    <div class="dim" style="margin-top:4px">${by ? esc(String(by).toLowerCase()) + " · " : ""}${esc(t)}</div><div class="bar"></div></div>`;
  ov.classList.add("show");
  clearTimeout(this._okT);
  this._okT = setTimeout(() => { if (!this._kpShown) ov.classList.remove("show"); }, 3000);
};
C.prototype._hideKeypad.okWrap = 1;
});
