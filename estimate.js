(()=>{'use strict';
const form=document.querySelector('#estimateForm');if(!form)return;
const I=window.NovaI18n,cfg=window.NOVA_FORM||{},status=form.querySelector('#form-status'),button=form.querySelector('[type=submit]');
let key='',token='',requestId=crypto.randomUUID(),widget;
let endpoint='';try{const u=new URL(cfg.endpoint);if(u.protocol==='https:'&&!u.username&&!u.password)endpoint=u.href}catch{}
const online=Boolean(endpoint&&cfg.sitekey);
function show(k){key=k;status.textContent=I.t('estimate.'+k)}
function updateMode(){if(!online){button.querySelector('[data-i18n]')?.setAttribute('data-i18n','estimate.emailMode');form.querySelector('[data-i18n="estimate.privacy"]')?.setAttribute('data-i18n','estimate.privacyEmail');I.apply(form);if(!key||key==='emailHelp')show('emailHelp')}}
document.addEventListener('nova:language',()=>{updateMode();if(key)show(key)});updateMode();button.disabled=false;
if(online){window.novaCaptchaReady=()=>{widget=turnstile.render('#captcha',{sitekey:cfg.sitekey,action:'estimate',language:I.language,callback:t=>token=t,'expired-callback':()=>token='','error-callback':()=>{token='';show('captcha')}})};
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=novaCaptchaReady&render=explicit';script.async=true;script.onerror=()=>show('captcha');document.head.append(script);
 document.addEventListener('nova:language',()=>{if(window.turnstile&&widget!==undefined){turnstile.remove(widget);token='';window.novaCaptchaReady()}});
}
form.addEventListener('input',()=>{requestId=crypto.randomUUID()});
form.addEventListener('submit',async e=>{e.preventDefault();
 const bad=[...form.querySelectorAll('[required]')].find(f=>!f.value.trim()||!f.validity.valid||(f.type==='checkbox'&&!f.checked));
 if(bad||form.elements.phone.value.replace(/\D/g,'').length<7){show('invalid');(bad||form.elements.phone).focus();return}
 if(form.elements.website.value)return;
 const photos=[...form.elements.photos.files];if(photos.length>5||photos.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>3*1024*1024)||photos.reduce((s,f)=>s+f.size,0)>6*1024*1024){show('photosError');return}
 if(!online){
  const value=n=>String(form.elements[n]?.value||'').trim();
  const text=['NOVA project enquiry','',`Name: ${value('name')}`,`Email: ${value('email')}`,`Phone: ${value('phone')}`,`Location: ${value('location')}`,`Service: ${value('service')}`,`Preferred date: ${value('date')}`,`Budget: ${value('budget')}`,'','Project details:',value('description'),'',`Photos to attach manually: ${photos.length}`].join('\n');
  form.querySelector('#email-project-details').value=text;form.querySelector('.email-project-preview').hidden=false;
  const subject='NOVA project enquiry — '+value('name').replace(/[\r\n]/g,' ').slice(0,100);const mail='mailto:info@novahomeconstruction.ca?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
  form.querySelector('#open-email').href=mail;show('emailReady');form.querySelector('#email-project-details').focus();return;
 }
 if(!token){show('captcha');return}const body=new FormData(form);body.set('token',token);body.set('requestId',requestId);body.set('language',I.language);button.disabled=true;show('sending');
 try{const r=await fetch(endpoint,{method:'POST',body,signal:AbortSignal.timeout(30000)});const data=await r.json();if(r.ok&&data.accepted===true){show('success');form.reset();requestId=crypto.randomUUID()}else show(r.status===429?'rate':'error')}catch{show('error')}finally{button.disabled=false;token='';window.turnstile?.reset(widget)}
});
form.querySelector('#copy-project')?.addEventListener('click',async()=>{const field=form.querySelector('#email-project-details');try{await navigator.clipboard.writeText(field.value);show('copied')}catch{field.focus();field.select()}});
})();
