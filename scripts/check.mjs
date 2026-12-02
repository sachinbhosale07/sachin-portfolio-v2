import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
const html=await fs.readFile('dist/index.html','utf8');
const app=await fs.readFile('dist/app.js','utf8');
new vm.Script(app);
const data=JSON.parse(await fs.readFile('dist/data.json','utf8'));
const errors=[];
if(data.caseStudies.length!==15||data.earlyProjects.length!==4||data.capabilities.length!==12||data.services.length!==6)errors.push('Content count mismatch');
const portraitSources=[...html.matchAll(/<img\b[^>]*src="(assets\/sachin-[^"]+)"/g)].map(m=>m[1]);
if(portraitSources.length!==5||new Set(portraitSources).size!==5)errors.push('Each of the five portrait sections must use a different image');
const ids=new Set(data.caseStudies.map(p=>p.id));
for(const c of data.capabilities)if(c.project&&!ids.has(c.project))errors.push('Unresolved case reference '+c.project);
for(const p of [...data.caseStudies,...data.earlyProjects])try{await fs.access(path.join('dist',p.cover||p.image));}catch{errors.push('Missing project image '+p.name);}
for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const url=m[1];if(/^(https?:|mailto:)/.test(url))continue;try{await fs.access(path.join('dist',url));}catch{errors.push('Missing asset '+url);}}
if(JSON.stringify(data).includes('privateRepositoryInventory'))errors.push('Internal repository inventory must not be published');
console.log(JSON.stringify({professionalProjects:data.caseStudies.length,earlyProjects:data.earlyProjects.length,capabilities:data.capabilities.length,services:data.services.length,errors},null,2));
if(errors.length)process.exitCode=1;
