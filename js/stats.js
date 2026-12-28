/* Game statistics via GoatCounter (free, no cookies, no personal data).
   The site code is set in index.html: window.OM_GC='vkozh'. While the code is empty, nothing is sent.
   Add ?debug=1 to the URL to print events to the browser console. */
(function(){
 /* skip test runs: localhost, a file opened from disk, the Claude preview */
 const local=/^(localhost|127\.|0\.0\.0\.0|$)/.test(location.hostname)||location.protocol==='file:'||/claude|anthropic/.test(location.hostname);
 const code=local?'':(window.OM_GC||'').trim(),dbg=/[?&]debug=1/.test(location.search),q=[];
 const send=e=>{const g=window.goatcounter;if(g&&g.count)g.count(e);else q.push(e)};
 /* every event path starts with "map/" so this game's events are easy to tell apart from Captain Coordinates */
 window.omTrack=(path,title)=>{const e={path:'ev/map/'+path,title:title||path,event:true};if(dbg)console.log('[stats]',e.path,e.title);if(code)send(e)};
 window.omBucket=min=>min<1?'0-1min':min<5?'1-5min':min<10?'5-10min':min<20?'10-20min':min<40?'20-40min':min<60?'40-60min':'60min+';
 if(code){const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.setAttribute('data-goatcounter','https://'+code+'.goatcounter.com/count');
  s.onload=()=>{let n=0;const t=setInterval(()=>{const g=window.goatcounter;if((g&&g.count)||++n>40){clearInterval(t);if(g&&g.count)q.splice(0).forEach(e=>g.count(e))}},250)};document.head.appendChild(s)}
 /* active play time: counted only while the tab is open and visible */
 let act=0,since=document.visibilityState==='visible'?Date.now():0,sent=false;
 const flush=()=>{if(since){act+=Date.now()-since;since=0}};
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')since=Date.now();else{flush();report()}});
 const report=()=>{if(sent||act<5000)return;sent=true;window.omTrack('time/'+window.omBucket(act/60000),'Time in game')};
 window.addEventListener('pagehide',()=>{flush();report()});
})();
