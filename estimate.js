(()=>{'use strict';
const form=document.querySelector('#estimateForm');if(!form)return;
const I=window.NovaI18n,cfg=window.NOVA_FORM||{},status=form.querySelector('#form-status'),button=form.querySelector('[type=submit]'),receipt=form.querySelector('#enquiry-success');let statusKey='',submitting=false,token='',widget,requestId=crypto.randomUUID();
let worker='';try{const u=new URL(cfg.workerEndpoint||'');if(u.protocol==='https:'&&!u.username&&!u.password)worker=u.href}catch{}
const verifiedMode=Boolean(worker&&cfg.sitekey),ajaxMode=!verifiedMode&&cfg.provider==='formsubmit-ajax'&&cfg.endpoint==='https://formsubmit.co/ajax/info@novahomeconstruction.ca',uploads=verifiedMode;
const upload=form.querySelector('.photo-upload'),photoHelp=form.querySelector('#photo-help'),photoEmail=form.querySelector('.photos-by-email');upload.hidden=!uploads;photoHelp.hidden=!uploads;photoEmail.hidden=uploads;form.querySelectorAll('input[type=file]').forEach(f=>f.disabled=!uploads);
function show(key,error=false){statusKey=key;status.textContent=I.t('estimate.'+key);status.dataset.state=error?'error':'info'}
button.disabled=!(verifiedMode||ajaxMode);
if(verifiedMode){
 window.novaCaptchaReady=()=>{if(!window.turnstile)return;widget=turnstile.render('#captcha',{sitekey:cfg.sitekey,action:'estimate',language:I.language,callback:value=>{token=value},'expired-callback':()=>{token=''},'error-callback':()=>{token='';show('captcha',true)}})};
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=novaCaptchaReady&render=explicit';script.async=true;script.onerror=()=>show('captcha',true);document.head.append(script);
}
form.addEventListener('input',()=>{requestId=crypto.randomUUID()});
form.addEventListener('submit',async e=>{e.preventDefault();if(submitting)return;
 const bad=[...form.querySelectorAll('[required]')].find(f=>(f.type==='checkbox'?!f.checked:!f.value.trim())||!f.validity.valid);
 if(bad||form.elements.phone.value.replace(/\D/g,'').length<7){show('invalid',true);(bad||form.elements.phone).focus();return}
 if(form.elements._honey.value)return;
 const photos=[...form.querySelectorAll('input[type=file]:not(:disabled)')].flatMap(input=>[...input.files]);
 if(photos.length>5||photos.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>3*1024*1024)||photos.reduce((size,f)=>size+f.size,0)>6*1024*1024){show('photosError',true);return}
 if(verifiedMode&&!token){show('captcha',true);form.querySelector('#captcha').scrollIntoView({block:'center',behavior:'smooth'});return}
 if(!verifiedMode&&!ajaxMode){show('unconfigured',true);return}
 submitting=true;button.disabled=true;receipt.hidden=true;show('sending');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
 try{
  let response;
  if(verifiedMode){const data=new FormData(form);form.querySelectorAll('input[type=file]').forEach(f=>data.delete(f.name));photos.forEach(f=>data.append('photos',f));data.set('website',form.elements._honey.value);data.set('token',token);data.set('requestId',requestId);data.set('language',I.language);response=await fetch(worker,{method:'POST',body:data,credentials:'omit',redirect:'error',signal:controller.signal})}
  else{const values={};for(const name of ['name','email','phone','location','service','description','date','budget','consent'])values[name]=String(form.elements[name]?.value||'').trim();values._honey=form.elements._honey.value;values._subject='New project enquiry | NOVA Home Construction';values._template='table';values._url=location.origin+location.pathname;values.language=I.language;
   response=await fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(values),credentials:'omit',redirect:'error',signal:controller.signal})}
  const data=await response.json(),message=String(data.message||'');
  if(!verifiedMode&&/activat|verify.*email|confirm.*email/i.test(message)){show('activation',true);return}
  const accepted=verifiedMode?data.accepted===true:(data.success===true||data.success==='true');
  if(response.ok&&accepted){form.reset();requestId=crypto.randomUUID();show('success');receipt.hidden=false;receipt.focus({preventScroll:true});receipt.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
  else show(response.status===429?'rate':'error',true);
 }catch{show('error',true)}finally{clearTimeout(timer);submitting=false;button.disabled=false;if(verifiedMode){token='';window.turnstile?.reset(widget)}}
});
document.addEventListener('nova:language',()=>{if(statusKey)show(statusKey,status.dataset.state==='error');if(verifiedMode&&window.turnstile&&widget!==undefined){turnstile.remove(widget);token='';window.novaCaptchaReady()}});
})();
