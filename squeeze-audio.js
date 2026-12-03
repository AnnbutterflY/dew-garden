'use strict';
let squeezeBuffers=[],squeezeLoading=null,lastSqueezeTime=-10,squeezeVariant=0,squeezeVoices=[];
function prepareSqueezeSounds(){if(squeezeLoading)return squeezeLoading;squeezeLoading=Promise.all([1,2,3,4].map(async i=>{const response=await fetch('sounds/squeeze-'+i+'.wav');if(!response.ok)throw new Error('Squeeze audio unavailable');return ac.decodeAudioData(await response.arrayBuffer())})).then(buffers=>{squeezeBuffers=buffers}).catch(error=>{squeezeLoading=null;console.error(error);$('#status').textContent='捏珠音效加载失败，再点一次可重试。'});return squeezeLoading}
function playSqueezeSound(){if(!ac||!playing||mode!=='play'||muted)return;const time=ac.currentTime;if(time-lastSqueezeTime<.16)return;lastSqueezeTime=time;if(!squeezeBuffers.length){prepareSqueezeSounds().then(()=>{if(squeezeBuffers.length&&playing&&mode==='play'&&!muted){lastSqueezeTime=-10;playSqueezeSound()}});return}const source=ac.createBufferSource(),gain=ac.createGain();source.buffer=squeezeBuffers[squeezeVariant++%squeezeBuffers.length];gain.gain.value=.9;source.connect(gain).connect(channels.touch);source.start();squeezeVoices.push(source);if(squeezeVoices.length>3){try{squeezeVoices.shift().stop()}catch{}}source.onended=()=>{source.disconnect();gain.disconnect();squeezeVoices=squeezeVoices.filter(v=>v!==source)}}
// The exposed core has a soft, continuous squelch rather than shell crackle.
let claySoundBuffers=[],lastClaySoundTime=-10,claySoundVariant=0,claySoundVoices=[];
function prepareClaySounds(){
 if(claySoundBuffers.length||!ac)return;
 for(let variant=0;variant<4;variant++){
  const duration=.62+variant*.055,buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate),data=buffer.getChannelData(0);let soft=0,body=0,previous=0,high=0;
  for(let i=0;i<data.length;i++){
   const t=i/ac.sampleRate,u=t/duration;
   // Two broad pressure waves: a yielding press, then a sticky release.
   const pressure=Math.exp(-(((u-.30)/.22)**2))*.74+Math.exp(-(((u-.69)/.19)**2))*.42;
   const cutoff=340+420*Math.sin(Math.PI*u)**2+variant*20,a=1-Math.exp(-2*Math.PI*cutoff/ac.sampleRate);
   soft+=a*((Math.random()*2-1)-soft);body+=.026*(soft-body);
   const sample=soft*.82+body*.55;high=.988*(high+sample-previous);previous=sample;
   const edge=Math.min(1,t/.055,(duration-t)/.11);
   data[i]=high*pressure*Math.max(0,edge)*2.8;
  }
  let energy=0;for(const value of data)energy+=value*value;const rms=Math.sqrt(energy/data.length),lift=.24/Math.max(.001,rms);for(let i=0;i<data.length;i++)data[i]=.68*Math.tanh(data[i]*lift/.68);claySoundBuffers.push(buffer);
 }
}
function playClaySound(strength=1){
 if(!ac||!playing||mode!=='play'||muted)return;
 const time=ac.currentTime;if(time-lastClaySoundTime<.29)return;lastClaySoundTime=time;prepareClaySounds();
 const source=ac.createBufferSource(),gain=ac.createGain(),low=ac.createBiquadFilter(),high=ac.createBiquadFilter();source.buffer=claySoundBuffers[claySoundVariant++%claySoundBuffers.length];source.playbackRate.value=.92+Math.random()*.13;
 low.type='lowpass';low.frequency.setValueAtTime(1350,time);low.frequency.exponentialRampToValueAtTime(660,time+.32);low.frequency.linearRampToValueAtTime(1050,time+.6);low.Q.value=.65;
 high.type='highpass';high.frequency.value=70;high.Q.value=.4;gain.gain.value=2.4*Math.max(.35,Math.min(1,strength));
 if(typeof musicBus!=='undefined'&&musicBus?.gain){musicBus.gain.cancelScheduledValues(time);musicBus.gain.setTargetAtTime(.72,time,.07);musicBus.gain.setTargetAtTime(1,time+.72,.22)}
 source.connect(high).connect(low).connect(gain).connect(channels.touch);source.start(time+.005);claySoundVoices.push(source);
 if(claySoundVoices.length>2){try{claySoundVoices.shift().stop()}catch{}}
 source.onended=()=>{source.disconnect();low.disconnect();high.disconnect();gain.disconnect();claySoundVoices=claySoundVoices.filter(v=>v!==source)};
}


