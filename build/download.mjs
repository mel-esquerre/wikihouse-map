// Downloads the Natural Earth source data (public domain) into build/raw/.
import fs from 'fs';
const B = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const files = {'a0_50.geojson': 'ne_50m_admin_0_countries.geojson', 'a1_10.geojson': 'ne_10m_admin_1_states_provinces.geojson'};
fs.mkdirSync('raw', {recursive: true});
for (const [out, src] of Object.entries(files)) {
  process.stdout.write('Downloading ' + src + ' … ');
  const r = await fetch(B + src);
  if (!r.ok) throw new Error(r.status + ' ' + src);
  fs.writeFileSync('raw/' + out, Buffer.from(await r.arrayBuffer()));
  console.log('done');
}
