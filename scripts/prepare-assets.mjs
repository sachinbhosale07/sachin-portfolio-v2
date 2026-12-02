import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const project = process.cwd();
const task = path.resolve(project, '../..');
const target = path.join(project, 'src/assets');
await fs.mkdir(target, { recursive: true });
const portraits = path.join(task, 'work/portrait-references');
await Promise.all([
  sharp(path.join(portraits, 'generated-cutout.png')).resize({height:1400}).webp({quality:88,alphaQuality:100}).toFile(path.join(target,'sachin-cutout.webp')),
  sharp(path.join(portraits, 'generated-editorial.png')).resize({width:1600}).webp({quality:86}).toFile(path.join(target,'sachin-editorial.webp')),
]);
const old = path.join(task, 'work/current-portfolio-source');
const content = JSON.parse(await fs.readFile(path.join(project,'src/content-source.json'),'utf8'));
for (const item of [...content.caseStudies, ...content.earlyProjects]) {
  const key = item.id || ({'Spotify Clone':'spotify','iChat':'ichat','AnimeWear':'animewear','Quiz App':'quiz'})[item.name];
  const original = ({affinco:'affinco',affmaven:'affmaven',affninja:'affninja',aimojo:'aimojo',affdude:'affdude'})[key];
  const input = original ? path.join(old,'src/asset/work',original+'.jpg') : path.join(old,'public/covers',key+'.webp');
  await sharp(input).resize({width:1000,withoutEnlargement:true}).webp({quality:82}).toFile(path.join(target,key+'.webp'));
}
const families = {display:'Anton',body:'Inter+Tight:wght@500;600',accent:'Bodoni+Moda:ital,wght@1,500'};
for (const [name,family] of Object.entries(families)) {
  const response=await fetch('https://fonts.googleapis.com/css2?family='+family+'&display=swap',{headers:{'User-Agent':'Mozilla/5.0'}});
  if(!response.ok)throw new Error('Font request failed: '+name);
  const css=await response.text();
  const urls=[...css.matchAll(/url\((https:[^)]+)\)/g)];
  if(!urls.length)throw new Error('No font file: '+name);
  const font=await fetch(urls.at(-1)[1]);
  await fs.writeFile(path.join(target,name+'.woff2'),Buffer.from(await font.arrayBuffer()));
}
console.log('Prepared two generated portraits, 19 project images and three local font families.');
