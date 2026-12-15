'use strict';
(()=>{
const key='hellosama-appearance',root=document.documentElement,modes=['auto','dark','light'];
const labels={auto:'Auto',dark:'Dark',light:'Light'};
const icons={
auto:'M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19Zm-3.5 13.2 3.5-7.4 3.5 7.4m-5.7-2.5h4.4',
light:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
dark:'M20 15A8.6 8.6 0 0 1 9 4a8.6 8.6 0 1 0 11 11Z'
};
let saved;try{saved=localStorage.getItem(key)}catch{}
let preference=modes.includes(saved)?saved:'auto',timer;
const nextMode=()=>modes[(modes.indexOf(preference)+1)%modes.length];
function apply(){
 const now=new Date(),hour=now.getHours(),actual=preference==='auto'?(hour>=7&&hour<19?'light':'dark'):preference;
 root.dataset.theme=actual;
 document.querySelector('meta[name="theme-color"]').content = actual==='dark'?'#0b1120':'#eef5fb';
 const toggle=document.getElementById('theme-trigger');
 if(toggle){toggle.dataset.mode=preference;toggle.querySelector('path').setAttribute('d',icons[preference]);const label=labels[preference]+(preference==='auto'?' ('+labels[actual]+' now)':'');const action='Switch to '+labels[nextMode()]+'.';toggle.setAttribute('aria-label','Appearance: '+label+'. '+action);toggle.title=label+'. '+action}
 clearTimeout(timer);
 if(preference==='auto'){const next=new Date(now);if(hour>=19)next.setDate(next.getDate()+1);next.setHours(hour>=7&&hour<19?19:7,0,0,0);timer=setTimeout(apply,Math.max(500,next-now+100))}
}
apply();
window.addEventListener('focus',apply);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply()});
window.addEventListener('DOMContentLoaded',()=>{
 apply();document.getElementById('theme-trigger').addEventListener('click',()=>{preference=nextMode();try{localStorage.setItem(key,preference)}catch{}apply()});
});
})();
