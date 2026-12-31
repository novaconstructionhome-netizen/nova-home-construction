(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
if(reduce.matches||!fine.matches)return;
const ns='http://www.w3.org/2000/svg';
const targets=[...document.querySelectorAll('a.estimate,a.button[href*="free-estimate"],a.atelier-link')].map(button=>{
 const svg=document.createElementNS(ns,'svg');svg.classList.add('steel-strands');svg.setAttribute('aria-hidden','true');
 const paths=Array.from({length:6},()=>{const path=document.createElementNS(ns,'path');svg.append(path);return path});
 const point=document.createElementNS(ns,'circle');point.setAttribute('r','2');svg.append(point);button.append(svg);return{button,svg,paths,point};
});
const cursor=document.createElement('span');cursor.className='construction-pointer';cursor.setAttribute('aria-hidden','true');document.body.append(cursor);
let x=-1000,y=-1000,queued=false;
function render(){queued=false;let nearest=null,nearestDistance=130;
 const rectangles=targets.map(target=>target.button.getBoundingClientRect());
 for(const [index,target] of targets.entries()){const r=rectangles[index];if(!r.width||r.bottom<0||r.top>innerHeight){target.button.style.setProperty('--strand-power','0');continue}
  const dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),distance=Math.hypot(dx,dy);const power=Math.max(0,1-distance/125);
  target.button.style.setProperty('--strand-power',String(power));if(!power)continue;
  const px=x-r.left+140,py=y-r.top+120,w=r.width,h=r.height;
  target.svg.setAttribute('viewBox',`0 0 ${w+280} ${h+240}`);
  const anchors=[[140+w*.12,120],[140+w*.5,120],[140+w*.88,120],[140+w*.12,120+h],[140+w*.5,120+h],[140+w*.88,120+h]];
  target.paths.forEach((path,i)=>{const [ax,ay]=anchors[i],bend=(i%2?1:-1)*Math.min(30,distance*.2+6),cx=ax+(px-ax)*.48,cy=ay+(py-ay)*.45+bend;path.setAttribute('d',`M${ax},${ay} Q${cx},${cy} ${px},${py}`)});
  target.point.setAttribute('cx',String(px));target.point.setAttribute('cy',String(py));
  if(distance<nearestDistance){nearestDistance=distance;nearest=target}
 }
 cursor.style.opacity=nearest?'1':'0';cursor.style.transform=`translate(${x-3.5}px,${y-3.5}px) rotate(45deg)`;
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render)}}
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;x=e.clientX;y=e.clientY;queue()},{passive:true});addEventListener('scroll',queue,{passive:true});
document.addEventListener('pointerleave',()=>{x=y=-1000;queue()});reduce.addEventListener('change',()=>{if(reduce.matches){cursor.style.opacity='0';targets.forEach(t=>t.button.style.setProperty('--strand-power','0'))}});
})();

(()=>{const b=document.getElementById('review-pause');if(!b)return;b.addEventListener('click',()=>{const paused=b.closest('section').classList.toggle('is-paused');b.setAttribute('aria-pressed',String(paused));b.dataset.i18n=paused?'review.resume':'review.pause';window.NovaI18n.apply(b.closest('section'))});})();
