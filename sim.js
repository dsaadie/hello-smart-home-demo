// A made-up household that stands in for Home Assistant, so the dashboard can run on its own web page.
// Nothing here talks to a real home. Two invented people, Alex and Sam, live by the clock on the visitor's device.
import { addMore, EVENINGS } from "./sim-more.js"
const iso = (ms) => new Date(ms).toISOString()
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return ((h >>> 0) % 100000) / 100000 }
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const ENTITY = /^(light|switch|binary_sensor|sensor|person|climate|media_player|alarm_control_panel|weather|input_datetime|input_boolean|input_number|scene|button|select|todo|update|remote|event|automation)\.[a-z0-9_]+$/

export function createHome(cfg, push) {
    const q = new URLSearchParams(location.search)
    const shift = q.get("hour") != null ? (+q.get("hour") - (new Date().getHours() + new Date().getMinutes() / 60)) * 3600e3 : 0
    const now = () => Date.now() + shift
    const hourOf = (t) => { const d = new Date(t); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 }
    const S = {}, hold = {}, yours = {}, log = []
    let dirty = true
    const put = (id, state, attributes = {}, ago = 9 * 60000) => { const t = iso(Date.now() - ago); S[id] = { entity_id: id, state: String(state), attributes, last_changed: t, last_updated: t } }
    /** change a state; by is "you" when the visitor did it, which also stops the household undoing it for a while */
    const set = (id, state, attrs, by) => {
        const o = S[id]; if (!o) return
        if (by !== "you" && (yours[id] > Date.now() || (!by && hold[id] > Date.now()))) return
        if (by === "you") yours[id] = Date.now() + 150000
        else if (by) hold[id] = Date.now() + by
        const st = String(state), same = o.state === st
        if (same && !attrs) return
        const t = iso(Date.now())
        S[id] = { ...o, state: st, attributes: attrs ? { ...o.attributes, ...attrs } : o.attributes, last_changed: same ? o.last_changed : t, last_updated: t }
        if (!same) { log.push({ when: Date.now() / 1000, entity_id: id, state: st, name: nice(id) }); if (log.length > 300) log.shift() }
        dirty = true
    }
    const nice = (id) => id.split(".")[1].replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())
    const is = (id, st = "on") => S[id] && S[id].state === st

    // ---- every entity the dashboard is set up for, with a sensible starting value
    const ids = new Set()
    const walk = (o) => { if (typeof o === "string") { if (ENTITY.test(o)) ids.add(o) } else if (o && typeof o === "object") for (const k in o) walk(o[k]) }
    walk(cfg)
    const day = (n) => { const x = new Date(Date.now() - n * 86400000); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") }
    const sensor = (n) => {
        const U = (u, v, dc) => [v, { unit_of_measurement: u, ...(dc ? { device_class: dc } : {}) }]
        if (/freezer_temperature/.test(n)) return U("\u00b0C", -18)
        if (/fridge_temperature/.test(n)) return U("\u00b0C", 3)
        if (/oven_temperature/.test(n)) return U("\u00b0C", 0)
        if (/temp_max/.test(n)) return U("\u00b0C", 27)
        if (/temperature|temp_feels/.test(n)) return U("\u00b0C", (22.4 + hash(n) * 2.6).toFixed(1), "temperature")
        if (/humidity/.test(n)) return U("%", Math.round(46 + hash(n) * 12), "humidity")
        if (/battery/.test(n)) return U("%", Math.round(48 + hash(n) * 50), "battery")
        if (/fridge_power/.test(n)) return U("W", 112, "power")
        if (/_power$/.test(n)) return U("W", 0, "power")
        if (/energy_today/.test(n)) return U("kWh", 0.4)
        if (/energy/.test(n)) return U("kWh", (8 + hash(n) * 30).toFixed(1))
        if (/water_consumption/.test(n)) return U("L", Math.round(300 + hash(n) * 400))
        if (/cooktop_operating_state/.test(n)) return ["ready", {}]
        if (/machine_state/.test(n)) return ["stop", {}]
        if (/current_status/.test(n)) return ["initial", {}]
        if (/burner|progress_percent/.test(n)) return ["0", {}]
        if (/_progress$/.test(n)) return ["none", {}]
        if (/estimated_finish|completion_time|auto_off_at/.test(n)) return ["unknown", {}]
        if (/filter_usage/.test(n)) return U("%", 53)
        if (/drum_clean_due_in/.test(n)) return ["12", {}]
        if (/alarm_code/.test(n)) return ["none", {}]
        if (/next_alarm/.test(n)) { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(6, 30, 0, 0); return [d.toISOString(), { device_class: "timestamp" }] }
        if (/uv_category/.test(n)) return ["high", {}]
        if (/uv_max_index/.test(n)) return ["8", {}]
        if (/fire_danger/.test(n)) return ["moderate", {}]
        if (/rain_chance/.test(n)) return U("%", 20)
        if (/short_text/.test(n)) return ["Mostly sunny", {}]
        if (/warnings/.test(n)) return ["0", { warnings: [] }]
        if (/channel_name/.test(n)) return ["Channel 2", {}]
        if (/channel/.test(n)) return ["2", {}]
        return ["0", {}]
    }
    for (const id of ids) {
        const [d, n] = id.split(".")
        if (d === "light") put(id, "off", { friendly_name: nice(id), brightness: 204, supported_color_modes: /strip|desk|porch|wall_light|lamp/.test(n) ? ["hs"] : /foyer|entry|flood|spot|side|front_and_back/.test(n) ? ["onoff"] : ["brightness"], ...( /strip/.test(n) ? { rgb_color: [255, 70, 180] } : /desk/.test(n) ? { rgb_color: [110, 130, 255] } : /porch|wall_light|lamp/.test(n) ? { rgb_color: [255, 190, 120] } : {}) })
        else if (d === "binary_sensor") put(id, "off", { friendly_name: nice(id), device_class: /fridge.*door|_door$/.test(n) ? "door" : /window/.test(n) ? "window" : /presence/.test(n) ? "occupancy" : /motion/.test(n) ? "motion" : /leak/.test(n) ? "moisture" : undefined })
        else if (d === "sensor") { const [v, a] = sensor(n); put(id, v, { friendly_name: nice(id), ...a }) }
        else if (d === "switch" || d === "input_boolean") put(id, /aircon_(living|dining|rumpus)/.test(n) ? "on" : "off", { friendly_name: nice(id) })
        else if (d === "person") put(id, "home", { friendly_name: nice(id), user_id: "u_" + n }, 3 * 3600e3)
        else if (d === "input_datetime") put(id, day(/bins/.test(n) ? 3 : /aircon/.test(n) ? 71 : /washer_filter/.test(n) ? 22 : /drum/.test(n) ? 9 : /dryer/.test(n) ? 40 : 18), { has_date: true })
        else if (d === "input_number") put(id, "10", { min: 0, max: 60 })
        else if (d === "scene") put(id, "unknown", { friendly_name: nice(id) })
        else if (d === "todo") put(id, "2", {})
        else if (d === "select") put(id, "eco", { options: ["eco", "auto", "intensive", "quick"] })
        else if (d === "remote") put(id, "on", {})
        else if (d === "media_player") put(id, "idle", { friendly_name: nice(id), volume_level: 0.35 })
        else if (d === "button" || d === "event" || d === "update" || d === "automation") put(id, d === "automation" ? "on" : "unknown", { friendly_name: nice(id) })
    }
    for (const [n, v] of [["front_door_sensor", 91], ["bedroom_window_sensor", 78], ["kitchen_motion_sensor", 64], ["laundry_leak_sensor", 33], ["hallway_button", 17]]) put("sensor." + n + "_battery", v, { device_class: "battery", unit_of_measurement: "%", friendly_name: nice("x." + n) + " battery" })
    for (const [n, f, ago] of [["porch_light_schedule", "Porch light at sunset", 3], ["welcome_home", "Welcome home", 20], ["goodnight_check", "Goodnight check", 14], ["leak_alert", "Leak alert", 400], ["washing_finished", "Washing finished", 26], ["away_lights", "Lived-in lights while away", 90]]) put("automation." + n, "on", { friendly_name: f, last_triggered: iso(Date.now() - ago * 3600e3) })
    put("sun.sun", "above_horizon", {})
    put("weather.forecast_home", "sunny", { temperature: 24, humidity: 52, cloud_coverage: 20, wind_speed: 11, temperature_unit: "\u00b0C" })
    put("alarm_control_panel.alarmo", "disarmed", { code_format: "number", code_arm_required: false, friendly_name: "Alarm" })
    // extras the terminal dashboard reads
    for (const n of ["sensor.kitchen_dishwasher_power", "sensor.laundry_washer_power", "sensor.laundry_dryer_power"]) if (!S[n]) put(n, 0, { unit_of_measurement: "W", device_class: "power" })
    for (const n of ["sensor.kitchen_dishwasher_completion_time", "sensor.laundry_washer_completion_time", "sensor.laundry_dryer_completion_time"]) if (!S[n]) put(n, "unknown", { device_class: "timestamp" })
    if (!S["sensor.aircon_inside_temperature"]) put("sensor.aircon_inside_temperature", 23.4, { unit_of_measurement: "\u00b0C", device_class: "temperature" })
    put("climate.aircon", "cool", { temperature: 23, current_temperature: 24.5, hvac_action: "cooling", hvac_modes: ["off", "cool", "heat", "fan_only", "dry", "auto"], fan_modes: ["auto", "low", "medium", "high"], fan_mode: "low", min_temp: 16, max_temp: 30, supported_features: 9 })
    put("media_player.living_room_tv", "off", { friendly_name: "Living room TV", source: "Streaming", source_list: ["Streaming", "Live TV", "Console"], volume_level: 0.2 })
    const TODO = [{ uid: "a1", summary: "Milk", status: "needs_action" }, { uid: "a2", summary: "Coffee beans", status: "needs_action" }, { uid: "a3", summary: "Eggs", status: "completed" }]

    const more = addMore({ put, set: (...a) => set(...a), S, is, now, hourOf, flush: () => flush() })

    // ---- the day: who is home, where the sun is, what the lights would be doing at any moment
    const ROOMS = ["living", "kitchen", "dining", "office", "bedroom"]
    const LIGHTS = { living: ["light.living_room_downlights", "light.living_room_lamp", "light.living_room_tv_light_strip"], kitchen: ["light.kitchen_downlights", "light.kitchen_pendant"], dining: ["light.dining_room_downlights"], office: ["light.office_downlights", "light.office_desk_light"], bedroom: ["light.bedroom_downlights", "light.bedroom_wall_light"], foyer: ["light.hallway_foyer_light"], hallway: ["light.hallway_entry_light"] }
    const MOTION = { living: "binary_sensor.living_room_presence", kitchen: "binary_sensor.kitchen_motion", dining: "binary_sensor.dining_room_motion", office: "binary_sensor.office_motion", bedroom: "binary_sensor.bedroom_motion" }
    const DOORS = ["binary_sensor.living_room_door", "binary_sensor.office_door", "binary_sensor.bedroom_door", "binary_sensor.bathroom_door", "binary_sensor.kitchen_window", "binary_sensor.bedroom_window_1", "binary_sensor.living_room_front_window"]
    const weekday = (t) => { const d = new Date(t).getDay(); return d > 0 && d < 6 }
    const sunUp = (h) => h > 5.9 && h < 19.4
    const dark = (h) => h < 6.4 || h > 18.6
    const asleep = (h) => h >= 23 || h < 6.2
    const home = (who, t) => { const h = hourOf(t); if (!weekday(t)) return !(who === "sam" && h > 10.5 && h < 12.5); return who === "alex" ? !(h > 8.2 && h < 17.5) : !(h > 10.5 && h < 11.7) }
    const anyone = (t) => home("alex", t) || home("sam", t)
    /** where the household's attention is in a given few minutes: a stable pick per slot */
    const roomAt = (t) => {
        const h = hourOf(t), r = hash("r" + Math.floor(t / 420000))
        if (asleep(h)) return "bedroom"
        if (h < 8.3) return r < 0.55 ? "kitchen" : r < 0.8 ? "bedroom" : "dining"
        if (h < 17) return r < 0.45 ? "office" : r < 0.7 ? "kitchen" : "living"
        if (h < 19.3) return r < 0.5 ? "kitchen" : r < 0.8 ? "dining" : "living"
        return r < 0.7 ? "living" : r < 0.85 ? "kitchen" : "bedroom"
    }
    /** what an entity would be doing at time t on an ordinary day. Used for history, and as the live baseline. */
    const sched = (id, t) => {
        const h = hourOf(t), n = id.split(".")[1]
        if (id === "sun.sun") return sunUp(h) ? "above_horizon" : "below_horizon"
        if (id === "person.alex") return home("alex", t) ? "home" : "not_home"
        if (id === "person.sam") return home("sam", t) ? "home" : "not_home"
        if (id === "alarm_control_panel.alarmo") return !anyone(t) ? "armed_away" : asleep(h) ? "armed_night" : "disarmed"
        if (id === "light.outside_porch_wall_lights") return h >= 18 || h < 5 ? "on" : "off"
        if (id.startsWith("light.outside")) return "off"
        if (EVENINGS[id]) return anyone(t) && h >= EVENINGS[id][0] && h < EVENINGS[id][1] ? "on" : "off"
        if (id.startsWith("light.")) {
            if (!anyone(t) || asleep(h) || !dark(h)) return "off"
            const room = Object.keys(LIGHTS).find((k) => LIGHTS[k].indexOf(id) >= 0), here = roomAt(t)
            if (room === here) return /lamp|strip|wall|desk|pendant/.test(n) ? (hash(id + Math.floor(t / 1800000)) < 0.6 ? "on" : "off") : "on"
            if (room === "foyer") return h > 18.6 && h < 22.5 ? "on" : "off"
            return room === roomAt(t - 420000) && hash(id + Math.floor(t / 420000)) < 0.5 ? "on" : "off"
        }
        if (id === "media_player.living_room_tv") return anyone(t) && h > 19.2 && h < 22.6 ? "on" : "off"
        if (MOTION[roomAt(t)] === id) return anyone(t) && !asleep(h) && hash(id + Math.floor(t / 180000)) < 0.6 ? "on" : "off"
        if (DOORS.indexOf(id) >= 0) return anyone(t) && !asleep(h) && hash(id + Math.floor(t / 300000)) < (/window/.test(n) ? 0.05 : 0.09) ? "on" : "off"
        if (/laundry_washer_machine_state/.test(n)) return h > 10 && h < 11.2 ? "run" : "stop"
        if (/kitchen_dishwasher_machine_state/.test(n)) return h > 20.5 && h < 22 ? "run" : "stop"
        return null
    }

    const hass = {
        states: S, user: { id: "u_alex", name: "Alex", is_admin: true, is_owner: true }, language: "en", locale: { language: "en", time_format: "12" },
        config: { location_name: "Home", time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone, unit_system: { temperature: "\u00b0C", length: "km" }, version: "2026.12.3" },
        themes: { darkMode: true }, areas: {}, devices: {}, entities: {}, panels: {},
        connection: { haVersion: "2026.12.3", subscribeEvents: () => Promise.resolve(() => {}), subscribeMessage: (cb, m) => { try { const r = m && m.type === "weather/subscribe_forecast" ? { type: m.forecast_type || "daily", forecast: forecast() } : m && m.type === "todo/item/subscribe" ? { items: TODO } : null; if (r) setTimeout(() => cb(r), 0) } catch (e) {} return Promise.resolve(() => {}) }, addEventListener() {}, removeEventListener() {}, sendMessagePromise: () => Promise.resolve({}) },
        formatEntityState: (o) => o.state,
        callService(domain, service, data = {}, target) { try { serve(domain, service, data || {}, target) } catch (e) { console.warn("demo home:", e) } flush(); return Promise.resolve({}) },
        callApi: () => Promise.resolve({}),
        callWS(m) { try { return Promise.resolve(ws(m)) } catch (e) { console.warn("demo home:", e); return Promise.resolve({}) } },
    }
    for (const id in S) { hass.entities[id] = { entity_id: id, device_id: "d_" + id.split(".")[1], platform: "demo" }; hass.devices["d_" + id.split(".")[1]] = { id: "d_" + id.split(".")[1], name: nice(id), labels: [] } }
    if (cfg.live && cfg.live.areas) for (const k in cfg.live.areas) hass.areas[k] = { area_id: k, name: k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) }

    // ---- what happens when a button on the dashboard is pressed
    const appliance = (n, what) => {
        const base = "sensor." + n.replace(/_(start|stop|pause)$/, "")
        if (!S[base + "_machine_state"]) return
        if (what === "start") { set(base + "_machine_state", "run", null, "you"); set(base + "_estimated_finish", iso(Date.now() + 52 * 60000), null, "you"); set(base + "_progress_percent", 4, null, "you") }
        else if (what === "pause") set(base + "_machine_state", "pause", null, "you")
        else { set(base + "_machine_state", "stop", null, "you"); set(base + "_estimated_finish", "unknown", null, "you"); set(base + "_progress_percent", 0, null, "you") }
    }
    function serve(domain, service, data, target) {
        const list = [].concat(data.entity_id || (target && target.entity_id) || (data.target && data.target.entity_id) || [])
        for (const id of list) {
            const o = S[id]; if (!o) continue
            const d = id.split(".")[0], n = id.split(".")[1], on = o.state === "on"
            if (more.serve(d, service, id, data)) continue
            if (d === "light" || d === "switch" || d === "input_boolean") {
                const to = service === "toggle" ? !on : service === "turn_on"
                const a = {}
                if (data.brightness != null) a.brightness = data.brightness
                if (data.brightness_pct != null) a.brightness = Math.round(data.brightness_pct * 2.55)
                if (data.rgb_color) a.rgb_color = data.rgb_color
                if (data.hs_color) a.hs_color = data.hs_color
                if (data.color_temp_kelvin) a.color_temp_kelvin = data.color_temp_kelvin
                set(id, to ? "on" : "off", Object.keys(a).length ? a : null, "you")
                if (id === "switch.living_room_heater") set("sensor.living_room_heater_power", to ? 1820 : 0, null, "you")
            } else if (d === "climate") {
                if (service === "set_temperature") set(id, o.state, { temperature: data.temperature }, "you")
                else if (service === "set_hvac_mode") set(id, data.hvac_mode, { hvac_action: data.hvac_mode === "off" ? "off" : data.hvac_mode === "heat" ? "heating" : "cooling" }, "you")
                else if (service === "set_fan_mode") set(id, o.state, { fan_mode: data.fan_mode }, "you")
                else if (service === "turn_off") set(id, "off", { hvac_action: "off" }, "you")
                else if (service === "turn_on") set(id, "cool", { hvac_action: "cooling" }, "you")
            } else if (d === "alarm_control_panel") {
                // any code is accepted here: this is a demonstration, not anyone's alarm
                const to = service === "alarm_disarm" ? "disarmed" : service === "alarm_arm_night" ? "armed_night" : service === "alarm_arm_home" ? "armed_home" : "armed_away"
                if (to === "armed_away") { set(id, "arming", null, "you"); setTimeout(() => { if (is(id, "arming")) { set(id, "armed_away", null, "you"); flush() } }, 2500) } else set(id, to, null, "you")
            } else if (d === "media_player") {
                if (service === "turn_on") set(id, /tv/.test(n) ? "on" : "idle", null, "you")
                else if (service === "turn_off") set(id, "off", null, "you")
                else if (service === "media_play" || (service === "media_play_pause" && o.state !== "playing")) set(id, "playing", o.attributes.media_title ? null : { media_title: "Evening jazz", media_artist: "Playlist" }, "you")
                else if (service === "media_pause" || service === "media_play_pause" || service === "media_stop") set(id, /tv/.test(n) ? "on" : "paused", null, "you")
                else if (service === "volume_set") set(id, o.state, { volume_level: data.volume_level }, "you")
                else if (service === "volume_mute") set(id, o.state, { is_volume_muted: !!data.is_volume_muted }, "you")
                else if (service === "select_source") set(id, "on", { source: data.source }, "you")
                else if (service === "play_media") set(id, "playing", { media_title: String(data.media_content_id || "Playlist").split(/[:/]/).pop() }, "you")
            } else if (d === "scene") {
                const room = n.split("_")[0], tone = { nightlight: [255, 140, 60, 20], dimmed: [255, 180, 110, 35], relax: [255, 170, 90, 60], read: [255, 225, 190, 100], bright: [255, 240, 220, 100], energize: [200, 225, 255, 100], concentrate: [215, 232, 255, 100], moonlight: [150, 170, 255, 15] }[n.split("_").slice(1).join("_")] || [hash(n) * 255, hash(n + "g") * 255, hash(n + "b") * 255, 70].map(Math.round)
                for (const l of LIGHTS[room] || []) set(l, "on", { rgb_color: tone.slice(0, 3), brightness: Math.round(tone[3] * 2.55) }, "you")
            } else if (d === "button") {
                if (/reset_water_filter/.test(n)) set("sensor.kitchen_fridge_water_filter_usage", 0, null, "you")
                else appliance(n, /start/.test(n) ? "start" : /pause/.test(n) ? "pause" : "stop")
            } else if (d === "input_datetime") set(id, data.date || day(0), null, "you")
            else if (d === "input_number") set(id, data.value, null, "you")
            else if (d === "select") set(id, data.option, null, "you")
            else if (d === "todo") {
                if (service === "add_item") TODO.push({ uid: "n" + Date.now(), summary: data.item, status: "needs_action" })
                else if (service === "update_item") { const it = TODO.find((x) => x.uid === data.item || x.summary === data.item); if (it) { if (data.status) it.status = data.status; if (data.rename) it.summary = data.rename } }
                else if (service === "remove_item") { for (const k of [].concat(data.item)) { const i = TODO.findIndex((x) => x.uid === k || x.summary === k); if (i >= 0) TODO.splice(i, 1) } }
                else if (service === "remove_completed_items") { for (let i = TODO.length - 1; i >= 0; i--) if (TODO[i].status === "completed") TODO.splice(i, 1) }
                set(id, TODO.filter((x) => x.status === "needs_action").length, null, "you")
            }
        }
        if (domain === "homeassistant" || domain === "light" || domain === "switch") dirty = true
    }

    // ---- questions the dashboard asks about the past
    const past = (id, t0, t1) => {
        const out = [], cur = S[id], num = cur && cur.state !== "" && !isNaN(+cur.state) && sched(id, t0) == null
        if (num) { let v = +cur.state || 0; const n = 48; for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; v = Math.max(0, (+cur.state || 0) * (0.7 + 0.6 * hash(id + Math.floor(t / 600000)))); out.push({ s: String(Math.round(v * 10) / 10), lu: t / 1000 }) } return out }
        let last = null
        for (let t = t0; t <= t1; t += 150000) { const s = sched(id, t) ?? (cur ? cur.state : "off"); if (s !== last) { out.push({ s, lu: t / 1000, a: cur ? cur.attributes : {} }); last = s } }
        // what actually happened while this page has been open wins over the ordinary day
        for (const e of log) if (e.entity_id === id && e.when * 1000 >= t0 && e.when * 1000 <= t1) out.push({ s: e.state, lu: e.when, a: cur ? cur.attributes : {} })
        return out.sort((a, b) => a.lu - b.lu)
    }
    const forecast = () => [0, 1, 2, 3, 4].map((i) => ({ datetime: iso(Date.now() + i * 86400000), condition: ["sunny", "partlycloudy", "rainy", "sunny", "cloudy"][i], temperature: 27 - i, templow: 18 - (i % 2), precipitation_probability: [10, 20, 70, 10, 30][i] }))
    /** a typed command: this household understands lights on and off, by room */
    const say = (text) => {
        const q = text.toLowerCase(), off = /\boff\b/.test(q), on = !off && /\b(on|up)\b/.test(q)
        if (!on && !off) return "This demo household understands lights. Try: turn on the kitchen lights."
        const ids = Object.keys(S).filter((id) => id.startsWith("light.") && (/\ball\b|everything|every light/.test(q) || q.includes(id.split(".")[1].split("_")[0])))
        if (!ids.length) return "No lights found by that name. Try kitchen, living, dining, bedroom, office or hallway."
        for (const id of ids) set(id, on ? "on" : "off", null, "you")
        flush()
        return "Turned " + (on ? "on " : "off ") + ids.length + " light" + (ids.length > 1 ? "s" : "") + "."
    }
    function ws(m) {
        const t = m.type
        if (t === "history/history_during_period") { const t0 = new Date(m.start_time).getTime(), t1 = m.end_time ? new Date(m.end_time).getTime() : Date.now(), o = {}; for (const id of m.entity_ids || []) o[id] = past(id, t0 + shift, t1 + shift).map((x) => ({ ...x, lu: x.lu - shift / 1000 })); return o }
        if (t === "logbook/get_events") { const t0 = new Date(m.start_time).getTime(), t1 = m.end_time ? new Date(m.end_time).getTime() : Date.now(), ev = []; for (const id of m.entity_ids || []) for (const x of past(id, t0 + shift, t1 + shift)) if (isNaN(+x.s)) ev.push({ when: x.lu - shift / 1000, entity_id: id, name: nice(id), state: x.s, ...(id.startsWith("light.") && hash(id + x.lu) < 0.4 ? { context_user_id: hash("u" + x.lu) < 0.5 ? "u_alex" : "u_sam" } : {}) }); return ev.sort((a, b) => a.when - b.when).slice(-200) }
        if (t === "todo/item/list") return { items: TODO }
        if (t === "lovelace/resources") return []
        if (t === "recorder/statistic_during_period") return { change: Math.round((0.2 + hash(m.statistic_id || "") * 2.4) * 100) / 100 }
        if (t === "frontend/get_user_data") return { value: null }
        if (t === "conversation/process") return { conversation_id: "demo", response: { response_type: "action_done", speech: { plain: { speech: say(m.text || "") } } } }
        if (t === "config/entity_registry/list") return []
        if (t === "lovelace/config") return { views: [] }
        if (t === "supervisor/api") return m.endpoint === "/host/info" ? { disk_total: 28.5, disk_used: 9.7, disk_free: 18.8, boot_timestamp: (Date.now() - 12 * 86400000) * 1000 } : m.endpoint === "/addons" ? { addons: [] } : { cpu_percent: 6.2, memory_percent: 31.4 }
        if (t === "call_service") return { response: { "weather.forecast_home": { forecast: forecast() } } }
        if (t === "recorder/statistics_during_period") { const o = {}; for (const id of m.statistic_ids || []) o[id] = [{ change: Math.round((0.2 + hash(id) * 2.4) * 100) / 100 }]; return o }
        return {}
    }

    // ---- life: the baseline follows the clock, and small things keep happening on top of it
    let nextEvent = Date.now() + 5000, tvShow = 0
    const SHOWS = ["Cooking show", "Nature documentary", "Evening news", "Family movie", "Football"], SONGS = [["Morning mix", "Playlist"], ["Evening jazz", "Playlist"], ["Dinner party", "Playlist"], ["Focus", "Playlist"], ["Acoustic covers", "Playlist"]]
    const tick = () => {
        const t = now(), h = hourOf(t)
        for (const id in S) { const s = sched(id, t); if (s != null && S[id].state !== s) set(id, s) }
        more.tick()
        // the sun, the weather and the rooms drift with the hour
        const el = Math.sin(((h - 6) / 13.4) * Math.PI) * 62, out = 19 + 7.5 * Math.max(0, Math.sin(((h - 7) / 14) * Math.PI))
        S["sun.sun"].attributes = { elevation: Math.round(el * 10) / 10, rising: h < 12.7 }
        const wx = sunUp(h) ? (hash("w" + new Date(t).toDateString()) < 0.7 ? (h > 11 && h < 16 ? "sunny" : "partlycloudy") : "cloudy") : "clear-night"
        if (S["weather.forecast_home"].state !== wx || Math.abs(S["weather.forecast_home"].attributes.temperature - out) > 0.5) set("weather.forecast_home", wx, { temperature: Math.round(out * 10) / 10 })
        const ac = S["climate.aircon"], want = ac.attributes.temperature, inside = ac.attributes.current_temperature, to = ac.state === "off" ? out - 1.5 : want + 0.4
        if (Math.random() < 0.08) set("climate.aircon", ac.state, { current_temperature: Math.round((inside + (to - inside) * 0.06 + (Math.random() - 0.5) * 0.1) * 10) / 10 })
        if (Math.random() < 0.15) set("sensor.kitchen_fridge_power", Math.round(96 + Math.random() * 44))
        // appliances count down
        for (const k of ["laundry_washer", "laundry_dryer", "kitchen_dishwasher"]) {
            const st = S["sensor." + k + "_machine_state"]; if (!st) continue
            const fin = "sensor." + k + "_estimated_finish", pr = "sensor." + k + "_progress_percent"
            if (st.state === "run") { if (S[fin] && S[fin].state === "unknown") set(fin, iso(Date.now() + (25 + Math.random() * 40) * 60000), null, 1); if (S[pr] && Math.random() < 0.05) set(pr, Math.min(99, (+S[pr].state || 30) + 1), null, 1) }
            else if (S[fin] && S[fin].state !== "unknown" && st.state === "stop") { set(fin, "unknown", null, 1); if (S[pr]) set(pr, 0, null, 1) }
        }
        set("binary_sensor.any_window_open", Object.keys(S).some((id) => /window/.test(id) && id !== "binary_sensor.any_window_open" && is(id)) ? "on" : "off")
        const tv = S["media_player.living_room_tv"]
        if (tv.state === "on" && !tv.attributes.media_title) set("media_player.living_room_tv", "on", { media_title: SHOWS[tvShow++ % SHOWS.length], source: "Streaming" })
        // every few seconds something small happens somewhere, the way it does in a lived-in house
        if (Date.now() > nextEvent && anyone(t)) {
            nextEvent = Date.now() + 5000 + Math.random() * 9000
            const awake = !asleep(h), r = Math.random(), room = awake ? pick(ROOMS) : "bedroom"
            if (awake && r < 0.34) { set(MOTION[room], "on", null, 9000); if (dark(h)) set(pick(LIGHTS[room]), "on", null, 40000 + Math.random() * 30000) }
            else if (awake && r < 0.5) { const d = pick(DOORS.concat(["binary_sensor.kitchen_fridge_door"])), ms = 5000 + Math.random() * 9000; set(d, "on", null, ms); setTimeout(() => { set(d, "off", null, 1); flush() }, ms + 50) }
            else if (awake && r < 0.62) { const e = pick(["media_player.kitchen_echo", "media_player.living_room_echo", "media_player.office_echo"]), s = pick(SONGS); if (is(e, "playing")) set(e, "idle", null, 1); else set(e, "playing", { media_title: s[0], media_artist: s[1] }, 1) }
            else if (awake && dark(h) && r < 0.78) { const l = pick(["light.living_room_lamp", "light.kitchen_pendant", "light.office_desk_light", "light.bedroom_wall_light", "light.living_room_tv_light_strip", "light.hallway_entry_light"]); set(l, is(l) ? "off" : "on", null, 30000 + Math.random() * 60000) }
            else if (awake && r < 0.86) { const k = pick(["switch.aircon_office_zone", "switch.aircon_bedroom_zone", "switch.aircon_dining_room_zone"]); set(k, is(k) ? "off" : "on", null, 1) }
            else if (awake && r < 0.92 && S["sensor.kitchen_cooktop_burner_2_level"] && h > 17 && h < 20) { const b = "binary_sensor.kitchen_cooktop_power"; set(b, is(b) ? "off" : "on", null, 1); set("sensor.kitchen_cooktop_burner_2_level", is(b) ? 6 : 0, null, 1) }
            else if (awake && r < 0.96 && is("sensor.laundry_washer_machine_state", "stop")) { set("sensor.laundry_washer_machine_state", "run", null, 40 * 60000); if (S["sensor.laundry_washer_progress_percent"]) set("sensor.laundry_washer_progress_percent", 8, null, 1) }
        }
        flush()
    }
    // ---- one household across several dashboards: inside the website's showcase this page reports its lights, alarm and
    // thermostat to the page around it, and takes the same from the other dashboards shown there. Nothing else leaves the page.
    const framed = (() => { try { return window.parent !== window } catch (e) { return true } })()
    let told = ""
    const picture = () => {
        const al = S["alarm_control_panel.alarmo"], ac = S["climate.aircon"], o = { l: {}, a: al ? al.state : "", t: ac ? ac.attributes.temperature : null }
        for (const id in S) if (id.startsWith("light.")) o.l[id.slice(6)] = [S[id].state === "on" ? 1 : 0, Math.round((S[id].attributes.brightness == null ? 255 : S[id].attributes.brightness) / 2.55)]
        return o
    }
    const tell = () => { if (!framed) return; const p = JSON.stringify(picture()); if (p !== told) { told = p; try { window.parent.postMessage({ hsh: "home", state: JSON.parse(p) }, "*") } catch (e) {} } }
    if (framed) window.addEventListener("message", (e) => {
        const d = e.data; if (!d || d.hsh !== "set" || !d.state || e.source !== window.parent) return
        const cur = picture(), st = d.state
        for (const k in st.l || {}) { const id = "light." + k, c = cur.l[k], n = st.l[k]; if (S[id] && c && (c[0] !== n[0] || (n[0] && Math.abs(c[1] - n[1]) > 1))) set(id, n[0] ? "on" : "off", { brightness: Math.round(n[1] * 2.55) }, "you") }
        if (st.a && st.a !== cur.a && S["alarm_control_panel.alarmo"]) set("alarm_control_panel.alarmo", st.a, null, "you")
        if (st.t != null && st.t !== cur.t && S["climate.aircon"]) set("climate.aircon", S["climate.aircon"].state, { temperature: st.t }, "you")
        told = JSON.stringify(picture()); flush()
    })
    const flush = () => { if (dirty) { dirty = false; push({ ...hass, states: S }) } tell() }
    // start the day where an ordinary one would be at this hour
    { const t = now(); for (const id in S) { const s = sched(id, t); if (s != null) { S[id].state = s; S[id].last_changed = iso(Date.now() - (5 + hash(id) * 50) * 60000) } }
      const h = hourOf(t); if (anyone(t) && !asleep(h) && h > 6.5 && h < 9) { S["media_player.kitchen_echo"] && (S["media_player.kitchen_echo"] = { ...S["media_player.kitchen_echo"], state: "playing", attributes: { ...S["media_player.kitchen_echo"].attributes, media_title: "Morning radio", media_artist: "Radio" } }) } }
    return { hass, flush: () => flush(), using: more.using, start() { tick(); return setInterval(tick, 1000) }, set, states: S }
}
