// Puts each pop-up game into one HTML file with its styles, code, pictures and fonts inside.
//   node tools/popups/build.mjs
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COVERS } from './src/covers.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, '../../popups');
const read = file => fs.readFileSync(path.join(here, file), 'utf8').trim();
const inline = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(here, file)).toString('base64')}`;
const sizes = JSON.parse(read('art/sprites/sizes.json'));
const GAMES = {
  jar: { title: 'Fill your jar', sprites: /^(jar-|sweet-)/ },
  plant: { title: 'Water the bulb', sprites: /^(vase-|water|roots|can$|bulb-|sprout-)/ },
  cake: { title: 'Stack the cake', sprites: /^cake-/ },
  fish: { title: 'Go fishing', sprites: /^(fish|sea)-/ },
  toss: { title: 'Fill the basket', sprites: /^(basket-|sweet-(mango|strawberry|pistachio))/ },
  claw: { title: 'Claw machine', sprites: /^(claw|toy)-/ },
  trail: { title: 'Walk the path', sprites: /^toy-(frog|bear)/ },
  bush: { title: 'Who is hiding?', sprites: /^(bush-|toy-)/ },
  bird: { title: 'Fly, chick', sprites: /^bird-/ },
  egg: { title: 'Crack the eggs', sprites: /^egg-/ },
  mole: { title: 'Bop the mole', sprites: /^(mole-|toy-bunny)/ },
};
const fill = (text, values) => text.replace(/\{\{([\w:-]+)\}\}/g, (all, key) => {
  if (key.startsWith('font:')) return inline(`art/fonts/${key.slice(5)}.woff2`, 'font/woff2');
  if (key.startsWith('sprite:')) return inline(`art/sprites/${key.slice(7)}.webp`, 'image/webp');
  if (!(key in values)) throw new Error('No value for ' + all);
  return values[key];
});
fs.mkdirSync(out, { recursive: true });
for (const [name, game] of Object.entries(GAMES)) {
  const sprites = Object.fromEntries(Object.entries(sizes).filter(([key]) => game.sprites.test(key) || key === `cover-${name}`).map(([key, s]) => [key, { ...s, src: inline(`art/sprites/${key}.webp`, 'image/webp') }]));
  const js = [`const SPRITES = ${JSON.stringify(sprites)};\nconst COVER = ${JSON.stringify({ name, ...COVERS[name] })};`, read('src/shared.js'), read('src/cover.js'), read(`src/${name}.js`)].join('\n');
  const html = fill(read('src/shell.html'), { title: game.title, css: fill(read('src/shared.css') + '\n' + read(`src/${name}.css`), {}), controls: fill(read(`src/${name}.html`), {}), js });
  fs.writeFileSync(path.join(out, name + '.html'), html + '\n');
  console.log(`${name}.html ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
}
