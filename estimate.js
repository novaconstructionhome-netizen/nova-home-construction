(()=>{'use strict';
const form=document.querySelector('#estimateForm');if(!form)return;
const I=window.NovaI18n,cfg=window.NOVA_FORM||{},status=form.querySelector('#form-status'),button=form.querySelector('[type=submit]');let statusKey='',submitting=false;
const next=form.querySelector('[name="_next"]');if(next)next.value=new URL('/thank-you/',location.origin).href;
const managed=cfg.provider==='formsubmit'&&cfg.endpoint==='https://formsubmit.co/info@novahomeconstruction.ca';
function show(key){statusKey=key;status.textContent=I.t('estimate.'+key)}
form.addEventListener('submit',e=>{e.preventDefault();if(submitting)return;
 const bad=[...form.querySelectorAll('[required]')].find(f=>(f.type==='checkbox'?!f.checked:!f.value.trim())||!f.validity.valid);
 if(bad||form.elements.phone.value.replace(/\D/g,'').length<7){show('invalid');(bad||form.elements.phone).focus();return}
 if(form.elements._honey.value)return;
 const photos=[...form.querySelectorAll('input[type=file]')].flatMap(input=>[...input.files]);
 if(photos.length>5||photos.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>3*1024*1024)||photos.reduce((size,f)=>size+f.size,0)>6*1024*1024){show('photosError');return}
 if(!managed||form.action!==cfg.endpoint){show('unconfigured');return}
 submitting=true;button.disabled=true;show('sending');
 // Native multipart POST supports attachments and the provider's security challenge.
 // The provider—not this page—decides whether submission/activation succeeded.
 HTMLFormElement.prototype.submit.call(form);
});
document.addEventListener('nova:language',()=>{if(statusKey)show(statusKey)});
addEventListener('pageshow',()=>{submitting=false;button.disabled=false;if(statusKey==='sending'){statusKey='';status.textContent=''}});
})();
