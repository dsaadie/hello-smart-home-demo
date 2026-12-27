/* hs-music: one Music Assistant screen shared by the 3D, Slate, Contemporary and Ember dashboards (and the retired Terminal).
   It stays asleep until a dashboard card has a `music_assistant` block in its settings:
     music_assistant:
       entry: <Music Assistant config entry id>
       service: Spotify            what Echo speakers are asked to play from
       players: [{ entity, name, tv?, favourite? }]      Music Assistant players (full control)
       echoes:  [{ entity, name, everywhere? }]          Echo speakers (asked through Alexa)            */
(() => {
  if (window.hsMusic) return;
  const VERSION = "1.1.0";
  const CARDS = { "house-3d": "house", "term-board": "terminal", "contemporary-home": "contemporary", "ember-home": "ember", "slate-home": "slate" };
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = {
    play: "M8 5v14l11-7z", pause: "M7 5h4v14H7zM13 5h4v14h-4z", next: "M6 6l8.5 6L6 18zM16 6h2v12h-2z", prev: "M18 6l-8.5 6L18 18zM6 6h2v12H6z",
    shuffle: "M17 3l4 4-4 4V8h-1.6l-3 3.7-1.3-1.6L14.4 6H17zM3 6h4.6l7.8 10H17v-3l4 4-4 4v-3h-2.6L6.6 8H3zM3 16h3.6l2-2.5 1.3 1.6L7.6 18H3z",
    repeat: "M7 7h10v3l4-4-4-4v3H5v6h2zM17 17H7v-3l-4 4 4 4v-3h12v-6h-2z", heart: "M12 20.5l-1.3-1.2C6 15.1 3 12.4 3 9a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 3.4-3 6.1-7.7 10.3z",
    vol: "M4 9v6h4l5 5V4L8 9zM16 8.5a5 5 0 0 1 0 7z", search: "M10 3a7 7 0 1 0 4.3 12.5l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
    x: "M6.4 5L5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z", back: "M15 5l-7 7 7 7 1.4-1.4L10.8 12l5.6-5.6z",
    more: "M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z", speaker: "M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm5 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-6a1.7 1.7 0 1 0 0 3.4A1.7 1.7 0 0 0 12 5z",
    list: "M3 6h12v2H3zm0 5h12v2H3zm0 5h8v2H3zm14-5v6.2a2.5 2.5 0 1 0 2 2.4V13h2v-2z", tick: "M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z", tv: "M3 5h18v12H3zm5 14h8v2H8z", note: "M9 4v10.3A3.5 3.5 0 1 0 11 17.5V8h7V4z",
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
  const time = (s) => (s == null || isNaN(s) ? "" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
  const GONE = ["unavailable", "unknown"];
  const TYPES = { playlist: "Playlists", artist: "Artists", album: "Albums", track: "Songs", radio: "Radio", podcast: "Podcasts" };
  const byline = (x) => (x.artists || []).map((a) => a.name).join(", ");

  /** a picture address the page may load, or "" */
  const pic = (u) => {
    if (!u) return ""; u = String(u).replace(/([?&]size=)0\b/, "$1256");
    if (location.protocol === "https:" && u.startsWith("http:")) return "";
    return /^(https?:|\/|data:image\/)/.test(u) ? u : "";
  };
  const art = (u, name, round) => {
    const h = hash(name) % 360, src = pic(u), ch = [...String(name || "").replace(/[^\p{L}\p{N}]/gu, "")][0] || "♪";
    return `<span class="art${round ? " round" : ""}" style="--h:${h}"><i>${esc(ch.toUpperCase())}</i>${src ? `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}</span>`;
  };
  /** the words Alexa hears, or null when the name can't be said (an emoji-only playlist) */
  const sayable = (t) => { const s = String(t || "").replace(/\([^)]*\)/g, " ").replace(/[^\p{L}\p{N}\s'’&.-]/gu, " ").replace(/\s+/g, " ").trim(); return /[\p{L}\p{N}]/u.test(s) ? s : null; };
  const sentence = (x, service, shuffle) => {
    const n = sayable(x.name); if (!n) return null; const by = sayable(byline(x).split(",")[0]), on = service ? ` on ${service}` : "", go = shuffle ? "shuffle" : "play";
    if (x.media_type === "playlist") return `${go} the playlist ${n}${on}`;
    if (x.media_type === "artist") return `${go} songs by ${n}${on}`;
    if (x.media_type === "album") return `${go} the album ${n}${by ? ` by ${by}` : ""}${on}`;
    if (x.media_type === "podcast") return `play the podcast ${n}${on}`;
    if (x.media_type === "radio") return `play ${n}`;
    return `play ${n}${by ? ` by ${by}` : ""}${on}`;
  };

  const THEME = {
    ember: "--bg:#0f0a07;--bg2:#1b130d;--ink:#f6ede2;--dim:rgba(246,237,226,.66);--line:rgba(255,226,190,.14);--tile:rgba(255,232,205,.07);--acc:#ffb774;--on:#241103;--r:20px;--font:'Host Grotesk',system-ui,sans-serif",
    house: "--bg:#0d1326;--bg2:#1a2548;--ink:#f4f4f6;--dim:rgba(244,244,246,.68);--line:rgba(255,255,255,.13);--tile:rgba(255,255,255,.09);--acc:#fff;--on:#16181f;--r:18px;--font:-apple-system,BlinkMacSystemFont,'SF Pro Display','Inter',system-ui,sans-serif",
    contemporary: "--bg:#f3eee7;--bg2:#fffdf9;--ink:#17161a;--dim:#5d5a60;--line:rgba(30,25,20,.12);--tile:#fffdf9;--acc:#17161a;--on:#fff;--r:20px;--font:Figtree,'Host Grotesk',system-ui,sans-serif",
    contemporaryDark: "--bg:#17161a;--bg2:#232227;--ink:#f5f3f0;--dim:rgba(245,243,240,.68);--line:rgba(255,255,255,.13);--tile:rgba(255,255,255,.07);--acc:#f5f3f0;--on:#17161a;--r:20px;--font:Figtree,'Host Grotesk',system-ui,sans-serif",
    slate: "--bg:#1d1e22;--bg2:#2a2b30;--ink:#f1f1ef;--dim:#a9abb1;--line:rgba(255,255,255,.1);--tile:#2a2b30;--acc:#e8e6e1;--on:#17181b;--r:18px;--font:'Montserrat Slate',Montserrat,system-ui,sans-serif",
    terminal: "--bg:#0a0c0a;--bg2:#0a0c0a;--ink:#d7e0d8;--dim:#8a948c;--line:#2c332d;--tile:transparent;--acc:#8ae99c;--on:#071009;--r:0px;--font:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
  };
  const BASE = `*{box-sizing:border-box;margin:0;min-width:0}button,input{font:inherit;color:inherit;background:none;border:0;padding:0}button{cursor:pointer;touch-action:manipulation;text-align:inherit}button:disabled{opacity:.38;cursor:default}
  :focus-visible{outline:2px solid var(--acc);outline-offset:2px}svg{width:22px;height:22px;fill:currentColor;display:block;flex:none}
  .art{position:relative;display:grid;place-items:center;aspect-ratio:1;overflow:hidden;flex:none;border-radius:calc(var(--r)*.6);background:linear-gradient(145deg,hsl(var(--h) 42% 46%),hsl(calc(var(--h) + 50) 45% 24%));color:#fff}
  .art.round{border-radius:50%}.art i{font-style:normal;font-weight:600;font-size:1.3em;opacity:.85}.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .t{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.s{display:block;color:var(--dim);font-size:.87em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  :host([data-theme=terminal]) .art{filter:grayscale(1) contrast(1.05)}:host([data-theme=terminal]) .art.round{border-radius:0}`;
  const CSS = `${BASE}
  dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:var(--bg);background:linear-gradient(160deg,var(--bg2),var(--bg) 55%);color:var(--ink);font:400 15px/1.35 var(--font);-webkit-font-smoothing:antialiased;overflow:hidden}
  .app{height:100%;display:grid;grid-template:"top" auto "body" 1fr "bar" auto/100%;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}
  .top{grid-area:top;padding:14px 16px 8px;display:grid;gap:10px}.line{display:flex;align-items:center;gap:10px}.line h1{flex:1;font-size:22px;font-weight:600;letter-spacing:-.010em}
  .rnd{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--tile);border:1px solid var(--line)}
  .find{flex:1;display:flex;align-items:center;gap:8px;height:44px;padding:0 14px;border:1px solid var(--line);border-radius:22px;background:var(--tile)}.find svg{width:18px;color:var(--dim)}.find input{flex:1;height:100%;outline:0;font-size:16px}.find:focus-within{border-color:var(--acc)}.find input::placeholder{color:var(--dim)}.find input::-webkit-search-cancel-button{filter:grayscale(1)}
  .tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px}.tabs::-webkit-scrollbar{display:none}
  .chip{flex:none;height:40px;padding:0 15px;border-radius:20px;border:1px solid var(--line);background:var(--tile);display:inline-flex;align-items:center;gap:7px}.chip svg{width:18px;height:18px}.chip[aria-pressed=true],.chip.go{background:var(--acc);color:var(--on);border-color:var(--acc)}
  .body{grid-area:body;overflow-y:auto;overscroll-behavior:contain;padding:8px 16px 24px;scrollbar-width:thin}
  .sec{margin-bottom:22px}.sh{display:flex;align-items:center;justify-content:space-between;min-height:44px}.sh h2{font-size:17px;font-weight:600}.sh button{color:var(--dim);height:44px;padding:0 4px}
  .rowx{display:grid;grid-auto-flow:column;grid-auto-columns:132px;gap:12px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:2px 16px}.rowx::-webkit-scrollbar{display:none}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:16px 12px}.cell{display:block;width:100%}.cell .art{width:100%;font-size:30px;margin-bottom:8px}
  .tr{display:flex;align-items:center;border-bottom:1px solid var(--line)}.tr .hit{flex:1;display:flex;align-items:center;gap:12px;min-height:60px;padding:6px 0}.tr .art{width:46px}.tr .w{flex:1}.tr .mo{width:44px;height:44px;display:grid;place-items:center;color:var(--dim)}.tr.cur .t{color:var(--acc);font-weight:600}
  .head{display:flex;gap:16px;align-items:center;margin-bottom:12px}.head .art{width:116px;font-size:40px}.head h2{font-size:22px;line-height:1.2;font-weight:600;overflow-wrap:anywhere}.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .msg{padding:30px 10px;text-align:center;color:var(--dim);max-width:44ch;margin:0 auto;text-wrap:balance}.msg b{display:block;color:var(--ink);font-weight:600;margin-bottom:4px}.msg button{margin-top:14px;color:var(--ink)}
  .now{overflow-y:auto;scrollbar-width:none}.np .art{width:min(100%,300px,38vh);margin:0 auto 16px;font-size:70px}.np h2{font-size:21px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}.np>p{color:var(--dim);margin-top:3px}
  .sl{display:flex;align-items:center;gap:10px;color:var(--dim);font-size:13px;font-variant-numeric:tabular-nums;min-height:44px}.sl svg{width:20px}.sl input{flex:1;appearance:none;-webkit-appearance:none;height:44px;cursor:pointer;--v:0%}
  .sl input::-webkit-slider-runnable-track{height:5px;border-radius:3px;background:linear-gradient(90deg,var(--acc) var(--v),var(--line) var(--v))}.sl input::-moz-range-track{height:5px;border-radius:3px;background:linear-gradient(90deg,var(--acc) var(--v),var(--line) var(--v))}
  .sl input::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--acc);margin-top:-6.5px}.sl input::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:var(--acc)}
  .tp{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0}.tp button{width:46px;height:46px;display:grid;place-items:center;border-radius:50%}.tp .big{width:64px;height:64px;background:var(--acc);color:var(--on)}.tp .big svg{width:30px;height:30px}.tp [aria-pressed=false]{color:var(--dim)}.tp [aria-pressed=true]{color:var(--acc);background:var(--tile)}
  .who{width:100%;display:flex;align-items:center;gap:10px;min-height:50px;padding:0 14px;border:1px solid var(--line);border-radius:calc(var(--r)*.8);background:var(--tile);margin-top:8px}.who .w{flex:1}
  .note{font-size:13px;color:var(--dim);margin-top:10px}
  .bar{grid-area:bar;display:flex;align-items:center;gap:12px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--bg2)}.bar .hit{flex:1;display:flex;align-items:center;gap:12px;min-height:48px}.bar .art{width:46px}.bar .w{flex:1}
  .side{display:none}
  .sheet{position:absolute;inset:0;z-index:5;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.5)}.sheet.open{display:flex}.sheet>div{width:min(100%,460px);max-height:82%;overflow-y:auto;background:var(--bg);background:linear-gradient(var(--bg2),var(--bg2)),var(--bg);border:1px solid var(--line);border-radius:var(--r) var(--r) 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom))}
  .opt{width:100%;display:flex;align-items:center;gap:12px;min-height:54px;border-bottom:1px solid var(--line)}.opt:last-child{border:0}.opt .w{flex:1}.sheet .np .art{width:min(46%,30vh)}.sheet h2{font-size:17px;font-weight:600;padding:6px 0 10px}.sheet h3{font-size:13px;font-weight:500;color:var(--dim);padding:14px 0 2px}.opt>svg:first-child{color:var(--dim)}.opt.on .t{font-weight:600}.optr{display:flex;align-items:center;border-bottom:1px solid var(--line)}.optr .opt{border:0}.optr .chip{margin-left:6px}
  .toast{position:absolute;left:50%;bottom:90px;transform:translate(-50%,12px);opacity:0;pointer-events:none;transition:.25s;z-index:6;background:var(--acc);color:var(--on);padding:11px 18px;border-radius:calc(var(--r) + 4px);width:max-content;max-width:calc(100% - 32px);text-align:center}.toast.show{opacity:1;transform:translate(-50%,0)}
  .wait{height:120px;display:grid;place-items:center;color:var(--dim)}
  @media(min-width:860px){.app{grid-template:"side top" auto "side body" 1fr/340px 1fr}.bar{display:none}.side{grid-area:side;display:flex;flex-direction:column;border-right:1px solid var(--line);padding:22px;overflow-y:auto;scrollbar-width:none}.top{padding:18px 26px 8px}.body{padding:8px 26px 30px}.tabs,.rowx{margin:0 -26px;padding-left:26px;padding-right:26px}.rowx{grid-auto-columns:148px}.sheet{align-items:center}.sheet>div{border-radius:var(--r)}.toast{bottom:30px}.nowtab{display:none}}
  :host([data-theme=terminal]) :is(.rnd,.chip,.find,.tp button){border-radius:0}:host([data-theme=terminal]) :is(h1,h2,.chip,.tabs){text-transform:lowercase}:host([data-theme=terminal]) h1::before{content:"~/";color:var(--acc)}:host([data-theme=terminal]) .sec h2::before{content:"# ";color:var(--acc)}:host([data-theme=terminal]) .sl input::-webkit-slider-thumb{border-radius:0;width:10px}
  @media(prefers-reduced-motion:reduce){*{transition:none!important}}`;
  const ECSS = `${BASE}:host{display:block;padding-top:14px!important;color:var(--ink);font:400 14px/1.3 var(--font);user-select:none;-webkit-user-select:none}
  .q{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.q button{display:block}.q .art{width:100%;font-size:20px;margin-bottom:5px}.q .t{font-size:12px;color:var(--dim)}
  .open{width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;border:1px solid var(--line);border-radius:calc(var(--r) + 3px);background:var(--tile);font-weight:500}.open svg{width:19px}
  .live{display:flex;align-items:center;gap:10px;margin-bottom:10px}.live .hit{flex:1;display:flex;align-items:center;gap:10px;min-height:46px}.live .art{width:44px}.live .w{flex:1}.live .pp{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:var(--acc);color:var(--on)}
  :host([data-theme=terminal]){text-transform:lowercase}:host([data-theme=terminal]) .pp{border-radius:0}:host([data-theme=terminal]) .open{color:var(--acc);border-color:var(--acc)}`;

  /* ---------- the music itself: speakers, library, commands. One per dashboard card. ---------- */
  class Music {
    constructor(cfg, theme) {
      this.c = { service: "", players: [], echoes: [], ...cfg }; this.theme = theme; this.cache = new Map(); this.subs = new Set();
      this.all = [...this.c.players.map((p) => ({ ...p, ma: true })), ...this.c.echoes];
      let saved; try { saved = localStorage.getItem("hs-music-speaker"); } catch (e) { /* storage refused */ }
      this.cur = this.all.find((p) => p.entity === saved)?.entity || this.all[0]?.entity; this.fresh = !saved;
    }
    set hass(h) {
      const old = this.h; this.h = h; if (this.fresh) { this.fresh = false; this.cur = this.all.find((p) => !this.gone(p.entity))?.entity || this.cur; }
      const ids = this.all.flatMap((p) => [p.entity, p.tv]).filter(Boolean);
      if (!old || ids.some((e) => old.states[e] !== h.states[e])) this.tell();
    }
    tell() { for (const f of this.subs) f(); }
    s(e) { return this.h?.states?.[e]; }
    sp(e = this.cur) { return this.all.find((p) => p.entity === e); }
    gone(e) { const s = this.s(e); return !s || GONE.includes(s.state); }
    pick(e) { if (!this.sp(e)) return; this.cur = e; try { localStorage.setItem("hs-music-speaker", e); } catch (x) { /* storage refused */ } this.tell(); }
    now(e = this.cur) {
      const s = this.s(e), a = s?.attributes || {}, playing = s?.state === "playing" || s?.state === "buffering", live = playing || s?.state === "paused"; let pos = a.media_position;
      if (pos != null && playing && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at)) / 1000;
      return { gone: this.gone(e), playing, live, title: live ? a.media_title || "" : "", artist: live ? a.media_artist || a.media_album_name || "" : "", pic: live ? a.entity_picture : "", vol: a.volume_level, dur: a.media_duration, pos, shuffle: a.shuffle, repeat: a.repeat, feat: a.supported_features || 0, group: a.group_members || [] };
    }
    why(p) { return !this.gone(p.entity) ? "" : p.tv && ["off", "unavailable"].includes(this.s(p.tv)?.state) ? "The TV is off" : p.ma ? "Music Assistant can't reach it" : "Offline"; }
    async ask(service, data, entity) {
      const r = await this.h.callWS({ type: "call_service", domain: "music_assistant", service, service_data: data, ...(entity ? { target: { entity_id: entity } } : {}), return_response: true });
      return r?.response || {};
    }
    keep(key, fn, ms = 300000) {
      const hit = this.cache.get(key); if (hit && Date.now() - hit.at < ms) return hit.p;
      const p = fn(); this.cache.set(key, { at: Date.now(), p }); p.catch(() => this.cache.delete(key)); return p;
    }
    lib(type, o = {}) { const q = { config_entry_id: this.c.entry, media_type: type, limit: 60, ...o }; return this.keep(`lib${JSON.stringify(q)}`, async () => (await this.ask("get_library", q)).items || []); }
    async search(name, type) { const r = await this.ask("search", { config_entry_id: this.c.entry, name, limit: type ? 30 : 6, ...(type ? { media_type: [type] } : {}) }); return { artist: r.artists || [], track: r.tracks || [], album: r.albums || [], playlist: r.playlists || [], radio: r.radio || [], podcast: r.podcasts || [] }; }
    /** what is inside a playlist, album or artist. Any Music Assistant player can be asked, even one that is off. */
    inside(x) {
      const via = this.c.players[0]?.entity; if (!via) return Promise.reject(new Error("no player"));
      return this.keep(`in${x.uri}`, async () => {
        const r = await this.h.callWS({ type: "media_player/browse_media", entity_id: via, media_content_type: "music", media_content_id: x.uri });
        return (r.children || []).map((k) => { const i = k.title.indexOf(" - "), split = i > 0; return { uri: k.media_content_id, media_type: k.media_class === "album" ? "album" : "track", name: split ? k.title.slice(i + 3) : k.title, artists: split ? [{ name: k.title.slice(0, i) }] : [], image: k.thumbnail }; });
      });
    }
    async queue(e = this.cur) { const r = await this.ask("get_queue", { limit: 100 }, e); return r[e] || null; }
    run(domain, service, data, entity) { return this.h.callService(domain, service, data, entity ? { entity_id: entity } : undefined); }
    alexa(p, text) { const id = this.h.entities?.[p.entity]?.device_id; if (!id) throw new Error(`${p.name} isn't set up for voice commands`); return this.run("alexa_devices", "send_text_command", { device_id: id, text_command: text }); }
    /** how: play, next, add, shuffle or radio. from: the song to start a playlist or album at. Returns what to tell the person. */
    async play(x, how = "play", from) {
      const p = this.sp(); if (!p) throw new Error("No speakers are set up");
      if (this.gone(p.entity)) throw new Error(`${p.name}: ${this.why(p)}`);
      if (!p.ma) {
        const text = sentence(from || x, this.c.service, how === "shuffle"); if (!text) throw new Error("Alexa can't say this name, so an Echo can't play it");
        await this.alexa(p, text); return `Asked ${p.name} to play ${(from || x).name}`;
      }
      const d = { media_id: x.uri, media_type: x.media_type, enqueue: how === "next" ? "next" : how === "add" ? "add" : "replace" };
      if (how === "shuffle") d.shuffle = true; if (how === "radio") d.radio_mode = true; if (from) d.start_item = from.uri;
      await this.run("music_assistant", "play_media", d, p.entity);
      return how === "next" ? `${x.name} plays next` : how === "add" ? `Added ${x.name} to the queue` : `Playing ${(from || x).name} on ${p.name}`;
    }
    async cmd(c) {
      const p = this.sp(), n = this.now();
      if (!p.ma) return this.alexa(p, { toggle: n.playing ? "pause" : "resume", next: "next", prev: "previous" }[c]);
      if (c === "shuffle") return this.run("media_player", "shuffle_set", { shuffle: !n.shuffle }, p.entity);
      if (c === "repeat") return this.run("media_player", "repeat_set", { repeat: { off: "all", all: "one", one: "off" }[n.repeat] || "all" }, p.entity);
      if (c === "like") return this.run("button", "press", {}, p.favourite);
      return this.run("media_player", { toggle: n.playing ? "media_pause" : "media_play", next: "media_next_track", prev: "media_previous_track" }[c], {}, p.entity);
    }
  }

  const skin = (el, m) => { const k = m.theme === "contemporary" && m.dark?.() ? "contemporaryDark" : m.theme; el.dataset.theme = m.theme; if (el._skin !== k) { el._skin = k; el.style.cssText = THEME[k]; } };
  /** a picture that fails to load leaves the coloured tile under it */
  const watchArt = (root) => root.addEventListener("error", (e) => e.target.localName === "img" && e.target.remove(), true);

  /* ---------- the full music screen ---------- */
  class HsMusic extends HTMLElement {
    open(m, from) {
      if (this.m !== m) { this.m?.subs.delete(this._sub); this.m = m; }
      if (!this.shadowRoot) this.build(); skin(this, m); m.subs.add(this._sub ||= () => this.live());
      this.trail = []; this.view = { v: "home" }; this.q("input[name=q]").value = ""; if (from) m.pick(from);
      this.draw(); this.live(); const d = this.q("dialog"); if (!d.open) d.showModal(); this.tick ||= setInterval(() => this.step(), 1000);
    }
    close() { this.sheet(); this.q("dialog").close(); }
    q(s) { return this.shadowRoot.querySelector(s); }
    build() {
      const r = this.attachShadow({ mode: "open" });
      r.innerHTML = `<style>${CSS}</style><dialog aria-label="Music"><div class="app"><aside class="side np now"></aside><div class="top"><div class="line"><h1>Music</h1><button class="rnd" data-a="close" aria-label="Close music">${ic("x")}</button></div><form class="line"><label class="find">${ic("search")}<input name="q" type="search" placeholder="Search songs, artists, playlists" autocomplete="off" enterkeyhint="search" aria-label="Search music"></label></form><div class="tabs" role="group" aria-label="Sections"></div></div><div class="body"></div><div class="bar"></div></div><div class="sheet"><div role="dialog" aria-label="Options"></div></div><div class="toast" role="status"></div></dialog>`;
      watchArt(r);
      r.addEventListener("click", (e) => { if (e.target === this.q(".sheet")) return this.sheet(); const b = e.target.closest("[data-a]"); if (b && !b.disabled) this.act(b.dataset); });
      r.addEventListener("input", (e) => {
        const t = e.target; if (t.type === "range") { t.style.setProperty("--v", `${t.value / t.max * 100}%`); this.drag = true; return; }
        clearTimeout(this._qt); this._qt = setTimeout(() => this.find(), 450);
      });
      r.addEventListener("change", (e) => { if (e.target.type === "range") { this.drag = false; this.slide(e.target.dataset.k, +e.target.value, e.target.dataset.e); } });
      this.q("form").addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(this._qt); this.find(); this.q("input[name=q]").blur(); });
      const d = this.q("dialog");
      for (const t of ["keydown", "keyup", "keypress"]) d.addEventListener(t, (e) => e.stopPropagation()); // the dashboards have their own shortcut keys
      d.addEventListener("cancel", (e) => { if (this.q(".sheet.open")) { e.preventDefault(); this.sheet(); } });
      for (const t of ["popstate", "location-changed"]) window.addEventListener(t, () => d.open && this.close()); // going back or to another dashboard closes it too
      d.addEventListener("close", () => { clearInterval(this.tick); this.tick = null; this.m.subs.delete(this._sub); });
    }
    toast(t) { const e = this.q(".toast"); e.textContent = t; e.classList.add("show"); clearTimeout(this._tt); this._tt = setTimeout(() => e.classList.remove("show"), 3200); }
    async try(fn, said) { try { const r = await fn(); const t = said ?? r; if (typeof t === "string") this.toast(t); } catch (e) { this.toast(e?.message || "That didn't work"); } }
    find() { const t = this.q("input[name=q]").value.trim(); if (!t) return this.view.v === "search" && this.go({ v: "home" }, true); const type = this.view.v === "search" ? this.view.type : undefined; this.go({ v: "search", t, type }, this.view.v === "search"); }
    go(v, replace) { if (!replace) this.trail.push({ ...this.view, y: this.q(".body").scrollTop }); this.view = v; this.draw(); }
    slide(k, v, e) {
      if (k === "seek") return this.try(() => this.m.run("media_player", "media_seek", { seek_position: v }, this.m.cur), null);
      return this.try(() => this.m.run("media_player", "volume_set", { volume_level: v / 100 }, e || this.m.cur), null);
    }
    act(d) {
      const m = this.m, x = d.i != null ? this.items[+d.i] : null;
      switch (d.a) {
        case "close": return this.close();
        case "tab": this.trail = []; if (d.v !== "search") this.q("input[name=q]").value = ""; return this.go({ v: d.v, type: d.t }, true);
        case "back": { const p = this.trail.pop() || { v: "home" }; if (p.v !== "search") this.q("input[name=q]").value = ""; else this.q("input[name=q]").value = p.t; this.view = p; return this.draw(p.y); }
        case "stype": return this.go({ ...this.view, type: d.t || undefined }, true);
        case "item": if (["playlist", "album", "artist"].includes(x.media_type)) return this.go({ v: "item", x }); return this.view.v === "item" && this.view.x.media_type !== "artist" ? this.try(() => m.play(this.view.x, "play", x)) : this.try(() => m.play(x));
        case "menu": return this.menu(x);
        case "how": this.sheet(); return this.try(() => m.play(this._mx, d.h));
        case "all": return this.try(() => m.play(this.view.x, d.h));
        case "cmd": return this.try(() => m.cmd(d.c), d.c === "like" ? "Added to your favourites" : null);
        case "speakers": return this.speakers();
        case "pick": m.pick(d.e); this.sheet(); if (["queue", "item"].includes(this.view.v)) this.draw(this.view.v === "item" ? this.q(".body").scrollTop : 0); return;
        case "wake": return this.try(() => m.run("media_player", "turn_on", {}, d.e), "Turning the TV on. It can take a few seconds to appear.");
        case "move": { const to = m.sp(d.e), from = m.cur; this.sheet(); return this.try(async () => { await m.run("music_assistant", "transfer_queue", { source_player: from }, to.entity); m.pick(to.entity); return `Moved the music to ${to.name}`; }); }
        case "join": { const on = m.now().group.includes(d.e); return this.try(() => (on ? m.run("media_player", "unjoin", {}, d.e) : m.run("media_player", "join", { group_members: [d.e] }, m.cur)), on ? "Left the group" : "Playing together"); }
        case "clear": return this.try(async () => { await m.run("media_player", "clear_playlist", {}, m.cur); this.draw(); return "Queue cleared"; });
        case "retry": m.cache.clear(); return this.draw();
      }
    }
    /* ----- pieces ----- */
    reg(x) { return this.items.push(x) - 1; }
    sub(x) { return x.media_type === "track" || x.media_type === "album" ? byline(x) : { playlist: "Playlist", artist: "Artist", radio: "Radio", podcast: "Podcast" }[x.media_type] || ""; }
    cell(x) { return `<button class="cell" data-a="item" data-i="${this.reg(x)}">${art(x.image, x.name, x.media_type === "artist")}<span class="t">${esc(x.name)}</span><span class="s">${esc(this.sub(x))}</span></button>`; }
    row(x, cur) { const i = this.reg(x); return `<div class="tr ${cur ? "cur" : ""}"><button class="hit" data-a="item" data-i="${i}">${art(x.image || x.album?.image, x.name, x.media_type === "artist")}<span class="w"><span class="t">${esc(x.name)}</span><span class="s">${esc(this.sub(x))}</span></span></button><button class="mo" data-a="menu" data-i="${i}" aria-label="More for ${esc(x.name)}">${ic("more")}</button></div>`; }
    msg(b, t, btn = "") { return `<div class="msg"><b>${esc(b)}</b>${esc(t)}${btn ? `<br>${btn}` : ""}</div>`; }
    tabs() {
      const v = this.view, cur = v.v === "list" ? v.type : v.v;
      if (v.v === "search") return [["", "Everything"], ["track", "Songs"], ["artist", "Artists"], ["album", "Albums"], ["playlist", "Playlists"]].map(([t, n]) => `<button class="chip" data-a="stype" data-t="${t}" aria-pressed="${(v.type || "") === t}">${n}</button>`).join("");
      const t = [["home", "", "For you"], ["queue", "", "Up next"], ...["playlist", "artist", "album", "track", "radio"].map((k) => ["list", k, TYPES[k]])];
      return t.map(([k, ty, n]) => `<button class="chip" data-a="tab" data-v="${k}" ${ty ? `data-t="${ty}"` : ""} aria-pressed="${cur === (ty || k)}">${n}</button>`).join("");
    }
    async draw(y = 0) {
      const v = this.view, turn = (this._turn = (this._turn || 0) + 1), b = this.q(".body"); this.q(".tabs").innerHTML = this.tabs();
      const slow = setTimeout(() => { if (turn === this._turn) b.innerHTML = `<div class="wait">Loading</div>`; }, 160); let html;
      try { html = await this[`v_${v.v}`](v, () => turn === this._turn); } catch (e) { html = () => this.fail(v, e); }
      clearTimeout(slow); if (turn !== this._turn) return; this.items = []; b.innerHTML = html(); b.scrollTop = y;
    }
    fail(v) {
      if (v.v === "item") return `${this.head(v.x)}${this.msg("Can't open this right now", "The music service it comes from may be signed out in Music Assistant.", `<button class="chip" data-a="retry">Try again</button>`)}`;
      return this.msg("Music Assistant isn't answering", "Check that it is running in Home Assistant.", `<button class="chip" data-a="retry">Try again</button>`);
    }
    async v_home() {
      const m = this.m, [late, pl, liked, al, ar] = await Promise.all([m.lib("track", { order_by: "last_played_desc", limit: 12 }), m.lib("playlist", { order_by: "last_played_desc", limit: 14 }), m.lib("track", { favorite: true, limit: 12 }), m.lib("album", { order_by: "timestamp_added_desc", limit: 14 }), m.lib("artist", { order_by: "play_count_desc", limit: 14 })]);
      const sec = (t, l, type) => (l.length ? `<section class="sec"><div class="sh"><h2>${t}</h2>${type ? `<button data-a="tab" data-v="list" data-t="${type}">See all</button>` : ""}</div><div class="rowx">${l.map((x) => this.cell(x)).join("")}</div></section>` : "");
      return () => sec("Playlists", pl, "playlist") + sec("Played lately", late) + sec("Your favourites", liked) + sec("Artists", ar, "artist") + sec("Albums", al, "album") || this.msg("Your library is empty", "Add a music service in Music Assistant and it will show here.");
    }
    async v_list(v) {
      const l = await this.m.lib(v.type, { limit: 500 });
      return () => (!l.length ? this.msg(`No ${TYPES[v.type].toLowerCase()} yet`, "Add some to your library in Music Assistant and they will show here.") : v.type === "track" ? l.map((x) => this.row(x)).join("") : `<div class="grid">${l.map((x) => this.cell(x)).join("")}</div>`);
    }
    async v_search(v) {
      const r = await this.m.search(v.t, v.type);
      return () => {
        const out = ["artist", "track", "album", "playlist", "radio", "podcast"].map((k) => { const l = r[k]; return !l.length ? "" : `<section class="sec"><div class="sh"><h2>${TYPES[k]}</h2>${v.type ? "" : l.length > 5 && k !== "radio" && k !== "podcast" ? `<button data-a="stype" data-t="${k}">More</button>` : ""}</div>${k === "track" ? l.map((x) => this.row(x)).join("") : `<div class="${v.type ? "grid" : "rowx"}">${l.map((x) => this.cell(x)).join("")}</div>`}</section>`; }).join("");
        return out || this.msg(`Nothing found for “${v.t}”`, "If you expected a match, check that your music service is signed in to Music Assistant.");
      };
    }
    head(x) { const ma = this.m.sp()?.ma; return `<button class="chip" data-a="back" style="margin-bottom:12px">${ic("back")}Back</button><div class="head">${art(x.image, x.name, x.media_type === "artist")}<div><h2>${esc(x.name)}</h2><span class="s">${esc(this.sub(x))}</span><div class="acts"><button class="chip go" data-a="all" data-h="play">${ic("play")}Play</button><button class="chip" data-a="all" data-h="shuffle">${ic("shuffle")}Shuffle</button>${ma ? `<button class="chip" data-a="all" data-h="radio">${ic("note")}More like this</button>` : ""}</div></div></div>`; }
    async v_item(v) {
      const l = await this.m.inside(v.x);
      return () => `${this.head(v.x)}${!l.length ? this.msg("Nothing to list here", "You can still press Play.") : v.x.media_type === "artist" ? `<div class="sh"><h2>Albums</h2></div><div class="grid">${l.map((x) => this.cell(x)).join("")}</div>` : l.map((x) => this.row(x)).join("")}`;
    }
    async v_queue() {
      const p = this.m.sp(); if (!p?.ma) return () => this.msg("Echo speakers don't share their queue", "Up next works on speakers connected to Music Assistant.", `<button class="chip" data-a="speakers">Choose a speaker</button>`);
      if (this.m.gone(p.entity)) return () => this.msg(this.m.why(p), `Up next shows once ${p.name} is ready.`, `<button class="chip" data-a="speakers">Choose a speaker</button>`);
      const q = await this.m.queue(), at = q?.current_index ?? 0, l = q?.queue_items || [];
      return () => (!l.length ? this.msg("Nothing is queued", "Pick something to play, then add more with the three dots.") : `<div class="sh"><h2>${q.items} song${q.items === 1 ? "" : "s"} on ${esc(p.name)}</h2><button data-a="clear">Clear</button></div>${l.slice(at).map((k, i) => { const x = k.media_item || {}; return `<div class="tr ${i ? "" : "cur"}"><div class="hit">${art(x.image || x.album?.image, x.name || k.name)}<span class="w"><span class="t">${esc(x.name || k.name)}</span><span class="s">${esc(byline(x))}</span></span><span class="s">${time(k.duration)}</span></div></div>`; }).join("")}`);
    }
    /* ----- now playing ----- */
    player() {
      const m = this.m, p = m.sp(), n = m.now(); if (!p) return this.msg("No speakers are set up", "");
      const v = Math.round((n.vol ?? 0) * 100), off = n.gone, tvOff = off && m.why(p) === "The TV is off", b = (c, i, l, x = "") => `<button data-a="cmd" data-c="${c}" aria-label="${l}" ${off ? "disabled" : ""} ${x}>${ic(i)}</button>`;
      const range = (k, val, max, l) => `<input type="range" data-k="${k}" min="0" max="${max}" value="${val}" style="--v:${max ? val / max * 100 : 0}%" aria-label="${l}">`;
      return `${art(n.pic, n.title || p.name)}<h2>${esc(n.title || (n.live ? "Playing" : off ? m.why(p) : "Nothing playing"))}</h2><p>${esc(n.artist || (n.live ? "" : off ? (tvOff ? "Turn it on to play music here" : p.tv ? "It may need pairing in Music Assistant" : "Choose another speaker for now") : "Pick something from your library"))}</p>
      ${p.ma && n.live && n.dur ? `<div class="sl"><span data-pos>${time(n.pos)}</span>${range("seek", Math.round(n.pos || 0), Math.round(n.dur), "Position in the song")}<span>${time(n.dur)}</span></div>` : ""}
      <div class="tp">${p.ma ? b("shuffle", "shuffle", "Shuffle", `aria-pressed="${!!n.shuffle}"`) : ""}${b("prev", "prev", "Previous")}<button class="big" data-a="cmd" data-c="toggle" aria-label="${n.playing ? "Pause" : "Play"}" ${off ? "disabled" : ""}>${ic(n.playing ? "pause" : "play")}</button>${b("next", "next", "Next")}${p.ma ? b("repeat", "repeat", `Repeat: ${n.repeat || "off"}`, `aria-pressed="${!!n.repeat && n.repeat !== "off"}"`) : ""}</div>
      ${n.vol != null && !off ? `<div class="sl">${ic("vol")}${range("vol", v, 100, `${esc(p.name)} volume`)}<span>${v}%</span></div>` : ""}
      <button class="who" data-a="speakers">${ic(p.tv ? "tv" : "speaker")}<span class="w"><span class="s">Playing on</span><span class="t">${esc(p.name)}</span></span><span class="s">Change</span></button>
      ${tvOff ? `<button class="who" data-a="wake" data-e="${esc(p.tv)}">${ic("tv")}<span class="w t">Turn the TV on</span></button>` : ""}${p.ma && n.live && p.favourite ? `<button class="who" data-a="cmd" data-c="like">${ic("heart")}<span class="w t">Add to favourites</span></button>` : ""}
      ${p.ma ? "" : `<p class="note">Echo speakers are asked through Alexa${this.m.c.service ? ` and play from ${esc(this.m.c.service)}` : ""}.</p>`}`;
    }
    live() {
      if (!this.shadowRoot || this.drag) return; skin(this, this.m); const m = this.m, p = m.sp(), n = m.now(), side = this.q(".side"), y = side.scrollTop; side.innerHTML = this.player(); side.scrollTop = y;
      this.q(".bar").innerHTML = p ? `<button class="hit" data-a="speakers" aria-label="Player and speakers">${art(n.pic, n.title || p.name)}<span class="w"><span class="t">${esc(n.title || (n.gone ? m.why(p) : "Nothing playing"))}</span><span class="s">${esc(p.name)}</span></span></button><button class="rnd" data-a="cmd" data-c="toggle" aria-label="${n.playing ? "Pause" : "Play"}" ${n.gone ? "disabled" : ""}>${ic(n.playing ? "pause" : "play")}</button>` : "";
      if (this._sheet === "speakers") this.speakers();
      const k = `${m.cur}|${n.title}|${n.gone}`; if (this.view.v === "queue" && this._qk && this._qk !== k) this.draw(this.q(".body").scrollTop); this._qk = k;
    }
    step() { if (this.drag) return; const n = this.m.now(); if (!n.playing || n.pos == null) return; for (const e of this.shadowRoot.querySelectorAll("[data-pos]")) e.textContent = time(Math.min(n.pos, n.dur || n.pos)); for (const e of this.shadowRoot.querySelectorAll("[data-k=seek]")) { e.value = n.pos; e.style.setProperty("--v", `${n.pos / n.dur * 100}%`); } }
    /* ----- sheets ----- */
    sheet(html, name) { const s = this.q(".sheet"); this._sheet = html ? name : null; if (html) { const y = s.firstElementChild.scrollTop; s.firstElementChild.innerHTML = html; s.firstElementChild.scrollTop = y; } s.classList.toggle("open", !!html); }
    menu(x) {
      this._mx = x; const ma = this.m.sp()?.ma, o = (h, i, t) => `<button class="opt" data-a="how" data-h="${h}">${ic(i)}<span class="w t">${t}</span></button>`;
      this.sheet(`<h2 class="t">${esc(x.name)}</h2>${o("play", "play", "Play now")}${ma ? o("next", "next", "Play next") + o("add", "list", "Add to the queue") + o("radio", "note", "Play more like this") : ""}`, "menu");
    }
    speakers() {
      const m = this.m, cur = m.sp(), n = m.now(), canGroup = cur?.ma && !n.gone && (n.feat & 524288), phone = innerWidth < 860;
      const line = (p) => {
        const s = m.now(p.entity), w = m.why(p), on = p === cur, joined = n.group.includes(p.entity);
        return `<div class="optr"><button class="opt ${on ? "on" : ""}" data-a="pick" data-e="${esc(p.entity)}" aria-pressed="${on}">${ic(p.tv ? "tv" : "speaker")}<span class="w"><span class="t">${esc(p.name)}</span><span class="s">${esc(w || (s.playing ? s.title || "Playing" : "Ready"))}</span></span>${on ? ic("tick") : ""}</button>${w === "The TV is off" ? `<button class="chip" data-a="wake" data-e="${esc(p.tv)}">Turn on</button>` : ""}${!on && p.ma && !w && cur?.ma && n.live ? `<button class="chip" data-a="move" data-e="${esc(p.entity)}">Move here</button>` : ""}${!on && p.ma && !w && canGroup ? `<button class="chip" data-a="join" data-e="${esc(p.entity)}" aria-pressed="${joined}">${joined ? "Joined" : "Join"}</button>` : ""}</div>`;
      };
      const ma = m.all.filter((p) => p.ma), ec = m.all.filter((p) => !p.ma);
      this.sheet(`${phone ? `<div class="np">${this.player().replace(/<button class="who" data-a="speakers">[\s\S]*?<\/button>/, "")}</div>` : `<h2>Play on</h2>`}${ma.length ? `<h3>Music Assistant speakers</h3>${ma.map(line).join("")}` : ""}${ec.length ? `<h3>Echo speakers, through Alexa</h3>${ec.map(line).join("")}` : ""}`, "speakers");
    }
  }
  customElements.define("hs-music", HsMusic);

  /* ---------- the strip each dashboard shows in its own music area ---------- */
  class HsMusicEntry extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) {
        const r = this.attachShadow({ mode: "open" }); r.innerHTML = `<style>${ECSS}</style><div></div>`; watchArt(r);
        r.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; e.stopPropagation(); const m = this.m; if (b.dataset.a === "pp") { m.pick(b.dataset.e); return m.cmd("toggle").catch(() => {}); } if (b.dataset.a === "live") return show(m, b.dataset.e); show(m, this.from?.()); if (b.dataset.a === "pl") screen.go({ v: "item", x: this.list[+b.dataset.i] }); });
        for (const t of ["pointerdown", "pointerup", "touchstart", "mousedown", "click"]) this.addEventListener(t, (e) => e.stopPropagation());
      }
      this.m.subs.add(this._f ||= () => this.draw()); this.draw(); this.load();
    }
    disconnectedCallback() { this.m.subs.delete(this._f); }
    async load() { if (this.list || !this.m.h) return; try { this.list = (await this.m.lib("playlist", { order_by: "last_played_desc", limit: 14 })).slice(0, 4); this.draw(); } catch (e) { /* the button still opens the music screen, which explains */ } }
    draw() {
      const m = this.m; if (!m.h || !this.shadowRoot) return; skin(this, m); if (!this.list) this.load();
      const p = m.all.find((x) => x.ma && m.now(x.entity).live), n = p && m.now(p.entity);
      const html = `${p ? `<div class="live"><button class="hit" data-a="live" data-e="${esc(p.entity)}">${art(n.pic, n.title)}<span class="w"><span class="t">${esc(n.title || "Playing")}</span><span class="s">${esc([n.artist, p.name].filter(Boolean).join(", "))}</span></span></button><button class="pp" data-a="pp" data-e="${esc(p.entity)}" aria-label="${n.playing ? "Pause" : "Play"}">${ic(n.playing ? "pause" : "play")}</button></div>` : ""}${this.list?.length ? `<div class="q">${this.list.map((x, i) => `<button data-a="pl" data-i="${i}">${art(x.image, x.name)}<span class="t">${esc(x.name)}</span></button>`).join("")}</div>` : ""}<button class="open" data-a="open">${ic("note")}Browse all your music</button>`;
      if (html !== this._html) { this._html = html; this.shadowRoot.lastElementChild.innerHTML = html; }
    }
  }
  customElements.define("hs-music-entry", HsMusicEntry);
  let screen; const show = (m, from) => { if (!screen) { screen = document.createElement("hs-music"); document.body.appendChild(screen); } screen.open(m, from); };

  /* ---------- where the strip goes in each dashboard ---------- */
  const SPOT = {
    "house-3d": (el, r) => (el._sel === "@speakers" ? r.querySelector("#pb > .card") : null),
    "term-board": (el, r) => r.querySelector('[data-panel="music"] .scr'),
    "contemporary-home": (el, r) => r.querySelector('[data-k^="listening"] form.ask')?.parentElement,
    "ember-home": (el, r) => r.querySelector(".x-c-listening"),
    "slate-home": (el, r) => (["music", "speakers"].includes(el.tiles.find((t) => t.id === el.sh)?.kind) ? r.querySelector("dialog .sh") : null),
  };
  const place = (el, tag) => {
    const r = el.shadowRoot, spot = SPOT[tag](el, r), have = el._hsmEntry;
    if (!spot) return; if (have && have.parentNode === spot && spot.lastElementChild === have) return;
    const e = have || document.createElement("hs-music-entry"); e.m = el._hsm; el._hsmEntry = e;
    e.from = () => e.parentNode?.querySelector('[data-e^="media_player."][aria-pressed="true"], .chip.on[data-eid^="media_player."], .hb-chip.on, [data-a="say"][data-e^="media_player."]')?.dataset?.[tag === "term-board" ? "eid" : "e"];
    spot.appendChild(e);
  };
  const wake = (el, tag) => {
    const cfg = el._hsmCfg || (el._config || el._c || el.c || el.config)?.music_assistant; if (!cfg || !el.shadowRoot) return;
    if (!el._hsm) {
      el._hsm = new Music(cfg, CARDS[tag]); el._hsm.dark = () => { const c = getComputedStyle(el).color.match(/[\d.]+/g); return !!c && +c[0] + +c[1] + +c[2] > 380; };
      new MutationObserver(() => place(el, tag)).observe(el.shadowRoot, { childList: true, subtree: true });
    }
    place(el, tag);
  };
  for (const tag of Object.keys(CARDS)) customElements.whenDefined(tag).then(() => {
    const pr = customElements.get(tag).prototype, hass = Object.getOwnPropertyDescriptor(pr, "hass"), setConfig = pr.setConfig;
    pr.setConfig = function (c) { this._hsmCfg = c?.music_assistant; if (this._hsm) { this._hsmEntry?.remove(); this._hsmEntry = null; this._hsm = this._hsmCfg ? new Music(this._hsmCfg, CARDS[tag]) : null; } return setConfig.call(this, c); };
    if (hass?.set) Object.defineProperty(pr, "hass", { ...hass, configurable: true, set(h) { hass.set.call(this, h); try { wake(this, tag); if (this._hsm) this._hsm.hass = this._hass || h; } catch (e) { console.warn("hs-music:", e); } } });
  });
  window.hsMusic = { version: VERSION, sentence, sayable };
})();
