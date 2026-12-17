'use strict';
(()=>{
 const main=document.querySelector('#scene'), g=main.getContext('2d'), hg=document.querySelector('#mobile-head').getContext('2d'), fg=document.querySelector('#mobile-foot').getContext('2d');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'), baseHolder={image:null}, friendsLayer=document.querySelector('#friends'), banner=document.querySelector('#secret-banner'), note=document.querySelector('#secret-note');
 const overlay=document.querySelector('#foreground')?.getContext('2d');
 const W=1672,H=941,footY=773,headH=258,ink='#542333';
 const friends=[
  {id:'melody',name:'My Melody',box:[103,54,220,179],msg:'Hiii, Don!',eyes:[[220,177],[282,168]],mode:'open',skin:'#fff0e7',inks:ink},
  {id:'kitty',name:'Hello Kitty',box:[345,55,215,179],msg:'A kiss for you!',eyes:[[418,163],[502,163]],mode:'closed',skin:'#fff0e6',inks:ink},
  {id:'cinna',name:'Cinnamoroll',box:[704,29,271,85],msg:'You are my sunshine!',eyes:[[810,75],[869,75]],mode:'open',skin:'#fff2ea',inks:'#597da4'},
  {id:'kuromi',name:'Kuromi',box:[1148,38,200,176],msg:'Iconic, as always!',eyes:[[1213,155]],mode:'open',skin:'#fff0e6',inks:ink},
  {id:'purin',name:'Pompompurin',box:[1350,69,255,170],msg:'Smile, pretty girl!',eyes:[[1425,158],[1494,158]],mode:'closed',skin:'#f5d47b',inks:'#62412a'},
  {id:'frog',name:'Keroppi',box:[106,805,114,108],msg:'Ribbit!',sprite:true},
  {id:'badtz',name:'Badtz-Maru',box:[422,805,133,110],msg:'You rock!',sprite:true},
  {id:'chick',name:'Little chick',box:[779,841,68,71],msg:'Peep!',sprite:true},
  {id:'bear',name:'Teddy',box:[1174,816,106,100],msg:'Big hug!',sprite:true},
  {id:'kitty2',name:'Hello Kitty',box:[1418,770,147,143],msg:'Love you!',eyes:[[1457,837],[1515,843]],mode:'open',skin:'#fff0e6',inks:ink}
 ];
 const images={};let loaded=false,lastDraw=0,epoch=0;
 function load(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function eye(f,x,y,open){const isCinna=f.id==='cinna', isKitty=f.id==='kitty'||f.id==='kitty2';const w=isCinna?13:isKitty?23:20,h=isCinna?20:24;rect(x-w/2,y-h/2,w,h,f.skin);if(open){const ew=isCinna?7:9;rect(x-ew/2,y-7,ew,15,f.inks);rect(x-ew/2+2,y-7,ew-3,2,f.inks)}else{rect(x-7,y,14,4,f.inks);if(isKitty){rect(x-9,y+4,4,3,f.inks);rect(x+5,y+4,4,3,f.inks)}}}
 function draw(t){if(!loaded)return;g.imageSmoothingEnabled=false;g.drawImage(baseHolder.image,0,0,W,H);if(overlay){overlay.clearRect(0,0,W,H);overlay.imageSmoothingEnabled=false;}for(let i=0;i<friends.length;i++){
  const f=friends[i],elapsed=t-(f.started||-10000),active=elapsed>=0&&elapsed<1000,phase=(t+900*i)%(4100+273*i),blink=phase>3650&&phase<3850,other=phase>1200&&phase<2600;
  if(f.sprite){const [x,y,w,h]=f.box;const bounce=motion.matches?0:active?Math.round(Math.abs(Math.sin(elapsed/140))*9):Math.round(Math.max(0,Math.sin((t+i*650)/530))*2);g.drawImage(images[f.id],x,y-bounce,w,h);if(overlay)overlay.drawImage(images[f.id],x,y-bounce,w,h);continue;}
  if(motion.matches)continue;
  if(f.mode==='open'&&(blink||active)){for(const [x,y] of f.eyes)eye(f,x,y,false);}
  if(f.mode==='closed'&&(other||active)){for(const [x,y] of f.eyes)eye(f,x,y,true);}
  if(f.id==='purin'&&(other||active)){rect(1441,166,39,22,f.skin);rect(1447,168,22,4,f.inks);rect(1447,172,4,8,f.inks);rect(1465,172,4,8,f.inks);rect(1451,180,14,4,f.inks);rect(1452,174,12,6,'#d98974');}
 }
 // Preserve the top of the foreground Kitty above the clean grid, using an exact
 // hard-edged outline rather than a pale cutout or translucent fringe.
 if(overlay){overlay.save();overlay.beginPath();const pts=[[1441,791],[1446,791],[1446,786],[1466,786],[1466,791],[1472,791],[1472,797],[1485,797],[1485,791],[1490,791],[1490,785],[1497,785],[1497,780],[1516,780],[1516,785],[1520,785],[1520,791],[1541,791],[1541,796],[1545,796],[1545,802],[1550,802],[1550,811],[1439,811],[1441,805]];pts.forEach(([x,y],i)=>i?overlay.lineTo(x,y):overlay.moveTo(x,y));overlay.closePath();overlay.clip();overlay.drawImage(main,0,0);overlay.restore();}
 hg.imageSmoothingEnabled=fg.imageSmoothingEnabled=false;hg.drawImage(main,0,0,W,headH,0,0,W,headH);fg.drawImage(main,0,footY,W,H-footY,0,0,W,H-footY);
 }
 function animate(t){if(!epoch)epoch=t;if(t-lastDraw>=80){draw(t);lastDraw=t}if(!motion.matches)requestAnimationFrame(animate)}
 Promise.all([load('assets/scene-16bit.png'),...friends.filter(f=>f.sprite).map(f=>load(`assets/friend-${f.id}.png`).then(im=>{images[f.id]=im}))]).then(([im])=>{baseHolder.image=im;loaded=true;draw(performance.now());if(!motion.matches)requestAnimationFrame(animate)}).catch(()=>{console.warn('Artwork load failed; using the original static board.')});
 function react(f){if(!motion.matches)f.started=performance.now();clearTimeout(f.timer);f.el.classList.remove('reacting');void f.el.offsetWidth;f.el.classList.add('reacting');const r=f.el.getBoundingClientRect();window.burst?.(r.x+r.width/2,r.y+r.height/2,14);f.timer=setTimeout(()=>f.el.classList.remove('reacting'),1000)}
 for(const f of friends){const [x,y,w,h]=f.box, bottom=y>=footY-3,b=document.createElement('button');b.type='button';b.className='friend '+(bottom?'bottom':'top');b.dataset.character=f.id;b.setAttribute('aria-label',`Say hi to ${f.name}`);Object.assign(b.style,{left:`${x/W*100}%`,top:`${y/H*100}%`,width:`${w/W*100}%`,height:`${h/H*100}%`});b.style.setProperty('--fx',`${x/W*100}%`);b.style.setProperty('--fw',`${w/W*100}%`);b.style.setProperty('--fy',Math.max(0,y/headH));b.style.setProperty('--fh',Math.min(1,h/(bottom?H-footY:headH)));b.style.setProperty('--fb',Math.max(0,(H-y-h)/(H-footY)));const bubble=document.createElement('span');bubble.className='bubble';bubble.textContent=f.msg;b.append(bubble);f.el=b;b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')react(f)});b.addEventListener('click',()=>react(f));friendsLayer.append(b)}
 let pending=false;banner.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;const r=banner.getBoundingClientRect();window.burst?.(r.x+r.width/2,r.y+r.height/2,12)});banner.addEventListener('click',()=>{if(pending||note.open)return;pending=true;const r=banner.getBoundingClientRect();window.burst?.(r.x+r.width/2,r.y+r.height/2,100,true);friends.forEach((f,i)=>setTimeout(()=>react(f),i*45));setTimeout(()=>{pending=false;note.showModal()},motion.matches?0:480)});note.querySelector('.secret-close').addEventListener('click',()=>note.close());note.querySelector('.secret-done').addEventListener('click',()=>note.close());note.addEventListener('click',e=>{if(e.target===note)note.close()});
})();
