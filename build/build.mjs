// Builds the map geometry for the production site.
//   npm install
//   node download.mjs   (fetches Natural Earth data into build/raw/, once)
//   node build.mjs      (writes ../public/data/)
//
// You only need to run this to change the map drawing itself (borders, regions).
// Colours, tiers and partner names live in public/settings.js and need no rebuild.

import fs from 'fs';
import {geoNaturalEarth1, geoPath, geoArea, geoCentroid} from 'd3-geo';
import {topology} from 'topojson-server';
import {presimplify, simplify, quantile} from 'topojson-simplify';
import {feature, mesh, merge} from 'topojson-client';
import polylabel from 'polylabel';

const OUT = '../public/data';
const W = 1200, H = 620;
const proj = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], {type: 'Sphere'});
const path = geoPath(proj).digits(1);

// Natural Earth rings wind the opposite way to what d3 expects.
const fixPoly = p => geoArea(p) > 2 * Math.PI ? {type: 'Polygon', coordinates: p.coordinates.map(r => r.slice().reverse())} : p;
const polys = g => !g ? [] : (g.type === 'MultiPolygon' ? g.coordinates.map(c => ({type: 'Polygon', coordinates: c})) : g.type === 'Polygon' ? [g] : []).map(fixPoly);
const fixGeom = g => { const p = polys(g); return p.length === 1 ? p[0] : {type: 'MultiPolygon', coordinates: p.map(x => x.coordinates)}; };

// Parts of these countries outside Europe are shown as grey "Overseas territories".
const EUROPE_ONLY = new Set(['FRA', 'NLD']);
const inEurope = g => { const [lo, la] = geoCentroid(g); return lo > -12 && lo < 30 && la > 34; };

const NAME_FIX = {USA: 'United States', CHN: 'China', CZE: 'Czechia', TLS: 'Timor-Leste', CIV: "Côte d'Ivoire", CYN: 'Northern Cyprus', MAC: 'Macao', GMB: 'Gambia', BHS: 'Bahamas'};

// ---------- countries ----------
const a0 = JSON.parse(fs.readFileSync('raw/a0_50.geojson'));
const feats = [];
for (const f of a0.features) {
  const a3 = f.properties.ADM0_A3;
  if (a3 === 'ATA') continue;
  const name = NAME_FIX[a3] || f.properties.NAME_EN || f.properties.NAME;
  const home = [], away = [];
  for (const p of polys(f.geometry)) (EUROPE_ONLY.has(a3) && !inEurope(p) ? away : home).push(p);
  if (home.length) feats.push({k: a3, n: name, polys: home});
  if (away.length) feats.push({k: 'OVR_' + a3, n: 'Overseas territories', polys: away, ovr: a3});
}

// Simplify with shared borders so neighbours still meet exactly.
const topo0 = topology({c: {type: 'FeatureCollection', features: feats.map((f, i) => ({type: 'Feature', id: i, properties: {}, geometry: {type: 'MultiPolygon', coordinates: f.polys.map(p => p.coordinates)}}))}}, 1e6);
const pre0 = presimplify(topo0);
const topo = simplify(pre0, quantile(pre0, 0.35)); // drop the least important 35% of points
const simp = feature(topo, topo.objects.c).features;

let y0 = 1e9, y1 = -1e9;
const countries = [];
feats.forEach((f, i) => {
  const g = simp[i].geometry;
  if (!g) return;
  const fixed = fixGeom(g);
  const d = path(fixed);
  if (!d) return;
  const b = path.bounds(fixed);
  if (isFinite(b[0][1])) { y0 = Math.min(y0, b[0][1]); y1 = Math.max(y1, b[1][1]); }
  // bounds of the largest piece (used for click-to-zoom, so tiny islands don't zoom out to the whole ocean)
  let best = null, ba = -1;
  for (const p of polys(fixed)) { const a = path.area(p); if (a > ba) { ba = a; best = p; } }
  const bb = path.bounds(best).flat().map(v => Math.round(v * 10) / 10);
  countries.push({k: f.k, n: f.n, d, b: bb, ...(f.ovr ? {o: f.ovr} : {})});
});
const vb = [0, Math.floor(y0 - 6), W, Math.ceil(y1 - y0 + 12)];
fs.mkdirSync(OUT + '/regions', {recursive: true});
fs.writeFileSync(OUT + '/countries.json', JSON.stringify({viewBox: vb, countries}));

// ---------- first-level regions (lines + labels), one small file per country ----------
const a1 = JSON.parse(fs.readFileSync('raw/a1_10.geojson'));
// How to group Natural Earth's admin-1 units so they read as the regions people know.
const GROUP_BY = {GBR: 'gu_a3', FRA: 'region', ITA: 'region', ESP: 'region'};
const GROUP_NAME = {
  ENG: 'England', SCT: 'Scotland', WLS: 'Wales', NIR: 'Northern Ireland',
  'Bretagne': 'Brittany', 'Normandie': 'Normandy', 'Corse': 'Corsica', 'Occitanie': 'Occitania', 'Bourgogne-Franche-Comté': 'Burgundy-Franche-Comté', 'Pays de la Loire': 'Pays de la Loire', 'Centre-Val de Loire': 'Centre-Val de Loire',
  'Piemonte': 'Piedmont', 'Lombardia': 'Lombardy', 'Toscana': 'Tuscany', 'Sardegna': 'Sardinia', "Valle d'Aosta": 'Aosta Valley', 'Trentino-Alto Adige': 'Trentino-South Tyrol',
  'Andalucía': 'Andalusia', 'Cataluña': 'Catalonia', 'País Vasco': 'Basque Country', 'Islas Baleares': 'Balearic Islands', 'Canary Is.': 'Canary Islands', 'Foral de Navarra': 'Navarre', 'Aragón': 'Aragon', 'Castilla y León': 'Castile and León', 'Castilla-La Mancha': 'Castilla-La Mancha', 'Valenciana': 'Valencia',
};
const byCountry = {};
for (const f of a1.features) {
  const p = f.properties, a3 = p.adm0_a3;
  if (!f.geometry || a3 === 'ATA') continue;
  const g = fixGeom(f.geometry);
  if (EUROPE_ONLY.has(a3) && !inEurope(g)) continue;
  const gk = GROUP_BY[a3] ? (p[GROUP_BY[a3]] || p.name) : p.adm1_code;
  const nm = GROUP_BY[a3] ? (GROUP_NAME[gk] || gk) : (p.name_en || p.name);
  (byCountry[a3] = byCountry[a3] || []).push({type: 'Feature', properties: {g: gk, n: nm}, geometry: f.geometry});
}

let regionCount = 0, regionBytes = 0;
for (const [a3, fs1] of Object.entries(byCountry)) {
  const groups = [...new Set(fs1.map(f => f.properties.g))];
  if (groups.length < 2) continue;
  let t = topology({r: {type: 'FeatureCollection', features: fs1}}, 1e6);
  const pt = presimplify(t);
  t = simplify(pt, quantile(pt, 0.6));
  const geoms = t.objects.r.geometries;
  // merge each group into one region
  const merged = groups.map(gk => {
    const members = geoms.filter(g => g.properties.g === gk);
    return {gk, n: members[0].properties.n, geom: merge(t, members)};
  });
  // internal borders only: an arc used by two different groups
  const lines = mesh(t, t.objects.r, (a, b) => a !== b && a.properties.g !== b.properties.g);
  const d = path(lines);
  if (!d) continue;
  const labels = [];
  for (const m of merged) {
    let best = null, ba = -1;
    for (const p of polys(m.geom)) { const a = path.area(p); if (a > ba) { ba = a; best = p; } }
    if (!best || ba < 0.5) continue;
    const ring = best.coordinates.map(r => r.map(c => proj(c)));
    const [x, y] = polylabel(ring, 0.05);
    const bb = path.bounds(best);
    // free width/height around the label point, roughly: distance to the bbox edges
    labels.push({n: m.n, x: +x.toFixed(1), y: +y.toFixed(1), w: +(2 * Math.min(x - bb[0][0], bb[1][0] - x)).toFixed(1), h: +(2 * Math.min(y - bb[0][1], bb[1][1] - y)).toFixed(1)});
  }
  const json = JSON.stringify({d, labels});
  fs.writeFileSync(`${OUT}/regions/${a3}.json`, json);
  regionCount++; regionBytes += json.length;
}

console.log('countries.json', (fs.statSync(OUT + '/countries.json').size / 1024).toFixed(0), 'KB,', countries.length, 'shapes; viewBox', vb.join(' '));
console.log('regions:', regionCount, 'files,', (regionBytes / 1024).toFixed(0), 'KB total');
console.log('GBR', JSON.parse(fs.readFileSync(OUT + '/regions/GBR.json')).labels.map(l => l.n).join(', '));
