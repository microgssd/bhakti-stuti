/**
 * The home hero's picture: Ganga ghat in the light of the moment, with its own subject for each Vedic part of the day.
 * `h` is the scene hour (sunrise 6.3, sunset 17.4). Only numbers and fixed ids go in, so the markup is safe to inject.
 * The app draws the same layers (lib/features/home/ganga_scene.dart); keep the two in step.
 */
import type { KalaId } from "./kala";

type Key = [number, string, string, string];
const KEY: Key[] = [[0, "#070B22", "#121A44", "#2A2A5C"], [4.2, "#0B1030", "#28285C", "#59406F"], [5.4, "#231F52", "#83446F", "#E88A63"], [6.6, "#3E4E8E", "#D98274", "#FFD08A"], [8.5, "#3B7FBE", "#8DBFDE", "#FBE3B4"], [12.5, "#2272BC", "#66AFE0", "#D3EAF2"], [15.8, "#3478B4", "#9CC0D2", "#FBDFA6"], [17.3, "#4B4684", "#E0725A", "#FFC06A"], [18.4, "#251F50", "#8E3F63", "#EE7F4E"], [19.6, "#0E1236", "#2C2A5E", "#5E4270"], [24, "#070B22", "#121A44", "#2A2A5C"]];
const hx = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const p = hx(a), q = hx(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const clamp = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const f = (n: number) => String(Math.round(n * 10) / 10);
const moonAge = (t: number) => ((((t / 864e5 - 10962.76) % 29.53059) + 29.53059) % 29.53059) / 29.53059;

function sky(h: number) {
  let i = KEY.findIndex((k) => k[0] >= h);
  if (i < 1) i = 1;
  const a = KEY[i - 1], b = KEY[i], k = (h - a[0]) / (b[0] - a[0]);
  return [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)];
}
function moon(r: number, age: number) {
  const wax = age < 0.5, k = Math.cos(2 * Math.PI * age);
  return `<circle r="${f(r * 2.6)}" fill="#DDE4FF" opacity=".1"/><circle r="${f(r * 1.6)}" fill="#DDE4FF" opacity=".14"/><circle r="${r}" fill="#3A3F66"/><path d="M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${f(Math.abs(k) * r)} ${r} 0 0 ${k > 0 === wax ? 0 : 1} 0 ${-r}Z" fill="#FFF6DC"/><g fill="#E2D3AE" opacity=".5"><circle cx="${f(-r * 0.2)}" cy="${f(-r * 0.3)}" r="${f(r * 0.16)}"/><circle cx="${f(r * 0.15)}" cy="${f(r * 0.3)}" r="${f(r * 0.2)}"/></g>`;
}
const TOWER = "M-50 0V-34C-49 -88 -31 -124 -13 -140H-19V-146H-9L-5 -156L0 -172L5 -156L9 -146H19V-140H13C31 -124 49 -88 50 -34V0Z";
const at = (x: number, y: number, s: number, body: string, o = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${Math.round(s * 100) / 100})"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}>${body}</g>`;
const FLAME = `<circle r="15" cy="-7" fill="#FFB347" opacity=".25"/><path class="gs-fl" d="M0 -18C6 -9 7 -5 4 -1C2 1 -2 1 -4 -1C-7 -5 -6 -9 0 -18Z" fill="#FFC45A"/>`;
const flame = (x: number, y: number, s: number, o: number) => (o < 0.03 ? "" : at(x, y, s, FLAME, o));
const CLOUD = `<path d="M0 20Q2 8 16 10Q22 -4 38 2Q54 -6 62 8Q80 6 82 20Z"/>`;
/** Repeatable scatter, the same in TypeScript and Dart. */
function scatter(seed: number) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- the subjects; feet at 0,0 and about 50 tall ---------- */
type Tint = (c: string) => string;
function seated(c: Tint, cloth: string, beard: boolean) {
  const skin = c("#9A5B3C"), hair = c(beard ? "#E9E2D4" : "#2A1712");
  return `<path d="M-24 0Q-27 -9 -10 -12H10Q27 -9 24 0Z" fill="${c(cloth)}"/><path d="M-9 -10Q-13 -30 -5 -33H5Q13 -30 9 -10Z" fill="${skin}"/><path d="M-6 -32L8 -12" stroke="${c(cloth)}" stroke-width="5"/><path d="M-9 -30Q-19 -18 -17 -7M9 -30Q19 -18 17 -7" fill="none" stroke="${skin}" stroke-width="4.4" stroke-linecap="round"/><circle cy="-40" r="6.6" fill="${skin}"/><path d="M-7 -40A7 7 0 0 1 7 -40Q0 -45 -7 -40Z" fill="${hair}"/><circle cy="-48.500" r="3.4" fill="${hair}"/>${beard ? `<path d="M-5 -38Q0 -24 5 -38Q0 -34 -5 -38Z" fill="${hair}"/>` : ""}`;
}
function standing(c: Tint, dhoti: string, top: string, arms: string) {
  const skin = c("#9A5B3C");
  return `<path d="M-8 0L-7 -25H7L8 0Z" fill="${c(dhoti)}"/><path d="M0 -24V0" stroke="${c("#C9B48C")}" stroke-width="1"/><path d="M-6 -24L-8 -40Q0 -44 8 -40L6 -24Z" fill="${c(top)}"/>${arms}<circle cy="-48" r="6.4" fill="${skin}"/><path d="M-6.500 -48A6.500 6.500 0 0 1 6.500 -49Q1 -53 -6.500 -48Z" fill="${c("#2A1712")}"/>`;
}
const arm = (c: Tint, d: string) => `<path d="${d}" fill="none" stroke="${c("#9A5B3C")}" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/>`;
function umbrella(c: Tint, tall: number) {
  return `<path d="M0 0V${-tall}" stroke="${c("#6B4426")}" stroke-width="2.600"/><path d="M-34 ${-tall + 4}Q0 ${-tall - 30} 34 ${-tall + 4}Q0 ${-tall - 4} -34 ${-tall + 4}Z" fill="${c("#E3B25C")}"/><path d="M-17 ${-tall - 1}Q-8 ${-tall - 14} 0 ${-tall - 14}Q8 ${-tall - 14} 17 ${-tall - 1}" fill="none" stroke="${c("#B07E33")}" stroke-width="1.400"/>`;
}
const ARATI = (c: Tint) => `<path d="M-6 0H6M0 0V-20M-11 -8H11M-8 -15H8M-5 -21H5" stroke="${c("#E9C46A")}" stroke-width="2.400" stroke-linecap="round"/>`;
const smoke = (x: number, y: number) => `<path class="gs-mi" d="M${x} ${y}q-7 -11 0 -21t0 -21t0 -19" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".32"/>`;

function subject(id: KalaId, c: Tint): string {
  switch (id) {
    case "brahma": // a sage in dhyana before first light
      return `<circle cy="-28" r="42" fill="#FFD98A" opacity=".16"/><circle cy="-28" r="28" fill="#FFD98A" opacity=".16"/>${seated((x) => mix(c(x), x, 0.45), "#E8792B", true)}${at(34, 0, 0.8, FLAME)}`;
    case "usha": // the temple bell rung at dawn
      return `<path d="M-26 0V-62H20V0" fill="none" stroke="${c("#7A4A2A")}" stroke-width="4"/><path d="M-30 -62H24" stroke="${c("#7A4A2A")}" stroke-width="5" stroke-linecap="round"/><path d="M-10 -58V-52" stroke="${c("#B88A3A")}" stroke-width="2"/><path d="M-20 -34Q-19 -52 -10 -53Q-1 -52 0 -34Z" fill="${c("#E2AE48")}"/><circle cx="-10" cy="-32" r="2.800" fill="${c("#B88A3A")}"/>${at(12, 0, 1, standing(c, "#FBF3E0", "#E8792B", arm(c, "M5 -38L-6 -48L-9 -33")))}`;
    case "pratah": // surya arghya: water offered to the rising sun
      return `${standing(c, "#FBF3E0", "#9A5B3C", arm(c, "M-6 -38L-22 -50M6 -38L-20 -52"))}<path d="M-7 -40L7 -25" stroke="${c("#E8792B")}" stroke-width="4"/><path d="M-30 -53Q-27 -46 -20 -49L-19 -56L-29 -58Z" fill="${c("#E2A93E")}"/><path class="gs-wa" d="M-30 -54Q-37 -44 -37 6" fill="none" stroke="#EAF6FF" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="7 4" opacity=".9"/>`;
    case "sangava": // study under the ghat umbrellas
      return `${at(16, 0, 1.05, umbrella(c, 66))}${seated(c, "#F4C04E", false)}<path d="M-14 -15L0 -11L14 -15V-24L0 -20L-14 -24Z" fill="${c("#FFF8E8")}" stroke="${c("#B07E33")}" stroke-width="1"/>`;
    case "madhyahna": // midday bhog: kalash, thali and incense
      return `${at(30, 0, 1, umbrella(c, 58))}<path d="M-13 -4Q-20 -18 -8 -25H8Q20 -18 13 -4Q0 2 -13 -4Z" fill="${c("#D99A35")}"/><path d="M-15 -14H15" stroke="${c("#C2361F")}" stroke-width="3"/><path d="M-10 -25H10L7 -30H-7Z" fill="${c("#F0BE5A")}"/><path d="M0 -30Q-19 -33 -22 -42Q-7 -42 0 -32Q7 -42 22 -42Q19 -33 0 -30Z" fill="${c("#3F7D3A")}"/><ellipse cy="-39" rx="8" ry="9.500" fill="${c("#8A5A2E")}"/><ellipse cx="-38" cy="-3" rx="17" ry="4.500" fill="${c("#E9C46A")}"/><circle cx="-45" cy="-7" r="4" fill="${c("#E8792B")}"/><circle cx="-37" cy="-8" r="4.500" fill="${c("#F4C04E")}"/><circle cx="-30" cy="-7" r="4" fill="${c("#C2361F")}"/>${smoke(-52, -4)}`;
    case "aparahna": // a pilgrim resting under the peepal
      return `<path d="M22 0Q28 -24 20 -46M24 -30Q36 -42 42 -50" fill="none" stroke="${c("#6B4426")}" stroke-width="8" stroke-linecap="round"/><g fill="${c("#3F7D3A")}"><circle cx="2" cy="-62" r="20"/><circle cx="48" cy="-62" r="20"/></g><g fill="${c("#5B9A48")}"><circle cx="24" cy="-76" r="24"/><circle cx="8" cy="-54" r="14"/><circle cx="42" cy="-54" r="14"/></g>${at(-14, 0, 0.92, seated(c, "#E8792B", false))}`;
    case "sayahna": // the lamp is lit as the cows come home
      return `<path d="M-36 0V-46M-46 -46H-26M-43 -30H-29" stroke="${c("#D99A35")}" stroke-width="3" stroke-linecap="round"/>${at(-44, -47, 0.55, FLAME)}${at(-28, -47, 0.55, FLAME)}${at(-36, -47, 0.7, FLAME)}${at(-14, 0, 0.95, standing(c, "#C2361F", "#F4C04E", arm(c, "M-5 -38L-19 -44")))}<g fill="${c("#F6EEE0")}"><path d="M14 -10Q12 -28 26 -28Q34 -33 40 -27L58 -27Q64 -25 63 -10V0H58V-11H28V0H23V-10Z"/><path d="M20 -24Q8 -28 5 -20Q8 -14 18 -17Z"/></g><path d="M12 -26Q9 -33 14 -36M18 -27Q18 -34 23 -35M63 -24Q69 -16 66 -7" fill="none" stroke="${c("#6B4426")}" stroke-width="2" stroke-linecap="round"/>`;
    case "pradosha": { // Ganga aarti
      const lit: Tint = (x) => mix(c(x), x, 0.55);
      const priest = (x: number, s: number) => at(x, 0, s, `<circle cx="-19" cy="-66" r="34" fill="#FFB347" opacity=".18"/>${standing(lit, "#FFF3DC", "#C2361F", arm(lit, "M-6 -38L-19 -54M6 -38L15 -30"))}<path d="M-8 -40L6 -25" stroke="${lit("#E9C46A")}" stroke-width="4"/>${at(-19, -54, 0.85, ARATI(lit))}${at(-28, -60, 0.42, FLAME)}${at(-10, -60, 0.42, FLAME)}${at(-26, -66, 0.42, FLAME)}${at(-12, -66, 0.42, FLAME)}${at(-19, -71, 0.62, FLAME)}`);
      return `${priest(44, 0.86)}${priest(-40, 0.86)}${priest(4, 1.08)}${smoke(24, -50)}`;
    }
    case "ratri": { // a story by lamplight
      const lit: Tint = (x) => mix(c(x), x, 0.5);
      return `<circle cx="2" cy="-14" r="52" fill="#FFB347" opacity=".14"/><circle cx="2" cy="-12" r="30" fill="#FFB347" opacity=".16"/>${at(-30, 0, 0.95, seated(lit, "#E8792B", true))}${at(27, 0, 0.62, seated(lit, "#5B9A48", false))}${at(52, 0, 0.72, seated(lit, "#D2527A", false))}${at(2, -2, 1, FLAME)}<path d="M-6 -2Q2 5 10 -2Z" fill="#C6652E"/>`;
    }
    case "nishita": // Shiva's hour
      return `<circle cy="-34" r="58" fill="#9FB4FF" opacity=".1"/><circle cy="-34" r="36" fill="#9FB4FF" opacity=".13"/><path d="M-30 0H30L24 -9H-24Z" fill="#3B3F63"/><path d="M-32 -9Q0 -19 38 -11L30 -5H-28Z" fill="#565B86"/><path d="M-13 -13V-36Q-13 -50 0 -50Q13 -50 13 -36V-13Z" fill="#262A4A"/><path d="M-9 -38H9M-9 -34H9M-9 -30H9" stroke="#E8ECFF" stroke-width="1.700"/><circle cy="-34" r="2.300" fill="#E0342A"/><path d="M-13 -24Q0 -19 13 -24" stroke="#E8792B" stroke-width="3" fill="none"/><path d="M46 0V-78M34 -78Q34 -62 46 -60Q58 -62 58 -78M46 -60V-86" fill="none" stroke="#C9D2F5" stroke-width="3" stroke-linecap="round"/><path d="M41 -50H51L43 -42H49Z" fill="#E9C46A"/>${at(-46, 0, 0.75, FLAME)}`;
    case "apararatri": // boats asleep, one lantern
      return `<path d="M30 0V-54Q30 -60 20 -60" fill="none" stroke="${c("#6B4426")}" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="-46" r="30" fill="#FFB347" opacity=".16"/><rect x="14" y="-56" width="12" height="17" rx="3" fill="#FFD27A"/><path d="M12 -57H28M13 -39H27" stroke="${c("#7A4A2A")}" stroke-width="2.400"/><path d="M-34 0Q-37 -9 -22 -11Q-4 -15 10 -9Q18 -5 16 0Z" fill="${mix(c("#8A5A9A"), "#8A5A9A", 0.4)}"/><circle cx="-32" cy="-6" r="6" fill="${mix(c("#9A5B3C"), "#9A5B3C", 0.4)}"/>`;
  }
}

export type SceneLayers = { back: string; clouds: string; birds: string; land: string; drift: string };

/** Layers from back to front. `drift` is what rides on the river. */
export function gangaLayers(id: KalaId, W: number, H: number, h: number, web: boolean, uid: string, now: number): SceneLayers {
  const [a, b, e] = sky(h);
  const day = Math.min(clamp(h, 5.2, 7), 1 - clamp(h, 16.8, 18.6));
  const lamp = 1 - Math.min(clamp(h, 5.4, 6.8), 1 - clamp(h, 16.9, 18.2));
  const night = clamp(1 - day, 0.35, 1);
  const sunK = (h - 6.3) / 11.1, moonK = ((h < 12 ? h + 24 : h) - 17.4) / 12.9;
  const isSun = sunK > -0.05 && sunK < 1.05;
  const c: Tint = (x) => mix(x, "#1A1030", night * 0.62);
  const wl = H * (web ? 0.62 : 0.47), r = web ? 25 : 17;
  const near = mix("#6B3140", "#150D22", night), far = mix(e, "#5B3350", 0.45);

  // sky, stars, sun or moon
  const path = (k: number, x0: number, x1: number) => { const t = Math.max(0, Math.min(1, k)); return [x0 + (x1 - x0) * k, wl - Math.sin(Math.PI * t) * (wl - H * (web ? 0.16 : 0.2)) + (k < 0 ? -k : k > 1 ? k - 1 : 0) * 240]; };
  const [x, y] = isSun ? path(sunK, W * (web ? 0.42 : 0.2), W * 0.9) : path(moonK, W * (web ? 0.5 : 0.36), W * 0.88);
  let rnd = scatter(7), stars = "";
  for (let i = 0; i < (web ? 100 : 60); i++) stars += `<circle class="${i % 3 ? "" : i % 2 ? "gs-tw gs-tw2" : "gs-tw"}" cx="${f(rnd() * W)}" cy="${f(rnd() * wl)}" r="${f(0.6 + rnd())}"/>`;
  let back = `<defs><linearGradient id="s${uid}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${e}"/></linearGradient><radialGradient id="g${uid}"><stop stop-color="#FFF0C0" stop-opacity=".95"/><stop offset=".35" stop-color="#FFD182" stop-opacity=".45"/><stop offset="1" stop-color="#FFB45E" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${f(wl + 2)}" fill="url(#s${uid})"/>`;
  if (night > 0.02) back += `<g fill="#fff" opacity="${f(night * 0.95)}">${stars}</g>`;
  if (id === "nishita" || id === "apararatri") {
    // the Milky Way
    let band = ""; rnd = scatter(99);
    for (let i = 0; i < (web ? 170 : 90); i++) { const t = rnd(), o = (rnd() + rnd() - 1) * H * 0.13; band += `<circle cx="${f(W * (0.3 + 0.75 * t))}" cy="${f(wl * (0.95 - 0.95 * t) + o)}" r="${f(0.4 + rnd() * 0.9)}"/>`; }
    back += `<path d="M${f(W * 0.3)} ${f(wl)}L${f(W * 1.05)} ${f(-H * 0.02)}" stroke="#B9B4FF" stroke-width="${f(H * 0.16)}" opacity=".07"/><g fill="#E9E4FF" opacity="${id === "nishita" ? ".9" : ".5"}">${band}</g>`;
  }
  if (id === "brahma" || id === "usha") back += at(W * (web ? 0.8 : 0.62), H * (web ? 0.14 : 0.23), web ? 1 : 0.75, `<circle r="13" fill="#fff" opacity=".14"/><path class="gs-tw" d="M0 -15L2.500 -2.500L15 0L2.500 2.500L0 15L-2.500 2.500L-15 0L-2.500 -2.500Z" fill="#FFF8E0"/>`);
  back += `<g transform="translate(${f(x)} ${f(y)})">${isSun ? `<circle r="${r * 3.4}" fill="url(#g${uid})"/><circle r="${r}" fill="#FFF1C4"/>` : moon(r, moonAge(now))}</g>`;
  if (id === "madhyahna" || id === "aparahna") for (const [kx, ky, col] of [[0.62, 0.3, "#E0342A"], [0.75, 0.16, "#F4C04E"], [0.9, 0.27, "#3F9C63"]] as [number, number, string][]) back += at(W * kx, H * ky, web ? 1 : 0.62, `<path d="M0 -13L10 0L0 14L-10 0Z" fill="${col}"/><path d="M0 14q-7 9 0 17t-4 17" fill="none" stroke="${col}" stroke-width="1.600"/>`);

  const clouds = `<g fill="#fff" opacity="${f(0.08 + 0.5 * day)}">${at(W * 0.6, H * (web ? 0.32 : 0.3), web ? 1.2 : 0.6, CLOUD)}${at(W * (web ? 0.36 : 0.02), H * (web ? 0.17 : 0.34), web ? 0.9 : 0.5, CLOUD)}</g>`;
  let birds = "";
  if (h > 5.2 && h < 18.6) {
    const by = H * (web ? 0.42 : 0.37), many = id === "usha" || id === "sayahna";
    for (const [dx, dy] of (many ? [[0, 0], [24, -11], [26, 10], [50, -20], [54, 19], [78, -8], [80, 27]] : [[0, 0], [28, -13], [46, 7]])) birds += `<path d="M${dx} ${f(by + dy)}q5 -7 10 0q5 -7 10 0"/>`;
    birds = `<g fill="none" stroke="${near}" stroke-width="1.800" stroke-linecap="round">${birds}</g>`;
  }

  // far bank, river, temple and steps
  const wa = mix(b, "#0E2A44", 0.35), wb = mix(a, "#081426", 0.35), s = web ? 1.3 : 0.8, gx = web ? W * 0.97 : W;
  let land = `<path d="M0 ${f(wl)}V${f(wl - 26)}Q${f(W * 0.2)} ${f(wl - 46)} ${f(W * 0.42)} ${f(wl - 20)}T${W} ${f(wl - 30)}V${f(wl)}Z" fill="${far}" opacity=".7"/><defs><linearGradient id="w${uid}" x2="0" y2="1"><stop stop-color="${wa}"/><stop offset="1" stop-color="${wb}"/></linearGradient></defs><rect y="${f(wl)}" width="${W}" height="${f(H - wl)}" fill="url(#w${uid})"/>`;
  for (let i = 0; i < 9; i++) { const yy = wl + 5 + (i * (H - wl)) / 9.5, ww = (web ? 70 : 34) * (1 - 0.07 * i) + (i % 2 ? 16 : 0); land += `<rect class="gs-sh" x="${f(x - ww / 2 + ((i % 3) - 1) * 6)}" y="${f(yy)}" width="${f(ww)}" height="${web ? 3 : 2}" rx="1.500" fill="${isSun ? "#FFE2A0" : "#E8ECFF"}" opacity="${f(0.65 - 0.05 * i)}"/>`; }
  for (const [tx, tz] of [[58, 0.72], [128, 0.46], [-4, 0.5]]) land += at(gx - tx * s, wl - 18 * s, tz * s, `<path d="${TOWER}" fill="${near}"/>`);
  land += `<path d="M${f(gx - 58 * s)} ${f(wl - 142 * s)}v${f(-15 * s)}l${f(13 * s)} ${f(4 * s)}l${f(-13 * s)} ${f(4 * s)}Z" fill="#FF8A2A"/>`;
  for (let i = 0; i < 4; i++) land += `<rect x="${f(gx - (176 + i * 18) * s)}" y="${f(wl - (20 - i * 6) * s)}" width="${W}" height="${f(8 * s)}" fill="${mix(near, "#C98A6A", 0.06 * i)}"/>`;
  for (let i = 0; i < 4; i++) land += flame(gx - (40 + i * 36) * s, wl - 18 * s, 0.75 * s, id === "apararatri" ? lamp * 0.45 : lamp);

  // the stone platform with this hour's subject
  const jx = W * (web ? 0.62 : 0.27), jy = wl + (web ? 46 : 8), z = web ? 1.75 : 1.12;
  const stone = c("#B98A6A"), edge = c("#8A5F48");
  land += at(jx, jy, z, `<path d="M-70 0H72L64 16H-62Z" fill="${edge}"/><path d="M-76 -1H78V5H-76Z" fill="${stone}"/><path d="M-62 16H64L60 24H-58Z" fill="${mix(edge, wb, 0.5)}"/>${at(0, -1, 1, subject(id, c))}`);

  // boat and floating diyas
  let drift = "";
  const boat = (bx: number, by: number, q: number, man: boolean) => at(bx, by, q, `<path d="M-44 0Q0 20 46 -4Q38 14 24 15H-26Q-38 13 -44 0Z" fill="${near}"/>${man ? `<path d="M14 3V-22" stroke="${near}" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="-28" r="4.500" fill="${near}"/><path d="M16 -14L40 14" stroke="${near}" stroke-width="2"/>` : `<path d="M-20 4Q-18 -14 2 -14Q20 -14 22 1Z" fill="${mix(near, "#C98A6A", 0.22)}"/>`}`);
  if (web) drift += id === "apararatri" || id === "nishita" ? boat(W * 0.84, wl + (H - wl) * 0.56, 1.2, false) + boat(W * 0.92, wl + (H - wl) * 0.7, 1.2, false) : id === "pratah" || id === "sangava" ? boat(W * 0.84, wl + (H - wl) * 0.5, 1.2, true) + boat(W * 0.5, wl + (H - wl) * 0.2, 0.7, true) : boat(W * 0.86, wl + (H - wl) * 0.56, 1.2, true);
  else drift += boat(W * 0.66, wl + 26, 0.62, id !== "apararatri" && id !== "nishita");
  rnd = scatter(21);
  const many = id === "pradosha" ? 1.6 : id === "ratri" ? 1.2 : id === "apararatri" ? 0.4 : 0.8;
  if (lamp > 0.03) for (let i = 0; i < Math.round((web ? 18 : 12) * many); i++) { const X = W * (0.04 + 0.92 * rnd()), Y = wl + (H - wl) * ((web ? 0.3 : 0.08) + 0.62 * rnd()), q = web ? 0.62 : 0.5; drift += flame(X, Y, q, lamp) + `<ellipse cx="${f(X)}" cy="${f(Y + 2)}" rx="${f(8 * q)}" ry="${f(3 * q)}" fill="#B5562A" opacity="${f(lamp)}"/>`; }
  if (id === "usha" || id === "apararatri" || id === "brahma") drift += `<g class="gs-ms" fill="#fff" opacity="${id === "usha" ? ".2" : ".1"}"><ellipse cx="${f(W * 0.35)}" cy="${f(wl + 6)}" rx="${f(W * 0.36)}" ry="${web ? 13 : 8}"/><ellipse cx="${f(W * 0.8)}" cy="${f(wl + (web ? 26 : 14))}" rx="${f(W * 0.3)}" ry="${web ? 11 : 7}"/></g>`;
  return { back, clouds, birds, land, drift };
}

export function gangaScene(id: KalaId, W: number, H: number, h: number, web: boolean, uid: string, now: number) {
  const l = gangaLayers(id, W, H, h, web, uid, now);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${l.back}<g class="gs-cl">${l.clouds}</g><g class="gs-bird" style="--w:${W + 90}px">${l.birds}</g>${l.land}<g class="gs-dr">${l.drift}</g></svg>`;
}
