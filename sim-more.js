// The parts of the made-up home beyond lights, climate, alarm and appliances: blinds, watering, power points, solar,
// ceiling fans, a front door lock, the doorbell and the home's network. sim.js runs the household; this adds to it.
const EL = (h) => Math.sin(((h - 6) / 13.4) * Math.PI) // the sun through the day, 0 at the horizon and 1 at the top

export const COVERS = [
  { id: "cover.living_front_blind", name: "Living, front window", key: "living_front_window", room: "living" },
  { id: "cover.living_side_blind", name: "Living, side window", key: "living_back_window_1", room: "living" },
  { id: "cover.terrace_door_blind", name: "Terrace door", key: "living_back_window_2", room: "dining" },
  { id: "cover.kitchen_blind", name: "Kitchen", key: "kitchen_window", room: "kitchen" },
  { id: "cover.bedroom_blind", name: "Bedroom", key: "bedroom_window_1", room: "bedroom" },
  { id: "cover.bathroom_blind", name: "Bathroom", key: "bathroom_window", room: "bathroom" },
  { id: "cover.main_bedroom_blind", name: "Main bedroom", key: "up_main_window", room: "up_main" },
  { id: "cover.kids_room_blind", name: "Kids’ room", key: "up_kids_window", room: "up_kids" },
  { id: "cover.study_blind", name: "Study", key: "up_study_window", room: "up_landing" },
  { id: "cover.rumpus_blind", name: "Rumpus room", key: "up_rumpus_window", room: "up_rumpus" },
  { id: "cover.balcony_blind", name: "Balcony door", key: "up_balcony_door", room: "up_rumpus" },
]
export const PLUGS = [
  { id: "switch.tv_power_point", name: "TV and soundbar", room: "living", w: 95, idle: 8 },
  { id: "switch.lamp_power_point", name: "Floor lamp", room: "living", w: 9, idle: 0, light: "light.living_room_lamp" },
  { id: "switch.desk_power_point", name: "Desk lamp and charger", room: "office", w: 18, idle: 3 },
  { id: "switch.bedside_power_point", name: "Bedside chargers", room: "bedroom", w: 12, idle: 2 },
  { id: "switch.study_power_point", name: "Study computer", room: "up_landing", w: 65, idle: 4 },
  { id: "switch.rumpus_power_point", name: "Rumpus TV and console", room: "up_rumpus", w: 140, idle: 9 },
]
export const ZONES = [
  { id: "switch.terrace_planters_watering", name: "Terrace planters", min: 10 },
  { id: "switch.front_garden_watering", name: "Front garden", min: 8 },
]
export const FANS = [{ id: "fan.living_room", name: "Living room fan", room: "living", at: [10, 440] }, { id: "fan.bedroom", name: "Bedroom fan", room: "bedroom", at: [506, 1184] }]
// upstairs lights that come on by themselves, and between which hours
export const EVENINGS = { "light.landing_light": [18.4, 22.8], "light.main_bedroom_lamps": [20.8, 22.9], "light.kids_night_light": [19, 22.5], "light.rumpus_light_strip": [18.8, 21.5], "light.balcony_lights": [18.6, 22] }
const watts = (id) => id.replace("switch.", "sensor.") + "_power"

export function addMore({ put, set, S, is, now, hourOf, flush }) {
  const W = { unit_of_measurement: "W", device_class: "power" }
  for (const c of COVERS) put(c.id, "open", { friendly_name: c.name + " blind", current_position: 100, device_class: "blind", supported_features: 15 })
  for (const p of PLUGS) { put(p.id, "on", { friendly_name: p.name, device_class: "outlet" }); put(watts(p.id), p.idle, { ...W, friendly_name: p.name + " power" }) }
  for (const z of ZONES) put(z.id, "off", { friendly_name: z.name + " watering" })
  for (const f of FANS) put(f.id, "off", { friendly_name: f.name, percentage: 0 })
  put("switch.path_lights", "off", { friendly_name: "Terrace path lights" })
  put("switch.skip_watering_when_rain", "on", { friendly_name: "Skip watering when rain is forecast" })
  put("lock.front_door", "locked", { friendly_name: "Front door" })
  put("event.front_doorbell", new Date(Date.now() - 95 * 60000).toISOString(), { friendly_name: "Front doorbell", device_class: "doorbell" })
  put("input_boolean.internet", "on", { friendly_name: "Internet" })
  put("sensor.home_power", 420, { ...W, friendly_name: "Home power" }); put("sensor.solar_power", 0, { ...W, friendly_name: "Solar" })
  put("sensor.home_battery", 60, { unit_of_measurement: "%", friendly_name: "Home battery" }); put("sensor.battery_power", 0, { ...W }); put("sensor.grid_power", 0, { ...W })

  // the blinds follow an ordinary day: open in the morning, part way down for the afternoon glare, closed at dusk
  const want = (c, h) => (h < 7 || h > 19 ? 0 : /living/.test(c.key) && h > 14.5 && h < 16.8 ? 45 : 100)
  const place = (id, pos, by) => set(id, pos > 0 ? "open" : "closed", { current_position: Math.round(pos) }, by)
  const water = {}
  const using = () => {
    const l = Object.keys(S).filter((id) => id.startsWith("light.") && is(id)).length, st = (n) => S["sensor." + n + "_machine_state"]?.state === "run", ac = S["climate.aircon"]
    const o = { lights: l * 8, aircon: ac && !["off", "fan_only"].includes(ac.state) ? 820 : ac?.state === "fan_only" ? 90 : 0, fridge: +S["sensor.kitchen_fridge_power"]?.state || 0, washer: st("laundry_washer") ? 410 : 0, dryer: st("laundry_dryer") ? 900 : 0, dishwasher: st("kitchen_dishwasher") ? 1100 : 0, standby: 45 }
    for (const p of PLUGS) o[p.id] = +S[watts(p.id)].state || 0
    return o
  }
  const tick = () => {
    const t = now(), h = hourOf(t)
    for (const c of COVERS) { const w = want(c, h); if (S[c.id].attributes.current_position !== w) place(c.id, w) }
    set("switch.path_lights", h > 18.8 && h < 23 ? "on" : "off")
    for (const p of PLUGS) {
      const busy = p.light ? is(p.light) : p.id.includes("tv") ? ["on", "playing"].includes(S["media_player.living_room_tv"]?.state) : p.id.includes("desk") ? is("light.office_desk_light") : p.id.includes("study") ? h > 9 && h < 16 : p.id.includes("rumpus") ? h > 16 && h < 20 : h > 21 || h < 7
      set(watts(p.id), !is(p.id) ? 0 : busy ? p.w : p.idle, null, 1)
    }
    for (const z of ZONES) if (is(z.id) && water[z.id] < Date.now()) set(z.id, "off", null, "you")
    const use = Object.values(using()).reduce((a, b) => a + b, 0), sol = Math.round(Math.max(0, h > 6 && h < 19.4 ? EL(h) : 0) * 4200), spare = sol - use
    const soc = Math.round(h < 7 ? 34 - h * 1.6 : h < 15 ? 23 + (h - 7) * 9.4 : h < 18 ? 98 : 98 - (h - 18) * 10.6)
    const bat = spare > 0 && soc < 96 ? -Math.min(spare, 2500) : spare < 0 && soc > 22 ? Math.min(-spare, 2500) : 0 // minus is charging
    set("sensor.home_power", use, null, 1); set("sensor.solar_power", sol, null, 1); set("sensor.home_battery", soc, null, 1); set("sensor.battery_power", bat, null, 1); set("sensor.grid_power", use - sol - bat, null, 1)
  }
  /** what a button asks for. Says true when it was one of ours */
  const serve = (d, service, id, data) => {
    const o = S[id]
    if (d === "cover") { place(id, service === "open_cover" ? 100 : service === "close_cover" ? 0 : +data.position, "you"); return true }
    if (d === "fan") {
      const pc = service === "turn_off" ? 0 : service === "set_percentage" ? +data.percentage : service === "toggle" && o.state === "on" ? 0 : 50
      set(id, pc ? "on" : "off", { percentage: pc }, "you"); return true
    }
    if (d === "lock") { set(id, service === "unlock" ? "unlocked" : "locked", null, "you"); if (service === "unlock") setTimeout(() => { set(id, "locked", null, "you"); flush() }, 15000); return true }
    if (d === "switch") {
      const to = service === "toggle" ? o.state !== "on" : service === "turn_on"
      if (id.endsWith("_watering")) { water[id] = Date.now() + 20000; set(id, to ? "on" : "off", null, "you"); return true } // ten minutes of water, played in twenty seconds
      const p = PLUGS.find((x) => x.id === id)
      if (p) { set(id, to ? "on" : "off", null, "you"); if (!to && p.light) set(p.light, "off", null, "you"); if (!to && id.includes("tv")) set("media_player.living_room_tv", "off", null, "you"); if (!to && id.includes("desk")) set("light.office_desk_light", "off", null, "you"); tick(); return true }
    }
    return false
  }
  return { tick, serve, using }
}
