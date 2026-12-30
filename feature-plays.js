// What each feature does in the house, step by step. A step has
//   pre   how the house stands before anything happens: the view, the sun, which lights are on, the time
//   set   who and what is there from the start
//   go    the story: s.at(seconds, …) puts things on the clock
//   dur   how long it runs before the next step may start
// The page beside the house says what is going on in words, so labels in the picture stay few and short.
// Places are the floor plan's centimetres, [x, y], and heights are metres.
const S = 0, E = Math.PI / 2, N = Math.PI, W = -Math.PI / 2, NIGHT = -14, PURPLE = [172, 92, 255]
const LAMPS = { living_room_lamp: 85, living_room_downlights: 70, dining_room_downlights: 65, kitchen_pendant: 75, kitchen_downlights: 75, hallway_entry_light: 55, hallway_foyer_light: 50 }
const ALL = [...Object.keys(LAMPS), "bedroom_wall_light", "bedroom_downlights", "outside_porch_wall_lights"], BED = { bedroom_wall_light: 100, bedroom_downlights: 26 }
const V = {
  home: { box: [-460, 270, 700, 1366], h: [0, 1.4], az: 0.72, po: 1.05, phone: { box: [-330, 290, 690, 1366], po: 0.9 } },
  rooms: { box: [-285, 270, 300, 940], h: [0, 2.1], az: 0.72, po: 0.98 },
  lounge: { box: [-267, 270, 287, 612], h: [0, 2.2], az: 0.5, po: 1.05 },
  table: { box: [-225, 640, 10, 930], h: [0, 1.95], az: 0.8, po: 1.02 },
  windows: { box: [-285, 285, 95, 880], h: [0, 2.4], az: 1.12, po: 1.1, walls: { 35: 1, 36: 1 } },
  bed: { box: [313, 1007, 700, 1361], h: [0, 2], az: 2.4, po: 1.0 },
  bedWindow: { box: [313, 1007, 725, 1361], h: [0, 2.3], az: -0.85, po: 1.02, walls: { 21: 1 } },
  wash: { box: [-459, 1130, -240, 1366], h: [0, 1.9], az: -2.2, po: 0.95 },
  kitchen: { box: [-235, 1080, 20, 1366], h: [0, 1.95], az: -2.25, po: 0.98 },
  cook: { box: [-262, 1050, 20, 1366], h: [0, 1.95], az: 0.6, po: 0.9 },
  entry: { box: [-270, 590, 440, 1366], h: [0, 1.8], az: 0.35, po: 0.85 },
  long: { box: [-270, 280, 200, 1366], h: [0, 1.9], az: 0.72, po: 0.95 },
  terrace: { box: [-566, 280, -200, 1100], h: [0, 1.6], az: -0.9, po: 1.05 },
  rain: { box: [-566, 280, -200, 1100], h: [0, 3.4], az: -0.9, po: 1.08 },
  terraceDoor: { box: [-560, 560, -200, 980], h: [0, 2.6], az: -1.15, po: 1.15, walls: { 35: 1, 36: 1 } },
  porch: { box: [290, 420, 480, 760], h: [0, 2.6], az: 1.95, po: 1.22, walls: { 0: 1, 1: 1, 2: 1, 14: 1, 15: 1 } },
}
const LIVING = ["living_back_window_1", "living_back_window_2", "living_front_window"], BEDW = ["bedroom_window_1"]

export function makePlays() {
  return {
    lighting: { lights: [...ALL, "living_room_tv_light_strip"], steps: [
      { // sunset: the lamps answer the light going outside, one after another
        dur: 6.4, pre: { view: V.rooms, sun: 5, time: "7:30 pm" },
        set(s) { s.fx.stand("you", [-60, 528], N, { sit: 0.44, book: 1 }) },
        go(s) {
          s.at(0.2, () => { s.sunTo(-9, 3.6); s.time("8:30 pm", 3.6) })
          s.at(1.5, () => { s.on("living_room_lamp", 85); s.tag("a", [-240, 296, 1.5], { text: "On at sunset", side: [0.6, -1.3] }) })
          s.at(2.0, () => s.on("living_room_tv_light_strip", 45)); s.at(2.4, () => s.on("kitchen_pendant", 75)); s.at(2.8, () => s.on("dining_room_downlights", 60)); s.at(3.2, () => s.on("kitchen_downlights", 70)); s.at(3.6, () => s.on("hallway_entry_light", 55)); s.at(4, () => s.on("living_room_downlights", 45))
        } },
      { // dinner: the table comes up, everything around it goes down, and the numbers say by how much
        dur: 6, pre: { view: V.table, sun: NIGHT, on: LAMPS },
        set(s) { s.fx.stand("you", [-186, 768], E, { sit: 0.46 }); s.fx.stand("two", [-56, 725], W, { sit: 0.46 }); s.fx.stand("kid", [-58, 815], W, { sit: 0.52 }) },
        go(s) {
          s.at(0.3, () => { s.tag("t", [-115, 770, 1.8], { lead: "Table", num: [75, 75], unit: "%", side: [0, -1.4] }); s.tag("k", [-128, 1080, 1.6], { lead: "Kitchen", num: [75, 75], unit: "%", tone: "cream", side: [0, -1.4] }) })
          s.at(1.3, () => { s.on("kitchen_pendant", 100, { dur: 1.8 }); s.on("dining_room_downlights", 22, { dur: 1.8 }); s.on("kitchen_downlights", 12, { dur: 1.8 }); s.on("living_room_downlights", 8, { dur: 1.8 }); s.on("living_room_lamp", 30, { dur: 1.8 }); s.on("hallway_entry_light", 15, { dur: 1.8 }); s.on("hallway_foyer_light", 10, { dur: 1.8 }); s.tag("t", [-115, 770, 1.8], { num: [75, 100], dur: 1.8 }); s.tag("k", [-128, 1080, 1.6], { num: [75, 12], dur: 1.8 }) })
        } },
      { // movie: ceiling off, lamp low, colour behind the screen, then the screen itself
        dur: 6, pre: { view: V.lounge, sun: NIGHT, on: { living_room_lamp: 85, living_room_downlights: 75, dining_room_downlights: 40 } },
        set(s) { s.fx.stand("you", [-100, 528], N, { sit: 0.44 }); s.fx.stand("two", [-28, 528], N, { sit: 0.44 }) },
        go(s) {
          s.at(0.3, () => s.tag("c", [10, 440, 2.1], { lead: "Ceiling", num: [75, 75], unit: "%", tone: "cream", side: [0.4, -1.2] }))
          s.at(1.1, () => { s.off("living_room_downlights", 1.5); s.off("dining_room_downlights", 1.5); s.on("living_room_lamp", 14, { dur: 1.5 }); s.tag("c", [10, 440, 2.1], { num: [75, 0], dur: 1.5 }) })
          s.at(1.9, () => s.on("living_room_tv_light_strip", 90, { rgb: PURPLE, dur: 1 })); s.at(2.6, () => { s.untag("c"); s.screen(1); s.tag("tv", [-52, 285, 1.95], { text: "Movie night", sub: "one tap", side: [0, -1.3] }) })
        } },
      { // goodnight: walk to bed and the house goes dark behind you
        dur: 7, pre: { view: V.home, sun: NIGHT, on: { ...LAMPS, ...BED, outside_porch_wall_lights: 80 }, open: ["bedroom_door"] },
        set(s) { s.fx.stand("you", [90, 430], S) },
        go(s) {
          s.at(0.5, () => {
            const w = s.fx.walk("you", [[90, 430], [155, 560], [90, 690], [66, 860], [70, 1030], [210, 1053], [330, 1054], [410, 1085], [430, 1190]], { speed: 2.5 }), f = (n, p, d = 0.35, v = 0) => s.at(0.5 + w.at(p) + d, () => s.on(n, v, { dur: 0.7 }))
            f("living_room_downlights", [120, 500], 0); f("living_room_lamp", [155, 560], 0); f("outside_porch_wall_lights", [90, 690], 0); f("kitchen_pendant", [66, 800], 0); f("dining_room_downlights", [66, 860]); f("kitchen_downlights", [66, 940]); f("hallway_entry_light", [70, 1000]); f("hallway_foyer_light", [330, 1054], 0.3)
          })
          s.at(5.1, () => s.tag("b", [506, 1240, 1.3], { text: "Goodnight", sub: "all the rest is off", tone: "ok", icon: "tick", side: [0, -1.6] }))
        } },
    ] },

    climate: { lights: ["bedroom_wall_light", "bedroom_downlights", "hallway_foyer_light"], steps: [
      { // the house is hot, it hears you are on your way, and it is cool when the door opens
        dur: 7.8, pre: { view: V.rooms, sun: 38 },
        set(s) { s.fx.air.warm("living", 0.5, 0.3); s.fx.air.warm("dining", 0.5, 0.3) },
        go(s) {
          s.at(0.1, () => s.tag("t", [10, 440, 1.5], { big: 1, num: [29, 29], unit: "°", sub: "Living room", side: [-1.2, -1.1] }))
          s.at(0.8, () => s.note("Home in 15 minutes. Aircon on."))
          s.at(1.6, () => { s.fx.air.cool("living", 3); s.tag("t", [10, 440, 1.5], { num: [29, 22], dur: 3.1, tone: "cool" }) }); s.at(1.9, () => s.fx.air.cool("dining", 3))
          s.at(4.5, () => { s.note(null); s.open("front_door") })
          s.at(5.1, () => { s.fx.walk("you", [[400, 673], [290, 673], [215, 650], [200, 570]], { speed: 1.75 }) }); s.at(6.3, () => s.open("front_door", 0))
        } },
      { // the bedroom first, then you
        dur: 7, pre: { view: V.bed, sun: NIGHT, on: { bedroom_wall_light: 100, bedroom_downlights: 14 }, time: "9:30 pm" },
        set(s) { s.fx.air.warm("bedroom", 0.45, 0.3) },
        go(s) {
          s.at(0.1, () => s.tag("t", [540, 1180, 1.2], { big: 1, num: [26, 26], unit: "°", sub: "Bedroom", side: [0, -1.1] }))
          s.at(1, () => { s.fx.air.cool("bedroom", 2.8); s.time("10:00 pm", 3); s.tag("t", [540, 1180, 1.2], { num: [26, 20], dur: 3, tone: "cool" }) })
          s.at(3.8, () => { s.open("bedroom_door"); s.on("hallway_foyer_light", 40) }); s.at(4.3, () => s.fx.walk("you", [[240, 1054], [330, 1054], [410, 1085], [430, 1200]], { speed: 1.7 }))
        } },
      { // open the window and the aircon waits; close it and it carries on
        dur: 7, pre: { view: V.bedWindow, sun: 38 },
        set(s) { s.fx.air.cold("bedroom"); s.fx.stand("you", [658, 1130], E) },
        go(s) {
          s.at(0.1, () => s.tag("ac", [506, 1150, 2.35], { text: "Aircon on", tone: "cool", side: [0, -1.4] }))
          s.at(1, () => s.open("bedroom_window_1")); s.at(1.4, () => s.to(s.fx.breeze, "v", 1, 0.6)); s.at(1.5, () => s.tag("w", [700, 1179, 1.4], { text: "Window open", tone: "red", side: [0.2, -1.5] }))
          s.at(2.2, () => { s.fx.air.off("bedroom", 0.9); s.tag("ac", [506, 1150, 2.35], { text: "Aircon waiting", tone: "cream" }) })
          s.at(4.4, () => { s.to(s.fx.breeze, "v", 0, 0.5); s.open("bedroom_window_1", 0); s.tag("w", [700, 1179, 1.4], { text: "Closed", tone: "ok", icon: "tick" }) }); s.at(5.2, () => { s.fx.air.cool("bedroom", 1.8); s.tag("ac", [506, 1150, 2.35], { text: "Back on", tone: "cool" }) })
        } },
      { // the last person walks out and the cooling stops, room by room
        dur: 6.6, pre: { view: V.home, sun: 38 },
        set(s) { for (const r of ["living", "dining", "bedroom"]) s.fx.air.cold(r); s.fx.stand("you", [90, 440], S) },
        go(s) {
          s.at(0.4, () => s.fx.walk("you", [[90, 440], [160, 570], [200, 665], [300, 673], [420, 673], [560, 690]], { speed: 2 }))
          s.at(1.2, () => s.open("front_door")); s.at(3, () => { s.open("front_door", 0); s.fx.leave("you", 0.5) })
          s.at(3.3, () => s.fx.air.off("living", 0.8)); s.at(3.6, () => s.fx.air.off("dining", 0.8)); s.at(3.9, () => s.fx.air.off("bedroom", 0.8)); s.at(3.7, () => s.tag("o", [10, 440, 1.2], { text: "Nobody home", sub: "aircon off", tone: "ok", icon: "tick", side: [0, -1.7] }))
        } },
    ] },

    voice: { lights: ["living_room_lamp", "living_room_downlights", "dining_room_downlights", ...ALL], steps: [
      { // said, heard, done
        dur: 6, pre: { view: V.lounge, sun: NIGHT, on: { living_room_lamp: 85, living_room_downlights: 80, dining_room_downlights: 40 }, speaker: 1 },
        set(s) { s.fx.stand("you", [66, 528], N, { sit: 0.44 }) },
        go(s) {
          s.at(0.3, () => s.say([66, 528, 1.35], "Alexa, dim the lights.", 1))
          s.at(1.4, () => { s.fx.ring(1); s.fx.ping([-150, 300, 0.95], { n: 3, r: 1.5, color: 0x39c6ff }) })
          s.at(2.3, () => { s.on("living_room_downlights", 16, { dur: 1.6 }); s.on("living_room_lamp", 34, { dur: 1.6 }); s.off("dining_room_downlights", 1.6); s.tag("l", [-240, 296, 1.4], { lead: "Lights", num: [80, 16], unit: "%", dur: 1.6, side: [0.6, -1.3] }) })
          s.at(3.6, () => s.fx.ring(0, 0.6)); s.at(4.4, () => s.say(null))
        } },
      { dur: 6.6, pre: { view: V.windows, sun: 13, sunIn: 1, speaker: 1 },
        set(s) { s.fx.stand("you", [150, 480], W) },
        go(s) {
          s.at(0.3, () => s.say([150, 480, 1.95], "Hey Google, close the blinds.", 1.1))
          s.at(1.5, () => { s.fx.ring(1); s.fx.ping([-150, 300, 0.95], { n: 3, r: 1.5, color: 0x39c6ff }) })
          s.at(2.4, () => { s.fx.blind(1, 2.6, LIVING); s.sunTo(2.6, 2.8) }); s.at(3.4, () => { s.fx.ring(0, 0.6); s.say(null) }); s.at(4.3, () => { s.on("living_room_lamp", 70); s.on("dining_room_downlights", 45) })
        } },
      { // one word for the whole home
        dur: 6.8, pre: { view: V.home, sun: NIGHT, on: { ...LAMPS, ...BED, outside_porch_wall_lights: 80 }, open: ["bedroom_door"] },
        set(s) { s.fx.stand("you", [205, 1053], W) },
        go(s) {
          s.at(0.3, () => s.say([205, 1053, 1.95], "Alexa, goodnight.", 0.9, { left: 1 }))
          s.at(1.4, () => { s.speaker(2.5); s.fx.ping([101, 775, 1.1], { n: 3, r: 1.6, color: 0x39c6ff }) })
          ;["living_room_lamp", "living_room_downlights", "kitchen_pendant", "dining_room_downlights", "kitchen_downlights", "outside_porch_wall_lights", "hallway_entry_light"].forEach((n, i) => s.at(2.3 + i * 0.22, () => s.off(n, 0.6)))
          s.at(3.4, () => { s.speaker(0, 0.6); s.say(null) }); s.at(3.8, () => s.fx.walk("you", [[205, 1053], [330, 1054], [410, 1085], [430, 1190]], { speed: 1.7 }))
          s.at(4.2, () => s.tag("d", [290, 673, 1.5], { text: "Alarm on", icon: "shield", tone: "ok", side: [0.4, -1.3] })); s.at(5.2, () => s.on("hallway_foyer_light", 0, { dur: 0.8 }))
        } },
    ] },

    appliances: { lights: ["kitchen_downlights", "kitchen_pendant"], steps: [
      { // the drum turns, the ring closes, the phone tells you, and you go and get it
        dur: 7.4, pre: { view: V.wash, sun: 34 },
        set(s) { s.fx.drum("washer", 1, 0.2) },
        go(s) {
          s.at(0.1, () => s.tag("w", [-345, 1333, 0.62], { lead: "Washing", num: [4, 0], unit: " min", dur: 2.8, ring: 2.8, from: 0.8, to: 1, side: [0.8, -1.5] }))
          s.at(3, () => { s.fx.drumDone("washer"); s.tag("w", [-345, 1333, 0.62], { lead: null, num: null, text: "Done", ring: null, icon: "tick", tone: "ok" }) })
          s.at(3.4, () => s.note("The washing is done.")); s.at(4.4, () => s.open("laundry_door")); s.at(5, () => s.fx.walk("you", [[-322, 1040], [-322, 1158], [-336, 1222]], { speed: 1.5 }))
        } },
      { dur: 6.2, pre: { view: V.kitchen, sun: NIGHT, on: { kitchen_downlights: 45, kitchen_pendant: 30 } },
        go(s) {
          s.at(0.1, () => { s.lit("ind_dishwasher"); s.tag("d", [-60, 1300, 0.6], { lead: "Dishes", num: [27, 0], unit: " min", dur: 2.8, ring: 2.8, from: 0.55, to: 1, side: [-0.9, -1.8] }) })
          s.at(3, () => { s.lit("ind_dishwasher", 0); s.tag("d", [-60, 1300, 0.6], { lead: null, num: null, text: "Done", ring: null, icon: "tick", tone: "ok" }) }); s.at(3.4, () => s.note("The dishes are done."))
        } },
      { // left open, noticed, and closed
        dur: 7.4, pre: { view: V.kitchen, sun: 30 },
        go(s) {
          s.at(0.3, () => s.to(s.fx.cold, "v", 1, 0.9, "io")); s.at(1, () => s.tag("f", [-62, 1218, 1.75], { lead: "Open", num: [0, 2], unit: " min", dur: 1.8, side: [0.6, -1.3] }))
          s.at(2.9, () => { s.tag("f", [-62, 1218, 1.75], { num: [2, 2], tone: "red" }); s.note("The fridge door is still open.") })
          s.at(3.9, () => s.fx.walk("you", [[-85, 890], [-80, 1010], [-82, 1120], [-112, 1200]], { speed: 1.9 })); s.at(5.6, () => { s.to(s.fx.cold, "v", 0, 0.7, "io") }); s.at(6.1, () => { s.note(null); s.tag("f", [-62, 1218, 1.75], { lead: null, num: null, text: "Closed", icon: "tick", tone: "ok" }) })
        } },
    ] },

    sensors: { lights: [...ALL, "living_room_tv_light_strip"], steps: [
      { // hands full: each light comes on a step ahead
        dur: 7, pre: { view: V.entry, sun: NIGHT, on: { outside_porch_wall_lights: 80 } },
        go(s) {
          s.at(0.2, () => s.open("front_door"))
          s.at(0.7, () => {
            const w = s.fx.walk("you", [[410, 673], [290, 673], [180, 672], [70, 690], [5, 770], [-22, 868], [-84, 925], [-82, 1070], [-98, 1160], [-135, 1210]], { speed: 1.95, carry: 1 }), f = (p, fn) => s.at(0.7 + w.at(p), fn)
            f([250, 673], () => { s.on("hallway_entry_light", 75); s.fx.ping([150, 672, 0.1], { n: 2, r: 1.5 }); s.tag("m", [150, 670, 2.2], { text: "Motion sensor", side: [0, -1.3] }) }); f([130, 675], () => s.open("front_door", 0))
            f([60, 700], () => { s.on("dining_room_downlights", 65); s.on("kitchen_pendant", 70); s.fx.ping([-115, 765, 0.1], { n: 2, r: 1.5 }) })
            f([-15, 830], () => { s.untag("m"); s.on("kitchen_downlights", 85); s.fx.ping([-125, 1010, 0.1], { n: 2, r: 1.5 }); s.tag("k", [-128, 1146, 1.9], { text: "Already on", side: [0, -1.4] }) })
          })
        } },
      { // sitting still is not the same as gone
        dur: 8, pre: { view: V.lounge, sun: NIGHT, on: { living_room_lamp: 85, living_room_downlights: 40 }, time: "8:00 pm" },
        set(s) { s.fx.stand("you", [-196, 440], E, { sit: 0.44, book: 1 }) },
        go(s) {
          s.at(0.2, () => { s.fx.ping([-196, 440, 0.5], { n: 3, r: 1, gap: 1, dur: 1.4, color: 0x62d394 }); s.tag("p", [-196, 440, 1.4], { text: "Still here", sub: "lights stay on", tone: "ok", side: [0.8, -1.2] }) }); s.at(0.5, () => s.time("9:20 pm", 2.6))
          s.at(3.5, () => { s.untag("p"); s.fx.walk("you", [[-140, 440], [60, 440], [155, 540], [110, 680], [66, 860]], { speed: 2.3 }) })
          s.at(5.9, () => { s.off("living_room_lamp", 0.9); s.off("living_room_downlights", 0.9); s.fx.leave("you", 0.5) }); s.at(6.1, () => s.tag("o", [10, 440, 0.6], { text: "Room empty", sub: "lights off", tone: "cream", side: [0, -1.7] }))
        } },
      { // the forecast and an open door are only a problem together
        dur: 7.2, pre: { view: V.terraceDoor, sun: 9, on: { dining_room_downlights: 60, kitchen_pendant: 75, living_room_lamp: 70 }, open: ["living_back_window_2"] },
        set(s) { Object.assign(s.fx.storm, s.narrow() ? { x: -500, y: 610, h: 3.0, k: 0.55 } : { x: -500, y: 520, h: 3.0, k: 0.75 }) },
        go(s) {
          s.at(0.2, () => s.tag("d", [-271, 758, 1.9], { text: "Door open", tone: "red", side: [0.8, -1.3] })); s.at(0.5, () => s.to(s.fx.storm, "cloud", 1, 1.4)); s.at(1.5, () => s.note("Rain is coming and the terrace door is open."))
          s.at(3, () => s.fx.stand("you", [-240, 700], W)); s.at(3.6, () => s.open("living_back_window_2", 0)); s.at(4.2, () => { s.tag("d", [-271, 758, 1.9], { text: "Closed", tone: "ok", icon: "tick" }); s.note(null) }); s.at(4.4, () => s.to(s.fx.storm, "v", 1, 0.8))
        } },
      { // a puddle nobody would have seen until morning
        dur: 6.4, pre: { view: V.wash, sun: NIGHT, time: "2:10 am" },
        set(s) { s.fx.leak.ready([-352, 1322, 0.35], [-398, 1268]) },
        go(s) {
          s.at(0.3, () => s.fx.leak.run(0.92, 3.2)); s.at(1.7, () => { s.fx.leak.seen(); s.fx.ping([-398, 1268, 0.1], { n: 3, r: 0.8, color: 0xff5a4d }); s.tag("l", [-398, 1268, 0.1], { text: "Leak sensor", tone: "red", side: [-0.6, -2.4] }) })
          s.at(2.5, () => s.note("Water under the washing machine."))
        } },
    ] },

    blinds: { lights: ["living_room_lamp", "living_room_downlights", "dining_room_downlights", "kitchen_pendant"], steps: [
      { dur: 6, pre: { view: V.bedWindow, sun: -3, blinds: 1, time: "6:50 am" },
        go(s) {
          s.at(0.2, () => s.time("7:00 am", 1)); s.at(1.2, () => { s.sunTo(17, 2.8); s.fx.blind(0, 2.8, BEDW); s.fx.sunIn(1, 1.8, 0xffc77d, BEDW); s.tag("b", [700, 1179, 2.2], { text: "Opening", sub: "with your alarm", side: [-0.4, -1] }) })
        } },
      { // the sun is on the screen; the blinds come down just far enough
        dur: 6.4, pre: { view: V.windows, sun: 30, sunIn: 1, tv: 1, glare: 1, time: "3:00 pm" },
        set(s) { s.fx.sunIn(1, 0.3, 0xffe2b0, LIVING); s.fx.stand("you", [-100, 528], N, { sit: 0.44 }); s.fx.stand("two", [-28, 528], N, { sit: 0.44 }) },
        go(s) {
          s.at(0.2, () => s.tag("g", [-52, 286, 1.88], { text: "Glare", tone: "red", side: [0, -1.4] }))
          s.at(1.5, () => { s.fx.blind(0.7, 2.4, LIVING); s.to(s.fx.glare, "v", 0, 2.2, "io"); s.tag("b", [-262, 418, 1.7], { lead: "Blinds", num: [0, 70], unit: "%", dur: 2.4, tone: "cream", side: [-0.4, -1.5] }) }); s.at(3.9, () => s.tag("g", [-52, 286, 1.88], { text: "Clear to watch", tone: "ok", icon: "tick" }))
        } },
      { dur: 6.6, pre: { view: V.windows, sun: 6, sunIn: 0.8, time: "7:45 pm" },
        set(s) { s.fx.sunIn(0.8, 0.3, 0xffa04a, LIVING); s.fx.stand("you", [-60, 528], N, { sit: 0.44, book: 1 }) },
        go(s) {
          s.at(0.2, () => { s.sunTo(NIGHT, 3); s.time("8:15 pm", 3); s.fx.sunIn(0, 2) }); s.at(1.5, () => s.on("living_room_lamp", 85)); s.at(1.9, () => s.on("kitchen_pendant", 75)); s.at(2.2, () => { s.on("living_room_downlights", 50); s.on("dining_room_downlights", 50) })
          s.at(2.5, () => s.fx.blind(1, 2.6, LIVING)); s.at(4.9, () => s.tag("b", [-262, 418, 1.5], { text: "Closed for the night", tone: "ok", icon: "tick", side: [0, -1.8] }))
        } },
    ] },

    audio: { lights: ["bedroom_downlights", "kitchen_downlights", "kitchen_pendant", "dining_room_downlights", "living_room_lamp", "living_room_downlights", "bedroom_wall_light"], steps: [
      { dur: 5.8, pre: { view: V.cook, sun: 9, on: { kitchen_downlights: 45 }, time: "7:15 am" },
        set(s) { s.fx.stand("you", [-130, 1235], S) },
        go(s) { s.at(0.4, () => { s.fx.music("kitchen", 1); s.tag("k", [-20, 1313, 1.18], { text: "Kitchen", sub: "morning radio", eq: 1, side: [0.9, -1.5] }) }) } },
      { // the music goes where you go
        dur: 7, pre: { view: V.long, sun: NIGHT, on: { kitchen_downlights: 60, kitchen_pendant: 65, living_room_lamp: 85, living_room_downlights: 30 } },
        set(s) { s.fx.stand("you", [-84, 1040], N); s.fx.music("kitchen", 1, 0) },
        go(s) {
          s.at(0.1, () => s.tag("y", [0, 0, 0], { text: "Kitchen", eq: 1, follow: () => s.fx.whereIs("you", 1.95), side: [0, -1.2] }))
          s.at(1.2, () => { const w = s.fx.walk("you", [[-84, 1040], [-84, 925], [-20, 868], [10, 720], [150, 600], [150, 480], [40, 410]], { speed: 1.9 }); s.at(1.2 + w.at([0, 780]), () => { s.fx.music("kitchen", 0, 1.2); s.fx.music("living", 1, 1.2); s.tag("y", [0, 0, 0], { text: "Lounge" }) }) })
        } },
      { // one song, every room, and somebody dancing
        dur: 6.4, pre: { view: V.home, sun: NIGHT, on: { living_room_lamp: 85, living_room_downlights: 45, kitchen_downlights: 55, kitchen_pendant: 80, dining_room_downlights: 45, ...BED } },
        set(s) { s.fx.stand("you", [40, 420], S, { dance: 1 }); s.fx.stand("two", [140, 400], W, { dance: 1 }); s.fx.stand("kid", [90, 345], S, { dance: 1 }); s.fx.music("living", 1) },
        go(s) { ["dining", "kitchen", "office", "bathroom", "bedroom"].forEach((r, i) => s.at(0.7 + i * 0.36, () => s.fx.music(r, 1))); s.at(1.6, () => s.tag("a", [60, 700, 1.9], { text: "Every room", sub: "same song", eq: 1, side: [0, -1.6] })) } },
    ] },

    replay: { lights: [...ALL, "living_room_tv_light_strip"], steps: [
      { dur: 7, pre: { view: V.home, sun: -6, on: { bedroom_wall_light: 100, bedroom_downlights: 12 }, open: ["bedroom_door"], time: "6:00 am" },
        set(s) { s.fx.stand("you", [430, 1180], N) },
        go(s) {
          s.at(0.1, () => { s.time("6:30 am", 1.4); s.sunTo(-2.2, 3) })
          s.at(0.9, () => { const w = s.fx.walk("you", [[430, 1180], [410, 1085], [330, 1054], [210, 1053], [70, 1030], [60, 880], [-15, 858], [-84, 930], [-90, 1040]], { speed: 2.7 }); s.fx.trail("you"); s.at(0.9 + w.at([210, 1053]), () => s.on("hallway_foyer_light", 45)); s.at(0.9 + w.at([20, 860]), () => { s.on("kitchen_downlights", 85); s.tag("k", [-128, 1146, 1.9], { text: "Kitchen lights on", sub: "6:30 am", tone: "cream", side: [0, -1.5] }) }) })
        } },
      { dur: 6.6, pre: { view: V.home, sun: 26, time: "8:00 am" },
        set(s) { s.fx.stand("you", [90, 640], E); s.fx.stand("two", [20, 690], E); s.fx.stand("kid", [40, 610], E) },
        go(s) {
          s.at(0.1, () => s.time("8:20 am", 1)); s.at(0.4, () => s.open("front_door")); const out = [[200, 668], [300, 673], [420, 673], [590, 700]]
          s.at(0.7, () => { s.fx.walk("you", [[90, 640], ...out], { speed: 2 }); s.fx.trail("you") }); s.at(1.1, () => s.fx.walk("kid", [[40, 610], ...out], { speed: 2.1 })); s.at(1.6, () => s.fx.walk("two", [[20, 690], ...out], { speed: 2.2 }))
          s.at(4, () => { s.open("front_door", 0); for (const p of ["you", "two", "kid"]) s.fx.leave(p, 0.4); s.to(s.fx.fence, "v", 1, 0.3); s.to(s.fx.fence, "dr", 1, 1.6, "io"); s.tag("a", [290, 673, 1.6], { text: "Everyone out", sub: "alarm on", tone: "cream", icon: "shield", side: [0, -1.5] }) })
        } },
      { dur: 6.4, pre: { view: V.home, sun: 9, time: "5:20 pm" },
        go(s) {
          s.at(0.1, () => { s.time("5:40 pm", 1); s.sunTo(3, 3) }); s.at(0.7, () => s.open("front_door"))
          s.at(1.1, () => { const w = s.fx.walk("kid", [[590, 700], [420, 673], [300, 673], [190, 662], [140, 560], [60, 420]], { speed: 2.1 }); s.fx.trail("kid"); s.at(1.1 + w.at([260, 673]), () => { s.on("hallway_entry_light", 70); s.tag("h", [0, 0, 0], { text: "Home from school", sub: "5:40 pm", follow: () => s.fx.whereIs("kid", 2), tone: "cream", side: [0, -1.3] }) }); s.at(1.1 + w.at([160, 600]), () => { s.on("living_room_lamp", 85); s.open("front_door", 0) }) })
        } },
      { dur: 5.8, pre: { view: V.home, sun: NIGHT, on: { ...LAMPS }, time: "8:00 pm" },
        set(s) { s.fx.stand("you", [-100, 528], N, { sit: 0.44 }); s.fx.stand("two", [-28, 528], N, { sit: 0.44 }); s.fx.stand("kid", [40, 528], N, { sit: 0.44 }) },
        go(s) {
          s.at(0.1, () => s.time("8:25 pm", 1)); s.at(1, () => { for (const n of ["living_room_downlights", "dining_room_downlights", "kitchen_pendant", "kitchen_downlights", "hallway_entry_light"]) s.off(n, 1.2); s.on("living_room_lamp", 16, { dur: 1.2 }); s.on("living_room_tv_light_strip", 90, { rgb: PURPLE, dur: 1.2 }) })
          s.at(1.8, () => { s.screen(1); s.tag("m", [-52, 285, 1.9], { text: "Movie night", sub: "8:25 pm", tone: "cream", side: [0, -1.4] }) })
        } },
      { dur: 6.6, pre: { view: V.home, sun: NIGHT, on: { living_room_lamp: 60, kitchen_pendant: 50, hallway_entry_light: 50, hallway_foyer_light: 50, ...BED, outside_porch_wall_lights: 80 }, open: ["bedroom_door"], time: "10:00 pm" },
        set(s) { s.fx.stand("you", [130, 620], S) },
        go(s) {
          s.at(0.1, () => s.time("10:30 pm", 1.2)); s.at(0.8, () => { s.fx.walk("you", [[130, 620], [70, 740], [66, 900], [80, 1035], [210, 1053], [330, 1054], [415, 1090], [430, 1190]], { speed: 2.6 }); s.fx.trail("you") })
          ;["living_room_lamp", "kitchen_pendant", "outside_porch_wall_lights", "hallway_entry_light"].forEach((n, i) => s.at(1.2 + i * 0.4, () => s.off(n, 0.7))); s.at(4, () => { s.off("hallway_foyer_light", 0.8); s.off("bedroom_downlights", 0.8); s.on("bedroom_wall_light", 40); s.tag("g", [506, 1240, 1.3], { text: "Lights off", sub: "alarm on", tone: "cream", icon: "shield", side: [0, -1.6] }) })
        } },
    ] },

    energy: { lights: ["bedroom_wall_light", "living_room_lamp", "living_room_downlights", "kitchen_downlights"], steps: [
      { // what the home is using, counted up one thing at a time
        dur: 8, pre: { view: V.home, sun: NIGHT, on: { living_room_lamp: 75, living_room_downlights: 22, kitchen_downlights: 28 }, board: 1 },
        set(s) { s.fx.air.cold("living"); s.fx.drum("washer", 1, 0.3) },
        go(s) {
          const A = "#ff7a2b", B = "#6fbdff", C = "#ffd08a", D = "#62d394", R = [[243, 278, 1.1], [243, 278, 0.03]]
          s.at(0.2, () => s.meter([[0, A], [0, B], [0, C], [0, D]], 0))
          s.at(0.7, () => { s.fx.wire("ac", [...R, [243, 440, 0.03], [20, 440, 0.03]], { color: A, r: 0.045 }); s.meter([[820, A], [0, B], [0, C], [0, D]], 0.9); s.tag("ac", [10, 440, 0.5], { lead: "Aircon", num: [0, 820], unit: " W", dur: 0.9, side: [0, -1.8] }) })
          s.at(1.9, () => { s.fx.wire("wm", [...R, [243, 628, 0.03], [5, 628, 0.03], [5, 895, 0.03], [-88, 895, 0.03], [-88, 1060, 0.03], [-320, 1060, 0.03], [-320, 1240, 0.03], [-345, 1300, 0.3]], { color: B, draw: 1, r: 0.045 }); s.meter([[820, A], [410, B], [0, C], [0, D]], 0.9); s.tag("wm", [-345, 1333, 0.9], { lead: "Washer", num: [0, 410], unit: " W", dur: 0.9, tone: "cool", side: [0, -1.8] }) })
          s.at(3.1, () => { s.fx.wire("fr", [...R, [243, 640, 0.03], [14, 640, 0.03], [14, 886, 0.03], [-78, 886, 0.03], [-78, 1194, 0.03], [-46, 1194, 0.4]], { color: C, draw: 0.9, r: 0.045 }); s.meter([[820, A], [410, B], [112, C], [0, D]], 0.7); s.tag("fr", [-41, 1194, 1.85], { lead: "Fridge", num: [0, 112], unit: " W", dur: 0.7, tone: "#ffd08a", side: [0, -1.4] }) })
          s.at(4.1, () => { s.fx.wire("of", [...R, [243, 670, 0.03], [66, 670, 0.03], [66, 1053, 0.03], [253, 1053, 0.03], [253, 970, 0.03], [320, 970, 0.4]], { color: D, draw: 0.9, r: 0.045 }); s.meter([[820, A], [410, B], [112, C], [58, D]], 0.6); s.tag("of", [380, 976, 0.9], { lead: "Office", num: [0, 58], unit: " W", dur: 0.6, tone: "ok", side: [0.4, -1.6] }) })
        } },
      { // and at night, when it should be next to nothing
        dur: 6.4, pre: { view: V.home, sun: NIGHT, on: { bedroom_wall_light: 25, living_room_lamp: 60 }, tv: 1, board: 1, time: "10:45 pm" },
        set(s) { const R = [[243, 278, 1.1], [243, 278, 0.03]]; s.fx.wire("tv", [...R, [60, 278, 0.03], [30, 285, 0.5]], { color: "#ff7a2b" }); s.fx.wire("fr", [...R, [243, 640, 0.03], [14, 640, 0.03], [14, 886, 0.03], [-78, 886, 0.03], [-78, 1194, 0.03], [-46, 1194, 0.4]], { color: "#ffd08a" }) },
        go(s) {
          const A = "#ff7a2b", C = "#ffd08a", D = "#62d394"
          s.at(0.1, () => { s.meter([[190, A], [110, C], [160, D]], 0.6); s.time("11:00 pm", 1.4) }); s.at(0.5, () => s.tag("fr", [-41, 1194, 1.85], { lead: "Fridge", num: [110, 110], unit: " W", tone: "#ffd08a", side: [0, -1.4] }))
          s.at(1.6, () => { s.screen(0); s.off("living_room_lamp"); s.fx.wire("tv", [], { on: 0 }); s.meter([[0, A], [110, C], [30, D]], 1.6); s.tag("tv", [-52, 285, 1.7], { text: "TV off", tone: "ok", icon: "tick", side: [0, -1.5] }) })
        } },
    ] },

    power: { lights: ["living_room_lamp", "bedroom_wall_light"], steps: [
      { dur: 6, pre: { view: V.lounge, sun: NIGHT, on: { living_room_lamp: 90 }, tv: 1 },
        set(s) { s.fx.stand("you", [-60, 528], N, { sit: 0.44 }); s.fx.plug("tv", [70, 274, 0.36], 0); s.fx.plug("lamp", [-182, 274, 0.36], 0) },
        go(s) {
          s.at(0.5, () => { s.fx.wire("ptv", [[70, 280, 0.36], [70, 280, 0.95], [-10, 280, 0.95], [-10, 280, 1.02]], { color: "#ff7a2b", gap: 0.4, r: 0.018 }); s.tag("tv", [70, 276, 0.36], { lead: "TV", num: [0, 95], unit: " W", dur: 1.3, side: [1, -0.6] }) })
          s.at(1.3, () => { s.fx.wire("pl", [[-182, 280, 0.36], [-182, 284, 0.05], [-232, 292, 0.05], [-240, 296, 0.5]], { color: "#ffd08a", gap: 0.4, r: 0.018 }); s.tag("lamp", [-240, 296, 1.35], { lead: "Floor lamp", num: [0, 9], unit: " W", dur: 1, tone: "#ffd08a", side: [0.6, -1.3] }) })
        } },
      { // the last few watts, gone at the power point
        dur: 6.2, pre: { view: V.lounge, sun: NIGHT, on: { living_room_lamp: 90 }, tv: 1, time: "10:45 pm" },
        set(s) { s.fx.plug("tv", [70, 274, 0.36], 0).on = 1; s.fx.plug("lamp", [-182, 274, 0.36], 0).on = 1 },
        go(s) {
          s.at(0.1, () => s.time("11:00 pm", 1.2)); s.at(0.8, () => { s.screen(0); s.tag("tv", [70, 276, 0.36], { lead: "TV standby", num: [95, 8], unit: " W", dur: 0.7, tone: "red", side: [1, -0.6] }) })
          s.at(2.4, () => { s.to(s.fx.plug("tv", [70, 274, 0.36], 0), "on", 0, 0.5); s.tag("tv", [70, 276, 0.36], { num: [8, 0], dur: 0.7, tone: "ok" }) }); s.at(3.1, () => { s.to(s.fx.plug("lamp", [-182, 274, 0.36], 0), "on", 0, 0.5); s.off("living_room_lamp"); s.on("hallway_entry_light", 0) })
        } },
    ] },

    garden: { lights: ["outside_back_floodlight_large", "outside_back_floodlight_small", "living_room_lamp", "living_room_downlights", "dining_room_downlights", "kitchen_pendant"], steps: [
      { dur: 7, pre: { view: V.terrace, sun: -8, sprinklers: 1, time: "5:00 am" },
        go(s) {
          s.at(0.4, () => { s.to(s.fx.wet, "v", 1, 0.6); s.tag("w", [-553, 653, 0.9], { lead: "Watering", num: [10, 0], unit: " min", dur: 4, ring: 4, tone: "cool", side: [0.4, -1.6] }); s.time("5:10 am", 4, "line"); s.sunTo(-1.8, 5.4) })
          s.at(4.6, () => { s.to(s.fx.wet, "v", 0, 0.6); s.tag("w", [-553, 653, 0.9], { lead: null, num: null, ring: null, text: "Done before sunrise", icon: "tick", tone: "ok" }) })
        } },
      { // the forecast says rain, so the sprinklers stay off
        dur: 6.6, pre: { view: V.terrace, sun: -2, sprinklers: 1, time: "5:00 am" },
        set(s) { Object.assign(s.fx.storm, { x: -535, y: 640, h: 2.1, k: 0.72 }) },
        go(s) {
          s.at(0.2, () => s.to(s.fx.storm, "cloud", 1, 1.6)); s.at(1.2, () => s.tag("f", [-535, 640, 2.4], { text: "Rain today", tone: "cool", icon: "drop", side: [0.6, -1.2] })); s.at(2, () => s.tag("w", [-553, 653, 0.6], { text: "Watering skipped", tone: "ok", icon: "tick", side: [0.3, 1.5] })); s.at(2.6, () => s.to(s.fx.storm, "v", 1, 1))
        } },
      { dur: 6.4, pre: { view: V.terrace, sun: 5, time: "7:45 pm", lanterns: 1 },
        set(s) { s.fx.stand("you", [-400, 560], S); s.fx.stand("two", [-400, 660], N) },
        go(s) {
          s.at(0.2, () => { s.sunTo(NIGHT, 3); s.time("8:15 pm", 3) }); s.fx.lanterns.forEach((l, i) => s.at(1.5 + i * 0.2, () => s.to(l, "v", 1, 0.5, "out"))); s.at(1.9, () => s.tag("l", [-526, 604, 0.55], { text: "On at sunset", side: [0.3, 1.7] })); s.at(2.7, () => s.on("outside_back_floodlight_large", 85)); s.at(3, () => s.on("outside_back_floodlight_small", 85)); s.at(3.5, () => { s.on("living_room_lamp", 80); s.on("dining_room_downlights", 50); s.on("kitchen_pendant", 70) })
        } },
    ] },

    security: { lights: [...ALL, "outside_front_spotlight", "outside_back_floodlight_large", "outside_back_floodlight_small"], steps: [
      { // a ring at the door, a light on it, and a picture on your phone
        dur: 7.6, pre: { view: V.porch, sun: NIGHT, on: { living_room_lamp: 80, living_room_downlights: 60, hallway_entry_light: 55, outside_porch_wall_lights: 70 } },
        go(s) {
          s.at(0.2, () => s.fx.walk("guest", [[590, 705], [490, 684], [396, 640]], { speed: 1.5, carry: 1 })); s.at(1.1, () => s.fx.pool("door", [352, 664], { r: 0.9 })); s.at(1.6, () => s.fx.stand("guest", [396, 640], W, { carry: 1 }))
          s.at(1.9, () => { s.fx.ping([298, 738, 1.25], { n: 3, r: 1, gap: 0.4 }); s.tag("d", [298, 738, 1.25], { text: "Doorbell", side: [-0.8, -1.6] }) })
          s.at(2.9, () => { const c = s.note("Someone is at the front door.", { pic: 1 }); s.snap([298, 716, 1.6], [404, 638, 1.3], 62, 480, 270, c) })
        } },
      { // every door and window is checked, then the line closes around the house
        dur: 7, pre: { view: V.home, sun: 22 },
        set(s) { s.fx.stand("you", [215, 665], E) },
        go(s) {
          s.at(0.1, () => s.open("front_door")); s.at(0.5, () => s.fx.walk("you", [[215, 665], [300, 673], [420, 673], [590, 700]], { speed: 1.9 })); s.at(2.3, () => { s.open("front_door", 0); s.fx.leave("you", 0.5) })
          ;[[290, 673], [289, 442], [-269, 418], [-271, 758], [-131, 1366], [702, 1179]].forEach((p, i) => s.at(2.6 + i * 0.16, () => s.fx.ping([p[0], p[1], 0.9], { r: 0.8, dur: 0.9, color: 0x62d394 })))
          s.at(2.7, () => s.tag("c", [290, 673, 1.5], { text: "All closed", icon: "tick", tone: "ok", side: [0, -1.5] })); s.at(3.7, () => { s.to(s.fx.fence, "v", 1, 0.3); s.to(s.fx.fence, "dr", 1, 1.9, "io") }); s.at(5.3, () => s.tag("c", [290, 673, 1.5], { text: "Alarm on", icon: "shield", tone: "hot" }))
        } },
      { // somebody where nobody should be
        dur: 7.4, pre: { view: V.terrace, sun: NIGHT, on: { bedroom_wall_light: 20 }, time: "1:15 am" },
        go(s) {
          s.at(0.1, () => s.fx.eye("back", [-296, 282, 2.3], [-125, 700], { range: 8.2, half: 0.2 })); s.at(0.9, () => s.fx.walk("guest", [[-425, 1180], [-440, 1000], [-425, 840], [-430, 690]], { speed: 1.15, carry: 0 }))
          s.at(2.7, () => { s.on("outside_back_floodlight_large", 100); s.on("outside_back_floodlight_small", 100); s.fx.eye("back", [-296, 282, 2.3], [-125, 700], { color: 0xff4a3d }); s.tag("g", [0, 0, 0], { text: "Person", tone: "red", icon: "eye", follow: () => s.fx.whereIs("guest", 1.95), side: [0, -1.3] }) })
          s.at(4, () => { const c = s.note("Someone is on the terrace.", { pic: 1 }); s.snap([-300, 300, 2.25], [-430, 690, 0.95], 34, 480, 270, c) })
        } },
    ] },

    network: { lights: [...ALL], steps: [
      { // the weak room is found, and fixed
        dur: 8, pre: { view: V.home, sun: NIGHT, on: { living_room_lamp: 45, hallway_foyer_light: 25 }, hub: 1 },
        set(s) { s.fx.wave(["living", "dining", "foyer", "kitchen", "hallway", "office", "bathroom"], [52, 296], 1, { fade: 0.16 }) },
        go(s) {
          s.at(0.3, () => s.tag("h", [52, 296, 0.8], { text: "Wi-Fi", icon: "wifi", tone: "ok", side: [0.4, -1.5] }))
          s.at(1.3, () => { s.fx.wash("bedroom", 0xff3b30, 0.42, 0.6); s.tag("b", [540, 1180, 0.6], { text: "Weak spot", tone: "red", side: [0, -1.9] }) })
          s.at(3.2, () => { s.to(s.fx.wallBits, "ap", 1, 0.5, "back"); s.fx.ping([215, 1053, 2.3], { n: 2, r: 1.2, color: 0x62d394 }) }); s.at(3.7, () => { s.fx.wave(["bedroom"], [215, 1053], 1, { fade: 0.12 }); s.fx.wash("bedroom", 0x62d394, 0.2, 0.9) }); s.at(4.5, () => s.tag("b", [540, 1180, 0.6], { text: "Strong now", tone: "ok", icon: "tick" }))
        } },
      { // two networks in one home
        dur: 6.8, pre: { view: V.home, sun: NIGHT, on: { living_room_lamp: 50, kitchen_pendant: 40, hallway_foyer_light: 25, bedroom_wall_light: 25 }, hub: 1 },
        set(s) { s.fx.stand("you", [-60, 528], N, { sit: 0.44 }) },
        go(s) {
          const H = [52, 296, 0.75], A = "#ff7a2b", B = "#6fbdff"
          ;[["lamp", -240, 296, 1.4], ["pend", -115, 770, 1.75], ["wash", -345, 1333, 0.9], ["bed", 419, 1347, 1.6], ["door", 292, 673, 1.2], ["hall", 215, 1053, 2.2]].forEach(([n, x, y, h], i) => s.at(0.4 + i * 0.22, () => s.fx.wire("n" + n, [H, [x, y, h]], { arc: 0.9, color: A, r: 0.03, gap: 0.7 })))
          s.at(1.1, () => s.tag("a", [-115, 770, 1.75], { text: "Smart devices", side: [-0.4, -1.6] })); [["you", -60, 520, 1.1], ["tv", -52, 285, 1.4], ["lap", 400, 976, 0.9]].forEach(([n, x, y, h], i) => s.at(2.7 + i * 0.3, () => s.fx.wire("n" + n, [H, [x, y, h]], { arc: 0.7, color: B, r: 0.03, gap: 0.7 }))); s.at(3.1, () => s.tag("b", [400, 976, 0.95], { text: "Phones and laptops", tone: "cool", side: [0, -1.8] }))
        } },
      { // the line outside goes; the house does not notice
        dur: 7.4, pre: { view: { ...V.rooms, h: [0, 3.5] }, sun: NIGHT, on: { living_room_lamp: 40 }, hub: 1, net: 1 },
        set(s) { s.fx.wire("up", [[52, 296, 0.75], [250, 330, 3.2]], { arc: 0.3, color: "#6fbdff", r: 0.024, gap: 0.6 }); s.fx.stand("you", [160, 640], W) },
        go(s) {
          s.at(0.2, () => s.tag("h", [52, 296, 0.75], { text: "The hub", sub: "in your home", tone: "ok", side: [-0.5, -1.7] })); s.at(1.3, () => { s.fx.props.cut = 1; s.fx.wire("up", [], { color: "#ff5a4d" }); s.tag("n", [250, 330, 3.3], { text: "Internet down", tone: "red", side: [-0.8, -0.6] }) }); s.at(1.8, () => s.fx.wire("up", [], { on: 0, dur: 0.6 }))
          s.at(2.7, () => s.fx.walk("you", [[160, 640], [60, 680], [0, 700]], { speed: 1.5 })); s.at(3.2, () => { s.fx.wire("l1", [[52, 296, 0.75], [10, 440, 2.2]], { arc: 0.3, color: "#62d394", r: 0.02 }); s.on("living_room_downlights", 70) }); s.at(3.7, () => { s.fx.wire("l2", [[52, 296, 0.75], [-115, 770, 1.8]], { arc: 0.5, color: "#62d394", r: 0.02 }); s.on("kitchen_pendant", 90); s.on("dining_room_downlights", 60) }); s.at(4.4, () => s.tag("h", [52, 296, 0.75], { text: "Still working", sub: "", icon: "tick", tone: "ok" }))
        } },
    ] },
  }
}
