/* Game language: Russian (the source language) or English. Translations live in js/lang-en.js.
   _t('text') returns the English version when English is selected; F(str, a, b…) fills {0}, {1}… */
(function(){
 /* language: saved choice → ?lang= in the URL → browser language (Russian → RU, anything else → EN) */
 let L=null;try{const v=localStorage.getItem('om_lang');if(v==='en'||v==='ru')L=v}catch(e){}
 if(!L){const l0=String((navigator.languages&&navigator.languages[0])||navigator.language||'').toLowerCase();L=l0.startsWith('ru')?'ru':'en'}
 /* a link with ?lang=en or ?lang=ru opens that language directly */
 try{const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ru'){L=q;localStorage.setItem('om_lang',q)}}catch(e){}
 window.LANG=L;
 if(L==='en'){try{document.documentElement.lang='en';document.title='Forest Scouts: The Secret of the Old Map — a map-reading adventure game for kids';
  const m=(s,v)=>{const e=document.querySelector(s);if(e)e.setAttribute('content',v)};
  m('meta[name="description"]','A free adventure game for kids aged 10–12: explore an island on a hand-drawn plan, learn map symbols, scale, compass directions, bearings and contour lines, and find the treasure. In English and Russian.');
  m('meta[property="og:title"]','Forest Scouts: The Secret of the Old Map — a map-reading adventure');m('meta[name="twitter:title"]','Forest Scouts: The Secret of the Old Map');m('meta[property="og:site_name"]','Forest Scouts');
  m('meta[property="og:description"]','Walk across a wild island on an old plan: map symbols, scale, compass directions, bearings and contour lines. A free game for kids aged 10–12.');
  m('meta[name="twitter:description"]','A free map-reading adventure for kids aged 10–12: symbols, scale, directions, bearings, contour lines.');
  m('meta[property="og:locale"]','en_GB')}catch(e){}}
 const D=window.EN_DICT||{s:{},h:{}};
 window._t=s=>L==='en'&&D.s[s]!=null?D.s[s]:s;
 window.F=(s,...v)=>String(s).replace(/\{(\d+)\}/g,(m,i)=>v[+i]);
 window.setLang=l=>{try{localStorage.setItem('om_lang',l)}catch(e){}try{const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.set('lang',l);location.href=u.toString();return}}catch(e){}location.reload()};
 /* static page texts */
 window.i18nStatic=()=>{
  document.querySelectorAll('.langsw button').forEach(b=>{const on=b.dataset.lang===L;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.onclick=()=>{if(!on)setLang(b.dataset.lang)}});
  if(L!=='en')return;
  const H=D.h,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){if(n.parentNode&&/SCRIPT|STYLE/.test(n.parentNode.nodeName))continue;const s=n.nodeValue.trim();if(s&&H[s]!=null)n.nodeValue=n.nodeValue.replace(s,H[s])}
  document.querySelectorAll('[title],[aria-label],[alt],[placeholder]').forEach(e=>['title','aria-label','alt','placeholder'].forEach(a=>{const v=e.getAttribute(a);if(v&&H[v]!=null)e.setAttribute(a,H[v])}));
  const lg=document.querySelector('img.logo');if(lg){lg.src='img/ui/logo_en.webp';lg.alt='Forest Scouts'}
  document.querySelectorAll('a[href*="creativecommons.org"]').forEach(a=>a.href=a.href.replace('deed.ru','deed.en'));
 };
})();
