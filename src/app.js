(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reducedPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let motion = !reducedPreference.matches && localStorage.getItem('sachin-v2-motion') !== 'off';
  let data, lenis, motionContext, journeyYear, menuOpen = false, previousFocus, entered = false;
  const intro = $('#intro'), enter = $('#enter'), menu = $('#menu'), menuToggle = $('#menu-toggle'), dialog = $('#case-dialog');
  document.body.classList.add('locked');
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger, window.SplitText);

  const toolTags = tools => `<div class="tool-list">${tools.map(t => `<span>${esc(t)}</span>`).join('')}</div>`;
  function populate() {
    $('#about-copy').textContent = data.about;
    $('#copyright-year').textContent = new Date().getFullYear();
    const featured = ['affdigest', 'esimaddict', 'fitness-buddy'];
    $('#feature-scenes').innerHTML = featured.map((id, i) => {
      const p = data.caseStudies.find(p => p.id === id);
      const title = ({affdigest:'AFF<br>DIGEST',esimaddict:'eSIM<br>ADDICT','fitness-buddy':'FITNESS<br>BUDDY'})[id];
      return `<section class="feature-scene ${['cream','blue','red'][i]}" aria-labelledby="feature-${p.id}"><p class="section-kicker">${esc(p.category)} · ${esc(p.status)}</p><h2 id="feature-${p.id}" class="feature-name reveal">${title}</h2><div class="feature-layout"><div class="feature-image rough-frame"><img src="${esc(p.cover)}" alt="${esc(p.name)} ${p.url?'homepage screenshot':'project preview'}" loading="lazy" width="1440" height="900"></div><div class="feature-info"><p class="small">${esc(p.stack.join(' · '))}</p><p>${esc(p.description)}</p><button class="line-button" data-case="${p.id}">EXPLORE THE PROJECT</button></div></div></section>`;
    }).join('');
    $('#filters').innerHTML = ['All work','Featured','WordPress','Headless','Web apps','Plugins'].map((label,i) => `<button data-filter="${esc(label)}" aria-pressed="${i===0}">${esc(label)}</button>`).join('');
    renderProjects('All work');
    $('#capability-list').innerHTML = data.capabilities.map(c => `<details><summary>${esc(c.title)}</summary><div class="capability-detail"><p>${esc(c.description)}</p><div>${toolTags(c.tools)}${c.project?`<button data-case="${esc(c.project)}">${esc(c.evidence)}</button>`:`<a href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.evidence)}</a>`}</div></div></details>`).join('');
    $('#craft-tools').innerHTML = ['WordPress','Next.js','TypeScript','PHP','Supabase','Technical SEO','AI-assisted development'].map(s => `<span>${esc(s)}</span>`).join('');
    $('#service-list').innerHTML = data.services.map(s => `<article><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p></article>`).join('');
    $('#early-grid').innerHTML = data.earlyProjects.map(p => `<article class="early-item"><a class="rough-frame" href="${esc(p.code)}" target="_blank" rel="noopener" aria-label="View ${esc(p.name)} on GitHub"><img src="${esc(p.image)}" alt="${esc(p.name)} illustrated cover" loading="lazy" width="1000" height="525"></a><h3><a href="${esc(p.code)}" target="_blank" rel="noopener">${esc(p.name)}</a></h3><p>${esc(p.text)}</p><p class="small">${esc(p.tags.join(' · '))}</p></article>`).join('');
    $('#year-display').innerHTML = [2,0,2,3].map(d => `<span class="digit" aria-hidden="true"><span class="digit-track" style="--digit:${d}">${Array.from({length:10},(_,i)=>`<span>${i}</span>`).join('')}</span></span>`).join('');
  }
  function renderProjects(filter) {
    const projects = data.caseStudies.filter(p => filter === 'All work' || (filter === 'Featured' ? p.featured : p.groups.includes(filter)));
    $('#project-list').innerHTML = projects.map(p => `<button class="project-row" data-case="${p.id}" aria-label="Read ${esc(p.name)} case study"><img src="${esc(p.cover)}" alt="" loading="lazy" width="100" height="64"><div><h3>${esc(p.name)}</h3><p>${esc(p.category)} · ${esc(p.status)}</p></div><span class="row-status">${esc(p.stack.slice(0,2).join(' / '))}</span><span class="plus" aria-hidden="true">+</span></button>`).join('');
    $('#results-count').textContent = projects.length + (projects.length === 1 ? ' project' : ' projects');
    $$('#filters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    requestAnimationFrame(() => window.ScrollTrigger?.refresh());
  }
  function openCase(id) {
    const p = data.caseStudies.find(p => p.id === id);
    if (!p) return;
    $('#case-content').innerHTML = `<div class="case-hero"><p class="eyebrow">BEHIND THE PROJECT · ${esc(p.status)}</p><h2 id="case-title">${esc(p.name)}</h2><p>${esc(p.description)}</p></div><img class="case-image" src="${esc(p.cover)}" alt="${esc(p.name)} ${p.url?'homepage screenshot':'project preview'}"><div class="case-body"><h3>My contribution</h3><p class="case-role">${esc(p.role)}</p><p class="small">${esc(p.stack.join(' · '))}</p><h3>The problem</h3><p>${esc(p.problem)}</p><h3>What I worked on</h3><ul>${p.built.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>${p.engineering?.length?`<h3>Engineering details</h3>${p.engineering.map(e=>`<div class="case-engineering"><p><strong>${esc(e.title)}</strong></p><p>${esc(e.detail)}</p></div>`).join('')}`:''}<h3>Where it stands</h3><p>${esc(p.outcome)}</p>${p.url?`<a class="line-button" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.linkLabel || 'Visit website')}</a>`:''}</div>`;
    previousFocus = document.activeElement;
    dialog.showModal(); dialog.scrollTop=0; lenis?.stop(); document.body.classList.add('locked');
    $('.dialog-close').focus();
  }
  function closeCase() { dialog.close(); }
  dialog.addEventListener('close', () => { if(!menuOpen){document.body.classList.remove('locked');lenis?.start();} previousFocus?.focus({preventScroll:true}); });
  $('.dialog-close').addEventListener('click',closeCase);
  dialog.addEventListener('click', e => {if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCase();}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-case]');if(b)openCase(b.dataset.case);const filter=e.target.closest('[data-filter]');if(filter)renderProjects(filter.dataset.filter);});

  function toggleMenu(force) {
    menuOpen = typeof force === 'boolean' ? force : !menuOpen;
    menuToggle.textContent = menuOpen ? 'CLOSE' : 'MENU'; menuToggle.setAttribute('aria-expanded',String(menuOpen));
    menu.inert = !menuOpen;
    if(menuOpen){previousFocus=document.activeElement;lenis?.stop();document.body.classList.add('locked');menu.style.visibility='visible';if(window.gsap&&motion){gsap.to(menu,{clipPath:'inset(0 0 0%)',duration:.75,ease:'power3.inOut'});gsap.fromTo('.menu-chapters span',{yPercent:110,rotation:3},{yPercent:0,rotation:0,stagger:.09,duration:.9,ease:'power3.out',delay:.15});}else menu.style.clipPath='inset(0 0 0%)';setTimeout(()=>$('.menu-chapters a').focus({preventScroll:true}),motion?300:0);}else{if(window.gsap&&motion)gsap.to(menu,{clipPath:'inset(0 0 100%)',duration:.65,ease:'power3.inOut',onComplete:()=>{if(!menuOpen)menu.style.visibility='hidden';}});else{menu.style.clipPath='inset(0 0 100%)';menu.style.visibility='hidden';}document.body.classList.remove('locked');lenis?.start();menuToggle.focus({preventScroll:true});}
  }
  menuToggle.addEventListener('click',()=>toggleMenu());
  function updateJourneyYear(animate=true) {
    const stories=$$('.journey-stories article'),tracks=$$('.digit-track');
    if(!tracks.length||!stories.length)return;
    const active=stories.filter(el=>el.getBoundingClientRect().top<=innerHeight*.55).at(-1)||stories[0];
    const year=active.dataset.year;
    if(animate&&journeyYear===year)return;
    journeyYear=year;$('#year-display').setAttribute('aria-label',year);
    [...year].forEach((digit,i)=>{
      if(window.gsap&&motion&&animate)gsap.to(tracks[i],{'--digit':Number(digit),duration:.65,delay:i*.06,ease:'power3.inOut',overwrite:true});
      else{window.gsap?.killTweensOf(tracks[i]);tracks[i].style.setProperty('--digit',digit);}
    });
  }
  function headerTheme(){const section=$$('main section').find(s=>{const r=s.getBoundingClientRect();return r.top<=50&&r.bottom>50;});$('.header').style.color=menuOpen||section?.matches('.blue,.red,.hero')?'var(--cream)':'var(--navy)';updateJourneyYear();}
  window.addEventListener('scroll',headerTheme,{passive:true});
  menuToggle.addEventListener('click',headerTheme);
  document.addEventListener('keydown',e=>{if(!menuOpen)return;if(e.key==='Escape')toggleMenu(false);if(e.key==='Tab'){const items=[menuToggle,...$$('a',menu)];const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const target=$(a.getAttribute('href'));if(!target)return;e.preventDefault();if(menuOpen)toggleMenu(false);if(lenis&&motion)lenis.scrollTo(target,{offset:-60,duration:1.3});else target.scrollIntoView({behavior:'auto'});history.replaceState(null,'',a.getAttribute('href'));});

  function initializeMotion() {
    motionContext?.revert(); lenis?.destroy(); lenis=null;
    document.documentElement.classList.toggle('motion-reduced',!motion);
    $('#motion-toggle').setAttribute('aria-pressed',String(motion));$('#motion-toggle').setAttribute('aria-label',motion?'Turn off animations':'Turn on animations');$('#motion-toggle b').textContent=motion?'Motion on':'Motion off';
    updateJourneyYear(false);
    if(!window.gsap||!window.ScrollTrigger||!motion)return;
    lenis = window.Lenis ? new Lenis({autoRaf:true,smoothWheel:true,lerp:.085,anchors:false}) : null;
    lenis?.on('scroll',ScrollTrigger.update);
    motionContext = gsap.context(()=>{
      const desktop = matchMedia('(min-width: 768px)').matches;
      if(desktop){gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'+=90%',pin:'.hero-stage',scrub:1,invalidateOnRefresh:true}}).to('.hero-title',{yPercent:-18,scale:.92,ease:'none'},0).to('.hero-portrait',{scale:.85,yPercent:3,ease:'none'},0).to('.hero-orbit',{rotation:90,scale:1.2,ease:'none'},0);}
      gsap.fromTo('.identity-frame',{scale:1.2},{scale:1,ease:'none',scrollTrigger:{trigger:'.identity',start:'top bottom',end:'top 15%',scrub:1}});
      gsap.fromTo('.name-left',{xPercent:-35},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.identity-stage',start:'top bottom',end:'top 15%',scrub:.8}});
      gsap.fromTo('.name-right',{xPercent:35},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.identity-stage',start:'top bottom',end:'top 15%',scrub:.8}});
      $$('.reveal').forEach(el=>{
        if(window.SplitText){SplitText.create(el,{type:'lines',mask:'lines',autoSplit:true,linesClass:'split-line',onSplit(self){return gsap.from(self.lines,{yPercent:110,rotation:.5,stagger:.09,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',toggleActions:'play none none reverse'}});}});}else gsap.from(el,{y:50,opacity:0,duration:1,scrollTrigger:{trigger:el,start:'top 90%'}});
      });
      gsap.to('.spiral svg',{rotation:180,scale:1.8,ease:'none',scrollTrigger:{trigger:'.spiral-scene',start:'top bottom',end:'bottom top',scrub:.8}});
      $$('.feature-image').forEach((el,i)=>gsap.fromTo(el,{y:60,rotation:i%2?5:-5},{y:-45,rotation:i%2?-2:2,ease:'none',scrollTrigger:{trigger:el.closest('section'),start:'top bottom',end:'bottom top',scrub:1}}));
      gsap.fromTo('.photo-break img',{yPercent:0},{yPercent:-4,ease:'none',scrollTrigger:{trigger:'.photo-break',start:'top bottom',end:'bottom top',scrub:1}});
      gsap.fromTo('.availability-layout>img',{y:100},{y:0,ease:'none',scrollTrigger:{trigger:'.availability',start:'top bottom',end:'bottom bottom',scrub:1}});

    });
    document.fonts.ready.then(()=>ScrollTrigger.refresh());
  }
  $('#motion-toggle').addEventListener('click',()=>{motion=!motion;localStorage.setItem('sachin-v2-motion',motion?'on':'off');initializeMotion();});
  reducedPreference.addEventListener('change',e=>{motion=!e.matches&&localStorage.getItem('sachin-v2-motion')!=='off';initializeMotion();});
  let desktopState=matchMedia('(min-width: 768px)').matches,resizeTimer;
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{const next=matchMedia('(min-width: 768px)').matches;if(next!==desktopState&&entered){desktopState=next;initializeMotion();}},200);});

  function dissolvePortrait(img) {
    if(!window.gsap||!motion)return;
    const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false});if(!gl)return;
    const rect=img.getBoundingClientRect();canvas.width=innerWidth;canvas.height=innerHeight;gl.viewport(0,0,canvas.width,canvas.height);canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:205';
    const vert='attribute vec2 p;attribute vec2 uv;varying vec2 v;void main(){v=uv;gl_Position=vec4(p,0.,1.);}';
    const frag='precision mediump float;varying vec2 v;uniform sampler2D image;uniform float t;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}void main(){vec4 c=texture2D(image,v);float n=noise(v*12.)*.23+noise(v*65.)*.045;float edge=v.y+n-t*1.4;float alpha=smoothstep(-.035,.035,edge);gl_FragColor=vec4(c.rgb,c.a*alpha);}' ;
    try {
      const program=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Shader unavailable');gl.attachShader(program,shader);}gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader unavailable');gl.useProgram(program);
      const x1=rect.left/innerWidth*2-1,x2=rect.right/innerWidth*2-1,y1=1-rect.top/innerHeight*2,y2=1-rect.bottom/innerHeight*2;
      const vertices=new Float32Array([x1,y1,0,0,x2,y1,1,0,x1,y2,0,1,x1,y2,0,1,x2,y1,1,0,x2,y2,1,1]);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
      for(const [name,size,offset]of [['p',2,0],['uv',2,8]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,16,offset);}
      const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);document.body.append(canvas);img.style.opacity=0;
      const progress=gl.getUniformLocation(program,'t'),state={t:0};gsap.to(state,{t:1,duration:1.4,ease:'power2.inOut',onUpdate(){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(progress,state.t);gl.drawArrays(gl.TRIANGLES,0,6);},onComplete(){canvas.remove();gl.deleteTexture(tex);gl.deleteBuffer(buffer);gl.deleteProgram(program);}});
    }catch{canvas.remove();}
  }
  function start(skip=false) {
    if(entered||enter.disabled&&!skip)return;entered=true;
    if(!skip&&motion)dissolvePortrait($('.intro-portrait'));
    document.body.classList.remove('locked');
    if(window.gsap&&motion&&!skip){gsap.to(intro,{opacity:0,duration:.85,delay:.15,ease:'power2.inOut',onComplete:()=>intro.remove()});gsap.fromTo('.hero-title span',{yPercent:110,rotation:4},{yPercent:0,rotation:0,duration:1.2,stagger:.1,ease:'power3.out',delay:.2});gsap.fromTo('.hero-portrait',{opacity:0,yPercent:12},{opacity:1,yPercent:0,duration:1.3,delay:.3,ease:'power3.out'});}else intro.remove();
    initializeMotion();
    if(skip)$('#hero-title').setAttribute('tabindex','-1');
  }
  enter.addEventListener('click',()=>start());$('#skip-intro').addEventListener('click',()=>start(true));
  document.addEventListener('keydown',e=>{if(!entered&&!enter.disabled&&(e.key==='Enter'||e.key===' ')){if(e.target===$('#skip-intro'))return;e.preventDefault();start();}});
  async function boot(){
    try{const response=await fetch('data.json');if(!response.ok)throw Error('Content could not load');data=await response.json();populate();let progress=0;const interval=setInterval(()=>{$('#load-progress').textContent=Math.min(90,progress+=13)+'%';},90);await Promise.all([document.fonts.ready,...$$('.intro img,.hero-portrait').map(img=>img.decode().catch(()=>{}))]);clearInterval(interval);$('#load-progress').textContent='ENTER';enter.disabled=false;if(reducedPreference.matches||sessionStorage.getItem('sachin-v2-entered'))start(true);enter.addEventListener('click',()=>sessionStorage.setItem('sachin-v2-entered','1'),{once:true});}catch(error){enter.disabled=false;$('#load-progress').textContent='ENTER';console.error(error);start(true);const notice=document.createElement('p');notice.className='no-script';notice.textContent='Some portfolio content could not load. Please refresh, or use the email and resume links below.';$('#main').prepend(notice);}
  }
  $('#contact-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=$('button',form),status=$('#form-status');if(button.disabled)return;button.disabled=true;button.textContent='SENDING';status.textContent='';try{const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!response.ok)throw Error('Message not accepted');status.textContent='Thanks — your message has been sent.';form.reset();}catch{status.textContent='Your message could not be sent. Your draft is still here. Please try again or email sachin.work2424@gmail.com.';}finally{button.disabled=false;button.textContent='SEND MESSAGE';}});
  document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')requestAnimationFrame(()=>window.ScrollTrigger?.refresh());},true);
  boot();
})();
