/* term-board — terminal / hardware style home dashboard card for Home Assistant
 * One card draws the whole board. Every entity comes from the card config.
 * Version 2.1.0
 */
const TB_VERSION = "4.9.0";
const TB_APPS = {
  "org.tizen.netflix-app": "Netflix", "3201907018807": "Netflix", "11101200001": "Netflix",
  "111299001912": "YouTube", "9Ur5IzDKqV.TizenYouTube": "YouTube",
  "3201901017640": "Disney+", "MCmYXNxgcu.DisneyPlus": "Disney+",
  "3201910019365": "Prime Video", "org.tizen.ignition": "Prime Video",
  "3201807016597": "Apple TV", "3201606009684": "Spotify", "3201512006963": "Plex",
  "org.tizen.browser": "Internet", "com.samsung.tv.store": "Apps", "com.samsung.tv.aria-video": "Samsung TV Plus",
};

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = (s) => String(s ?? "").trim().toLowerCase().replace(/[^a-z0-9.]+/g, "_").replace(/^[_.]|[_.]$/g, "");
const pad = (n, w = 2) => String(n).padStart(w, "0");
const DEAD = ["unavailable", "unknown"];
const SPARK = "▁▂▃▄▅▆▇█";

const WX = {
  "clear-night": ["mdi:weather-night", "CLEAR"],
  cloudy: ["mdi:weather-cloudy", "CLOUDY"],
  exceptional: ["mdi:alert-circle-outline", "ALERT"],
  fog: ["mdi:weather-fog", "FOG"],
  hail: ["mdi:weather-hail", "HAIL"],
  lightning: ["mdi:weather-lightning", "STORM"],
  "lightning-rainy": ["mdi:weather-lightning-rainy", "STORM"],
  partlycloudy: ["mdi:weather-partly-cloudy", "PART CLOUD"],
  pouring: ["mdi:weather-pouring", "POURING"],
  rainy: ["mdi:weather-rainy", "RAIN"],
  snowy: ["mdi:weather-snowy", "SNOW"],
  "snowy-rainy": ["mdi:weather-snowy-rainy", "SLEET"],
  sunny: ["mdi:weather-sunny", "SUNNY"],
  windy: ["mdi:weather-windy", "WINDY"],
  "windy-variant": ["mdi:weather-windy-variant", "WINDY"],
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&display=swap');
:host{
  --bg:#0b0c0b; --bar:#121311; --line:#262825; --line2:#363834; --txt:#d8d5cd; --dim:#6c6963; --faint:#2c2e2a;
  --green:#8ee59a; --amber:#ff9a4a; --red:#ff5d4d; --cyan:#86d3e3;
  --mono:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace;
  display:block; background:#050605; min-height:100vh; color:var(--txt);
  font-family:var(--mono); font-size:12.5px; -webkit-font-smoothing:antialiased;
}
:host([data-theme=day]){
  --bg:#f7f6f2; --bar:#eceae4; --line:#dcd9d1; --line2:#c6c2b8; --txt:#1c1e1b; --dim:#77736a; --faint:#b9b5ab;
  --green:#1d8139; --amber:#bf5a06; --red:#c9291c; --cyan:#0f7a91; background:#e5e3dc;
}
:host([data-theme=day]) .term{box-shadow:0 18px 50px rgba(0,0,0,.12)}
:host([data-theme=day]) .row:hover{background:#eeece6}
:host([data-theme=day]) .row .dots{border-bottom-color:#cfcbc2}
:host([data-theme=day]) .bar .e{color:#e2dfd8}
:host([data-theme=day]) .sbar .win.act{background:var(--bg)}
:host([data-theme=day]) .sbar span{border-right-color:rgba(255,255,255,.3)}
:host([data-theme=day]) .ovl{background:rgba(229,227,220,.95)}
.thm{cursor:pointer;border:1px solid var(--line2);padding:1px 8px;border-radius:2px;color:var(--txt);white-space:nowrap;user-select:none}
.thm:hover{border-color:var(--green);color:var(--green)}
*{box-sizing:border-box}
.term{max-width:1720px;margin:0 auto;min-height:100vh;background:var(--bg);display:flex;flex-direction:column;position:relative;overflow:hidden}
@media (min-width:900px){.term{margin:14px auto;min-height:calc(100vh - 28px);width:calc(100% - 28px);border:1px solid var(--line2);border-radius:10px;box-shadow:0 24px 70px rgba(0,0,0,.7)}}
.tbar{display:flex;align-items:center;gap:8px;padding:9px 14px;border-bottom:1px solid var(--line);background:var(--bar);font-size:11px;color:var(--dim)}
.tbar i{width:11px;height:11px;border-radius:50%;background:#3a3b37;flex:none}
.tbar i:nth-child(1){background:#b8534c}.tbar i:nth-child(2){background:#b8913f}.tbar i:nth-child(3){background:#4f9a5a}
.tbar .rld{margin-left:6px;color:var(--dim);cursor:pointer;font-size:16px;line-height:1;padding:3px 7px;border:1px solid transparent;border-radius:5px;user-select:none;flex:none}
.tbar .rld:hover{color:var(--txt);border-color:var(--line2)}
.tbar .rld.new{color:var(--bg);background:var(--green);border-color:var(--green);font-size:12px;font-weight:700;animation:rldp 1.6s ease-in-out infinite}
@keyframes rldp{50%{opacity:.55}}
.tbar .ttl{flex:1;text-align:center;letter-spacing:.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tbar .ttl b{color:var(--txt);font-weight:500}
.wrap{padding:26px clamp(10px,2vw,26px) 16px;flex:1}
.cols{columns:360px;column-gap:24px}
.cols>.bz.wide{column-span:all;display:block}.nrow .ntype{display:inline-block;width:9ch}.nrow.nnew{background:color-mix(in srgb,var(--amber) 8%,transparent)}.nrow .nb{color:var(--bg);background:var(--amber);font-size:10px;padding:0 4px;font-weight:700}
.ned{border:1px solid var(--line2);border-left:2px solid var(--amber);padding:8px 10px;margin:2px 0 8px}.ned .hw{margin:6px 0}.nin{flex:1;min-width:0;background:transparent;border:1px solid var(--line2);color:var(--txt);font:inherit;padding:5px 8px;font-size:16px}
.cols>.bz{break-inside:avoid;margin:10px 0 26px;display:inline-block;width:100%}

.bz{border:1px solid var(--line2);border-radius:3px;padding:18px 14px 14px;position:relative}
.bz.top{margin:10px 0 26px}
.bh{position:absolute;top:-.8em;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;
  font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;line-height:1.5;pointer-events:none}
.bh>span{background:var(--bg);padding:0 6px}
.bh .lbl{color:var(--green);font-weight:700;white-space:nowrap;flex:none}
.bh .lbl:before{content:"┤ ";color:var(--dim);font-weight:400}
.bh .lbl:after{content:" ├";color:var(--dim);font-weight:400}
.bh .meta{color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;font-size:9.5px;letter-spacing:.12em}
.led{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--dim);margin-right:6px;vertical-align:0}
.led.on{background:var(--amber);box-shadow:0 0 6px 1px rgba(255,154,74,.7)}
.led.ok{background:var(--green);box-shadow:0 0 6px 1px rgba(142,229,154,.55)}
.led.bad{background:var(--red);box-shadow:0 0 6px 1px rgba(255,93,77,.7)}
.scr{line-height:1.6}
.scr+.scr{margin-top:12px}
.dim{color:var(--dim)} .g{color:var(--green)} .a{color:var(--amber)} .r{color:var(--red)} .c{color:var(--cyan)}
.b{font-weight:700} .up{text-transform:uppercase;letter-spacing:.12em}
.xp{margin-top:10px;padding-top:7px;border-top:1px dashed var(--line);font-size:11px;letter-spacing:.08em;color:var(--dim);cursor:pointer;text-align:center;user-select:none}
.xp:hover{color:var(--txt)}
.sec{font-size:10px;letter-spacing:.2em;color:var(--dim);text-transform:uppercase;margin:12px 0 3px}
.sec:before{content:"# ";color:var(--faint)}
.sec:first-child{margin-top:0}

.row{display:flex;align-items:baseline;gap:8px;padding:1px 4px;margin:0 -4px;cursor:pointer;user-select:none;white-space:nowrap}
.row:hover{background:#151714}
.row:active{background:var(--txt);color:var(--bg)}
.row:active *{color:var(--bg)!important}
.row .k{color:var(--dim);flex:none}
.row .n{overflow:hidden;text-overflow:ellipsis}
.row .dots{flex:1;min-width:12px;border-bottom:1px dotted #33352f;transform:translateY(-4px)}
.row .v{flex:none;text-align:right}
.row.nohover{cursor:default}.row.nohover:hover{background:none}

.prompt{font-size:13px}
.cur{display:inline-block;width:.6em;height:1.05em;background:var(--green);vertical-align:-2px;margin-left:2px;animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.clock .ss{color:var(--dim)}
.cli .inw{position:relative;flex:1;display:flex;min-width:40px}
.cli .inw input{caret-color:transparent}
.cli .inw input:placeholder-shown{text-indent:1.1em}
.cli .blk{position:absolute;left:0;top:50%;width:.62em;height:1.2em;transform:translateY(-50%);background:var(--green);pointer-events:none;animation:blink 1.1s steps(1) infinite}
.hgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px 18px;margin-top:14px}
.stat .l{font-size:10px;letter-spacing:.18em;color:var(--dim);text-transform:uppercase}
.stat .v{font-size:22px;font-weight:700;letter-spacing:.02em}
.stat .v small{font-size:11px;font-weight:400;color:var(--dim);margin-left:4px}
.stat .sub{font-size:11px;color:var(--dim);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stat .sub .p{margin-right:10px;white-space:nowrap}
.stat .sub .p.h{color:var(--txt)}
.clock{font-size:clamp(30px,4vw,46px);font-weight:800;letter-spacing:.02em;line-height:1;color:var(--txt)}
.hhead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.alerts{margin-top:14px;border-top:1px dashed var(--line2);padding-top:8px}

.hw{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}
.hwlbl{font-size:10px;letter-spacing:.18em;color:var(--dim);text-transform:uppercase;white-space:nowrap}
.rule{flex:1;height:0;border-top:1px dashed var(--line2);min-width:20px}
.seg{display:inline-flex;gap:6px;flex-wrap:wrap}
.seg button,.btn,.key{all:unset;cursor:pointer;font-family:var(--mono);font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--txt);
  border:1px solid var(--line2);padding:5px 9px;border-radius:2px;text-align:center;user-select:none;transition:background .08s}
.seg button:before{content:"[ ";color:var(--dim)} .seg button:after{content:" ]";color:var(--dim)}
.seg button:hover,.btn:hover,.key:hover{border-color:var(--dim)}
.seg button.on{background:var(--green);color:var(--bg);border-color:var(--green)}
.seg button.on:before,.seg button.on:after{color:var(--bg)}
.seg button:active,.btn:active,.key:active{background:var(--txt);color:var(--bg)}
.seg.full{display:grid;grid-template-columns:repeat(auto-fit,minmax(46px,1fr));width:100%}
.seg.full button{padding-left:2px;padding-right:2px;white-space:nowrap;font-size:10.5px}
.seg.full button:before,.seg.full button:after{content:none}
.btn{min-width:40px;font-size:14px;padding:4px 10px}
.btn.xbtn{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:9px 12px;font-size:12px;border-style:dashed;border-color:var(--amber);color:var(--amber)}
.btn.xbtn .xs{font-weight:500;font-size:11px;color:var(--dim)}
.btn.xbtn.on{background:var(--amber);color:var(--bg);border-style:solid}
.btn.xbtn.on .xs{color:var(--bg)}
.btn.xbtn.pinb{border-style:solid;border-color:var(--green);color:var(--green)}
.keys{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-top:12px}
.key{display:flex;align-items:center;gap:7px;font-weight:500;text-align:left;white-space:nowrap;overflow:hidden;min-width:0}
.key .fk{background:var(--dim);color:var(--bg);padding:0 4px;font-size:10px;font-weight:700}
.key .pip{margin-left:auto;color:var(--faint)}
.key.on{border-color:var(--amber);color:var(--amber)}
.key.on .fk{background:var(--amber)}
.key.on .pip{color:var(--amber)}

.tbox{border:1px solid var(--txt);padding:4px 14px;font-size:34px;font-weight:800;line-height:1.15;display:inline-block}
.tbox sup{font-size:16px}
.split{display:flex;justify-content:space-between;align-items:center;gap:12px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.chip{border:1px solid var(--line2);padding:1px 7px;cursor:pointer;font-size:11.5px;user-select:none}
.ogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;margin:4px 0 12px}
.ot{border:1px solid var(--line2);padding:7px 10px;display:flex;flex-direction:column;gap:1px;cursor:pointer;font-size:12px;min-width:0}
.ot .on{overflow-wrap:anywhere}.ot .os{flex:none;font-size:11px;color:var(--dim)}
.ot.open{border-color:var(--amber);color:var(--amber);background:color-mix(in srgb,var(--amber) 9%,transparent)}.ot.open .os{color:var(--amber)}
.ot.int.open{border-color:var(--line2);color:var(--txt);background:none}.ot.int.open .os{color:var(--txt)}
.ot.dead{border-style:dashed;opacity:.6}
.chip:active{background:var(--txt);color:var(--bg)}
.chip.on{border-color:var(--green);color:var(--green)}
.spk{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}
.spk .chip.dead{opacity:.35;cursor:not-allowed}
.mmsg{min-height:1.3em;margin-top:6px;font-size:11.5px}
.spk{letter-spacing:-.5px;color:var(--cyan)}

.fc{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;margin-top:14px;border-top:1px dashed var(--line2);padding-top:10px}
.fc div{font-size:11px;line-height:1.6}
.fc ha-icon{--mdc-icon-size:20px;color:var(--txt);margin:2px 0}
.wxicon{--mdc-icon-size:34px;color:var(--green)}

.cams{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.cams .cam:first-child{grid-column:1/-1}
.cam{position:relative;overflow:hidden;background:#000;aspect-ratio:16/10;cursor:pointer;border:1px solid var(--line2)}
.cam img{width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(.35) contrast(1.08) brightness(.92)}
.cam .tag{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;gap:6px;padding:3px 7px;font-size:10px;letter-spacing:.14em;
  background:rgba(11,12,11,.85);color:var(--txt);text-transform:uppercase;white-space:nowrap}
.cam .tag>span{overflow:hidden;text-overflow:ellipsis}
.cams .cam:not(:first-child) .tag .tg{display:none}
.cam .tag b{background:var(--green);color:var(--bg);padding:0 4px;margin-right:6px}
.cam .nosig{position:absolute;inset:0;display:grid;place-items:center;color:var(--dim);font-size:11px;letter-spacing:.2em}
.cam.err img{visibility:hidden}
.cam.err:after{content:"NO SNAPSHOT YET · TAP FOR LIVE";position:absolute;inset:0;display:grid;place-items:center;color:var(--dim);font-size:11px;letter-spacing:.2em}

.bar{color:var(--green);letter-spacing:-1px}
.bar .e{color:#222420}

.sbar{display:flex;background:var(--green);color:var(--bg);font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;position:relative;z-index:6}
.sbar span{padding:3px 10px;border-right:1px solid rgba(0,0,0,.25)}
.sbar .mode{background:var(--bg);color:var(--green);border-right:0}
.sbar .grow{flex:1;border:0}
.sbar .hide-sm{}
@media (max-width:600px){.sbar .hide-sm{display:none}.tbar .ttl small{display:none}}
.tabs{display:flex;align-items:flex-end;gap:2px;padding:6px 10px 0;background:var(--bar);border-bottom:1px solid var(--line2);position:relative;z-index:6;overflow-x:auto;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{display:flex;align-items:center;gap:8px;padding:6px 14px 7px;min-width:120px;max-width:220px;border:1px solid transparent;border-bottom:0;border-radius:6px 6px 0 0;
  color:var(--dim);cursor:pointer;white-space:nowrap;font-size:11.5px;position:relative;top:1px;user-select:none}
.tab:hover{background:color-mix(in srgb,var(--bg) 55%,var(--bar));color:var(--txt)}
.tab .ic{color:var(--faint);font-weight:700}
.tab .kb{margin-left:auto;font-size:10px;color:var(--faint);padding-left:10px}
.tab.act{background:var(--bg);border-color:var(--line2);color:var(--txt);font-weight:500}
.tab.act:before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:2px;background:var(--green);border-radius:6px 6px 0 0}
.tab.act .ic{color:var(--green)}
.tab + .tab:not(.act):after{content:"";position:absolute;left:-2px;top:8px;bottom:8px;width:1px;background:var(--line2)}
.tab.act + .tab:after{display:none}
.tabs .tstat{margin-left:auto;display:flex;gap:14px;align-items:center;padding:0 6px 7px 16px;font-size:10.5px;color:var(--dim);white-space:nowrap;letter-spacing:.04em}
.tabs .tstat b{color:var(--txt);font-weight:500}
@media (max-width:700px){.tabs .tstat .hide-sm{display:none}.tab{min-width:0;padding:6px 10px 7px}.tab .kb{display:none}}
.tnav{display:none}
@media (max-width:760px){
  .tabs{padding:6px 8px;align-items:center;overflow:visible}
  .tabs .tab{display:none}
  .tnav{display:flex;align-items:center;gap:8px;flex:1;min-width:0}
  .tnav button{background:none;border:1px solid var(--line2);color:var(--txt);font:inherit;font-size:20px;line-height:1;min-width:72px;max-width:96px;padding:5px 6px 6px;border-radius:6px;cursor:pointer;flex:none;display:flex;flex-direction:column;align-items:center;gap:3px}
  .tnav button small{font-size:10px;color:var(--dim);letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .tnav button:active{background:var(--bg)}
  .tnav .tcur{flex:1;min-width:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:5px}
  .tnav .tname{font-size:14px;color:var(--txt);letter-spacing:.06em;white-space:nowrap}
  .tnav .tname .ic{color:var(--green);font-weight:700;margin-right:6px}
  .tnav .dots{display:flex;gap:7px}
  .tnav .dots i{width:7px;height:7px;border-radius:50%;background:var(--line2);display:block;cursor:pointer}
  .tnav .dots i.on{background:var(--green)}
  .tabs .tstat{display:none}
}

.cli{border:1px solid var(--line2);border-radius:3px;padding:10px 14px;margin:0 0 26px;position:relative}
.cli .out{max-height:150px;overflow:auto;margin-bottom:4px;white-space:pre-wrap;word-break:break-word}
.cli .out div{padding:1px 0}
.cli .out .tw{color:var(--dim);min-height:3em}
.cli .tw .tc{color:var(--txt)} .cli .tw .tp{color:var(--green)}
.cli .out .tw .ans{color:var(--cyan)} .cli .out .tw .err{color:var(--red)} .cli .out .tw .twq{color:var(--txt);padding:0 0 2px}
.cli .tw .twc{display:inline-block;width:.55em;height:1.05em;background:var(--green);vertical-align:-3px;margin-left:2px;animation:blink 1.1s steps(1) infinite}
.cli.twon .blk{display:none}
.cli .q{color:var(--txt)} .cli .q:before{content:"$ ";color:var(--green)}
.cli .ans{color:var(--cyan)} .cli .err{color:var(--red)}
.cli form{display:flex;align-items:center;gap:6px;margin:0}
.cli .ps{color:var(--green);white-space:nowrap}
.cli input{all:unset;flex:1;min-width:40px;color:var(--txt);font-family:var(--mono);font-size:13px;caret-color:var(--green);padding:6px 0}
.cli input::placeholder{color:var(--faint)}
.tinput{all:unset;flex:1;min-width:40px;border-bottom:1px dashed var(--line2);color:var(--txt);font-family:var(--mono);font-size:12.5px;padding:4px 2px;caret-color:var(--green)}
.sbar .win{cursor:pointer}
.sbar .win.act{background:#0b0c0b;color:var(--green)}
.sbar .win:active{background:var(--txt)}
.ovl{position:fixed;inset:0;z-index:9999;background:rgba(5,6,5,.94);display:none;padding:max(20px,env(safe-area-inset-top)) 16px 20px;overflow-y:auto;overscroll-behavior:contain}
.ovl.show{display:flex}
.ovl .box{margin:auto;border:2px solid var(--amber);padding:16px;max-width:640px;width:100%;animation:ring 1s steps(1) infinite;background:var(--bg)}
@keyframes ring{50%{border-color:var(--bg)}}
.ovl .ttl{color:var(--amber);font-weight:800;font-size:clamp(16px,4vw,24px);letter-spacing:.08em;margin-bottom:10px}
.ovl img{width:100%;display:block;border:1px solid var(--line2);margin-bottom:12px;background:#000;min-height:120px}
.kp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.kp .btn{font-size:20px;padding:12px 0;min-width:0}
.kp .btn.ok{border-color:var(--green);color:var(--green)}
.pin{font-size:28px;letter-spacing:.4em;text-align:center;border:1px solid var(--line2);padding:8px 0;margin-top:6px;min-height:52px}
.ovl .box.calm{border-color:var(--line2);animation:none}
.ovl .box.calm .ttl{color:var(--green)}
.ovl .msg{min-height:1.4em;margin-top:8px;text-align:center}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:4px}
.pad .btn{min-width:0;font-size:12px;padding:8px 4px}
.pad .blank{visibility:hidden}
.todo-done .n{text-decoration:line-through;color:var(--dim)}
.pw .bar{min-width:0}
@media (pointer:coarse){.row{padding:5px 4px}.chip{padding:4px 9px}.seg button,.key{padding:8px 10px}.btn{padding:8px 12px}}
.compact .stat .v{font-size:18px}
.compact .clock{font-size:28px}
`;

class TermBoard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sigs = {};
    this._fc = null;
    this._spark = {};
    this._sparkAt = 0;
    this._built = false;
    this._log = [];
    this._prev = {};
    this._todo = [];
    this._energyToday = {};
    this._cmdHist = [];
    this._cmdPos = -1;
    try { this._win = parseInt(localStorage.getItem("term-board-win") || "0", 10) || 0; } catch (e) { this._win = 0; }
    try { this._theme = localStorage.getItem("term-board-theme") || "night"; } catch (e) { this._theme = "night"; }
    try { this._exp = new Set(JSON.parse(localStorage.getItem("term-board-exp") || "[]")); } catch (e) { this._exp = new Set(); }
  }

  _ex(key) { return this._exp?.has(key); }
  _expBtn(key, label) { return `<div class="xp" data-act="exp" data-k="${esc(key)}">${this._ex(key) ? "▴ collapse" : "▾ " + label}</div>`; }

  setConfig(config) {
    if (!config) throw new Error("term-board: missing config");
    this._config = config;
    let stored = null; try { stored = localStorage.getItem("term-board-theme"); } catch (e) { stored = null; }
    if (!stored && config.theme) this._theme = config.theme === "day" ? "day" : "night";
    this._built = false;
    this._sigs = {};
    this._names = null;
    if (this._hass) this._render(true);
  }

  getCardSize() { return 20; }
  getGridOptions() { return { columns: "full" }; }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) { this._subscribeForecast(); this._loadSparks(); this._loadLog(); this._subscribeTodo(); this._loadEnergy(); }
    this._watch(first);
    this._render(false);
    if (first && ["pending", "triggered"].includes(this.s(this._config?.alarm)?.state)) this._keypad(this.s(this._config.alarm).state);
  }

  _watch(first) {
    const ids = this._logIds();
    let changed = false;
    for (const id of ids) {
      const st = this.s(id)?.state;
      if (st === undefined) continue;
      const before = this._prev[id];
      this._prev[id] = st;
      if (first || before === undefined || before === st) continue;
      if (this._config.doorbell && id === this._config.doorbell.event) { this._ring(); }
      if (id === this._config.alarm) {
        if (st === "pending" || st === "triggered") this._keypad(st);
        else if (st === "disarmed" && this._kpShown) this._hideKeypad();
      }
      this._log.unshift({ t: Date.now(), id, st });
      changed = true;
    }
    if (this._log.length > 80) this._log.length = 80;
    if (changed) this._logV = (this._logV || 0) + 1;
  }

  connectedCallback() {
    TermBoard.live?.add(this);
    if (this._theme === "day") this.setAttribute("data-theme", "day");
    this._tick = setInterval(() => this._render(false, ["header"]), 20000);
    this._secTick = setInterval(() => this._clock(), 1000);
    clearInterval(this._updTick); this._updTick = setInterval(() => this._checkUpdate(), 60000); setTimeout(() => this._checkUpdate(), 5000);
    this._camTick = setInterval(() => this._refreshCams(), 15000);
    setTimeout(() => this._refreshCams(), 1500);
    this._slowTick = setInterval(() => { this._loadEnergy(true); this._loadSparks(); }, 10 * 60 * 1000);
    if (this._hass && !this._unsubFc) this._subscribeForecast();
    if (this._hass && !this._unsubTodo) this._subscribeTodo();
  }

  disconnectedCallback() {
    clearInterval(this._tick); clearInterval(this._camTick); clearInterval(this._slowTick); clearInterval(this._secTick); clearInterval(this._updTick); clearTimeout(this._twT);
    if (this._kbd) { window.removeEventListener("keydown", this._kbd); this._kbd = null; this._built = false; }
    if (this._unsubFc) { this._unsubFc.then((u) => u && u()).catch(() => {}); this._unsubFc = null; }
    if (this._unsubTodo) { this._unsubTodo.then((u) => u && u()).catch(() => {}); this._unsubTodo = null; }
  }

  _clock() {
    const el = this.shadowRoot?.querySelector("[data-clock]"); if (!el) return;
    const n = new Date();
    el.innerHTML = `${pad(n.getHours())}:${pad(n.getMinutes())}<span class="ss">:${pad(n.getSeconds())}</span>`;
    const cd = this.shadowRoot.querySelector("[data-alcd]"); if (cd) cd.innerHTML = this._alCd();
  }

  async _checkUpdate() {
    const me = import.meta.url;
    if (!this._hass) return;
    try {
      const res = await this._hass.callWS({ type: "lovelace/resources" });
      const abs = (u) => { try { return new URL(u, location.origin).href; } catch (e) { return u; } };
      const ours = (res || []).filter((r) => String(r.url).startsWith("data:") ? me.startsWith("data:") : /term-board/.test(r.url));
      const mine = ours.some((r) => abs(r.url) === me);
      const btn = this.shadowRoot?.querySelector(".rld");
      if (btn && !mine && ours.length) { btn.classList.add("new"); btn.textContent = "⟳ update"; btn.title = "a new version is ready — tap to load it"; }
    } catch (e) { /* not allowed or offline */ }
  }

  _alCd() {
    const s = this.s(this._config.alarm); if (!s) return "";
    const st = s.state, a = s.attributes || {}, d = this._config.alarm_delays || {};
    if (st === "triggered") return `<span class="r">siren sounding · enter code</span>`;
    if (st !== "arming" && st !== "pending") return "";
    const mode = String(a.arm_mode || a.next_state || "").replace("armed_", "");
    const total = Number(a.delay) || (st === "pending" ? d.pending ?? 10 : d[mode] ?? (mode === "away" ? 60 : 30));
    const left = Math.max(0, Math.ceil(total - (Date.now() - new Date(s.last_changed).getTime()) / 1000));
    const label = st === "arming" ? `${esc(this._alLabel(a.next_state || "armed_" + mode).toLowerCase())} in` : "disarm within";
    return `<span class="${st === "pending" ? "r" : "a"}">${label} <b style="font-size:15px">${left}s</b></span> ${this.bar(left / total, 10)}`;
  }

  _blk() {
    const inp = this.shadowRoot?.querySelector(".cli input"), blk = this.shadowRoot?.querySelector(".cli .blk");
    if (!inp || !blk) return;
    if (!this._cw) { const cv = document.createElement("canvas").getContext("2d"); const cs = getComputedStyle(inp); cv.font = `${cs.fontSize} ${cs.fontFamily}`; this._cw = cv.measureText("M").width || 7.8; }
    const pos = inp.selectionStart ?? inp.value.length;
    const x = Math.min(pos * this._cw - inp.scrollLeft, inp.clientWidth - this._cw);
    blk.style.left = `${Math.max(0, x)}px`;
  }

  s(id) { return this._hass?.states?.[id]; }
  dead(id) { const s = this.s(id); return !s || DEAD.includes(s.state); }
  on(id) { const s = this.s(id); return !!s && ["on", "open", "playing", "home", "detected"].includes(s.state); }
  num(id, d = 1) { const v = parseFloat(this.s(id)?.state); return isNaN(v) ? null : v.toFixed(d); }
  unit(id) { return this.s(id)?.attributes?.unit_of_measurement || ""; }
  name(item) { return item.name || this.s(item.entity)?.attributes?.friendly_name || item.entity; }

  bar(frac, width = 12) {
    const f = Math.max(0, Math.min(1, frac || 0));
    const n = Math.round(f * width);
    return `<span class="bar">${"█".repeat(n)}<span class="e">${"█".repeat(width - n)}</span></span>`;
  }

  row({ key = "", label, value, cls = "", act = "", eid = "", data = "", hover = true }) {
    const attrs = act ? ` data-act="${esc(act)}"` : "";
    const e = eid ? ` data-eid="${esc(eid)}"` : "";
    const d = data ? ` data-data='${esc(JSON.stringify(data))}'` : "";
    return `<div class="row ${hover && (act || eid) ? "" : "nohover"}"${attrs}${e}${d}>${key ? `<span class="k">${key}</span>` : ""}<span class="n">${label}</span><span class="dots"></span><span class="v ${cls}">${value}</span></div>`;
  }

  bezel(key, label, meta, body, extra = "") {
    return `<section class="bz ${extra}" data-panel="${key}"><div class="bh"><span class="lbl">${label}</span><span class="meta">${meta}</span></div><div class="body">${body}</div></section>`;
  }

  _subscribeForecast() {
    const id = this._config?.weather;
    if (!id || !this._hass?.connection || this._unsubFc) return;
    try {
      this._unsubFc = this._hass.connection.subscribeMessage(
        (msg) => { this._fc = msg?.forecast || null; this._fcAt = Date.now(); this._render(false, ["weather", "header"]); },
        { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: id }
      );
      this._unsubFc.catch(() => { this._unsubFc = null; });
    } catch (e) { this._unsubFc = null; }
  }

  async _loadSparks() {
    const rooms = this._config?.climate?.rooms || [];
    const ids = rooms.map((r) => r.entity).filter(Boolean);
    if (!ids.length || !this._hass?.callWS) return;
    if (Date.now() - this._sparkAt < 15 * 60 * 1000) return;
    this._sparkAt = Date.now();
    try {
      const start = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
      const res = await this._hass.callWS({ type: "history/history_during_period", start_time: start, entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: true });
      const now = Date.now();
      for (const id of ids) {
        const pts = (res[id] || []).map((p) => ({ t: (p.lu || p.lc || 0) * 1000, v: parseFloat(p.s) })).filter((p) => !isNaN(p.v));
        const buckets = 16, span = 24 * 3600 * 1000, vals = [];
        let last = pts.length ? pts[0].v : null, i = 0;
        for (let b = 0; b < buckets; b++) {
          const end = now - span + ((b + 1) * span) / buckets;
          while (i < pts.length && pts[i].t <= end) { last = pts[i].v; i++; }
          vals.push(last);
        }
        const clean = vals.filter((v) => v !== null);
        if (!clean.length) continue;
        const lo = Math.min(...clean), hi = Math.max(...clean), rng = hi - lo || 1;
        this._spark[id] = vals.map((v) => (v === null ? " " : SPARK[Math.round(((v - lo) / rng) * 7)])).join("");
      }
      this._render(false, ["climate"]);
    } catch (e) { /* history unavailable: no sparkline */ }
  }

  _logIds() {
    const c = this._config;
    return [...new Set([...this._allIds(), ...(c.people || []).map((p) => p.entity || p), c.alarm, c.doorbell?.event,
      ...(c.climate ? [c.climate.entity, ...(c.climate.zones || []).map((z) => z.entity)] : []),
      ...(c.appliances || []).map((a) => a.state)].filter(Boolean))];
  }

  _nameMap() {
    if (this._names) return this._names;
    const c = this._config, m = {};
    (c.rooms || []).forEach((r) => (r.lights || []).forEach((l) => { m[l.entity] = `${slug(r.name)}.${slug(l.name)}`; }));
    Object.entries(c.security || {}).forEach(([g, list]) => list.forEach((x) => { m[x.entity] = `${g === "water" ? "leak" : g.replace(/s$/, "")}.${slug(x.name)}`; }));
    (c.cameras || []).forEach((x) => { m[x.entity] = `cam.${slug(x.name)}`; });
    (c.media || []).forEach((x) => { m[x.entity] = `media.${slug(x.name)}`; });
    (c.people || []).forEach((p) => { m[p.entity || p] = `person.${slug(p.name || p.entity || p)}`; });
    (c.appliances || []).forEach((a) => { if (a.state) m[a.state] = `appliance.${slug(a.name)}`; });
    (c.climate?.zones || []).forEach((z) => { m[z.entity] = `zone.${slug(z.name)}`; });
    if (c.climate) m[c.climate.entity] = `climate.${slug(c.climate.name || "ac")}`;
    if (c.alarm) m[c.alarm] = "alarm";
    if (c.doorbell?.event) m[c.doorbell.event] = "doorbell";
    this._names = m;
    return m;
  }

  _fmtState(id, st) {
    const g = this._nameMap()[id] || id;
    if (id === this._config.doorbell?.event) return "RING";
    if (g.startsWith("door.") || g.startsWith("window.")) return st === "on" ? "open" : st === "off" ? "closed" : st;
    if (g.startsWith("motion.")) return st === "on" ? "motion" : st === "off" ? "clear" : st;
    if (g.startsWith("leak.")) return st === "on" ? "LEAK" : st === "off" ? "dry" : st;
    if (g.startsWith("person.")) return st === "not_home" ? "away" : st;
    return st;
  }

  async _loadLog() {
    if (!this._hass?.callWS) return;
    const ids = this._logIds();
    try {
      const start = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
      const res = await this._hass.callWS({ type: "logbook/get_events", start_time: start, entity_ids: ids });
      const past = (res || []).filter((e) => e.entity_id && e.state !== undefined && !DEAD.includes(e.state))
        .map((e) => ({ t: e.when * 1000, id: e.entity_id, st: e.state }));
      const seen = new Set(this._log.map((l) => l.id + l.t));
      this._log = [...this._log, ...past.filter((p) => !seen.has(p.id + p.t))].sort((a, b) => b.t - a.t).slice(0, 80);
      this._logV = (this._logV || 0) + 1;
      this._render(false);
    } catch (e) { /* logbook not available */ }
  }

  _subscribeTodo() {
    const id = this._config?.todo;
    if (!id || !this._hass?.connection || this._unsubTodo) return;
    try {
      this._unsubTodo = this._hass.connection.subscribeMessage(
        (msg) => { this._todo = msg?.items || []; this._todoV = (this._todoV || 0) + 1; this._render(false); },
        { type: "todo/item/subscribe", entity_id: id }
      );
      this._unsubTodo.catch(() => { this._unsubTodo = null; });
    } catch (e) { this._unsubTodo = null; }
  }

  async _loadEnergy(force) {
    const list = (this._config?.energy?.totals || []).map((x) => x.entity);
    if (!list.length || !this._hass?.callWS) return;
    if (!force && this._energyAt) return;
    this._energyAt = Date.now();
    for (const id of list) {
      try {
        const r = await this._hass.callWS({ type: "recorder/statistic_during_period", statistic_id: id, calendar: { period: "day" }, types: ["change"] });
        this._energyToday[id] = r?.change ?? null;
      } catch (e) { this._energyToday[id] = null; }
    }
    this._energyV = (this._energyV || 0) + 1;
    this._render(false);
  }

  _ring() {
    const ov = this.shadowRoot?.querySelector(".ovl");
    if (!ov) return;
    const db = this._config.doorbell, now = new Date();
    const pic = db.camera ? this.s(db.camera)?.attributes?.entity_picture : null;
    ov.innerHTML = `<div class="box"><div class="ttl">!! DOORBELL · ${esc(slug(db.name || "front_door"))} · ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}</div>
      ${pic ? `<img data-cam="${esc(db.camera)}" src="${esc(pic)}&t=${Date.now()}" alt="">` : ""}
      <div class="hw" style="margin:0"><span class="rule"></span><span class="seg">${db.camera ? `<button data-act="more" data-eid="${esc(db.camera)}">VIEW</button>` : ""}<button data-act="dismiss">DISMISS</button></span></div></div>`;
    ov.classList.add("show");
    requestAnimationFrame(() => ov.querySelector(".box")?.scrollIntoView({ block: "center", behavior: "instant" }));
    clearTimeout(this._ringT);
    this._ringT = setTimeout(() => ov.classList.remove("show"), 60000);
  }

  _alLabel(st) {
    const map = this._config.alarm_labels || {};
    if (map[st]) return String(map[st]).toUpperCase();
    return String(st || "unknown").replace("armed_", "armed ").replace("_", " ").toUpperCase();
  }

  _keypad(kind) {
    const ov = this.shadowRoot?.querySelector(".ovl");
    if (!ov) return;
    this._pin = "";
    this._kpKind = kind;
    const alarm = kind === "pending" || kind === "triggered";
    const title = kind === "triggered" ? "!! ALARM TRIGGERED · ENTER CODE" : kind === "pending" ? "!! ALARM · DISARM NOW" : "disarm --code";
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clr", "0", "ok"].map((k) => `<button class="btn ${k === "ok" ? "ok" : ""}" data-act="pin" data-k="${k}">${k === "clr" ? "⌫" : k === "ok" ? "↵" : k}</button>`).join("");
    ov.innerHTML = `<div class="box ${alarm ? "" : "calm"}" style="max-width:360px"><div class="ttl">${title}</div>
      <div class="dim">${esc(this._alLabel(this.s(this._config.alarm)?.state))}${alarm && this.s(this._config.alarm)?.attributes?.open_sensors ? " · tripped" : ""}</div>
      <div class="pin" data-pin></div><div class="msg dim" data-msg>enter code</div>
      <div class="kp">${keys}</div>
      ${alarm ? "" : `<div class="hw"><span class="rule"></span><span class="seg"><button data-act="dismiss">CANCEL</button></span></div>`}</div>`;
    ov.classList.add("show");
    this._kpShown = true;
    requestAnimationFrame(() => ov.querySelector(".box")?.scrollIntoView({ block: "center", behavior: "instant" }));
  }

  _pinKey(k) {
    if (!this._kpShown) return;
    const box = this.shadowRoot.querySelector(".ovl [data-pin]"), msg = this.shadowRoot.querySelector(".ovl [data-msg]");
    if (k === "clr") this._pin = this._pin.slice(0, -1);
    else if (k === "ok") return this._disarm();
    else if (/^\d$/.test(k) && this._pin.length < 8) this._pin += k;
    if (box) box.textContent = "•".repeat(this._pin.length);
    if (msg) { msg.textContent = this._pin.length ? `${this._pin.length} digit(s)` : "enter code"; msg.className = "msg dim"; }
    if (this._config.code_length && this._pin.length === this._config.code_length) this._disarm();
  }

  async _disarm() {
    const msg = this.shadowRoot.querySelector(".ovl [data-msg]"), code = this._pin;
    this._pin = "";
    const box = this.shadowRoot.querySelector(".ovl [data-pin]");
    if (box) box.textContent = "";
    if (!code) return;
    if (msg) { msg.textContent = "verifying…"; msg.className = "msg dim"; }
    try {
      await this._hass.callService("alarm_control_panel", "alarm_disarm", { entity_id: this._config.alarm, code });
      setTimeout(() => {
        if (this.s(this._config.alarm)?.state === "disarmed") this._hideKeypad();
        else if (msg) { msg.textContent = "ACCESS DENIED"; msg.className = "msg r"; }
      }, 800);
    } catch (err) {
      if (msg) { msg.textContent = "ACCESS DENIED"; msg.className = "msg r"; }
    }
  }

  _hideKeypad() {
    this._kpShown = false;
    this._kpKind = null;
    this.shadowRoot?.querySelector(".ovl")?.classList.remove("show");
  }

  /* cameras: fetch snapshots in the background and keep the last good frame (Ring only serves a frame from its
     last recorded event, and that link expires, so a plain <img> often fails between events) */
  _camLoad() {
    if (!this._camCache) { try { this._camCache = JSON.parse(localStorage.getItem("term-board-cams") || "{}"); } catch (e) { this._camCache = {}; } }
    return this._camCache;
  }
  _camSave() { try { localStorage.setItem("term-board-cams", JSON.stringify(this._camCache)); } catch (e) { /* quota or storage unavailable */ } }
  _ago(t) {
    const m = Math.round((Date.now() - t) / 60000), d = new Date(t);
    return m < 1 ? "now" : m < 60 ? `${m}m ago` : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  _camPaint(eid) {
    const c = this._camLoad()[eid];
    this.shadowRoot?.querySelectorAll(".cam[data-eid]").forEach((el) => {
      if (el.dataset.eid !== eid) return;
      const img = el.querySelector("img[data-cam]"), age = el.querySelector("[data-age]");
      if (c?.src) { if (img && img.getAttribute("src") !== c.src) img.setAttribute("src", c.src); el.classList.remove("err"); }
      else el.classList.add("err");
      if (age) age.textContent = c ? this._ago(c.t) : "";
    });
  }
  async _shrink(blob, w) {
    try {
      const bmp = await createImageBitmap(blob), k = Math.min(1, w / bmp.width);
      const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close?.();
      return cv.toDataURL("image/jpeg", 0.72);
    } catch (e) {
      return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
    }
  }
  _refreshCams() {
    if (!this._hass || !this._config?.cameras) return;
    const cache = this._camLoad(), w = this._config.cam_width || 640;
    this._camBusy = this._camBusy || {};
    for (const cam of this._config.cameras) {
      const eid = cam.entity, pic = this.s(eid)?.attributes?.entity_picture;
      if (!pic || this._camBusy[eid] || this.dead(eid)) { this._camPaint(eid); continue; }
      this._camBusy[eid] = true;
      fetch(`${pic}${pic.includes("?") ? "&" : "?"}width=${w}&t=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
        .then((b) => (b.size > 500 ? this._shrink(b, w) : Promise.reject("empty")))
        .then((src) => { if (cache[eid]?.src !== src) cache[eid] = { src, t: Date.now() }; this._camSave(); })
        .catch(() => {})
        .finally(() => { this._camBusy[eid] = false; this._camPaint(eid); });
    }
  }

  panels() {
    const c = this._config, w = this._wins()[this._win] ? this._win : 0, key = this._wins()[w].key;
    const all = [];
    all.push({ key: "header", top: true, win: "*", ids: [...(c.people || []).map((p) => p.entity || p), c.alarm, c.climate?.entity, c.inside, c.weather, ...this._attnIds(), ...this._lightIds()].filter(Boolean), fn: () => this.pHeader(), extra: () => `${this._fcAt || 0}|${(this._guests?.() || []).join(",")}` });
    if (c.quick) all.push({ key: "quick", win: "board", ids: [...(c.quick.knobs || []).map((k) => k.entity), ...this._lightIds()], fn: () => this.pQuick() });
    if (c.rooms) all.push({ key: "lights", win: "board", ids: this._lightIds(), fn: () => this.pLights() });
    if (c.weather) all.push({ key: "weather", win: "board", ids: [c.weather, ...Object.values(c.bom || {})].filter(Boolean), fn: () => this.pWeather(), extra: () => this._fcAt || 0 });
    if (c.climate) all.push({ key: "climate", win: "board", ids: [c.climate.entity, ...(c.climate.zones || []).map((z) => z.entity), ...(c.climate.rooms || []).flatMap((r) => [r.entity, r.humidity]), ...(c.climate.extras || []).flatMap((x) => [x.entity, x.power])].filter(Boolean), fn: () => this.pClimate(), extra: () => Object.values(this._spark).join("") });
    if (c.cameras) all.push({ key: "cameras", win: "board", ids: c.cameras.map((x) => x.entity), fn: () => this.pCameras() });
    if (c.security) all.push({ key: "security", win: "board", ids: [c.alarm, ...Object.values(c.security).flat().map((x) => x.entity)], fn: () => this.pSecurity() });
    all.push({ key: "network", wide: true, win: "board", ids: this._netEdit ? [] : this._netIds(), fn: () => (this.pNetwork ? this.pNetwork() : { label: "Network", meta: "loading", body: "" }), extra: () => this._netEdit ? `e|${this._netEdit}|${this._netDraft?.type}|${this._netV}` : `${Math.floor(Date.now() / 60000)}|${this._netV || 0}|${(this._netRows?.() || []).map((r) => r.type + r.owner + r.ok + r.name).join(",")}` });
    if (c.security) all.push({ key: "openings", win: "board", ids: this._openIds(), fn: () => this.pOpenings(), extra: () => Math.floor(Date.now() / 60000) });
    if (c.todo) all.push({ key: "todo", win: "board", ids: [c.todo], fn: () => this.pTodo(), extra: () => this._todoV || 0 });
    if (c.appliances) all.push({ key: "appliances", win: "board", ids: c.appliances.flatMap((a) => [a.state, a.done, a.progress, a.value, a.detail, ...(a.parts || [])]), fn: () => this.pAppliances() });
    const mIds = (c.media || []).flatMap((m) => [m.entity, m.channel_name, m.channel]).filter(Boolean);
    if (c.media) all.push({ key: "media", win: "board", ids: mIds, fn: () => this.pMedia() });
    if (c.due) all.push({ key: "due", win: "board", ids: c.due.flatMap((d) => [d.last, d.usage, d.alert]), fn: () => this.pDue(), extra: () => `${new Date().toDateString()}|${this._dueArm ?? ""}|${this._dueOk ?? ""}` });
    if (c.batteries) all.push({ key: "batteries", win: "board", ids: this._battIds(), fn: () => this.pBatteries() });
    if (c.fires) all.push({ key: "fires", win: "board", ids: [c.fires.entity], fn: () => this.pFires() });
    if (c.fuel) all.push({ key: "fuel", win: "board", ids: this._fuelIds(), fn: () => this.pFuel(), extra: () => this._fuelSort || "" });
    if (c.trains) all.push({ key: "trains", win: "board", ids: [c.trains.entity, c.trains.drive].filter(Boolean), fn: () => this.pTrains(), extra: () => Math.floor(Date.now() / 30000) });
    if (c.music) all.push({ key: "music", win: "board", ids: [...(c.music.speakers || []), ...(c.music.groups || [])].map((x) => x.entity), fn: () => this.pMusic(), extra: () => this._mV || 0 });
    if (c.remote) all.push({ key: "remote", win: "board", ids: [c.remote.entity, c.remote.media, ...mIds], fn: () => this.pRemote() });
    all.push({ key: "log", win: "board", ids: [], fn: () => this.pLog(10), extra: () => this._logV || 0 });
    if (c.system) all.push({ key: "system", win: "board", ids: [...(c.system.batteries || []).map((b) => b.entity), ...(c.system.updates ? Object.keys(this._hass.states).filter((k) => k.startsWith("update.")) : []), ...(c.system.network || []).map((n) => n.entity), ...this._allIds()], fn: () => this.pSystem(), extra: () => this._netArm ?? "" });
    if (c.energy) all.push({ key: "power", win: "energy", ids: (c.energy.power || []).map((x) => x.entity), fn: () => this.pPower() });
    if (c.energy) all.push({ key: "etotal", win: "energy", ids: (c.energy.totals || []).map((x) => x.entity), fn: () => this.pEnergy(), extra: () => this._energyV || 0 });
    all.push({ key: "autos", win: "automations", ids: Object.keys(this._hass.states).filter((k) => k.startsWith("automation.")), fn: () => this.pAutomations() });
    all.push({ key: "logfull", win: "logs", ids: [], fn: () => this.pLog(60), extra: () => this._logV || 0 });
    const tab = this._wins()[w];
    let list;
    if (tab.panels) {
      const order = tab.panels;
      list = all.filter((p) => p.win === "*" || order.includes(p.key)).sort((a, b) => (a.win === "*" ? -1 : order.indexOf(a.key)) - (b.win === "*" ? -1 : order.indexOf(b.key)));
    } else list = all.filter((p) => p.win === "*" || p.win === key);
    if (Array.isArray(c.panels)) list = list.filter((p) => p.win === "*" || c.panels.includes(p.key)).sort((a, b) => (a.top ? -1 : c.panels.indexOf(a.key)) - (b.top ? -1 : c.panels.indexOf(b.key)));
    return list;
  }

  _wins() {
    if (this._config.windows === false) return [{ key: "board", name: "board", title: "home" }];
    if (Array.isArray(this._config.tabs)) return this._config.tabs.map((t) => ({ key: t.key, name: t.key, title: t.title || t.key, icon: t.icon, panels: t.panels || [] }));
    const w = [{ key: "board", name: "board", title: "home" }];
    if (this._config.energy) w.push({ key: "energy", name: "energy", title: "energy" });
    w.push({ key: "automations", name: "auto", title: "automations" }, { key: "logs", name: "logs", title: "logs" });
    return w;
  }

  _qGroups() {
    const q = this._config.quick || {}, rooms = this._config.rooms || [];
    const idsOf = (g) => g.entities || rooms.filter((r) => (g.rooms ? g.rooms.includes(r.name) : true) && !(g.exclude_rooms || []).includes(r.name)).flatMap((r) => (r.lights || []).map((l) => l.entity));
    const list = q.groups || [{ label: q.label || "All lights", on: q.on }];
    return list.map((g) => ({ ...g, label: g.label || "lights", ids: idsOf(g) }));
  }

  _lightIds() { return (this._config.rooms || []).flatMap((r) => (r.lights || []).map((l) => l.entity)); }
  _attnIds() { return (this._config.attention || []).map((a) => a.entity); }
  _allIds() {
    const c = this._config;
    return [...this._lightIds(), ...(c.cameras || []).map((x) => x.entity), ...Object.values(c.security || {}).flat().map((x) => x.entity), ...(c.media || []).map((m) => m.entity)].filter(Boolean);
  }

  pHeader() {
    const c = this._config, now = new Date();
    const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], mons = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const user = slug(c.user || this._hass.user?.name || "user");
    const lights = this._lightIds(), lon = lights.filter((id) => this.on(id)).length;
    const al = this.s(c.alarm)?.state || "unknown";
    const alCls = al === "disarmed" ? "dim" : al === "triggered" || al === "pending" ? "r" : "a";
    const inside = c.inside ? this.num(c.inside, 1) : this.s(c.climate?.entity)?.attributes?.current_temperature;
    const ppl = (c.people || []).map((p) => {
      const id = p.entity || p, st = this.s(id)?.state || "?";
      return { id, name: slug(p.name || this.s(id)?.attributes?.friendly_name || id), home: st === "home", where: st === "not_home" ? "away" : st.replace(/_/g, " ") };
    });
    const nHome = ppl.filter((p) => p.home).length;
    const people = ppl.length ? `<div class="stat"><div class="l">people</div>
      <div class="v ${nHome ? "g" : "dim"}">${nHome === ppl.length ? (ppl.length > 1 ? "ALL HOME" : "HOME") : nHome ? `${nHome}<small>/ ${ppl.length} HOME</small>` : "AWAY"}</div>
      <div class="sub">${ppl.map((p) => `<span class="p ${p.home ? "h" : ""}" data-act="more" data-eid="${esc(p.id)}" style="cursor:pointer"><span class="${p.home ? "g" : "dim"}">${p.home ? "●" : "○"}</span> ${esc(p.name)}${p.home ? "" : ` <span class="dim">${esc(p.where)}</span>`}</span>`).join("")}${(this._guests?.() || []).map((g) => `<span class="p h"><span class="c">●</span> ${esc(slug(g))} <span class="dim">visiting</span></span>`).join("")}</div></div>` : "";
    const wx = c.weather ? this.s(c.weather) : null, fc0 = (this._fc || [])[0];
    const outT = wx?.attributes?.temperature != null ? Math.round(wx.attributes.temperature * 10) / 10 : "--";
    const inEid = c.inside || c.climate?.entity;
    const temps = `<div class="stat"><div class="l">inside <span class="dim">/</span> outside</div>
      <div class="v"><span data-act="more" data-eid="${esc(inEid || "")}" style="cursor:pointer">${inside ?? "--"}°</span><small style="margin:0 6px">/</small><span ${wx ? `data-act="more" data-eid="${esc(c.weather)}" style="cursor:pointer"` : ""}>${outT}°</span><small>C</small></div>
      ${wx ? `<div class="sub" data-act="more" data-eid="${esc(c.weather)}" style="cursor:pointer">${esc(((WX[wx.state] || [0, wx.state])[1] || "").toLowerCase())}${fc0 && fc0.templow != null ? ` · H ${Math.round(fc0.temperature)}° L ${Math.round(fc0.templow)}°` : ""}</div>` : ""}</div>`;
    const alerts = (c.attention || []).filter((a) => {
      const s = this.s(a.entity); if (!s) return false;
      if (a.below !== undefined) { const v = parseFloat(s.state); return !isNaN(v) && v < a.below; }
      return s.state === (a.state || "on");
    }).map((a) => `<div><span class="${a.level === "red" ? "r" : "a"}">! WARN</span> <span>${esc(a.name)}</span> <span class="dim">→ ${esc(a.below !== undefined ? this.num(a.entity, 0) + this.unit(a.entity) : (this.s(a.entity)?.state || "").toUpperCase())}</span></div>`).join("");
    const body = `<div class="scr">
      <div class="hhead"><div>
        <div class="prompt"><span class="g">${esc(user)}@${esc(slug(c.host || "home"))}</span><span class="dim">:~$</span> status --brief</div>
        <div class="dim" style="margin-top:4px">${days[now.getDay()]} ${pad(now.getDate())} ${mons[now.getMonth()]} ${now.getFullYear()} · HA ${esc(this._hass.config?.version || "")} · term-board ${TB_VERSION}</div>
      </div><div class="clock" data-clock>${pad(now.getHours())}:${pad(now.getMinutes())}<span class="ss">:${pad(now.getSeconds())}</span></div></div>
      <div class="hgrid">
        ${people}
        <div class="stat" data-act="${al === "disarmed" ? "more" : "keypad"}" data-eid="${esc(c.alarm)}" style="cursor:pointer"><div class="l">alarm${al === "disarmed" ? "" : ` <span class="dim">· tap to disarm</span>`}</div><div class="v ${alCls}">${esc(this._alLabel(al).replace("ARMED ", ""))}</div><div class="sub" data-alcd>${this._alCd()}</div></div>
        <div class="stat"><div class="l">lights</div><div class="v ${lon ? "a" : "dim"}">${lon}<small>/ ${lights.length} ON</small></div></div>
        ${temps}
      </div>
      <div class="alerts">${alerts || `<span class="g">&gt;</span> <span class="dim">all systems nominal. nothing needs you.</span>`}</div>
    </div>`;
    return { label: c.title ? esc(c.title) : "HOME", meta: `<span class="led ${alerts ? "on" : "ok"}"></span>${alerts ? "ATTENTION" : "ONLINE"}`, body };
  }

  pQuick() { return { label: "Quick · 01", meta: "tap run · hold info", body: this._quickBody() }; }
  _quickBody() {
    const q = this._config.quick;
    const keys = (q.knobs || []).map((k, i) => {
      const lit = k.entity && this.on(k.entity);
      return `<button class="key ${lit ? "on" : ""}" data-act="knob" data-i="${i}" ${k.entity ? `data-eid="${esc(k.entity)}"` : ""}><span class="fk">F${i + 1}</span>${esc(slug(k.name))}<span class="pip">${k.entity ? (lit ? "●" : "○") : "▸"}</span></button>`;
    }).join("");
    const groups = this._qGroups().map((g, gi) => {
      const any = g.ids.some((id) => this.on(id));
      return `<div class="hw" style="margin-top:${gi ? 6 : 0}px"><span class="hwlbl">${esc(g.label)}</span><span class="rule"></span>
      <span class="seg"><button class="${any ? "on" : ""}" data-act="allon" data-g="${gi}">ON</button><button class="${any ? "" : "on"}" data-act="alloff" data-g="${gi}">OFF</button></span></div>`;
    }).join("");
    return `${groups}
      <div class="keys">${keys}</div>`;
  }

  pLights() {
    const rooms = this._config.rooms;
    let total = 0, on = 0;
    const blocks = rooms.map((r) => {
      const ls = r.lights || [];
      const ron = ls.filter((l) => this.on(l.entity)).length;
      total += ls.length; on += ron;
      const rows = ls.map((l) => {
        const dead = this.dead(l.entity), lit = this.on(l.entity);
        const bri = this.s(l.entity)?.attributes?.brightness;
        const key = dead ? `<span class="r">[!]</span>` : lit ? `<span class="a">[■]</span>` : `[ ]`;
        const val = dead ? `<span class="dim">OFFLINE</span>` : lit ? (bri ? `${Math.round((bri / 255) * 100)}% ON` : "ON") : `<span class="dim">off</span>`;
        return this.row({ key, label: `${esc(slug(r.name))}.<span class="${lit ? "" : "dim"}">${esc(slug(l.name))}</span>`, value: val, cls: lit ? "a" : "", act: dead ? "more" : "toggle", eid: l.entity });
      }).join("");
      return `<div class="sec">${esc(r.name)} <span style="float:right">${ron}/${ls.length}</span></div>${rows}`;
    }).join("");
    const q = this._config.quick, ex = this._ex("lights");
    if (!q) return { label: "Lights · 02", meta: `${on}/${total} on`, body: `<div class="scr">${blocks}</div>` };
    return { label: "Lights · 02", meta: `${on}/${total} on · hold info`, body: `${this._quickBody()}${ex ? `<div class="scr" style="margin-top:6px">${blocks}</div>` : ""}${this._expBtn("lights", `all ${total} lights by room`)}` };
  }

  pWeather() {
    const id = this._config.weather, s = this.s(id);
    if (!s) return { label: "Weather · 03", meta: "no signal", body: `<div class="scr dim">weather entity not found</div>` };
    const [icon, word] = WX[s.state] || ["mdi:weather-cloudy", s.state.toUpperCase()];
    const a = s.attributes, fc = (this._fc || []).slice(0, 5);
    const today = fc[0];
    const dn = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const days = fc.map((f) => `<div><div class="dim">${dn[new Date(f.datetime).getDay()]}</div><ha-icon icon="${(WX[f.condition] || ["mdi:weather-cloudy"])[0]}"></ha-icon><div class="b">${Math.round(f.temperature)}°</div><div class="dim">${f.templow != null ? Math.round(f.templow) + "°" : ""}</div></div>`).join("");
    const body = `<div class="scr" data-act="more" data-eid="${esc(id)}" style="cursor:pointer">
      <div class="split"><div style="display:flex;gap:14px;align-items:center"><ha-icon class="wxicon" icon="${icon}"></ha-icon>
        <div><div class="b up" style="font-size:16px">${esc(word)}</div><div class="dim">${today ? `HI ${Math.round(today.temperature)}° · LO ${today.templow != null ? Math.round(today.templow) : "--"}°` : ""}</div>
        <div class="dim">HUM ${a.humidity ?? "--"}% · WIND ${a.wind_speed ?? "--"}${esc(a.wind_speed_unit || "")}</div></div></div>
        <div class="tbox">${a.temperature != null ? Math.round(a.temperature) : "--"}<sup>°</sup></div></div>
      ${days ? `<div class="fc">${days}</div>` : `<div class="dim" style="margin-top:10px">loading forecast…</div>`}
    </div>${this._bomBlock()}`;
    return { label: "Weather · 03", meta: esc(a.friendly_name || "home"), body };
  }

  _bomBlock() {
    const b = this._config.bom; if (!b) return "";
    const st = (id) => (id && this.s(id) && !DEAD.includes(this.s(id).state) ? this.s(id) : null);
    const w = st(b.warnings), list = (w?.attributes?.warnings || []).filter((x) => !x.expiry_time || new Date(x.expiry_time) > new Date());
    const wcls = (x) => (/major|severe|emergency/i.test(x.warning_group_type || "") ? "r" : "a");
    const warn = list.length
      ? list.map((x) => `<div class="row" data-act="more" data-eid="${esc(b.warnings)}"><span class="k ${wcls(x)}">[!]</span><span class="n ${wcls(x)}">${esc((x.short_title || x.title || "warning").toLowerCase())}</span><span class="dots"></span><span class="v dim">${x.expiry_time ? "until " + new Date(x.expiry_time).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }).toLowerCase() : ""}</span></div>`).join("")
      : `<div class="row"><span class="k g">[ ]</span><span class="n dim">no bom warnings</span></div>`;
    const fd = st(b.fire_danger), uv = st(b.uv), uvi = st(b.uv_index), rc = st(b.rain_chance), fl = st(b.feels_like), sm = st(b.summary);
    const fdCls = fd ? (/catastrophic|extreme/i.test(fd.state) ? "r" : /high/i.test(fd.state) ? "a" : "g") : "";
    const uvCls = uv ? (/extreme|very high/i.test(uv.state) ? "r" : /high/i.test(uv.state) ? "a" : "") : "";
    const row = (k, v, cls, eid) => (v == null ? "" : `<div class="row" data-act="more" data-eid="${esc(eid)}"><span class="n">${k}</span><span class="dots"></span><span class="v ${cls || ""}">${v}</span></div>`);
    if (!this._ex("weather")) return `<div class="scr" style="margin-top:8px">${list.length ? warn : ""}${this._expBtn("weather", "bom details · fire danger · uv")}</div>`;
    return `<div class="scr" style="margin-top:8px;border-top:1px dashed var(--line);padding-top:8px">
      <div class="dim" style="font-size:11px;margin-bottom:4px"># bom${fd?.attributes?.forecast_region ? " · " + esc(fd.attributes.forecast_region.toLowerCase()) : ""}${sm ? " · " + esc(sm.state.toLowerCase().replace(/\.$/, "")) : ""}</div>
      ${warn}
      ${row("fire.danger", fd ? esc(fd.state.toLowerCase()) : null, fdCls, b.fire_danger)}
      ${row("uv.max", uv ? `${esc(uv.state.toLowerCase())}${uvi ? " · " + esc(uvi.state) : ""}` : null, uvCls, b.uv)}
      ${row("rain.chance", rc ? `${esc(rc.state)}%` : null, "", b.rain_chance)}
      ${row("feels.like", fl ? `${esc(fl.state)}°` : null, "", b.feels_like)}
      ${this._expBtn("weather", "")}
    </div>`;
  }

  pClimate() {
    const cl = this._config.climate, s = this.s(cl.entity);
    if (!s) return { label: "Climate · 04", meta: "no signal", body: `<div class="scr dim">climate entity not found</div>` };
    const a = s.attributes, mode = s.state, off = mode === "off" || DEAD.includes(mode);
    const modes = cl.modes || ["off", "cool", "heat", "heat_cool", "dry", "fan_only"];
    const mlabel = { off: "OFF", cool: "COOL", heat: "HEAT", heat_cool: "AUTO", auto: "AUTO", dry: "DRY", fan_only: "FAN" };
    const zones = (cl.zones || []).map((z) => `<span class="chip ${this.on(z.entity) ? "on" : ""}" data-act="toggle" data-eid="${esc(z.entity)}">${this.on(z.entity) ? "■" : "□"} ${esc(slug(z.name))}</span>`).join("");
    const rooms = (cl.rooms || []).map((r) => {
      const t = this.num(r.entity, 1), h = r.humidity ? this.num(r.humidity, 0) : null;
      return this.row({ label: `${esc(slug(r.name))} <span class="spk">${esc(this._spark[r.entity] || "")}</span>`, value: `${t ?? "--"}°${h != null ? ` <span class="dim">${h}%</span>` : ""}`, eid: r.entity, act: "more" });
    }).join("");
    const extras = (cl.extras || []).map((x) => {
      const on = this.on(x.entity), dead = this.dead(x.entity), pw = x.power ? parseFloat(this.s(x.power)?.state) : NaN;
      const st = dead ? "offline" : on ? `ON${!isNaN(pw) && pw > 0 ? ` · ${Math.round(pw)} W` : ""}` : "OFF";
      return `<div class="hw"><button class="btn xbtn ${on ? "on" : ""}" data-act="toggle" data-eid="${esc(x.entity)}"><span>${on ? "■" : "□"} ${esc((x.name || this.name({ entity: x.entity })).toUpperCase())}</span><span>${st} <span class="xs">· tap to turn ${on ? "off" : "on"}</span></span></button></div>`;
    }).join("");
    const body = `<div class="scr">
      <div class="split"><div>
        <div class="dim up" style="font-size:10px">target</div>
        <div class="tbox" style="margin-top:4px">${off ? "--" : a.temperature ?? "--"}<sup>°</sup></div></div>
        <div style="text-align:right"><div><span class="dim">MODE </span><span class="${off ? "dim" : "c"} b">${esc(mlabel[mode] || mode.toUpperCase())}</span></div>
        <div><span class="dim">FAN  </span><span class="b" data-act="fan" style="cursor:pointer;text-decoration:underline dotted">${esc((a.fan_mode || "--").toUpperCase())}</span></div>
        <div><span class="dim">NOW  </span><span class="b">${a.current_temperature ?? "--"}°</span></div></div></div>
      ${zones ? `<div class="sec">zones</div><div class="chips">${zones}</div>` : ""}
      ${rooms && this._ex("climate") ? `<div class="sec">rooms · 24h</div>${rooms}` : ""}
      ${rooms ? this._expBtn("climate", `room temperatures (${(cl.rooms || []).length})`) : ""}
    </div>
    <div class="hw"><span class="hwlbl">set temp</span><span class="rule"></span><button class="btn" data-act="temp" data-delta="-0.5">−</button><button class="btn" data-act="temp" data-delta="0.5">+</button></div>
    <div class="hw"><span class="seg sm full">${modes.map((m) => `<button class="${m === mode ? "on" : ""}" data-act="hvac" data-mode="${esc(m)}">${esc(mlabel[m] || m)}</button>`).join("")}</span></div>${extras}`;
    return { label: "Climate · 04", meta: esc(slug(this.name({ entity: cl.entity, name: cl.name }))), body };
  }

  pCameras() {
    const cams = this._config.cameras.map((cam, i) => {
      const dead = this.dead(cam.entity), c = this._camLoad()[cam.entity];
      return `<div class="cam ${c ? "" : "err"}" data-act="more" data-eid="${esc(cam.entity)}">${dead && !c ? `<div class="nosig">OFFLINE</div>` : `<img data-cam="${esc(cam.entity)}" alt="">`}
        <div class="tag"><span><b>${pad(i + 1)}</b>${esc(cam.name)}</span><span class="dim"><span data-age>${c ? this._ago(c.t) : ""}</span><span class="tg"> · ${esc(cam.tag || "EXT")}</span></span></div></div>`;
    }).join("");
    return { label: "Cameras · 05", meta: `${this._config.cameras.length} feeds`, body: `<div class="scr"><div class="cams">${cams}</div></div>` };
  }

  _openList() {
    const sec = this._config.security || {}, extra = this._config.openings?.extra || [];
    return [...(sec.doors || []).map((x) => ({ ...x, g: "doors" })), ...extra.map((x) => ({ g: "doors", ...x })), ...(sec.windows || []).map((x) => ({ ...x, g: "windows" }))];
  }
  _netIds() { const st = this._hass?.states || {}; return Object.keys(st).filter((id) => id.startsWith("device_tracker.") && st[id].attributes.source_type === "router"); }
  _openIds() { return this._openList().map((x) => x.entity); }
  pOpenings() {
    const list = this._openList(), since = (eid) => { const m = Math.max(0, Math.round((Date.now() - new Date(this.s(eid)?.last_changed || Date.now()).getTime()) / 60000)); return m < 1 ? "now" : m < 60 ? `${m}m` : m < 2880 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
    const outside = list.filter((x) => !x.interior && this.on(x.entity)), offline = list.filter((x) => this.dead(x.entity));
    const tile = (x) => {
      const dead = this.dead(x.entity), open = !dead && this.on(x.entity);
      const st = dead ? "offline" : open ? `OPEN · ${since(x.entity)}` : "closed";
      return `<div class="ot ${open ? "open" : ""} ${x.interior ? "int" : ""} ${dead ? "dead" : ""}" data-act="more" data-eid="${esc(x.entity)}" title="${esc(x.entity)}"><span class="on">${open ? "■" : "□"} ${esc(slug(x.name))}${x.interior ? ` <span class="dim">(in)</span>` : ""}</span><span class="os">${st}</span></div>`;
    };
    const grp = (g) => { const xs = list.filter((x) => x.g === g); if (!xs.length) return ""; const open = xs.filter((x) => !x.interior && !this.dead(x.entity) && this.on(x.entity)), rest = xs.filter((x) => !open.includes(x)), outer = xs.filter((x) => !x.interior).length; return `<div class="sec">${g} <span class="dim">· ${open.length}/${outer} open</span></div><div class="ogrid">${[...open, ...rest].map(tile).join("")}</div>`; };
    const ex = this._ex("openings"), cnt = (g) => { const xs = list.filter((x) => x.g === g && !x.interior); return `${xs.filter((x) => !this.dead(x.entity) && this.on(x.entity)).length}/${xs.length}`; };
    const head = `<div class="split" style="align-items:center"><div class="b ${outside.length ? "a" : "g"}" style="font-size:17px">${outside.length ? `${outside.length} OPEN` : "ALL CLOSED"}</div><div class="dim" style="text-align:right">doors ${cnt("doors")} · windows ${cnt("windows")}${offline.length ? ` · <span class="r">${offline.length} offline</span>` : ""}</div></div>`;
    const openNow = outside;
    const brief = openNow.length ? `<div class="ogrid" style="margin-top:8px">${openNow.map(tile).join("")}</div>` : "";
    const full = `<div style="margin-top:8px">${grp("doors")}${grp("windows")}<div class="dim" style="font-size:11px">(in) = inside door, not counted as open · tap for history</div></div>`;
    return { label: "Doors & windows", meta: outside.length ? `<span class="a">${outside.length} open</span>` : "all closed", body: `<div class="scr">${head}${ex ? full : brief}${this._expBtn("openings", `all ${list.length} doors & windows`)}</div>` };
  }

  pSecurity() {
    const c = this._config, sec = c.security, al = this.s(c.alarm)?.state || "unknown";
    const groups = [
      ["doors", "OPEN", "closed", "a"], ["windows", "OPEN", "closed", "a"], ["motion", "MOTION", "clear", "g"], ["water", "LEAK!", "dry", "r"],
    ];
    let open = 0;
    const ex = this._ex("security"), alerts = [], moving = [];
    for (const [g, onTxt, , cls] of groups) for (const x of sec[g] || []) {
      const dead = this.dead(x.entity), lit = this.on(x.entity);
      if (g === "motion") { if (lit) moving.push(slug(x.name)); if (!dead) continue; }
      if ((lit && !x.interior) || dead) alerts.push(this.row({ key: `<span class="${dead ? "dim" : cls}">[!]</span>`, label: `${g === "water" ? "leak" : g.replace(/s$/, "")}.${esc(slug(x.name))}`, value: dead ? `<span class="dim">OFFLINE</span>` : onTxt, cls: dead ? "" : cls, act: "more", eid: x.entity }));
    }
    const summary = `${alerts.join("") || `<div class="row nohover"><span class="k g">[✓]</span><span class="n dim">all closed · no leaks</span></div>`}${moving.length ? `<div class="row nohover"><span class="k g">[~]</span><span class="n dim">motion: ${esc(moving.join(", "))}</span></div>` : ""}`;
    const blocks = !ex ? `<div class="sec">status</div>${summary}` : groups.filter(([g]) => sec[g]?.length).map(([g, onTxt, offTxt, cls]) => {
      const rows = sec[g].map((x) => {
        const dead = this.dead(x.entity), lit = this.on(x.entity), quiet = x.interior;
        if (lit && g !== "motion" && !quiet) open++;
        const val = dead ? `<span class="dim">OFFLINE</span>` : lit ? (quiet ? "open" : onTxt) : `<span class="dim">${offTxt}</span>`;
        return this.row({ label: `${g === "water" ? "leak" : g.replace(/s$/, "")}.${esc(slug(x.name))}${quiet ? ` <span class="dim">(int)</span>` : ""}`, value: val, cls: lit && !quiet ? cls : "", act: "more", eid: x.entity });
      }).join("");
      return `<div class="sec">${g}</div>${rows}`;
    }).join("");
    if (!ex) for (const [g] of groups) for (const x of sec[g] || []) if (g !== "motion" && !x.interior && this.on(x.entity)) open++;
    const armed = al !== "disarmed";
    const modes = [...(c.alarm_modes || [{ label: "home", service: "alarm_arm_home", state: "armed_home" }, { label: "away", service: "alarm_arm_away", state: "armed_away" }]).map((m) => [m.label, m.service, m.state]), ["off", "keypad", "disarmed"]];
    const body = `<div class="scr"><div class="split"><div><div class="dim up" style="font-size:10px">alarm</div>
      <div class="b ${al === "triggered" || al === "pending" ? "r" : armed ? "a" : "g"}" style="font-size:20px">${esc(this._alLabel(al))}</div></div>
      <div class="dim" style="text-align:right">${open} open<br>${esc(this.s(c.alarm)?.attributes?.changed_by ? "by " + this.s(c.alarm).attributes.changed_by : "")}</div></div>${blocks}${this._expBtn("security", "every door, window and sensor")}</div>
      ${armed ? `<div class="hw"><button class="btn xbtn pinb" data-act="keypad"><span>⌨ DISARM WITH PIN</span><span class="xs">tap to enter code</span></button></div>` : ""}
      <div class="hw"><span class="hwlbl">arm</span><span class="rule"></span><span class="seg">${modes.map(([l, svc, stt]) => `<button class="${al === stt ? "on" : ""}" data-act="${svc === "keypad" ? "keypad" : "alarm"}" data-svc="${svc}">${l.toUpperCase()}</button>`).join("")}</span></div>`;
    return { label: "Security · 06", meta: `<span class="led ${al === "triggered" ? "bad" : armed ? "on" : "ok"}"></span>${armed ? "ARMED" : "DISARMED"}`, body };
  }

  _apRun(ap) {
    const st = this.s(ap.state)?.state, r = ap.running || "run";
    return Array.isArray(r) ? r.includes(st) : st === r;
  }

  pAppliances() {
    const exA = this._ex("appliances");
    const rows = this._config.appliances.filter((ap) => exA || (ap.state && this._apRun(ap))).map((ap) => {
      if (ap.value) {
        return this.row({ label: esc(slug(ap.name)), value: `${this.num(ap.value, ap.decimals ?? 1) ?? "--"}${esc(this.unit(ap.value))}`, act: "more", eid: ap.value });
      }
      const st = this.s(ap.state)?.state || "unknown", run = this._apRun(ap);
      const prog = ap.progress ? parseFloat(this.s(ap.progress)?.state) : NaN;
      const done = ap.done ? this.s(ap.done)?.state : null;
      let eta = "";
      if (run && done && !DEAD.includes(done)) { const d = new Date(done); if (!isNaN(d)) eta = `eta ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
      if (run && ap.detail) { const dv = this.num(ap.detail, 0); if (dv != null) eta = `${dv}${this.unit(ap.detail)}`; }
      if (run && ap.parts) { const on = ap.parts.filter((e) => parseFloat(this.s(e)?.state) > 0).length; eta = `${on}/${ap.parts.length} ${ap.parts_label || "on"}`; }
      const label = (ap.labels || {})[st];
      const v = this.dead(ap.state) ? `<span class="dim">${esc(ap.offline || "OFFLINE")}</span>` : run ? esc(label || "RUNNING") : `<span class="dim">${esc(label || st.replace(/_/g, " "))}</span>`;
      const line = this.row({ label: esc(slug(ap.name)), value: v, cls: run ? "g" : "", act: "more", eid: ap.state });
      const extra = run ? `<div class="row nohover"><span class="k">&nbsp;└</span>${ap.progress ? `${this.bar(isNaN(prog) ? 0 : prog / 100, 14)}<span>${isNaN(prog) ? "" : Math.round(prog) + "%"}</span>` : ""}<span class="dots"></span><span class="v dim">${esc(eta)}</span></div>` : "";
      return line + extra;
    }).join("");
    const running = this._config.appliances.filter((ap) => ap.state && this._apRun(ap)).length;
    return { label: "Appliances · 07", meta: `${running} running`, body: `<div class="scr">${rows || `<div class="row nohover"><span class="k">[ ]</span><span class="n dim">nothing running</span></div>`}${this._expBtn("appliances", `all ${this._config.appliances.length} appliances`)}</div>` };
  }

  _np(eid) {
    const m = (this._config.media || []).find((x) => x.entity === eid) || {};
    const s = this.s(eid), a = s?.attributes || {}, st = s?.state || "";
    if (!s || ["off", "standby", "unavailable", "unknown"].includes(st)) return "";
    if (a.media_title) return [a.media_series_title, a.media_title].filter(Boolean).join(" · ") + (a.app_name ? ` (${a.app_name})` : "");
    const raw = (m.channel_name && this.s(m.channel_name)?.state) || a.app_name || a.app_id || "";
    const bad = (v) => !v || ["unknown", "unavailable", "none", "TV/HDMI"].includes(v);
    if (!bad(raw)) {
      const apps = { ...TB_APPS, ...(this._config.apps || {}) };
      if (apps[raw]) return apps[raw];
      if (/^[\w-]+\.[\w.-]+$/.test(raw) && !/\s/.test(raw)) return raw.replace(/^(org|com)\.(tizen|samsung)\./, "").replace(/[-.]?(app|tv)$/i, "").replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      if (/^\d{6,}$/.test(raw)) return "app " + raw;
      const ch = m.channel && this.s(m.channel)?.state;
      return (ch && !bad(ch) ? `ch ${ch} · ` : "") + raw;
    }
    const src = a.source;
    return src && !bad(src) ? String(src).replace(/_/g, " ") : "";
  }

  pMedia() {
    const exM = this._ex("media");
    const active = (m) => { const st = this.s(m.entity)?.state; return st && !["off", "standby", "idle", "paused", ...DEAD].includes(st); };
    const rows = this._config.media.filter((m) => exM || active(m)).map((m) => {
      const s = this.s(m.entity), dead = this.dead(m.entity);
      const vol = s?.attributes?.volume_level, st = s?.state || "--";
      const playing = st === "playing", on = !["off", "standby", "idle", ...DEAD].includes(st) || st === "on";
      const np = this._np(m.entity), what = np && !m.now_row ? ` <span class="dim">${esc(np.slice(0, 28))}</span>` : "";
      const head = this.row({ key: dead ? `<span class="r">[!]</span>` : playing ? `<span class="g">[▶]</span>` : on ? `<span class="a">[■]</span>` : "[ ]", label: `${esc(slug(m.name))}${what}`, value: dead ? `<span class="dim">OFFLINE</span>` : esc(st.toUpperCase()), cls: playing ? "g" : on ? "a" : "dim", act: "more", eid: m.entity });
      const volRow = !dead && vol != null ? `<div class="row nohover"><span class="k">&nbsp;└ vol</span>${this.bar(vol, 12)}<span>${Math.round(vol * 100)}</span><span class="dots"></span>
        <span class="v"><span class="chip" data-act="vol" data-eid="${esc(m.entity)}" data-delta="-0.05">−</span> <span class="chip" data-act="vol" data-eid="${esc(m.entity)}" data-delta="0.05">+</span>${m.power ? ` <span class="chip" data-act="power" data-eid="${esc(m.entity)}">pwr</span>` : ""}</span></div>` : "";
      const npRow = np && m.now_row ? `<div class="row nohover"><span class="k">&nbsp;├ now</span><span class="n g">${esc(np)}</span><span class="dots"></span><span class="v dim">${esc(st === "playing" ? "▶" : "")}</span></div>` : "";
      return head + npRow + volRow;
    }).join("");
    const nAct = this._config.media.filter(active).length;
    return { label: "Media · 08", meta: `${nAct} on · hold · remote`, body: `<div class="scr">${rows || `<div class="row nohover"><span class="k">[ ]</span><span class="n dim">nothing playing</span></div>`}${this._expBtn("media", `all ${this._config.media.length} players`)}</div>` };
  }

  pTodo() {
    const items = this._todo || [], open = items.filter((i) => i.status !== "completed"), done = items.filter((i) => i.status === "completed");
    const row = (i) => `<div class="row ${i.status === "completed" ? "todo-done" : ""}" data-act="todo" data-uid="${esc(i.uid)}" data-st="${esc(i.status)}"><span class="k">${i.status === "completed" ? `<span class="g">[x]</span>` : "[ ]"}</span><span class="n">${esc(i.summary)}</span><span class="dots"></span><span class="v dim">${i.status === "completed" ? "done" : ""}</span></div>`;
    const body = `<div class="scr">${open.length || done.length ? open.map(row).join("") + done.slice(0, 5).map(row).join("") : `<div class="dim">list empty. add something below, or say it to the shell.</div>`}
      <form class="hw" data-form="todo" style="margin-top:10px"><span class="g">+</span><input class="tinput" name="item" placeholder="add item…" autocomplete="off" enterkeyhint="done"></form>
      ${done.length ? `<div class="hw"><span class="rule"></span><span class="seg"><button type="button" data-act="todoclear">CLEAR DONE</button></span></div>` : ""}</div>`;
    return { label: "Todo · 10", meta: `${open.length} open · ${esc(slug(this.s(this._config.todo)?.attributes?.friendly_name || "list"))}`, body };
  }

  _mSelGet() {
    if (!this._mSel) {
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem("term-board-music") || "[]"); } catch (e) { saved = []; }
      this._mSel = new Set(saved);
    }
    return this._mSel;
  }
  _mSelSave() { try { localStorage.setItem("term-board-music", JSON.stringify([...this._mSel])); } catch (e) { /* storage unavailable */ } this._mV = (this._mV || 0) + 1; }
  _devOf(eid) { return this._hass.entities?.[eid]?.device_id; }
  _mTarget() {
    const m = this._config.music, sel = [...this._mSelGet()].filter((e) => !this.dead(e));
    if (!sel.length) return { err: "pick at least one speaker" };
    if (sel.length === 1) return { ents: sel, dev: this._devOf(sel[0]), name: (m.speakers.find((x) => x.entity === sel[0]) || {}).name };
    const want = [...sel].sort().join(",");
    const g = (m.groups || []).find((x) => [...x.members].filter((e) => !this.dead(e)).sort().join(",") === want);
    if (g) return { ents: sel, dev: this._devOf(g.entity), name: g.name, group: g.entity };
    const names = sel.map((e) => (m.speakers.find((x) => x.entity === e) || {}).name || e);
    return { err: `no alexa group for ${names.join(" + ")}. alexa app → devices → + → combine speakers → multi-room music, then tell claude its name.` };
  }
  _mMsg(t, cls = "dim") { this._mMsgT = { t, cls }; const el = this.shadowRoot?.querySelector("[data-mmsg]"); if (el) { el.textContent = t; el.className = `mmsg ${cls}`; } }
  async _mPlay(q) {
    const m = this._config.music, t = this._mTarget();
    if (t.err) return this._mMsg(t.err, "a");
    if (!t.dev) return this._mMsg("couldn't find that speaker's alexa device", "r");
    const svc = m.service || "Spotify";
    this._mMsg(`→ ${t.name}: play ${q} on ${svc}…`);
    try {
      await this._hass.callService("alexa_devices", "send_text_command", { device_id: t.dev, text_command: `play ${q} on ${svc}` });
      this._mMsg(`▶ asked ${t.name} to play "${q}" on ${svc}`, "g");
    } catch (err) { this._mMsg(`alexa said no: ${err.message || err}`, "r"); }
  }
  async _mStop() {
    const t = this._mTarget();
    if (t.err) return this._mMsg(t.err, "a");
    const devs = t.group ? [t.dev] : t.ents.map((e) => this._devOf(e));
    for (const d of devs.filter(Boolean)) await this._call("alexa_devices", "send_text_command", { device_id: d, text_command: "stop" });
    this._mMsg(`■ stopped on ${t.name}`);
  }
  _mVol(delta) {
    const sel = [...this._mSelGet()].filter((e) => !this.dead(e));
    if (!sel.length) return this._mMsg("pick at least one speaker", "a");
    for (const e of sel) {
      const cur = parseFloat(this.s(e)?.attributes?.volume_level);
      const nv = Math.max(0, Math.min(1, (isNaN(cur) ? 0.3 : cur) + delta));
      this._call("media_player", "volume_set", { entity_id: e, volume_level: Math.round(nv * 100) / 100 });
    }
  }

  /* due: maintenance countdowns. item = {name, last: input_datetime, every: days} | {name, last, weekday: 0-6}
     | {name, usage: sensor (% used), reset: button, alert: binary_sensor} */
  _dueInfo(d) {
    const day = 86400000, today = new Date(); today.setHours(0, 0, 0, 0);
    if (d.usage) {
      const used = parseFloat(this.s(d.usage)?.state), alert = d.alert && this.s(d.alert)?.state === "on";
      if (isNaN(used)) return { left: null, frac: null, txt: "--", over: !!alert };
      const left = Math.max(0, 100 - used);
      return { left: alert ? 0 : 999, frac: left / 100, txt: alert ? "REPLACE" : `${Math.round(left)}% left`, over: alert || left <= 0, soon: left <= 10 };
    }
    const st = this.s(d.last)?.state;
    if (!st || DEAD.includes(st)) return { left: null, frac: null, txt: "set date", over: false };
    const [y, m, dd] = st.split("-").map(Number), last = new Date(y, m - 1, dd);
    let due, span;
    if (d.weekday != null) { due = new Date(last.getTime() + day); while (due.getDay() !== d.weekday) due = new Date(due.getTime() + day); span = 7; }
    else { span = d.every || 30; due = new Date(last.getTime() + span * day); }
    const left = Math.round((due - today) / day);
    const txt = left < 0 ? `${-left}d OVERDUE` : left === 0 ? "DUE TODAY" : left === 1 ? "tomorrow" : left < 14 ? `${left}d` : left < 60 ? `${Math.round(left / 7)}w` : `${Math.round(left / 30)}mo`;
    return { left, frac: Math.max(0, Math.min(1, left / span)), txt, over: left <= 0, soon: left <= Math.max(1, Math.round(span * 0.1)), due };
  }

  pDue() {
    const items = this._config.due.map((d, i) => ({ d, i, ...this._dueInfo(d) }));
    items.sort((a, b) => (a.left ?? 9999) - (b.left ?? 9999));
    const exD = this._ex("due"), near = items.filter((x) => x.over || x.soon || (x.left != null && x.left <= 7));
    const shown = exD ? items : near.length ? near : items.slice(0, 2);
    const vw = Math.max(2, ...shown.map((x) => String(x.txt).length));
    const rows = shown.map(({ d, i, frac, txt, over, soon }) => {
      const cls = over ? "r" : soon ? "a" : "dim", armed = this._dueArm === i;
      const key = over ? `<span class="r">[!]</span>` : soon ? `<span class="a">[~]</span>` : "[ ]";
      const lastSt = d.last && this.s(d.last)?.state, t0 = new Date(), today = `${t0.getFullYear()}-${pad(t0.getMonth() + 1)}-${pad(t0.getDate())}`;
      const doneToday = lastSt === today, ok = this._dueOk === i;
      const bw = "display:inline-block;min-width:7ch;text-align:center;flex:none";
      const btn = ok ? `<span class="chip on" data-act="duedone" data-i="${i}" style="${bw}">✓ done</span>`
        : `<span class="chip ${armed ? "on" : ""}" data-act="duedone" data-i="${i}" style="${bw}${doneToday && !armed ? ";opacity:.55" : ""}">${armed ? "sure?" : d.usage ? "reset" : doneToday ? "✓ today" : "done"}</span>`;
      return `<div class="row" data-act="more" data-eid="${esc(d.last || d.usage)}"><span class="k">${key}</span><span class="n">${esc(slug(d.name))}</span><span class="dots"></span>${frac != null ? this.bar(frac, 10) : `<span class="bar" style="visibility:hidden">${"█".repeat(10)}</span>`}<span class="v ${cls}" style="min-width:${vw}ch">${esc(txt)}</span>${btn}</div>`;
    }).join("");
    const n = items.filter((x) => x.over).length;
    return { label: "Due · 14", meta: n ? `<span class="r">${n} due</span>` : "all good", body: `<div class="scr">${rows}${exD ? `<div class="dim" style="margin-top:6px;font-size:11px">tap a row to set the date it was last done · done = did it today</div>` : ""}${items.length > shown.length || exD ? this._expBtn("due", `all ${items.length} reminders`) : ""}</div>` };
  }

  pTrains() {
    const t = this._config.trains, st = this.s(t.entity)?.state, line = t.line || "T1";
    const label = "Trains · 15", route = `${esc(slug(t.from || "from"))} → ${esc(slug(t.to || "to"))}`;
    const today = new Date().toDateString();
    const hm = (e) => { const d = new Date(e * 1000); return `${d.toDateString() !== today ? ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][d.getDay()] + " " : ""}${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    const dur = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${pad(m % 60)}m`);
    if (!st || DEAD.includes(st)) return { label, meta: "no signal", body: `<div class="scr dim">no data from transport nsw yet.<br>// check the api key in secrets.yaml (tfnsw_authorization)</div>` };
    const now = Date.now() / 1000;
    const trips = st === "none" ? [] : st.split(";").map((x) => x.split(",")).map(([dep, delay, arr, plat, rt, dest]) => ({ dep: +dep, delay: +delay, arr: +arr, plat, rt: rt === "1", dest }))
      .filter((x) => x.dep && x.dep > now - 30).slice(0, t.count || 3);
    if (!trips.length) return { label, meta: route, body: `<div class="scr dim">no ${esc(line)} trains in the next while.</div>` };
    const rows = trips.map((x) => {
      const mins = Math.max(0, Math.round((x.dep - now) / 60)), late = Math.round(x.delay / 60);
      const lateTxt = !x.rt ? `<span class="dim">sched</span>` : late > 0 ? `<span class="${late >= 5 ? "r" : "a"}">+${late}m</span>` : late < 0 ? `<span class="g">${late}m</span>` : `<span class="g">on time</span>`;
      const inTxt = mins === 0 ? `<span class="a">NOW</span>` : `<span class="${mins <= 5 ? "a" : mins > 90 ? "dim" : ""}">${dur(mins)}</span>`;
      return `<div class="row" data-act="more" data-eid="${esc(t.entity)}" style="flex-wrap:wrap"><span class="k">[${esc(line)}]</span><span class="n"><b>${hm(x.dep)}</b> ${lateTxt}</span>
        <span class="dots"></span><span class="v">${inTxt}</span>
        <div class="dim" style="width:100%;font-size:11px;padding-left:4ch">→ ${esc(slug(t.to || "arrive"))} <b style="color:var(--txt)">${x.arr ? hm(x.arr) : "--"}</b>${x.plat ? ` · plat ${esc(x.plat)}` : ""}${x.dest ? ` · ${esc(x.dest.toLowerCase())}` : ""}</div></div>`;
    }).join("");
    const gap = (trips[0].dep - now) / 60;
    const dv = t.drive && this.s(t.drive), dvMin = dv ? Math.round(parseFloat(dv.state)) : NaN;
    const drive = !isNaN(dvMin) ? `<div class="row" data-act="more" data-eid="${esc(t.drive)}" style="flex-wrap:wrap;margin-top:6px;border-top:1px dashed var(--line);padding-top:6px"><span class="k">[car]</span><span class="n">drive to ${esc(slug(t.drive_label || "office"))}</span><span class="dots"></span><span class="v ${dvMin > (t.drive_slow || 45) ? "a" : ""}">${dur(dvMin)}</span><div class="dim" style="width:100%;font-size:11px;padding-left:4ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">via ${esc((dv.attributes.route || "").toLowerCase().replace(/\s*;\s*/g, " → "))}${dv.attributes.distance ? ` · ${Math.round(dv.attributes.distance)} km` : ""}</div></div>` : "";
    const warn = gap > 90 ? `<div class="a" style="font-size:11px;margin-bottom:6px">// no direct ${esc(line)} trains for ${dur(Math.round(gap))} — next one ${hm(trips[0].dep)}</div>` : "";
    return { label, meta: route, body: `<div class="scr">${warn}${rows}${drive}</div>` };
  }

  _battIds() {
    const b = this._config.batteries || {}, ex = new Set(b.exclude || []);
    return Object.keys(this._hass?.states || {}).filter((k) => k.startsWith("sensor.") && this._hass.states[k].attributes?.device_class === "battery" && !ex.has(k));
  }
  _battName(id) {
    const b = this._config.batteries || {};
    if (b.names?.[id]) return b.names[id];
    let n = id.split(".")[1].replace(/_battery(_level)?$/, "");
    const rooms = b.rooms || ["living_room", "dining_room", "kitchen", "bedroom", "office", "bathroom", "laundry", "hallway", "garage", "outside"];
    for (const r of rooms) if (n.startsWith(r + "_")) return r + "." + n.slice(r.length + 1);
    return n;
  }
  pBatteries() {
    const b = this._config.batteries, low = b.low ?? 20, warn = b.warn ?? 35, label = "Batteries · 18";
    const all = this._battIds().map((id) => ({ id, s: this.s(id) })).map(({ id, s }) => ({ id, name: this._battName(id), v: parseFloat(s?.state), dead: !s || DEAD.includes(s.state) }));
    const ok = all.filter((x) => !x.dead && !isNaN(x.v)).sort((a, z) => a.v - z.v), none = all.filter((x) => x.dead || isNaN(x.v));
    const nLow = ok.filter((x) => x.v <= low).length, nWarn = ok.filter((x) => x.v > low && x.v <= warn).length;
    const exB = this._ex("batteries"), show = exB ? ok : ok.filter((x) => x.v <= warn);
    const bv = (x) => `${Math.round(x.v)}%${x.v <= low ? " · CHARGE" : ""}`, vw = Math.max(4, ...show.map((x) => bv(x).length));
    const row = (x) => { const cls = x.v <= low ? "r" : x.v <= warn ? "a" : "g"; return `<div class="row" data-act="more" data-eid="${esc(x.id)}"><span class="k ${cls}">${x.v <= low ? "[!]" : x.v <= warn ? "[~]" : "[ ]"}</span><span class="n">${esc(x.name)}</span><span class="dots"></span>${this.bar(x.v / 100, 8)}<span class="v ${cls}" style="min-width:${vw}ch">${bv(x)}</span></div>`; };
    const okLine = !exB && ok.length > show.length ? `<div class="row nohover"><span class="k g">[✓]</span><span class="n dim">${ok.length - show.length} others above ${warn}%${none.length ? ` · ${none.length} not reporting` : ""}</span></div>` : "";
    const more = okLine + this._expBtn("batteries", `all ${all.length} batteries`);
    const nr = none.length && exB ? `<div class="dim" style="font-size:11px;margin-top:6px">no reading: ${none.map((x) => `<span data-act="more" data-eid="${esc(x.id)}" style="cursor:pointer">${esc(x.name)}</span>`).join(" · ")}</div>` : "";
    const meta = nLow ? `<span class="r">${nLow} to charge</span>` : nWarn ? `<span class="a">${nWarn} getting low</span>` : `<span class="led ok"></span>all good`;
    return { label, meta, body: `<div class="scr">${show.map(row).join("")}${nr}${more}</div>` };
  }

  pFires() {
    const f = this._config.fires, st = this.s(f.entity)?.state, label = "Fires · 16", r = f.radius || 40;
    if (!st || DEAD.includes(st)) return { label, meta: "no signal", body: `<div class="scr dim">rfs feed not reachable.</div>` };
    const [n, ...rest] = st.split(";"), count = parseInt(n) || 0;
    const items = rest.map((x) => x.split("|")).map(([km, title, cat, status, size]) => ({ km: +km, title, cat, status, size }));
    const cls = (c) => (/emergency/i.test(c) ? "r" : /watch/i.test(c) ? "a" : "dim");
    const worst = items.some((i) => /emergency/i.test(i.cat)) ? "r" : items.some((i) => /watch/i.test(i.cat)) ? "a" : "";
    const rows = items.map((i) => `<div class="row" data-act="more" data-eid="${esc(f.entity)}" style="flex-wrap:wrap"><span class="k ${cls(i.cat)}">[${i.km < 10 ? "!" : "~"}]</span><span class="n">${esc(i.title.toLowerCase())}</span><span class="dots"></span><span class="v">${i.km.toFixed(1)} km</span>
      <div class="dim" style="width:100%;font-size:11px;padding-left:4ch">${i.cat && !/not applicable/i.test(i.cat) ? `<span class="${cls(i.cat)}">${esc(i.cat.toLowerCase())}</span> · ` : ""}${esc((i.status || "").toLowerCase())}${i.size ? ` · ${esc(i.size)}` : ""}</div></div>`).join("");
    const body = count ? `${rows}${count > items.length ? `<div class="dim" style="font-size:11px">+${count - items.length} more within ${r} km</div>` : ""}` : `<div class="g">all clear</div><div class="dim" style="font-size:11px;margin-top:4px">no rfs incidents within ${r} km of home</div>`;
    return { label, meta: count ? `<span class="${worst}">${count} within ${r} km</span>` : `<span class="led ok"></span>clear`, body: `<div class="scr">${body}</div>` };
  }

  _fuelIds() {
    return Object.keys(this._hass?.states || {}).filter((k) => k.startsWith("sensor.") && this._hass.states[k].attributes?.station_id != null);
  }
  pFuel() {
    const c = this._config.fuel, types = c.types || ["E10", "U91"], sort = this._fuelSort || c.sort || types[0], label = "Fuel · 17";
    const stations = {};
    for (const id of this._fuelIds()) {
      const s = this._hass.states[id], a = s.attributes, v = parseFloat(s.state);
      const ft = (a.fuel_type || id.split("_").pop() || "").toUpperCase();
      const k = a.station_id;
      stations[k] = stations[k] || { name: a.station_name || k, prices: {}, ids: {} };
      if (!isNaN(v)) { stations[k].prices[ft] = v; stations[k].ids[ft] = id; }
    }
    const list = Object.values(stations).sort((x, y) => (x.prices[sort] ?? 9999) - (y.prices[sort] ?? 9999));
    if (!list.length) return { label, meta: "no signal", body: `<div class="scr dim">no fuel prices yet — fuelcheck updates after a restart.</div>` };
    const best = {}; for (const t of types) best[t] = Math.min(...list.map((x) => x.prices[t] ?? Infinity));
    const head = `<div style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap">${types.map((t) => `<span class="chip ${t === sort ? "on" : ""}" data-act="fuelsort" data-t="${esc(t)}">${esc(t)}</span>`).join("")}</div>`;
    const cell = (x, t) => (x.prices[t] != null ? `<span class="${x.prices[t] === best[t] ? "g" : t === sort ? "" : "dim"}">${x.prices[t].toFixed(1)}</span>` : `<span class="dim">--</span>`);
    const cols = `display:inline-grid;grid-template-columns:repeat(${types.length},6ch);text-align:right;flex:none`;
    const nm = (n) => String(n).toLowerCase().replace(/^metro (fuel|petroleum) /, "metro ").replace(/ \(unmanned\)/, "");
    const rows = list.map((x) => `<div class="row" data-act="more" data-eid="${esc(x.ids[sort] || Object.values(x.ids)[0])}"><span class="n">${esc(nm(x.name))}</span><span class="dots"></span><span style="${cols}">${types.map((t) => cell(x, t)).join("")}</span></div>`).join("");
    const top = list[0], cheapest = top?.prices[sort];
    return { label, meta: cheapest != null ? `${esc(sort)} <span class="g">${cheapest.toFixed(1)}¢</span>` : "", body: `<div class="scr">${head}<div class="dim" style="display:flex;justify-content:flex-end;padding:0 4px;margin:0 -4px 2px;white-space:nowrap"><span style="${cols}">${types.map((t) => `<span style="font-size:11px">${esc(t)}</span>`).join("")}</span></div>${rows}<div class="dim" style="font-size:11px;margin-top:6px">cents/litre · green = cheapest · tap a fuel to sort</div></div>` };
  }

  pMusic() {
    const m = this._config.music, sel = this._mSelGet(), svc = m.service || "Spotify";
    const chips = (m.speakers || []).map((x) => {
      const dead = this.dead(x.entity), on = sel.has(x.entity) && !dead, v = this.s(x.entity)?.attributes?.volume_level;
      return `<span class="chip ${on ? "on" : ""} ${dead ? "dead" : ""}" data-act="mspk" data-eid="${esc(x.entity)}">${on ? "[x]" : "[ ]"} ${esc(slug(x.name))}${v != null && on ? ` <span class="dim">${Math.round(v * 100)}</span>` : ""}</span>`;
    }).join("");
    const live = (m.speakers || []).filter((x) => !this.dead(x.entity));
    const all = live.length && live.every((x) => sel.has(x.entity));
    const msg = this._mMsgT || { t: `type a song, artist, album or playlist · plays via alexa on ${svc.toLowerCase()}`, cls: "dim" };
    const body = `<div class="scr">
      <form class="hw" data-form="music" style="margin-top:0"><span class="g">♪</span><input class="tinput" name="q" placeholder="song, artist or playlist…" autocomplete="off" enterkeyhint="go" value="${esc(this._mq || "")}"></form>
      <div class="spk">${chips}<span class="chip ${all ? "on" : ""}" data-act="mall">all</span></div>
      <div class="hw"><span class="hwlbl">${esc(svc.toLowerCase())}</span><span class="rule"></span><span class="seg"><button data-act="mplay">▶ PLAY</button><button data-act="mstop">■ STOP</button><button data-act="mvol" data-delta="-0.05">VOL−</button><button data-act="mvol" data-delta="0.05">VOL+</button></span></div>
      <div class="mmsg ${msg.cls}" data-mmsg>${esc(msg.t)}</div></div>`;
    return { label: "Music · 13", meta: `${sel.size} speaker${sel.size === 1 ? "" : "s"}`, body };
  }

  pRemote() {
    const r = this._config.remote, s = this.s(r.media || r.entity), st = s?.state || "--";
    const k = (lbl, key, cls = "") => `<button class="btn ${cls}" data-act="key" data-key="${key}">${lbl}</button>`;
    const body = `<div class="scr"><div class="split" style="margin-bottom:8px"><span><span class="dim">tv:</span> ${esc(st.toUpperCase())}</span>
      <span class="${this._np(r.media || r.entity) ? "g" : "dim"}">${esc(this._np(r.media || r.entity) || s?.attributes?.source || "")}</span></div>
      <div class="pad">
        ${k("pwr", "KEY_POWER")}${k("▲", "KEY_UP")}${k("src", "KEY_SOURCE")}
        ${k("◀", "KEY_LEFT")}${k("ok", "KEY_ENTER")}${k("▶", "KEY_RIGHT")}
        ${k("back", "KEY_RETURN")}${k("▼", "KEY_DOWN")}${k("home", "KEY_HOME")}
        ${k("vol−", "KEY_VOLDOWN")}${k("mute", "KEY_MUTE")}${k("vol+", "KEY_VOLUP")}
        ${k("ch−", "KEY_CHDOWN")}${k("menu", "KEY_MENU")}${k("ch+", "KEY_CHUP")}
      </div></div>`;
    return { label: "Remote · 11", meta: esc(slug(r.name || "tv")), body };
  }

  pLog(n) {
    const names = this._nameMap();
    const rows = (this._log || []).slice(0, n).map((l) => {
      const d = new Date(l.t), st = this._fmtState(l.id, l.st);
      const hot = ["open", "motion", "LEAK", "RING", "triggered", "on", "home", "run"].includes(st) || /^armed/.test(st);
      return `<div class="row" data-act="more" data-eid="${esc(l.id)}"><span class="k">${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}</span><span class="n">${esc(names[l.id] || l.id)}</span><span class="dots"></span><span class="v ${st === "LEAK" || st === "triggered" ? "r" : hot ? "a" : "dim"}">→ ${esc(st)}</span></div>`;
    }).join("");
    return { label: n > 20 ? "tail -f home.log" : "Log · 12", meta: n > 20 ? `${this._log.length} events · 6h` : "tail -f", body: `<div class="scr">${rows || `<div class="dim">waiting for events<span class="cur"></span></div>`}</div>` };
  }

  pPower() {
    const list = this._config.energy.power || [];
    const vals = list.map((x) => parseFloat(this.s(x.entity)?.state) || 0), max = Math.max(1, ...vals), total = vals.reduce((a, b) => a + b, 0);
    const pv = (x, i) => (this.dead(x.entity) ? "--" : Math.round(vals[i]) + " W"), vw = Math.max(3, ...list.map((x, i) => pv(x, i).length));
    const rows = list.map((x, i) => `<div class="row pw" data-act="more" data-eid="${esc(x.entity)}"><span class="n">${esc(slug(x.name))}</span><span class="dots"></span>${this.bar(vals[i] / max, 10)}<span class="v ${vals[i] > 0 ? "a" : "dim"}" style="min-width:${vw}ch">${pv(x, i)}</span></div>`).join("");
    return { label: "Power · now", meta: `${Math.round(total)} W metered`, body: `<div class="scr">${rows}<div class="dim" style="margin-top:10px">// appliance meters only — no whole-home meter yet</div></div>` };
  }

  pEnergy() {
    const list = this._config.energy.totals || [];
    const today = list.map((x) => this._energyToday[x.entity]), max = Math.max(0.01, ...today.filter((v) => v != null));
    const ev = (i) => `${today[i] != null ? today[i].toFixed(2) : "--"} kWh · Σ${this.num(list[i].entity, 0) ?? "--"}`, vw = Math.max(4, ...list.map((x, i) => ev(i).length));
    const rows = list.map((x, i) => {
      const t = today[i], tot = this.num(x.entity, 0);
      return `<div class="row pw" data-act="more" data-eid="${esc(x.entity)}"><span class="n">${esc(slug(x.name))}</span><span class="dots"></span>${this.bar(t != null ? t / max : 0, 10)}<span class="v" style="min-width:${vw}ch">${t != null ? t.toFixed(2) : "--"} <span class="dim">kWh · Σ${tot ?? "--"}</span></span></div>`;
    }).join("");
    const sum = today.filter((v) => v != null).reduce((a, b) => a + b, 0);
    return { label: "Energy · today", meta: `${sum.toFixed(2)} kWh`, body: `<div class="scr">${rows}</div>` };
  }

  pAutomations() {
    const ids = Object.keys(this._hass.states).filter((k) => k.startsWith("automation.")).sort();
    const ago = (iso) => {
      if (!iso) return "never";
      const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
      return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
    };
    const rows = ids.map((id) => {
      const s = this.s(id), on = s.state === "on";
      return this.row({ key: on ? `<span class="g">[●]</span>` : `[ ]`, label: esc(slug(s.attributes.friendly_name || id)), value: `<span class="dim">${ago(s.attributes.last_triggered)}</span> ${on ? "ON" : "off"}`, cls: on ? "g" : "dim", act: "toggle", eid: id });
    }).join("");
    const on = ids.filter((id) => this.s(id).state === "on").length;
    return { label: "Automations", meta: `${on}/${ids.length} enabled · tap toggle`, body: `<div class="scr">${rows || `<div class="dim">no automations yet.</div>`}</div>` };
  }

  pSystem() {
    const sy = this._config.system;
    const ids = this._allIds();
    const offline = ids.filter((id) => this.dead(id)).length;
    const upd = sy.updates ? Object.keys(this._hass.states).filter((k) => k.startsWith("update.") && this.s(k).state === "on").length : null;
    const bats = (sy.batteries || []).map((b) => {
      const v = parseFloat(this.s(b.entity)?.state);
      const cls = isNaN(v) ? "dim" : v < 15 ? "r" : v < 30 ? "a" : "";
      return `<div class="row nohover" data-act="more" data-eid="${esc(b.entity)}" style="cursor:pointer"><span class="n">${esc(slug(b.name))}</span><span class="dots"></span>${isNaN(v) ? "" : this.bar(v / 100, 10)}<span class="v ${cls}">${isNaN(v) ? "--" : Math.round(v) + "%"}</span></div>`;
    }).join("");
    // network: [{entity, name}] - switches toggle, buttons need a second tap, everything else shows its value
    const exS = this._ex("system");
    const net = (sy.network || []).map((n, i) => {
      if (!exS && !/^internet\./.test(n.name || "")) return "";
      const s = this.s(n.entity), dom = n.entity.split(".")[0], st = s?.state;
      if (dom === "button") {
        const armed = this._netArm === i;
        return `<div class="row nohover"><span class="n">${esc(slug(n.name))}</span><span class="dots"></span><span class="chip ${armed ? "on" : ""}" data-act="netbtn" data-i="${i}">${armed ? "sure?" : esc(n.label || "run")}</span></div>`;
      }
      if (dom === "switch") return this.row({ label: esc(slug(n.name)), value: this.dead(n.entity) ? "--" : st === "on" ? "on" : "off", cls: st === "on" ? "g" : "dim", act: "toggle", eid: n.entity });
      const v = parseFloat(st), unit = s?.attributes?.unit_of_measurement || "";
      const val = !s || DEAD.includes(st) || st === "unknown" ? "--" : isNaN(v) ? String(st).toLowerCase() : `${n.decimals != null ? v.toFixed(n.decimals) : Math.round(v * 10) / 10}${unit ? " " + unit : ""}`;
      const cls = n.warn_above != null && v > n.warn_above ? "a" : st === "Up" || st === "on" ? "g" : "";
      return `<div class="row" data-act="more" data-eid="${esc(n.entity)}"><span class="n">${esc(slug(n.name))}</span><span class="dots"></span><span class="v ${cls}">${esc(val)}</span></div>`;
    }).join("");
    const body = `<div class="scr">
      ${this.row({ label: "devices.offline", value: `${offline}/${ids.length}`, cls: offline ? "a" : "g", hover: false })}
      ${upd !== null ? this.row({ label: "updates.pending", value: String(upd), cls: upd ? "a" : "g", hover: false }) : ""}
      ${this.row({ label: "core.version", value: esc(this._hass.config?.version || "--"), hover: false })}
      ${net.replace(/\s/g, "") ? `<div class="sec">${esc(sy.network_label || "network")}</div>${net}` : ""}
      ${bats ? `<div class="sec">batteries</div>${bats}` : ""}
      ${this._expBtn("system", "router details")}
    </div>`;
    return { label: "System · 09", meta: `<span class="led ${offline ? "on" : "ok"}"></span>${offline ? offline + " offline" : "all online"}`, body };
  }

  _setTheme(t) {
    this._theme = t === "day" ? "day" : "night";
    try { localStorage.setItem("term-board-theme", this._theme); } catch (e) { /* storage unavailable */ }
    if (this._theme === "day") this.setAttribute("data-theme", "day"); else this.removeAttribute("data-theme");
    const b = this.shadowRoot?.querySelector(".thm"); if (b) b.textContent = this._theme === "day" ? "☀ day" : "☾ night";
  }

  _build() {
    const c = this._config;
    const user = esc(slug(c.user || "user")), host = esc(slug(c.host || "home"));
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="term ${c.compact ? "compact" : ""}">
      <div class="tbar"><i></i><i></i><i></i><span class="rld" data-act="reload" title="reload the dashboard">⟳</span><span class="ttl"><b>${user}@${host}</b>: ~/home_os <small>— term-board ${TB_VERSION} — ${esc(c.title || "")}</small></span><span class="thm" data-act="theme" title="switch day / night">${this._theme === "day" ? "☀ day" : "☾ night"}</span></div>
      <div class="tabs"></div>
      <div class="wrap">
        ${c.assist === false ? "" : `<div class="cli"><div class="out"></div><form data-form="cli"><span class="ps">${user}@${host}:~$</span><span class="inw"><input name="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="type a command or ask anything · try 'help'"><span class="blk"></span></span></form></div>`}
        <div class="topslot"></div><div class="cols"></div></div>
      <div class="ovl"></div></div>`;
    const root = this.shadowRoot.querySelector(".term");
    root.addEventListener("pointerdown", (e) => this._down(e));
    root.addEventListener("pointerup", (e) => this._up(e));
    root.addEventListener("pointercancel", () => this._cancel());
    root.addEventListener("pointerleave", () => this._cancel());
    root.addEventListener("contextmenu", (e) => { if (e.target.closest("[data-act],[data-eid]")) e.preventDefault(); });
    root.addEventListener("submit", (e) => { e.preventDefault(); this._submit(e.target); });
    root.addEventListener("input", (e) => { if (e.target.closest?.('[data-form="music"]')) this._mq = e.target.value; if (e.target.dataset?.nf) this._netDraft = { ...this._netDraft, [e.target.dataset.nf]: e.target.value }; });
    root.addEventListener("focusin", (e) => { if (e.target.matches?.(".cli input")) this._twFocus(true); });
    root.addEventListener("input", (e) => { if (e.target.matches?.(".cli input")) this._twFocus(true); });
    root.addEventListener("focusout", (e) => { if (e.target.matches?.(".cli input")) this._twFocus(false); });
    for (const ev of ["input", "keyup", "click", "focusin", "select"]) root.addEventListener(ev, (e) => { if (e.target.matches?.(".cli input")) requestAnimationFrame(() => this._blk()); });
    document.fonts?.ready?.then(() => { this._cw = 0; this._blk(); });
    root.addEventListener("error", (e) => { if (e.target.matches?.("img[data-cam]")) e.target.closest(".cam")?.classList.add("err"); }, true);
    root.addEventListener("load", (e) => { if (e.target.matches?.("img[data-cam]")) e.target.closest(".cam")?.classList.remove("err"); }, true);
    if (!this._kbd) {
      this._kbd = (e) => {
        if (!this._kpShown || e.composedPath?.().some((n) => n?.tagName === "INPUT")) return;
        if (/^\d$/.test(e.key)) { this._pinKey(e.key); e.preventDefault(); }
        else if (e.key === "Backspace") { this._pinKey("clr"); e.preventDefault(); }
        else if (e.key === "Enter") { this._pinKey("ok"); e.preventDefault(); }
      };
      window.addEventListener("keydown", this._kbd);
    }
    root.addEventListener("keydown", (e) => {
      if (false) {
        if (/^\d$/.test(e.key)) { this._pinKey(e.key); e.preventDefault(); return; }
        if (e.key === "Backspace") { this._pinKey("clr"); e.preventDefault(); return; }
        if (e.key === "Enter") { this._pinKey("ok"); e.preventDefault(); return; }
      }
      if (!e.target.matches?.(".cli input")) return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        if (!this._cmdHist.length) return;
        e.preventDefault();
        this._cmdPos = Math.max(-1, Math.min(this._cmdHist.length - 1, this._cmdPos + (e.key === "ArrowUp" ? 1 : -1)));
        e.target.value = this._cmdPos < 0 ? "" : this._cmdHist[this._cmdPos];
      }
    });
    this._built = true;
    if (c.assist !== false) this._twStart();
  }

  /* typewriter line: demo mode types the ready line, holds 5 s, backspaces, then cycles example commands.
     focusing the prompt backspaces it and waits; a submitted command's reply is typed into the same line. */
  _twStart() {
    const out = this.shadowRoot.querySelector(".cli .out");
    if (!out) return;
    clearTimeout(this._twT);
    let el = out.querySelector(".tw");
    if (!el) { el = document.createElement("div"); el.className = "tw"; out.prepend(el); }
    const w = this._wins();
    this._twEx = [
      "$ turn on the kitchen lights  # plain english goes to assist",
      "$ is the back door open?",
      "$ status  # alarm, lights and anything offline",
      "$ lights off  # every light in one go",
      "$ set the aircon to 22",
      "$ add milk to my shopping list",
      "$ what's the temperature outside?",
      ...(w.length > 2 ? [`$ ${w[2].name}  # jump to a tab by name`, `$ ${w.length - 1}  # or by number`] : []),
      "$ clear  # wipe this screen",
      "$ help  # everything it understands",
    ];
    this._tw = { el, out, msg: "", kind: "sys", i: 0, q: "", cur: true, mode: "demo", phase: "del", next: { text: `term-board ${TB_VERSION} ready. type 'help' for commands, or ask the house anything.`, kind: "sys" } };
    this._twStep();
  }

  _twPick() {
    if (!this._twQ?.length) this._twQ = this._twEx.slice().sort(() => Math.random() - 0.5);
    let m = this._twQ.shift();
    if (m === this._twLast && this._twQ.length) { this._twQ.push(m); m = this._twQ.shift(); }
    return (this._twLast = m);
  }

  _twPaint() {
    const s = this._tw, t = s.msg.slice(0, s.i) + (s.extra || ""), cur = s.cur ? `<span class="twc"></span>` : "";
    s.el.closest(".cli")?.classList.toggle("twon", !!s.cur);
    const q = s.q ? `<div class="twq"><span class="tp">$ </span>${esc(s.q)}</div>` : "";
    if (!s.msg.startsWith("$ ")) { s.el.innerHTML = `${q}<span class="${s.kind === "ans" ? "ans" : s.kind === "err" ? "err" : ""}">${esc(t)}</span>${cur}`; return; }
    const h = s.msg.indexOf("  #"), cmd = t.slice(2, h < 0 ? undefined : h), cm = h >= 0 && t.length > h ? t.slice(h) : "";
    s.el.innerHTML = `${q}<span class="tp">${esc(t.slice(0, 2))}</span><span class="tc">${esc(cmd)}</span>${esc(cm)}${cur}`;
  }

  _twStep() {
    const s = this._tw;
    clearTimeout(this._twT);
    if (!s || !s.out.contains(s.el)) return;
    const go = (ms) => { this._twT = setTimeout(() => this._twStep(), ms); };
    const rnd = (a, b) => a + (Math.random() + Math.random()) / 2 * (b - a);
    const begin = (text, kind) => {
      s.msg = text; s.kind = kind; s.phase = "type"; s.extra = ""; s.typoAt = -1;
      if (s.mode === "demo" && Math.random() < 0.35) {
        const spots = [...text].map((c, k) => k).filter((k) => k > 4 && k < text.length - 2 && /[a-z]/.test(text[k]) && /[a-z]/.test(text[k - 1]));
        if (spots.length) s.typoAt = spots[Math.floor(Math.random() * spots.length)];
      }
    };
    if (s.phase === "del") {
      if (s.i > 0) { s.i--; this._twPaint(); return go(s.msg.length > 120 ? rnd(8, 14) : rnd(22, 38)); }
      if (s.next) { const n = s.next; s.next = null; begin(n.text, n.kind); return go(s.mode === "demo" ? rnd(500, 900) : 150); }
      if (s.mode === "demo") { begin(this._twPick(), "sys"); return go(rnd(500, 900)); }
      s.phase = "idle"; s.cur = false; this._twPaint(); return;
    }
    if (s.phase === "typo") { s.extra = ""; this._twPaint(); s.phase = "type"; return go(rnd(140, 260)); }
    if (s.phase === "type") {
      if (s.i === s.typoAt) {
        const near = { a: "sq", b: "vn", c: "xv", d: "sf", e: "wr", f: "dg", g: "fh", h: "gj", i: "uo", j: "hk", k: "jl", l: "k", m: "n", n: "bm", o: "ip", p: "o", q: "w", r: "et", s: "ad", t: "ry", u: "yi", v: "cb", w: "qe", x: "zc", y: "tu", z: "x" }[s.msg[s.i]] || "e";
        s.typoAt = -1; s.extra = near[Math.floor(Math.random() * near.length)]; this._twPaint(); s.phase = "typo";
        return go(rnd(260, 520));
      }
      if (s.i < s.msg.length) {
        s.i++; this._twPaint(); s.out.scrollTop = s.out.scrollHeight;
        const c = s.msg[s.i - 1], fast = s.mode !== "demo";
        let ms = fast ? rnd(12, 40) : rnd(45, 150);
        if (c === " ") ms += fast ? rnd(10, 60) : rnd(40, 170);
        if (".,?!".includes(c)) ms += fast ? rnd(60, 160) : rnd(180, 420);
        if (c === "#") ms += rnd(120, 260);
        if (!fast && Math.random() < 0.07) ms += rnd(250, 650);
        return go(ms);
      }
      if (s.mode === "demo") { s.phase = "del"; return go(5000); }
      s.phase = "idle"; s.cur = false; this._twPaint();
    }
  }

  _twSay(text, kind = "ans") {
    const s = this._tw;
    if (!s) return;
    s.mode = "say"; s.phase = "del"; s.next = text ? { text, kind } : null; s.cur = !!text;
    this._twStep();
  }

  _twAsk(q) {
    const s = this._tw;
    if (!s) return;
    clearTimeout(this._twT);
    s.mode = "say"; s.q = q; s.msg = ""; s.i = 0; s.next = null; s.phase = "idle"; s.cur = true;
    this._twPaint();
  }

  _twFocus(on) {
    const s = this._tw;
    if (!s) return;
    clearTimeout(this._twResume);
    if (on) {
      if (s.mode === "demo") { s.q = ""; this._twSay(""); }
      else if (s.phase === "idle" && s.cur) { s.cur = false; this._twPaint(); }
      return;
    }
    const inp = this.shadowRoot.querySelector(".cli input");
    if (s.mode === "say" && !s.msg && !s.q && !inp?.value) this._twResume = setTimeout(() => { const t = this._tw; if (t && !t.msg && !t.q) { t.mode = "demo"; t.phase = "del"; t.cur = true; this._twStep(); } }, 4000);
  }

  _print(kind, text) {
    if (kind === "q") return;
    if (this._tw) return this._twSay(text, kind === "err" ? "err" : kind === "ans" ? "ans" : "sys");
  }

  async _submit(form) {
    const kind = form.dataset.form, input = form.querySelector("input"), text = (input?.value || "").trim();
    if (!text) return;
    input.value = "";
    this._blk();
    if (kind === "todo") return this._call("todo", "add_item", { entity_id: this._config.todo, item: text });
    if (kind === "music") { this._mq = ""; return this._mPlay(text); }
    if (kind !== "cli") return;
    clearTimeout(this._twResume);
    this._cmdHist.unshift(text); this._cmdHist = this._cmdHist.slice(0, 30); this._cmdPos = -1;
    const low = text.toLowerCase();
    const wins = this._wins();
    if (low === "clear" || low === "cls") { const t = this._tw; if (t) { t.q = ""; t.mode = "demo"; t.next = null; t.phase = "del"; t.cur = true; this._twStep(); } return; }
    this._twAsk(text);
    if (low === "help" || low === "?") {
      this._print("sys", `built-in: help · clear · ${wins.map((w, i) => `${i}/${w.name}`).join(" · ")} · lights off · status\nanything else goes to Assist, e.g. "turn on the kitchen", "is the back door open?", "add milk to my shopping list", "set the aircon to 22"`);
      return;
    }
    const wi = wins.findIndex((w, i) => low === String(i) || low === w.name || low === w.key || low === `win ${i}`);
    if (wi >= 0) { this._switch(wi); this._print("sys", `→ window ${wi}:${wins[wi].name}`); return; }
    if (low === "lights off" || low === "all off") {
      const ids = this._lightIds().filter((id) => this.on(id));
      if (ids.length) await this._call("light", "turn_off", { entity_id: ids });
      this._print("ans", `ok. ${ids.length} light(s) switched off.`);
      return;
    }
    if (low === "status") {
      const lights = this._lightIds(), lon = lights.filter((id) => this.on(id)).length;
      this._print("ans", `alarm ${this.s(this._config.alarm)?.state || "?"} · lights ${lon}/${lights.length} · offline ${this._allIds().filter((id) => this.dead(id)).length}`);
      return;
    }
    try {
      this._print("sys", "thinking…");
      const res = await this._hass.callWS({ type: "conversation/process", text, language: this._hass.language || "en", conversation_id: this._convId });
      this._convId = res?.conversation_id;
      const speech = res?.response?.speech?.plain?.speech || res?.response?.speech?.ssml?.speech || "(no reply)";
      this._print(res?.response?.response_type === "error" ? "err" : "ans", speech);
    } catch (err) {
      this._print("err", `error: ${err?.message || err}`);
    }
  }

  _switch(i) {
    this._win = i;
    try { localStorage.setItem("term-board-win", String(i)); } catch (e) { /* storage unavailable */ }
    const cols = this.shadowRoot.querySelector(".cols");
    if (cols) cols.innerHTML = "";
    this._sigs = {};
    this._render(true);
  }

  _status() {
    const c = this._config, now = new Date();
    const lights = this._lightIds(), lon = lights.filter((id) => this.on(id)).length;
    const al = this._alLabel(this.s(c.alarm)?.state).toLowerCase().replace("armed ", "armed:");
    const home = (c.people || []).filter((p) => this.s(p.entity || p)?.state === "home").length;
    const off = this._allIds().filter((id) => this.dead(id)).length;
    const el = this.shadowRoot.querySelector(".tabs");
    const icons = { board: "~", energy: "ϟ", automations: "⚙", logs: "≡" };
    const ws = this._wins(), cur = ws[this._win] || ws[0];
    const nb = (d) => ws[(this._win + d + ws.length) % ws.length];
    const nav = ws.length > 1 ? `<div class="tnav"><button data-act="winstep" data-d="-1" aria-label="previous tab">‹<small>${esc(nb(-1).title || nb(-1).name)}</small></button><div class="tcur"><span class="tname"><span class="ic">${esc(cur.icon || icons[cur.key] || "›")}</span>${esc(cur.title || cur.name)}</span><span class="dots">${ws.map((w, i) => `<i class="${i === this._win ? "on" : ""}" data-act="win" data-w="${i}"></i>`).join("")}</span></div><button data-act="winstep" data-d="1" aria-label="next tab">›<small>${esc(nb(1).title || nb(1).name)}</small></button></div>` : "";
    if (el) el.innerHTML = nav + this._wins().map((w, i) => `<div class="tab ${i === this._win ? "act" : ""}" data-act="win" data-w="${i}"><span class="ic">${esc(w.icon || icons[w.key] || "›")}</span><span>${esc(w.title || w.name)}</span><span class="kb">${i}</span></div>`).join("") +
      `<div class="tstat"><span class="hide-sm">lights <b>${lon}/${lights.length}</b></span><span class="hide-sm">alarm <b>${esc(al)}</b></span><span class="hide-sm">home <b>${home}/${(c.people || []).length}</b></span><span>offline <b>${off}</b></span></div>`;
  }

  _render(force, only) {
    if (!this._hass || !this._config) return;
    if (!this._built) { this._build(); force = true; }
    if (!this._wins()[this._win]) this._win = 0;
    const top = this.shadowRoot.querySelector(".topslot"), cols = this.shadowRoot.querySelector(".cols");
    for (const p of this.panels()) {
      if (only && !only.includes(p.key) && !force) {
        // still re-render if state changed
      }
      const sig = (p.key === "header" ? `${new Date().getMinutes()}|` : "") +
        p.ids.filter(Boolean).map((id) => { const s = this.s(id); return s ? s.state + (s.last_updated || "") + (s.attributes?.brightness ?? "") : "x"; }).join("|") + (p.extra ? "|" + p.extra() : "") + (this._ex(p.key) ? "|x" : "");
      if (!force && this._sigs[p.key] === sig) continue;
      this._sigs[p.key] = sig;
      let out;
      try { out = p.fn(); } catch (err) { out = { label: p.key.toUpperCase(), meta: "error", body: `<div class="scr r">${esc(err.message)}</div>` }; }
      const html = this.bezel(p.key, out.label, out.meta, out.body, p.top ? "top" : p.wide ? "wide" : "");
      const parent = p.top ? top : cols;
      let el = parent.querySelector(`[data-panel="${p.key}"]`);
      if (!el) { parent.insertAdjacentHTML("beforeend", html); }
      else { const tmp = document.createElement("div"); tmp.innerHTML = html; el.replaceWith(tmp.firstElementChild); }
      if (p.key === "header") this._status();
      if (p.key === "cameras") (this._config.cameras || []).forEach((cam) => this._camPaint(cam.entity));
    }
  }

  _down(e) {
    const el = e.target.closest("[data-act],[data-eid]");
    if (!el) return;
    this._press = { el, held: false };
    clearTimeout(this._holdT);
    this._holdT = setTimeout(() => {
      if (!this._press) return;
      this._press.held = true;
      const eid = el.dataset.eid || (el.dataset.act === "fan" || el.dataset.act === "temp" || el.dataset.act === "hvac" ? this._config.climate?.entity : null);
      if (eid) this._more(eid);
    }, 550);
  }
  _cancel() { clearTimeout(this._holdT); this._press = null; }
  _up(e) {
    clearTimeout(this._holdT);
    const p = this._press; this._press = null;
    if (!p || p.held) return;
    const el = e.target.closest("[data-act],[data-eid]");
    if (el !== p.el) return;
    this._run(el);
  }

  _more(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  _call(domain, service, data) {
    return this._hass.callService(domain, service, data).catch((err) => console.warn("term-board", domain, service, err));
  }
  _toggle(eid) {
    const d = eid.split(".")[0];
    if (d === "scene") return this._call("scene", "turn_on", { entity_id: eid });
    if (d === "script") return this._call("script", "turn_on", { entity_id: eid });
    return this._call("homeassistant", "toggle", { entity_id: eid });
  }

  _run(el) {
    const act = el.dataset.act, eid = el.dataset.eid, c = this._config;
    switch (act) {
      case "toggle": return this._toggle(eid);
      case "more": return eid && this._more(eid);
      case "knob": {
        const k = c.quick.knobs[+el.dataset.i];
        if (k.action) { const [d, s] = k.action.service.split("."); return this._call(d, s, k.action.data || {}); }
        return k.entity && this._toggle(k.entity);
      }
      case "allon": {
        const g = this._qGroups()[+el.dataset.g || 0]; if (!g) return;
        const t = g.on || {}; if (t.service) { const [d, s] = t.service.split("."); return this._call(d, s, t.data || {}); }
        const ids = g.ids.filter((id) => !this.dead(id));
        return ids.length && this._call("light", "turn_on", { entity_id: ids });
      }
      case "alloff": {
        const g = this._qGroups()[+el.dataset.g || 0]; if (!g) return;
        const ids = g.ids.filter((id) => this.on(id));
        if (!ids.length) return;
        return this._call("light", "turn_off", { entity_id: ids });
      }
      case "temp": {
        const s = this.s(c.climate.entity); if (!s) return;
        const a = s.attributes, cur = parseFloat(a.temperature);
        if (isNaN(cur)) return;
        const t = Math.min(a.max_temp ?? 35, Math.max(a.min_temp ?? 7, cur + parseFloat(el.dataset.delta)));
        return this._call("climate", "set_temperature", { entity_id: c.climate.entity, temperature: t });
      }
      case "hvac": return this._call("climate", "set_hvac_mode", { entity_id: c.climate.entity, hvac_mode: el.dataset.mode });
      case "fan": {
        const a = this.s(c.climate.entity)?.attributes || {}, list = c.climate.fan_modes || a.fan_modes || [];
        if (!list.length) return;
        const next = list[(list.indexOf(a.fan_mode) + 1) % list.length];
        return this._call("climate", "set_fan_mode", { entity_id: c.climate.entity, fan_mode: next });
      }
      case "alarm": return this._call("alarm_control_panel", el.dataset.svc, { entity_id: c.alarm });
      case "vol": {
        const v = this.s(eid)?.attributes?.volume_level; if (v == null) return;
        const nv = Math.round(Math.min(1, Math.max(0, v + parseFloat(el.dataset.delta))) * 100) / 100;
        return this._call("media_player", "volume_set", { entity_id: eid, volume_level: nv });
      }
      case "power": return this._call("media_player", "toggle", { entity_id: eid });
      case "win": return this._switch(+el.dataset.w);
      case "reload": { try { sessionStorage.setItem("term-board-reload", "1"); } catch (e) { /* ignore */ } return location.reload(); }
      case "winstep": { const n = this._wins().length; return this._switch((this._win + (+el.dataset.d) + n) % n); }
      case "theme": return this._setTheme(this._theme === "day" ? "night" : "day");
      case "dismiss": this._kpShown = false; return this.shadowRoot.querySelector(".ovl")?.classList.remove("show");
      case "keypad": return this._keypad("manual");
      case "pin": return this._pinKey(el.dataset.k);
      case "key": return this._call("remote", "send_command", { entity_id: c.remote.entity, command: el.dataset.key });
      case "todo": return this._call("todo", "update_item", { entity_id: c.todo, item: el.dataset.uid, status: el.dataset.st === "completed" ? "needs_action" : "completed" });
      case "mspk": {
        const sel = this._mSelGet(), e = el.dataset.eid; if (this.dead(e)) return;
        sel.has(e) ? sel.delete(e) : sel.add(e); this._mMsgT = null; this._mSelSave(); return this._render(false, ["music"]);
      }
      case "mall": {
        const sel = this._mSelGet(), live = this._config.music.speakers.filter((x) => !this.dead(x.entity)).map((x) => x.entity);
        const all = live.every((e) => sel.has(e)); sel.clear(); if (!all) live.forEach((e) => sel.add(e));
        this._mMsgT = null; this._mSelSave(); return this._render(false, ["music"]);
      }
      case "mplay": {
        const inp = this.shadowRoot.querySelector('[data-form="music"] input'), q = (inp?.value || "").trim();
        if (!q) return this._mMsg("type something to play first", "a");
        inp.value = ""; this._mq = ""; return this._mPlay(q);
      }
      case "mstop": return this._mStop();
      case "netbtn": {
        const i = +el.dataset.i, n = c.system.network[i];
        if (this._netArm !== i) { this._netArm = i; clearTimeout(this._netArmT); this._netArmT = setTimeout(() => { this._netArm = null; this._render(false, ["system"]); }, 4000); return this._render(false, ["system"]); }
        this._netArm = null; clearTimeout(this._netArmT);
        this._call("button", "press", { entity_id: n.entity });
        return this._render(false, ["system"]);
      }
      case "duedone": {
        const i = +el.dataset.i, d = c.due[i];
        if (this._dueArm !== i) { this._dueArm = i; clearTimeout(this._dueArmT); this._dueArmT = setTimeout(() => { this._dueArm = null; this._render(false, ["due"]); }, 4000); return this._render(false, ["due"]); }
        this._dueArm = null; clearTimeout(this._dueArmT);
        this._dueOk = i; clearTimeout(this._dueOkT); this._dueOkT = setTimeout(() => { this._dueOk = null; this._render(false, ["due"]); }, 2500);
        if (d.usage) { if (d.reset) this._call("button", "press", { entity_id: d.reset }); }
        else { const t = new Date(); this._call("input_datetime", "set_datetime", { entity_id: d.last, date: `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}` }); }
        return this._render(false, ["due"]);
      }
      case "exp": {
        const k = el.dataset.k; this._exp.has(k) ? this._exp.delete(k) : this._exp.add(k);
        try { localStorage.setItem("term-board-exp", JSON.stringify([...this._exp])); } catch (e) { /* storage unavailable */ }
        return this._render(false, [k]);
      }
      case "fuelsort": this._fuelSort = el.dataset.t; return this._render(false, ["fuel"]);
      case "netedit": { const r = (this._netRows?.() || []).find((x) => x.eid === eid); this._netEdit = this._netEdit === eid ? null : eid; this._netDraft = r ? { type: r.type, name: r.name, owner: r.owner } : {}; return this._render(false, ["network"]); }
      case "nettype": this._netDraft = { ...this._netDraft, type: this._netDraft?.type === el.dataset.t ? "" : el.dataset.t }; return this._render(false, ["network"]);
      case "netcancel": this._netEdit = null; this._netDraft = null; return this._render(false, ["network"]);
      case "netsave": return this._netSave?.();
      case "mvol": return this._mVol(parseFloat(el.dataset.delta));
      case "todoclear": return this._call("todo", "remove_completed_items", { entity_id: c.todo });
      default: return eid && this._more(eid);
    }
  }
}

TermBoard.util = { esc, slug }; TermBoard.live = new Set();
if (!customElements.get("term-board")) customElements.define("term-board", TermBoard);
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === "term-board"))
  window.customCards.push({ type: "term-board", name: "Term Board", description: "Terminal / hardware style whole-home board" });
console.info(`%c TERM-BOARD %c ${TB_VERSION} `, "background:#0e0f0e;color:#8ee59a", "background:#cbc7bf;color:#0e0f0e");
