(()=>{'use strict';
const scene=document.querySelector('.atelier');if(!scene)return;
const canvas=scene.querySelector('.atelier-renderer'),ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.querySelector('.atelier-fallback').src='/assets/home-story/empty.webp';
const I=window.NovaI18n,reduced=matchMedia('(prefers-reduced-motion: reduce)'),buttons=[...scene.querySelectorAll('[data-chapter]')];
const copy=scene.querySelector('.atelier-copy'),copyLink=copy.querySelector('a'),progressBar=scene.querySelector('.atelier-progress>span');
let previousIntro=-1,previousEnd=-1,finaleVisible=false;
const W=1536,H=1024,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},phase=(t,a,b)=>ease((t-a)/(b-a));
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const walls=[rect(170,270,1065,65),[[0,200],[170,275],[170,610],[0,670]],rect(170,275,260,335),rect(430,275,75,335),rect(505,320,490,290),rect(995,275,115,335),rect(1110,320,125,290),[[1235,270],[1536,200],[1536,670],[1235,610]]];
const ceiling=[rect(0,0,512,275),rect(512,0,512,320),rect(1024,0,512,275)];
const floor=Array.from({length:8},(_,i)=>rect(i*192,600,192,424));
const frameEdges=[0,170,430,505,995,1110,1235,1536];
const buildPlan=[
 {name:'frame-overlay',parts:frameEdges.slice(0,-1).map((x,i)=>rect(x,0,frameEdges[i+1]-x,H))},
 {name:'services-overlay',parts:[rect(0,0,512,300),rect(512,0,512,300),rect(1024,0,512,300),rect(0,300,170,724),rect(170,300,260,724),rect(430,300,565,724),rect(995,300,240,724),rect(1235,300,301,724)]},
 {name:'drywall',parts:[...walls,...ceiling]},
 {name:'surfaces',parts:[...floor,...walls,...ceiling]},
 {name:'joinery',parts:[rect(0,215,170,335),rect(170,312,260,290),[[0,500],[267,500],[267,692],[0,692]],rect(520,328,466,267),rect(1115,332,112,250),rect(24,184,139,193)]}
];
// Projection estimate for the generated master: a 1.52m eye height, 24mm-equivalent lens,
// and a floor horizon at y=420. All floor props share this projection in metres.
const camera={eye:1.52,focal:1024,pitch:Math.atan((512-420)/1024)};
function project(x,z,up=0){const eye=camera.eye-up,depth=z*Math.cos(camera.pitch)+eye*Math.sin(camera.pitch);return {x:768+camera.focal*x/depth,y:512+camera.focal*(eye*Math.cos(camera.pitch)-z*Math.sin(camera.pitch))/depth,ppm:camera.focal/depth}}
const toolPlan=[{"name":"box","stage":0,"x":-0.8,"z":3.8,"metres":0.68,"side":-1,"delay":0},{"name":"lead","stage":0,"x":1.1,"z":4.8,"metres":0.75,"side":1,"delay":0.12},{"name":"cases","stage":0,"x":-1.8,"z":6,"metres":0.75,"side":-1,"delay":0.2},{"name":"nailer","stage":1,"x":-1.1,"z":3.2,"metres":0.62,"side":-1,"delay":0},{"name":"timber","stage":1,"x":0.45,"z":4.5,"metres":2.44,"side":1,"delay":0.06},{"name":"saw","stage":1,"x":1.9,"z":4.1,"metres":0.8,"side":1,"delay":0.1},{"name":"cases","stage":1,"x":-2,"z":5.1,"metres":0.75,"side":-1,"delay":0.13},{"name":"compressor","stage":1,"x":-0.6,"z":5,"metres":0.65,"side":-1,"delay":0.16},{"name":"lead","stage":1,"x":1.1,"z":3.8,"metres":0.75,"side":1,"delay":0.19},{"name":"tripod","stage":1,"x":2.7,"z":6,"metres":0.74,"side":1,"delay":0.22},{"name":"pipes","stage":2,"x":-0.3,"z":3.8,"metres":1.2,"side":-1,"delay":0.02},{"name":"box","stage":2,"x":1.4,"z":4.2,"metres":0.68,"side":1,"delay":0.06},{"name":"cases","stage":2,"x":-1.8,"z":4.7,"metres":0.75,"side":-1,"delay":0.1},{"name":"compressor","stage":2,"x":1.6,"z":5.4,"metres":0.65,"side":1,"delay":0.13},{"name":"lead","stage":2,"x":-0.4,"z":5.5,"metres":0.75,"side":-1,"delay":0.17},{"name":"timber","stage":2,"x":-0.75,"z":6.2,"metres":2.44,"side":-1,"delay":0.2},{"name":"tripod","stage":2,"x":2.5,"z":5.4,"metres":0.74,"side":1,"delay":0.23},{"name":"plaster","stage":3,"x":-0.6,"z":3.2,"metres":0.36,"side":-1,"delay":0.17},{"name":"knives","stage":3,"x":1,"z":3.8,"metres":0.85,"side":1,"delay":0.2},{"name":"box","stage":3,"x":-1.6,"z":4.5,"metres":0.68,"side":-1,"delay":0.23},{"name":"cases","stage":3,"x":1.6,"z":4.9,"metres":0.75,"side":1,"delay":0.25},{"name":"lead","stage":3,"x":-0.5,"z":5.8,"metres":0.75,"side":-1,"delay":0.28},{"name":"tripod","stage":3,"x":2.6,"z":5.5,"metres":0.74,"side":1,"delay":0.3},{"name":"drill","stage":4,"x":-0.6,"z":3.5,"metres":0.75,"side":-1,"delay":0},{"name":"saw","stage":4,"x":0.8,"z":4.3,"metres":0.8,"side":1,"delay":0.04},{"name":"vacuum","stage":4,"x":-1.6,"z":4,"metres":0.65,"side":-1,"delay":0.08},{"name":"cases","stage":4,"x":2,"z":5,"metres":0.75,"side":1,"delay":0.12},{"name":"box","stage":4,"x":-1.9,"z":5.7,"metres":0.68,"side":-1,"delay":0.16},{"name":"tripod","stage":4,"x":2.8,"z":5.8,"metres":0.74,"side":1,"delay":0.2},{"name":"lead","stage":4,"x":0.8,"z":6,"metres":0.75,"side":1,"delay":0.23},{"name":"vacuum","stage":5,"x":1.1,"z":3.6,"metres":0.65,"side":1,"delay":0},{"name":"drill","stage":5,"x":-0.9,"z":4.1,"metres":0.75,"side":-1,"delay":0.04},{"name":"cases","stage":5,"x":2,"z":5.2,"metres":0.75,"side":1,"delay":0.08},{"name":"box","stage":5,"x":-1.8,"z":5.4,"metres":0.68,"side":-1,"delay":0.12},{"name":"lead","stage":5,"x":0.4,"z":5.8,"metres":0.75,"side":1,"delay":0.16},{"name":"tripod","stage":5,"x":-1.9,"z":5.4,"metres":0.74,"side":-1,"delay":0.2},{"name":"ladder","stage":1,"x":-2.5,"z":6.4,"metres":0.7,"side":-1,"delay":0.23},{"name":"ladder","stage":2,"x":1.7,"z":6.5,"metres":0.7,"side":1,"delay":0.23},{"name":"ladder","stage":3,"x":-1.8,"z":6.0,"metres":0.7,"side":-1,"delay":0.23},{"name":"ladder","stage":4,"x":-2.2,"z":6.4,"metres":0.7,"side":-1,"delay":0.23}];
const toolBodies={nailer:{height:.18,depth:.35},timber:{height:.15,depth:1.3},pipes:{height:.18,depth:1.2},tote:{height:.38,depth:.4},plaster:{height:.40,depth:.36},light:{height:.45,depth:.3},drill:{height:.18,depth:.55},vacuum:{height:.6,depth:.6},saw:{height:.55,depth:.65},cases:{height:.65,depth:.45},compressor:{height:.55,depth:.5},lead:{height:.07,depth:.6},knives:{height:.18,depth:.85},box:{height:.4,depth:.45},tripod:{height:1.65,depth:.65},ladder:{height:1.8,depth:.85}};
const furnitureParts=[{name:'rug',points:rect(25,680,1511,220),delay:0},{name:'sofa',points:rect(365,495,900,270),delay:.04},{name:'table',points:rect(490,460,385,370),delay:.10},{name:'chair',points:rect(1225,530,311,315),delay:.08},{name:'stools',points:rect(20,480,290,275),delay:.05},{name:'lamp',points:rect(1360,350,176,440),delay:.13}];
const images=new Map(),bases=[],layers=[],insulationParts=[],metrics={draws:0,totalMs:0,maxMs:0};
let view="living",geometryTop=0,geometryHeight=1,viewportWidth=-1,resizeFrame=0;
let width=1,height=1,dpr=1,ready=false,raf=0,last=-1,lastT=-1,active=true,position=0;
const path=points=>{const p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
async function load(key,url){const image=new Image();image.decoding='async';image.src=url;await image.decode();let result=image;
 if(key==='services-overlay'){const c=surface(W,H),g=c.getContext('2d');g.drawImage(image,0,0,W*.92,H*.86);g.clearRect(1108,300,428,724);result=c}
 if(key==='insulation'){const c=surface(W,H),g=c.getContext('2d');g.drawImage(image,0,0,W,H);g.globalCompositeOperation='destination-out';g.drawImage(images.get('framing-mask'),0,0,W,H);result=c}

 if(key==='t-saw'){const c=surface(image.width,image.height),g=c.getContext('2d');g.clip(path([[60,0],[400,0],[400,410],[0,410],[0,280],[70,230],[75,110]]));g.drawImage(image,0,0);result=c}
 images.set(key,result);return result}

function description(stage){scene.querySelector('.atelier-label').textContent=I.t('atelier.stage'+stage);scene.querySelector('.atelier-hint').textContent=I.t('atelier.change'+stage)}
function resize(){
 const stage=scene.querySelector('.atelier-stage'),nextWidth=scene.clientWidth,mobile=nextWidth<900||matchMedia('(pointer:coarse)').matches;
 // Browser-toolbar height changes on phones must not resize the pinned scene mid-scroll.
 if(mobile){if(nextWidth!==viewportWidth){scene.style.removeProperty('--atelier-viewport');scene.style.setProperty('--atelier-viewport',stage.clientHeight+'px')}}else scene.style.removeProperty('--atelier-viewport');
 viewportWidth=nextWidth;const nextHeight=stage.clientHeight,nextDpr=Math.min(devicePixelRatio||1,1.5);
 const pixelsW=Math.round(nextWidth*nextDpr),pixelsH=Math.round(nextHeight*nextDpr);
 if(canvas.width!==pixelsW||canvas.height!==pixelsH){width=nextWidth;height=nextHeight;dpr=nextDpr;canvas.width=pixelsW;canvas.height=pixelsH;lastT=-1}
 geometryTop=scene.getBoundingClientRect().top+scrollY;geometryHeight=scene.offsetHeight;request();
}
function request(){if(!raf&&ready&&active)raf=requestAnimationFrame(render)}
function measure(){if(!ready)return;position=reduced.matches?6:clamp((scrollY-geometryTop)/Math.max(1,geometryHeight-height))*6;request()}
function configure(){scene.classList.toggle('is-ready',!reduced.matches);lastT=-1;resize();measure()}
function drawImage(image,x=0,y=0,w=W,h=H){ctx.drawImage(image,x,y,w,h)}
function drawPart(part,value){if(value<=0)return;ctx.save();if(value<1){ctx.beginPath();ctx.rect(part.x,part.y+part.h*(1-value),part.w,part.h*value);ctx.clip()}drawImage(part.image,part.x,part.y,part.w,part.h);ctx.restore()}
let paperPattern,paperLighting,paperSheet;
const paperFloor=[[0,670],[170,610],[1235,610],[1536,670],[1536,1024],[0,1024]];
function makePaperTexture(){const c=surface(256,256),g=c.getContext('2d'),grain=g.createImageData(256,256);let seed=173;for(let i=0;i<grain.data.length;i+=4){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const n=((seed>>>24)/255-.5)*9;grain.data[i]=187+n;grain.data[i+1]=171+n;grain.data[i+2]=144+n;grain.data[i+3]=255}g.putImageData(grain,0,0);paperPattern=ctx.createPattern(c,'repeat');const light=surface(192,128),lg=light.getContext('2d');lg.drawImage(images.get('empty'),0,0,192,128);const values=lg.getImageData(0,0,192,128);for(let i=0;i<values.data.length;i+=4){const v=Math.min(255,190+(.2126*values.data[i]+.7152*values.data[i+1]+.0722*values.data[i+2])*.32);values.data[i]=values.data[i+1]=values.data[i+2]=v}lg.putImageData(values,0,0);paperLighting=surface(192,128);const soft=paperLighting.getContext('2d');soft.filter='blur(5px)';soft.drawImage(light,0,0)}
function makeBrandedPaper(){
 paperSheet=surface(W,H);const g=paperSheet.getContext('2d');
 const shade=g.createLinearGradient(0,600,0,H);shade.addColorStop(0,'#ad9c82');shade.addColorStop(1,'#c6b495');g.fillStyle=shade;g.fillRect(0,0,W,H);
 g.globalAlpha=.26;g.fillStyle=paperPattern;g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='multiply';g.drawImage(paperLighting,0,0,W,H);g.globalCompositeOperation='source-over';
 // Cache the actual NOVA mark as faded ink; no per-frame texture filtering.
 const logo=images.get('paper-logo'),stamp=surface(300,196),sg=stamp.getContext('2d');sg.drawImage(logo,0,0,300,196);sg.globalCompositeOperation='source-in';sg.fillStyle='#524c3e';sg.fillRect(0,0,300,196);
 g.globalAlpha=.15;
 for(let row=0;row<7;row++)for(let col=0;col<13;col++){const z=2+row*.95,x=-8.4+col*1.4+(row%2)*.7,p=project(x,z),back=project(x,z+.48);const w=.69*p.ppm,h=Math.max(5,p.y-back.y);g.drawImage(stamp,p.x-w/2,back.y,w,h)}
 g.globalAlpha=.82;g.fillStyle='#49724c';
 const band=(x1,z1,x2,z2,x3,z3,x4,z4)=>g.fill(path([project(x1,z1),project(x2,z2),project(x3,z3),project(x4,z4)].map(p=>[p.x,p.y])));
 for(let i=0;i<=9;i++){const x=-12.6+i*2.8;band(x-.018,1,x+.018,1,x+.018,8.6,x-.018,8.6)}
 for(const z of [1.15,4.8,8.4])band(-13,z-.018,13,z-.018,13,z+.018,-13,z+.018);
 // Tape the entire wall perimeter, including the angled side-wall returns.
 g.globalAlpha=.9;g.strokeStyle='#4b7951';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(0,670);g.lineTo(170,610);g.lineTo(1235,610);g.lineTo(1536,670);g.stroke();
}
function drawPaper(t){const strips=[];for(let i=0;i<9;i++){
 const delay=Math.abs(i-4)*.018,unroll=phase(t,2.03+delay,2.52+delay),pack=phase(t,3.04+delay,3.70+delay),amount=unroll*(1-pack);if(amount<=.001)continue;
 const far=8.6,near=far-(far-1)*amount,left=-12.6+i*2.8,right=left+2.81,points=[project(left,far),project(right,far),project(right,near),project(left,near)];
 ctx.save();ctx.clip(path(paperFloor));ctx.clip(path(points.map(p=>[p.x,p.y])));drawImage(paperSheet);ctx.restore();
 if(amount<.98){ctx.save();ctx.clip(path(paperFloor));const mid=(left+right)/2,p=project(mid,near),edge=project(mid,near-.08),top=project(mid,near+.08,.14),w=2.8*p.ppm,h=edge.y-top.y;drawImage(images.get('t-paper-roll'),p.x-w/2,edge.y-h,w,h);ctx.restore()}
 strips.push({strip:i,coverage:+amount.toFixed(4),nearDepth:+near.toFixed(3)})}
 const alcove=phase(t,2.05,2.5)*(1-phase(t,3.05,3.72));if(alcove>.001){ctx.save();ctx.clip(path([[1117,580],[1216,580],[1230,611],[1107,611]]));ctx.beginPath();ctx.rect(1100,580,140,32*alcove);ctx.clip();drawImage(paperSheet);ctx.strokeStyle='#49724c';ctx.lineWidth=2;ctx.stroke(path([[1117,580],[1216,580],[1230,611],[1107,611]]));ctx.restore()}
 scene.dataset.paper=JSON.stringify(strips);scene.dataset.paperAlcove=alcove.toFixed(4)}
function render(){raf=0;if(!ready)return;const started=performance.now(),t=position;if(t===lastT)return;lastT=t;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#1b1e18';ctx.fillRect(0,0,width,height);
 const portrait=width/height<1.1;
 // Cover the entire viewport on phones as well as desktop. The selected crop
 // stays fixed throughout all seven stages; room-view buttons are deliberate pans.
 const scale=Math.max(width/W,height/H);
 const x=portrait?(view==='kitchen'?0:view==='bathroom'?width-W*scale:(width-W*scale)/2):(width-W*scale)/2,y=(height-H*scale)/2;
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const base=Math.min(5,Math.floor(t));drawImage(bases[base]);if(base===1)insulationParts.forEach(part=>drawPart(part,phase(t,1.57+part.delay,1.98+part.delay*.08)));
 if(base<5){const layer=layers[base];layer.parts.forEach((part,i)=>drawPart(part,phase(t,base+(base===2?.38:.08)+part.delay,base+(base===2?.94:.84)+part.delay*.2)))}
 drawPaper(t);
 const furnitureStates=[];
 const furnishing=images.get('furnishing');
 for(const part of furnitureParts){const v=phase(t,5.52+part.delay,5.94+part.delay*.3);if(v>0&&t<5.985){const xs=part.points.map(p=>p[0]),ys=part.points.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;ctx.save();ctx.clip(path(part.points));if(v<1){ctx.beginPath();ctx.rect(left,top+h*(1-v),w,h*v);ctx.clip()}drawImage(furnishing);ctx.restore()}furnitureStates.push({name:part.name,progress:+v.toFixed(4)})}
 if(t>=5.985)drawImage(furnishing);
 const toolStates=[];
 const activeTools=[];
 for(const tool of toolPlan){
  const enter=1-phase(t,tool.stage-.76+tool.delay,tool.stage-.12+tool.delay*.3),leave=phase(t,tool.stage+.14+tool.delay,tool.stage+.84+tool.delay*.25);
  if(enter>=.999||leave>=.999)continue;
  const travel=enter+leave,z=tool.z-(tool.z-1.1)*travel,xm=tool.x+tool.side*.9*travel,p=project(xm,z),body=toolBodies[tool.name];
  const near=project(xm,z-body.depth/2),top=project(xm,z+body.depth/2,body.height);
  const image=images.get('t-'+tool.name),w=tool.metres*p.ppm,h=near.y-top.y;
  activeTools.push({image,x:p.x-w/2,y:near.y-h,w,h,z});
  toolStates.push({name:tool.name,x:+p.x.toFixed(2),y:+near.y.toFixed(2),width:+w.toFixed(2),height:+h.toFixed(2),metres:tool.metres,depth:+z.toFixed(3)});
 }
 activeTools.sort((a,b)=>b.z-a.z).forEach(item=>drawImage(item.image,item.x,item.y,item.w,item.h));
 ctx.restore();
 const stage=Math.min(6,Math.round(t));if(stage!==last){last=stage;scene.dataset.stage=stage;scene.querySelector('.atelier-count').textContent=`0${stage+1} — 07`;description(stage);buttons.forEach((b,i)=>i===stage?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
 const intro=reduced.matches?1:1-phase(t,.08,.65);progressBar.style.transform=`scaleX(${Math.max(.006,t/6)})`;if(intro!==previousIntro){previousIntro=intro;copy.style.opacity=String(intro);copy.style.pointerEvents=intro>.05?'auto':'none';copyLink.tabIndex=intro>.05?0:-1;}
 const end=phase(t,5.72,6),outro=scene.querySelector('.atelier-outro');if(end!==previousEnd){previousEnd=end;outro.style.opacity=String(end);outro.style.transform=`translateY(${(1-end)*20}px)`;outro.inert=end<.9;}const showFinale=end>.9&&active;if(showFinale!==finaleVisible){finaleVisible=showFinale;document.body.classList.toggle('atelier-finale',showFinale);}
 scene.dataset.position=t.toFixed(4);scene.dataset.tools=JSON.stringify(toolStates);scene.dataset.furniture=JSON.stringify(furnitureStates);
 const elapsed=performance.now()-started;metrics.draws++;metrics.totalMs+=elapsed;metrics.maxMs=Math.max(metrics.maxMs,elapsed);scene.dataset.renderStats=JSON.stringify({draws:metrics.draws,averageMs:+(metrics.totalMs/metrics.draws).toFixed(2),maxMs:+metrics.maxMs.toFixed(2)});
}
async function prepare(){
 const resolution=1536,s=resolution/W;
 const sources=await Promise.all(['empty',...buildPlan.map(l=>l.name)].map(name=>load(name,'/assets/home-story/'+name+'.webp')));
 await Promise.all([...new Set([...toolPlan.map(t=>t.name),'paper-roll'])].map(name=>load('t-'+name,'/assets/home-story/tools/'+name+'.webp')));
 await Promise.all([load('furnishing','/assets/home-story/furnishing-luxury.webp'),load('framing-mask','/assets/home-story/framing-geometry-mask.webp'),load('paper-logo','/nova-logo-transparent.png')]);const insulation=await load('insulation','/assets/home-story/insulation-overlay.webp');
 makePaperTexture();makeBrandedPaper();
 for(let i=0;i<frameEdges.length-1;i++){const x=frameEdges[i],w=frameEdges[i+1]-x,c=surface(Math.ceil(w*s),Math.ceil(H*s)),g=c.getContext('2d');g.scale(s,s);g.translate(-x,0);g.drawImage(insulation,0,0,W,H);insulationParts.push({image:c,x,y:0,w,h:H,delay:(i%3)*.025})}
 bases.push(sources[0]);
 for(let index=0;index<buildPlan.length;index++){
  const definition=buildPlan[index],source=sources[index+1],completed=surface(resolution,Math.round(H*s)),out=completed.getContext('2d');out.scale(s,s);out.drawImage(bases[index],0,0,W,H);if(index===1)out.drawImage(insulation,0,0,W,H);
  const parts=definition.parts.map((points,i)=>{
   const minX=Math.min(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),w=Math.max(...points.map(p=>p[0]))-minX,h=Math.max(...points.map(p=>p[1]))-minY;
   const tile=surface(Math.ceil(w*s),Math.ceil(h*s)),tc=tile.getContext('2d');tc.scale(s,s);tc.translate(-minX,-minY);tc.clip(path(points));tc.drawImage(source,0,0,W,H);
   out.save();out.clip(path(points));out.drawImage(source,0,0,W,H);out.restore();
   return {image:tile,x:minX,y:minY,w,h,delay:((i*5)%9)/9*.20};
  });
  bases.push(completed);layers.push({parts});
  // Yield between cached layers so initial page input never waits on all baking work.
  await new Promise(resolve=>setTimeout(resolve,0));
 }
 // Decoded full source photographs are no longer needed after their parts are baked.
 for(const name of buildPlan.map(l=>l.name)){const image=images.get(name);if(image instanceof HTMLImageElement)image.src='';images.delete(name)}
 images.delete('insulation');images.delete('framing-mask');
 ready=true;scene.classList.add('has-world');configure();measure();
}
buttons.forEach(button=>button.addEventListener('click',()=>{if(reduced.matches||!ready)return;scrollTo({top:scene.getBoundingClientRect().top+scrollY+(scene.offsetHeight-height)*Number(button.dataset.chapter)/6,behavior:'smooth'})}));
addEventListener('scroll',measure,{passive:true});addEventListener('resize',()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize();measure()})},{passive:true});document.fonts?.ready.then(()=>{resize();measure()});reduced.addEventListener('change',configure);document.addEventListener('nova:language',()=>description(Math.max(0,last)));
scene.querySelectorAll('[data-room-view]').forEach(button=>button.addEventListener('click',()=>{
 view=button.dataset.roomView;scene.dataset.roomView=view;scene.querySelectorAll('[data-room-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));lastT=-1;request();
}));
const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active){lastT=-1;measure()}else if(finaleVisible){finaleVisible=false;document.body.classList.remove('atelier-finale')}},{rootMargin:'100px'});observer.observe(scene);
scene.classList.toggle('is-ready',!reduced.matches);
prepare().catch(()=>{scene.classList.remove('has-world','is-ready');scene.dataset.renderError='asset-load';});
})();
