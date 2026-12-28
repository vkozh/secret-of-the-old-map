/* Sound effects and background music, all synthesised with the Web Audio API (no audio files).
   The music is an original little camp-fire tune written for this game.
   SND.play('step'|'ok'|'bad'|'open'|'pick'|'fanfare'|'night'|'stamp'), SND.toggle(), SND.on */
(function(){
 let ctx=null,master=null,musicGain=null,timer=null,on=true;
 try{on=localStorage.getItem('om_snd')!=='0'}catch(e){}
 const init=()=>{if(ctx)return ctx;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  ctx=new A();master=ctx.createGain();master.gain.value=on?1:0;master.connect(ctx.destination);
  musicGain=ctx.createGain();musicGain.gain.value=.05;
  /* a soft echo for the music */
  const d=ctx.createDelay();d.delayTime.value=.33;const fb=ctx.createGain();fb.gain.value=.28;
  musicGain.connect(master);musicGain.connect(d);d.connect(fb);fb.connect(d);d.connect(master);return ctx};
 /* one note: frequency, start time, length, wave, volume, destination */
 const note=(f,t,len,type,vol,dest)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);
  o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+len+.05)};
 const noise=(t,len,vol,freq)=>{const n=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*len,ctx.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);n.buffer=b;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=freq||900;
  const g=ctx.createGain();g.gain.value=vol;n.connect(f);f.connect(g);g.connect(master);n.start(t)};
 const M=n=>440*Math.pow(2,(n-69)/12);
 const FX={
  step:t=>{noise(t,.09,.25,500)},
  ok:t=>{note(M(72),t,.18,'triangle',.22);note(M(76),t+.09,.18,'triangle',.22);note(M(79),t+.18,.35,'triangle',.22)},
  bad:t=>{note(M(55),t,.22,'sine',.25);note(M(52),t+.14,.35,'sine',.22)},
  open:t=>{[79,83,86,91].forEach((n,i)=>note(M(n),t+i*.06,.4,'sine',.12))},
  pick:t=>{note(M(84),t,.12,'square',.06);note(M(91),t+.07,.25,'square',.06)},
  stamp:t=>{noise(t,.12,.5,300);note(M(48),t,.2,'sine',.3)},
  night:t=>{[67,64,60,55].forEach((n,i)=>note(M(n),t+i*.22,.6,'sine',.12))},
  fanfare:t=>{[[67,0],[72,.15],[76,.3],[79,.45],[76,.62],[79,.75],[84,.9]].forEach(([n,d])=>note(M(n),t+d,d>.8?.8:.25,'triangle',.2))}
 };
 window.SND={get on(){return on},
  play(k){if(!on)return;const c=init();if(!c)return;if(c.state==='suspended')c.resume();FX[k]&&FX[k](c.currentTime+.01)},
  toggle(){on=!on;try{localStorage.setItem('om_snd',on?'1':'0')}catch(e){}if(ctx)master.gain.value=on?1:0;if(on)this.music();return on},
  /* background tune: a gentle walking melody in D major pentatonic over a slow drone; loops every 16 bars */
  music(){if(!on||timer)return;const c=init();if(!c)return;if(c.state==='suspended')c.resume();
   const beat=60/84,mel=[74,76,78,81,78,76,74,0, 71,74,76,78,76,74,71,0, 74,78,81,83,81,78,76,78, 74,0,71,69,71,74,0,0,
    78,81,83,86,83,81,78,0, 76,78,81,78,76,74,71,0, 69,71,74,76,78,76,74,71, 74,0,0,0,69,0,74,0],
    bass=[50,50,55,55,47,47,45,45];let i=0,next=c.currentTime+.1;
   timer=setInterval(()=>{while(next<c.currentTime+.6){const n=mel[i%mel.length];
     if(n)note(M(n),next,beat*.9,'triangle',.9,musicGain);
     if(i%8===0)note(M(bass[(i/8)%bass.length]),next,beat*7.5,'sine',.8,musicGain);
     next+=beat/2;i++}},150)},
  stopMusic(){clearInterval(timer);timer=null}
 };
})();
