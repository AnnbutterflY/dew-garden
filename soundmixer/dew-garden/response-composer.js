/* A deterministic sixteen-bar response: gestures shape a motif, not a raw loop. */
(()=>{'use strict';
const keys={moonlight:[61,'minor'],bach:[60,'major'],ode:[60,'major'],clairDeLune:[61,'major'],mozart:[60,'major'],mozartAdagio:[67,'major'],blueDanube:[62,'major'],traumerei:[65,'major'],gymnopedie:[62,'major']};
window.lifeCompose=(baseId,gestures=[])=>{
 const [tonic,kind]=keys[baseId]||keys.ode,intervals=kind==='minor'?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
 const pitch=degree=>{let n=tonic+intervals[(degree%7+7)%7];while(n>72)n-=12;return n};
 const touched=gestures.filter(n=>n.midi!==null),rests=gestures.filter(n=>n.midi===null).length;
 const seed=touched.reduce((a,n,i)=>a+(n.midi-59)*(i+1)+n.beats*2,0);
 const motifs=[[0,1,2,4],[2,1,0,2],[0,2,1,4],[2,4,3,2]],motif=motifs[Math.floor(seed)%motifs.length];
 const roots=[0,3,4,0,0,5,3,4,5,3,0,4,3,4,4,0],notes=[];
 for(let bar=0;bar<16;bar++){
  const root=roots[bar],tones=[root,(root+2)%7,(root+4)%7];
  let degrees=[tones[0],motif[(bar+1)%4],motif[(bar+2)%4],tones[bar%2?1:2]];
  if(bar>=8&&bar<12)degrees=[tones[1],(motif[bar%4]+2)%7,(motif[(bar+1)%4]+1)%7,tones[2]];
  if(bar===3||bar===7)degrees=[2,1,bar===7?4:2,bar===7?4:0];
  if(bar===14)degrees=[1,2,1,4];if(bar===15)degrees=[2,1,0,0];
  const lengths=bar===15?[1,.5,.5,2]:bar%4===2?[.5,.5,1,2]:[1,.5,.5,2];
  degrees.forEach((degree,i)=>{const rest=rests>0&&(bar===3||bar===11)&&i===2;notes.push({midi:rest?null:pitch(degree),beats:lengths[i],bar:bar+1,...(i===0?{bass:pitch(root)-12,chord:tones.map(d=>pitch(d)-12)}:{})})});
 }
 return notes;
};
})();
