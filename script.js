const motion=matchMedia('(prefers-reduced-motion: reduce)');
const menu=document.querySelector('.menu'), mobile=document.querySelector('.mobile-menu');
function closeMenu(){mobile?.querySelectorAll('details[open]').forEach(d=>d.open=false);mobile?.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label',window.NovaI18n.t('nav.open'))}
menu?.addEventListener('click',()=>{mobile.style.top=document.querySelector('.nav').getBoundingClientRect().bottom+'px';const open=mobile.classList.toggle('open');if(!open)mobile.querySelectorAll('details[open]').forEach(d=>d.open=false);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?window.NovaI18n.t('nav.close'):window.NovaI18n.t('nav.open'))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const wasOpen=mobile?.classList.contains('open');closeMenu();if(wasOpen)menu?.focus();document.querySelectorAll('.navitem[data-open]').forEach(n=>{delete n.dataset.open;n.querySelector('button').setAttribute('aria-expanded','false');n.querySelector('button').blur()})}});
mobile?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
let navInput='pointer';
addEventListener('keydown',e=>{if(e.key==='Tab')navInput='keyboard'});addEventListener('pointerdown',()=>{navInput='pointer'},{passive:true});
const navItems=[...document.querySelectorAll('.navitem')];
function closeDropdowns(except){navItems.forEach(n=>{if(n!==except){delete n.dataset.open;n.querySelector('button')?.setAttribute('aria-expanded','false')}})}
navItems.forEach((n,i)=>{const b=n.querySelector('button'),d=n.querySelector('.dropdown');if(!b||!d)return;d.id='nav-dropdown-'+i;b.type='button';b.setAttribute('aria-controls',d.id);b.setAttribute('aria-expanded','false');
 const open=()=>{closeDropdowns(n);n.dataset.open='';b.setAttribute('aria-expanded','true')};
 n.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){navInput='pointer';open()}});
 n.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&navInput!=='keyboard'){delete n.dataset.open;b.setAttribute('aria-expanded','false')}});
 n.addEventListener('focusin',()=>{if(navInput==='keyboard')open()});n.addEventListener('focusout',e=>{if(!n.contains(e.relatedTarget)){delete n.dataset.open;b.setAttribute('aria-expanded','false')}});
 b.addEventListener('click',e=>{if(e.detail>0&&matchMedia('(hover:hover) and (pointer:fine)').matches){open();return}const was=n.hasAttribute('data-open');closeDropdowns();if(!was)open()});
});
document.addEventListener('click',e=>{if(!e.target.closest('.navitem'))closeDropdowns()});
const nav=document.querySelector('.nav'),hero=document.querySelector('.hero-bg');let ticking=false;
function updateScroll(){nav?.classList.toggle('is-scrolled',scrollY>35);if(hero&&!motion.matches&&scrollY<innerHeight)hero.style.setProperty('--hero-shift',Math.min(scrollY*.12,100)+'px');ticking=false}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true}},{passive:true});updateScroll();
if('IntersectionObserver' in window&&!motion.matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');io.unobserve(e.target)}}),{threshold:.05});document.querySelectorAll('.sectiontitle,.content.split>div,.cards article,.home-grid>a,.process-list article,.cta>h2').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal','pending');io.observe(el)}})}
motion.addEventListener('change',()=>{if(motion.matches){document.querySelectorAll('.pending').forEach(el=>el.classList.remove('pending'));hero?.style.removeProperty('--hero-shift')}});

document.addEventListener('nova:language',()=>menu?.setAttribute('aria-label',window.NovaI18n.t(mobile?.classList.contains('open')?'nav.close':'nav.open')));
