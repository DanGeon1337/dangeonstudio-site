'use strict';
const form=document.querySelector('form');
const statusLine=document.querySelector('#status');
const button=form.querySelector('button');
const password=document.querySelector('#pass');
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(button.disabled)return;
 button.disabled=true;
 statusLine.textContent='Opening the review demo…';
 let phase='load';
 try{
 const response=await fetch('review.bin',{cache:'no-store',credentials:'omit'});
 if(!response.ok)throw Error();
 const payload=new Uint8Array(await response.arrayBuffer());
 const name=document.querySelector('#user').value.trim().toLowerCase();
 const input=new TextEncoder().encode(JSON.stringify([name,password.value]));
 password.value='';
 const source=await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveKey']);
 input.fill(0);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:payload.slice(0,16),iterations:600000,hash:'SHA-256'},source,{name:'AES-GCM',length:256},false,['decrypt']);
 phase='login';
 const app=await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.slice(16,28)},key,payload.slice(28));
 phase='engine'; document.activeElement?.blur(); form.inert=true;
 const path=URL.createObjectURL(new Blob([app],{type:'text/javascript'}));
 window._flutter.buildConfig.builds[0].mainJsPath=path;
 window.addEventListener('flutter-first-frame',()=>{
 URL.revokeObjectURL(path);
 document.querySelector('#gate')?.remove();
 },{once:true});
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
 await window._flutter.loader.load();
 }catch{
 statusLine.textContent=phase==='login'?'Check your reviewer username and password.':'Unable to load the demo. Refresh this page and try again.';
 form.inert=false; button.disabled=false;
 password.value='';
 password.focus();
 }
});


