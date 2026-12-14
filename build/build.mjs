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
// Outlying Australian islands belong to a state.
const FOLD_AUS = {'Lord Howe Island': 'New South Wales', 'Macquarie Island': 'Tasmania'};
// Short forms shown when the full name doesn't fit. US and Canada use the postal codes from the data.
const ABBR = {
  AUS: {'New South Wales': 'NSW', 'Victoria': 'VIC', 'Queensland': 'QLD', 'Western Australia': 'WA', 'South Australia': 'SA', 'Tasmania': 'TAS', 'Northern Territory': 'NT', 'Australian Capital Territory': 'ACT', 'Jervis Bay Territory': 'JBT'},
  GBR: {'Northern Ireland': 'N. Ireland'},
};
const byCountry = {};
for (const f of a1.features) {
  const p = f.properties, a3 = p.adm0_a3;
  if (!f.geometry || a3 === 'ATA') continue;
  const g = fixGeom(f.geometry);
  if (EUROPE_ONLY.has(a3) && !inEurope(g)) continue;
  let gk = GROUP_BY[a3] ? (p[GROUP_BY[a3]] || p.name) : p.adm1_code;
  let nm = GROUP_BY[a3] ? (GROUP_NAME[gk] || gk) : (p.name_en || p.name);
  if (a3 === 'AUS' && FOLD_AUS[p.name]) { nm = FOLD_AUS[p.name]; gk = 'AUS:' + nm; }
  else if (a3 === 'AUS') gk = 'AUS:' + nm;
  const ab = ABBR[a3] ? (ABBR[a3][nm] || null) : (['USA', 'CAN'].includes(a3) ? p.postal : null);
  (byCountry[a3] = byCountry[a3] || []).push({type: 'Feature', properties: {g: gk, n: nm, a: ab}, geometry: f.geometry});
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
    return {gk, n: members[0].properties.n, a: members[0].properties.a, geom: merge(t, members)};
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
    let [x, y] = polylabel(ring, 0.05);
    // Free space around the label point *inside the shape*: cast rays left/right (on three rows)
    // and up/down from the point to the nearest edge. Twice the nearest distance is the room a
    // centred label has, so odd shapes (Louisiana, Florida, Michigan) are judged fairly.
    const segs = [];
    for (const r of ring) for (let i = 0; i < r.length - 1; i++) segs.push([r[i], r[i + 1]]);
    const hit = (ox, oy, dx, dy) => { // distance along the ray to the nearest edge
      let best = Infinity;
      for (const [[ax, ay], [bx, by]] of segs) {
        const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-12) continue;
        const t = ((ax - ox) * ey - (ay - oy) * ex) / den, u = ((ax - ox) * dy - (ay - oy) * dx) / den;
        if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
      }
      return best;
    };
    // polylabel gives the point deepest inside the shape, but a label needs width more than depth.
    // Try a few rows above and below it, centre the label on each row, and keep the roomiest.
    const measureAt = (px, py) => {
      const L = hit(px, py, -1, 0), R = hit(px, py, 1, 0);
      if (!isFinite(L) || !isFinite(R)) return null;
      const cx = px + (R - L) / 2;
      let half = Infinity;
      for (const dy of [-0.6, 0, 0.6]) half = Math.min(half, hit(cx, py + dy, 1, 0), hit(cx, py + dy, -1, 0));
      const vh = Math.min(hit(cx, py, 0, 1), hit(cx, py, 0, -1));
      if (!isFinite(half) || !isFinite(vh)) return null;
      return {x: cx, y: py, w: 2 * half, h: 2 * vh};
    };
    const depth = Math.min(hit(x, y, 0, 1), hit(x, y, 0, -1));
    let best2 = measureAt(x, y);
    for (const f of [-0.6, -0.3, 0.3, 0.6]) {
      const c = measureAt(x, y + f * depth);
      // needs at least ~60% of the original depth so the label doesn't hug an edge
      if (c && c.h >= 1.2 && (!best2 || (c.w > best2.w * 1.15 && c.h >= best2.h * 0.6))) best2 = c;
    }
    if (!best2) continue;
    x = best2.x; y = best2.y; const half = best2.w / 2, vhalf = best2.h / 2;
    labels.push({n: m.n, ...(m.a && m.a !== m.n ? {a: m.a} : {}), x: +x.toFixed(1), y: +y.toFixed(1), w: +(2 * half).toFixed(1), h: +(2 * vhalf).toFixed(1)});
  }
  const json = JSON.stringify({d, labels});
  fs.writeFileSync(`${OUT}/regions/${a3}.json`, json);
  regionCount++; regionBytes += json.length;
}

console.log('countries.json', (fs.statSync(OUT + '/countries.json').size / 1024).toFixed(0), 'KB,', countries.length, 'shapes; viewBox', vb.join(' '));
console.log('regions:', regionCount, 'files,', (regionBytes / 1024).toFixed(0), 'KB total');
console.log('GBR', JSON.parse(fs.readFileSync(OUT + '/regions/GBR.json')).labels.map(l => l.n).join(', '));
