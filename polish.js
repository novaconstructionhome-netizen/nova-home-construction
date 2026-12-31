(()=>{'use strict';
// Pause decorative review movement when it cannot be seen.
const windows=[...document.querySelectorAll('.nova-review-window')];
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('is-offscreen',!entry.isIntersecting)});windows.forEach(el=>observer.observe(el));}
document.addEventListener('visibilitychange',()=>{document.querySelectorAll('.nova-review-track').forEach(el=>el.style.animationPlayState=document.hidden?'paused':'')});
})();
