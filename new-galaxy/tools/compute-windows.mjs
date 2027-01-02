/**
 * Precompute approximate launch windows 2027-01-01 .. 2042-01-01.
 * Method: astronomy-engine 2.1.19 heliocentric vectors (VSOP-style, local, no CDN)
 * plus circular coplanar Hohmann phase angle. Values are approximations.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../assets/vendor/astronomy.js";

const AU_KM = 149597870.7;
const MU = 1.32712440018e11; // km^3/s^2, IAU nominal solar GM
const DAY = 86400000;
const START = Date.UTC(2027, 0, 1);
const END = Date.UTC(2042, 0, 1);

// NASA planetary fact sheet semi-major axes, AU. Used only for the Hohmann time.
const A_AU = { Venus: 0.723332, Earth: 1.000000, Mars: 1.523662 };

function time(ms){ return A.MakeTime(new Date(ms)); }

function helio(body, ms){
  const v = A.HelioVector(A.Body[body], time(ms));
  const e = A.Ecliptic(v);
  const lon = e.elon * Math.PI / 180;
  return { lon, r: Math.hypot(v.x, v.y, v.z) };
}

function wrap(a){
  while(a > Math.PI) a -= Math.PI * 2;
  while(a < -Math.PI) a += Math.PI * 2;
  return a;
}

function deg(a){ return a * 180 / Math.PI; }

function hohmannDays(r1, r2){
  const a = (r1 + r2) / 2 * AU_KM;
  const seconds = Math.PI * Math.sqrt(a * a * a / MU);
  return seconds / 86400;
}

function siderealDays(body){
  // Average time between returns to the same ecliptic longitude, 2027-2041.
  const target = helio(body, START).lon;
  const hits = [];
  let prev = helio(body, START).lon;
  for(let ms = START + DAY; ms <= END; ms += DAY){
    const lon = helio(body, ms).lon;
    const crossed = wrap(prev - target) < 0 && wrap(lon - target) >= 0;
    if(crossed) hits.push(ms);
    prev = lon;
  }
  if(hits.length < 2) throw new Error("period " + body);
  return ((hits[hits.length - 1] - hits[0]) / DAY) / (hits.length - 1);
}

function meanMotion(body){
  return (Math.PI * 2) / siderealDays(body);
}

function requiredPhase(from, to){
  const r1 = A_AU[from], r2 = A_AU[to];
  const tof = hohmannDays(r1, r2);
  const nTo = meanMotion(to);
  // Arrival: target has moved n*tof. Hohmann transfer angle is pi.
  // Phase = lon_target - lon_departure at launch.
  // Outbound (r2>r1): target leads by pi - n_target*tof
  // Inbound (r2<r1): target lags, phase is -(pi - n_target*tof)
  // At arrival the target has moved n*tof and the Hohmann arc spans 180 deg.
  // Phase = lon_target - lon_departure. Positive means the target leads.
  const phase = wrap(Math.PI - nTo * tof);
  return { tofDays: tof, phaseRad: phase, phaseDeg: deg(phase) };
}

function findWindows(from, to, minGapDays){
  const req = requiredPhase(from, to);
  const samples = [];
  for(let ms = START - 40 * DAY; ms <= END; ms += DAY){
    const a = helio(from, ms);
    const b = helio(to, ms);
    const phase = wrap(b.lon - a.lon);
    const err = Math.abs(wrap(phase - req.phaseRad));
    samples.push({ ms, phase, err });
  }
  const windows = [];
  for(let i = 2; i < samples.length - 2; i++){
    const e = samples[i].err;
    if(e > samples[i - 1].err || e > samples[i + 1].err) continue;
    if(e > samples[i - 2].err || e > samples[i + 2].err) continue;
    if(e > 12 * Math.PI / 180) continue;
    const prev = windows[windows.length - 1];
    if(prev && (samples[i].ms - prev.ms) / DAY < minGapDays) {
      if(e < prev.errRad) windows[windows.length - 1] = pack(samples[i], req);
      continue;
    }
    windows.push(pack(samples[i], req));
  }
  return { req, windows: windows.filter(w => w.ms >= START && w.ms < END) };
}

function pack(sample, req){
  const depart = new Date(sample.ms);
  const arrive = new Date(sample.ms + req.tofDays * DAY);
  return {
    depart: depart.toISOString().slice(0, 10),
    arrive: arrive.toISOString().slice(0, 10),
    phaseDeg: Number(deg(sample.phase).toFixed(2)),
    requiredPhaseDeg: Number(req.phaseDeg.toFixed(2)),
    phaseErrorDeg: Number(deg(sample.err).toFixed(2)),
    transferDays: Number(req.tofDays.toFixed(1)),
    ms: sample.ms,
    errRad: sample.err
  };
}

function synodic(p1, p2){
  return 1 / Math.abs(1 / p1 - 1 / p2);
}

function periodDays(body){
  return siderealDays(body);
}

const earthMars = findWindows("Earth", "Mars", 500);
const earthVenus = findWindows("Earth", "Venus", 400);
const marsVenus = findWindows("Mars", "Venus", 220);

const pE = periodDays("Earth");
const pM = periodDays("Mars");
const pV = periodDays("Venus");

// Positions every 10 days for the star-map slider. Longitudes in degrees, heliocentric ecliptic approximation via astronomy-engine EQJ atan2.
const track = [];
for(let ms = START; ms <= END; ms += 10 * DAY){
  const earth = helio("Earth", ms);
  const mars = helio("Mars", ms);
  const venus = helio("Venus", ms);
  const moonLon = A.EclipticGeoMoon(time(ms)).lon;
  // Schematic solar-orbit depot: circular orbit at the mean of Mars and Venus semi-major axes.
  // Its longitude advances at the Kepler rate of that radius. Phase chosen so it sits between the two planets' mean longitudes on 2027-01-01, then runs on its own clock.
  track.push({
    date: new Date(ms).toISOString().slice(0, 10),
    earth: Number(deg(earth.lon).toFixed(2)),
    mars: Number(deg(mars.lon).toFixed(2)),
    venus: Number(deg(venus.lon).toFixed(2)),
    moon: Number(moonLon.toFixed(2)),
    earthR: Number(earth.r.toFixed(4)),
    marsR: Number(mars.r.toFixed(4)),
    venusR: Number(venus.r.toFixed(4))
  });
}

const depotA = (A_AU.Mars + A_AU.Venus) / 2;
const depotPeriodDays = Math.pow(depotA, 1.5) * 365.256;
const depot0 = wrap((helio("Mars", START).lon + helio("Venus", START).lon) / 2);

function strip(list){
  return list.map(({ ms, errRad, ...rest }) => rest);
}

const out = {
  approximation: true,
  method: {
    library: "astronomy-engine 2.1.19, vendored locally",
    ephemeris: "Heliocentric ecliptic longitude from astronomy-engine HelioVector plus Ecliptic. Local library, not a JPL Horizons query.",
    transfer: "Circular coplanar Hohmann transfer. Semi-major axes from the NASA planetary fact sheet. Transfer time from Kepler's third law. Sidereal periods are the mean longitude-return interval in this ephemeris.",
    window: "A window is the day of closest approach of the heliocentric phase angle to the Hohmann departure phase, scanned daily from 2027-01-01 to 2042-01-01.",
    caveat: "Real windows shift with eccentricity, inclination, launch energy and the chosen trajectory. Dates are a planning approximation, not a mission design."
  },
  periodsDays: {
    earth: Number(pE.toFixed(2)),
    mars: Number(pM.toFixed(2)),
    venus: Number(pV.toFixed(2)),
    synodicEarthMars: Number(synodic(pE, pM).toFixed(1)),
    synodicEarthVenus: Number(synodic(pE, pV).toFixed(1)),
    synodicMarsVenus: Number(synodic(pM, pV).toFixed(1))
  },
  hohmann: {
    earthMars: { transferDays: Number(earthMars.req.tofDays.toFixed(1)), phaseDeg: Number(earthMars.req.phaseDeg.toFixed(2)) },
    earthVenus: { transferDays: Number(earthVenus.req.tofDays.toFixed(1)), phaseDeg: Number(earthVenus.req.phaseDeg.toFixed(2)) },
    marsVenus: { transferDays: Number(marsVenus.req.tofDays.toFixed(1)), phaseDeg: Number(marsVenus.req.phaseDeg.toFixed(2)) }
  },
  depot: {
    kind: "schematic circular solar orbit",
    semiMajorAxisAU: Number(depotA.toFixed(4)),
    periodDays: Number(depotPeriodDays.toFixed(1)),
    lon0Deg: Number(deg(depot0).toFixed(2)),
    note: "A station fixed in space cannot stay between Mars and Venus. The marker follows a solar orbit between the two orbital radii."
  },
  beforeSpan: {
    earthMars: { depart: "2026-12-04", note: "Closest Hohmann phase before the span. The next Earth-Mars window inside 2027-2042 is 2029-01-06." }
  },
  windows: {
    earthMars: strip(earthMars.windows),
    earthVenus: strip(earthVenus.windows),
    marsVenus: strip(marsVenus.windows)
  },
  track
};

const dest = join(dirname(fileURLToPath(import.meta.url)), "../assets/mission-windows.json");
writeFileSync(dest, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  periods: out.periodsDays,
  hohmann: out.hohmann,
  counts: {
    earthMars: out.windows.earthMars.length,
    earthVenus: out.windows.earthVenus.length,
    marsVenus: out.windows.marsVenus.length
  },
  earthMars: out.windows.earthMars.map(w => w.depart + " err " + w.phaseErrorDeg),
  earthVenus: out.windows.earthVenus.map(w => w.depart + " err " + w.phaseErrorDeg),
  marsVenus: out.windows.marsVenus.map(w => w.depart)
}, null, 2));
